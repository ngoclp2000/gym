import * as THREE from 'three';

const up = new THREE.Vector3(0, 1, 0);
const point = (x, y, z) => new THREE.Vector3(x, y, z);
const sides = ['Left', 'Right'];
const machineScenes = {
  machine_chest_press: { type: 'press', angle: 1.04, y: .93, z: .12, height: 1.97, width: 1.85, phase: .34 },
  cable_crossover: { type: 'crossover', angle: .50, y: 1.03, z: .07, height: 2.38, width: 2.34, phase: .26 },
  lat_pulldown: { type: 'pulldown', angle: .79, y: 1.05, z: -.08, height: 2.35, width: 1.86, phase: .39 },
  seated_cable_row: { type: 'row', angle: 1.17, y: .82, z: .48, height: 1.88, width: 2.15, phase: .43 },
  machine_shoulder_press: { type: 'press', angle: 1.04, y: .92, z: .045, height: 2.02, width: 1.84, phase: .46 },
  face_pull: { type: 'rope', angle: 1.13, y: 1.04, z: .40, height: 2.27, width: 1.99, phase: .43 },
  triceps_pushdown: { type: 'rope', angle: 1.13, y: 1.03, z: .37, height: 2.28, width: 1.93, phase: .43 },
  leg_press: { type: 'sled', angle: 1.16, y: .77, z: .34, height: 1.80, width: 2.10, phase: .38 },
  leg_extension: { type: 'roller', angle: 1.08, y: .83, z: .23, height: 1.87, width: 1.88, phase: .43 },
  seated_leg_curl: { type: 'roller', angle: 1.02, y: .83, z: .22, height: 1.87, width: 1.87, phase: .32 },
};

export function machineView(id) {
  return machineScenes[id];
}

export function addMachine(scene, athlete, id) {
  const layout = machineScenes[id];
  if (!layout) return undefined;

  const frame = new THREE.MeshStandardMaterial({ color: '#3f5959', roughness: .46, metalness: .24 });
  const trim = new THREE.MeshStandardMaterial({ color: '#76928c', roughness: .43, metalness: .27 });
  const pad = new THREE.MeshStandardMaterial({ color: '#34363b', roughness: .8 });
  const rubber = new THREE.MeshStandardMaterial({ color: '#24232a', roughness: .88 });
  const cable = new THREE.MeshStandardMaterial({ color: '#d2bda5', metalness: .28, roughness: .54 });
  const pins = new THREE.MeshStandardMaterial({ color: '#ce8863', roughness: .5 });
  const stack = new THREE.MeshStandardMaterial({ color: '#596062', roughness: .77 });

  const assembly = new THREE.Group();
  scene.add(assembly);

  function add(geometry, material, x = 0, y = 0, z = 0, parent = assembly) {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    parent.add(mesh);
    return mesh;
  }

  function box(w, h, d, x, y, z, material = frame, parent = assembly) {
    return add(new THREE.BoxGeometry(w, h, d), material, x, y, z, parent);
  }

  function rod(radius, material, from, to) {
    const mesh = add(new THREE.CylinderGeometry(radius, radius, 1, 12), material);
    if (from) placeRod(mesh, from, to);
    return mesh;
  }

  function placeRod(mesh, from, to) {
    const delta = point().subVectors(to, from);
    mesh.position.copy(from).addScaledVector(delta, .5);
    mesh.scale.y = Math.max(.0001, delta.length());
    mesh.quaternion.setFromUnitVectors(up, delta.normalize());
  }

  function seat({ height = .44, z = .075, back = true, recline = 0 } = {}) {
    box(.54, .058, .74, 0, .029, z);
    box(.11, height, .12, 0, height / 2, z);
    box(.44, .069, .48, 0, height - .034, z, pad);
    if (back) {
      box(.098, .91, .10, 0, .504, z - .29).rotation.x = -recline;
      box(.39, .50, .074, 0, height + .185, z - .238, pad).rotation.x = -recline;
    }
  }

  function tower(x, z, height) {
    box(.37, .058, .36, x, .032, z);
    box(.095, height, .095, x, height / 2, z);
    box(.14, .068, .14, x, height, z, trim);
    const fill = Math.min(height * .41, .61);
    const weights = new THREE.Group();
    assembly.add(weights);
    for (let i = 0; i < 7; i++) {
      box(.22, .045, .175, x, .104 + i * fill / 7, z + .093, i === 6 ? trim : stack, i > 3 ? weights : assembly);
    }
    box(.032, .031, .031, x + .11, .104 + 4 * fill / 7, z + .146, pins, weights);
    for (const offset of [-.105, .105]) {
      rod(.009, trim, point(x + offset, .064, z + .024), point(x + offset, fill + .28, z + .024));
    }
    return weights;
  }

  function handleGrips() {
    return sides.map(() => rod(.026, rubber));
  }

  const grips = sides.map(() => point());
  function collectGrips() {
    sides.forEach((side, i) => athlete.grip(side, grips[i]));
    return grips;
  }

  function seatHandles(y, z) {
    for (const sign of [-1, 1]) {
      rod(.021, frame, point(sign * .24, .38, z), point(sign * .268, y, z));
      rod(.025, rubber, point(sign * .268, y, z - .08), point(sign * .268, y, z + .07));
    }
  }

  function makePress() {
    const over = id === 'machine_shoulder_press';
    seat();
    const weights = tower(-.32, -.41, over ? 1.53 : 1.35);
    const pivots = [.54, -.54].map((x) => point(x, over ? 1.37 : 1.10, -.225));
    const arms = pivots.map((hinge) => {
      rod(.033, frame, point(hinge.x, .06, hinge.z), hinge);
      add(new THREE.SphereGeometry(.064, 14, 10), pins, hinge.x, hinge.y, hinge.z);
      return rod(.031, trim);
    });
    const handles = handleGrips();
    return () => {
      const points = collectGrips();
      points.forEach((grip, i) => {
        const outer = grip.clone().add(point(i ? -.084 : .084, .01, 0));
        placeRod(arms[i], pivots[i], outer);
        placeRod(handles[i], outer, grip.clone().add(point(i ? .068 : -.068, -.007, 0)));
      });
      weights.position.y = over ? Math.max(0, points[0].y - 1.16) * .17 : Math.max(0, points[0].z - .29) * .22;
    };
  }

  function makeCrossover() {
    const anchors = [.94, -.94].map((x) => point(x, 1.67, -.25));
    const stacks = anchors.map((a) => tower(a.x, a.z, 1.96));
    rod(.031, frame, point(-.94, 1.97, -.25), point(.94, 1.97, -.25));
    anchors.forEach((a) => add(new THREE.SphereGeometry(.057, 12, 8), pins, a.x, a.y, a.z));
    const wires = anchors.map(() => rod(.009, cable));
    const handles = handleGrips();
    return () => collectGrips().forEach((grip, i) => {
      const hook = grip.clone().add(point(i ? -.044 : .044, .063, -.042));
      placeRod(wires[i], anchors[i], hook);
      placeRod(handles[i], grip.clone().add(point(0, -.047, -.021)), grip.clone().add(point(0, .048, .021)));
      stacks[i].position.y = Math.max(0, .65 - Math.abs(grip.x)) * .14;
    });
  }

  function makePulldown() {
    seat({ back: false });
    const weights = tower(0, -.50, 2.04);
    const pulley = point(0, 2.04, .27);
    rod(.041, frame, point(0, 2.04, -.50), pulley);
    rod(.062, pad, point(-.28, .625, .31), point(.28, .625, .31));
    rod(.029, frame, point(.29, .31, .31), point(.29, .625, .31));
    const bar = rod(.020, trim);
    const wire = rod(.009, cable);
    return () => {
      const [left, right] = collectGrips();
      placeRod(bar, left.clone().add(point(.082, 0, 0)), right.clone().add(point(-.082, 0, 0)));
      const middle = left.clone().lerp(right, .5);
      placeRod(wire, pulley, middle);
      weights.position.y = Math.max(0, 1.68 - middle.y) * .23;
    };
  }

  function makeRow() {
    seat({ height: .34, z: .07, back: false });
    const weights = tower(-.18, 1.17, 1.03);
    for (const x of [-.23, .23]) {
      box(.078, .080, 1.24, x, .067, .58);
      box(.15, .24, .052, x * .78, .24, .82, pad).rotation.x = -.37;
    }
    const origin = point(0, .31, .94);
    const wire = rod(.011, cable);
    const gripBar = rod(.025, rubber);
    return () => {
      const [left, right] = collectGrips();
      const middle = left.clone().lerp(right, .5);
      placeRod(gripBar, left, right);
      placeRod(wire, origin, middle);
      weights.position.y = Math.max(0, .69 - middle.z) * .22;
    };
  }

  function makeRope() {
    const pushing = id === 'triceps_pushdown';
    const weights = tower(0, 1.01, pushing ? 1.98 : 1.88);
    const origin = point(0, pushing ? 1.96 : 1.60, .90);
    add(new THREE.SphereGeometry(.055, 12, 9), pins, origin.x, origin.y, origin.z);
    const rope = rod(.009, cable);
    const handles = grips.map(() => rod(.018, rubber));
    const tips = grips.map(() => add(new THREE.SphereGeometry(.027, 11, 8), rubber));
    return () => {
      const points = collectGrips();
      const middle = points[0].clone().lerp(points[1], .5).add(point(0, pushing ? .18 : .013, .13));
      placeRod(rope, origin, middle);
      points.forEach((grip, i) => {
        placeRod(handles[i], middle, grip);
        tips[i].position.copy(grip);
      });
      weights.position.y = pushing ? Math.max(0, 1.24 - points[0].y) * .33 : Math.max(0, .65 - points[0].z) * .24;
    };
  }

  function makeSled() {
    seat({ height: .355, z: -.045, recline: .14 });
    seatHandles(.57, .10);
    const weights = tower(-.38, 1.02, 1.13);
    for (const x of [-.28, .28]) {
      box(.079, .08, 1.17, x, .057, .56);
      box(.038, .039, .59, x, .27, .77, trim);
    }
    const sled = new THREE.Group();
    assembly.add(sled);
    box(.50, .35, .057, 0, .054, 0, pad, sled).rotation.x = -.09;
    for (let row = 0; row < 5; row++) box(.43, .010, .012, 0, -.043 + row * .048, -.032, trim, sled);
    box(.19, .36, .065, 0, -.188, .025, frame, sled);
    return () => {
      const left = athlete.joint('LeftFoot', point());
      const right = athlete.joint('RightFoot', point());
      sled.position.copy(left.lerp(right, .5)).add(point(0, -.02, .054));
      weights.position.y = Math.max(0, sled.position.z - .59) * .29;
    };
  }

  function makeRoller() {
    const curling = id === 'seated_leg_curl';
    seat({ height: .445 });
    seatHandles(.63, .08);
    if (curling) rod(.062, pad, point(-.24, .663, .30), point(.24, .663, .30));
    const weights = tower(-.43, -.13, 1.13);
    const pivot = point(-.35, .56, .458);
    rod(.027, frame, point(-.35, .07, .46), pivot);
    add(new THREE.SphereGeometry(.065, 14, 10), pins, pivot.x, pivot.y, pivot.z);
    const lever = rod(.025, frame);
    const roll = rod(.056, pad);
    return () => {
      const ankle = athlete.joint('LeftFoot', point()).lerp(athlete.joint('RightFoot', point()), .5);
      const knee = athlete.joint('LeftLeg', point()).lerp(athlete.joint('RightLeg', point()), .5);
      const dir = ankle.clone().sub(knee);
      const normal = point(0, dir.z, -dir.y).normalize();
      const center = ankle.clone().lerp(knee, .19).addScaledVector(normal, curling ? -.071 : .071);
      const left = center.clone().add(point(-.34, 0, 0));
      placeRod(roll, left, center.clone().add(point(.29, 0, 0)));
      placeRod(lever, pivot, left);
      weights.position.y = curling ? Math.max(0, .51 - center.y) * .20 : Math.max(0, center.y - .15) * .20;
    };
  }

  const update = {
    press: makePress, pulldown: makePulldown, row: makeRow, rope: makeRope,
    crossover: makeCrossover, sled: makeSled, roller: makeRoller,
  }[layout.type]();
  let last;
  return (phase) => {
    if (last === phase) return;
    last = phase;
    update();
  };
}
