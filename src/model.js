import * as THREE from 'three';
import { poseFor } from './poses.js';

const up = new THREE.Vector3(0, 1, 0);
const sphere = new THREE.SphereGeometry(1, 32, 24);
const profiles = {
  body: [[0, .13], [.06, .21], [.19, .24], [.36, .225], [.58, .28], [.79, .34], [.9, .33], [1, .20]],
  upperArm: [[0, .12], [.15, .145], [.35, .135], [.63, .112], [.85, .087], [1, .082]],
  forearm: [[0, .083], [.18, .102], [.38, .101], [.68, .074], [1, .057]],
  thigh: [[0, .145], [.19, .192], [.40, .169], [.63, .138], [.83, .112], [1, .103]],
  calf: [[0, .106], [.19, .127], [.36, .122], [.61, .09], [.82, .068], [1, .06]],
  neck: [[0, .107], [.3, .106], [.64, .091], [1, .081]],
};

function vector(point) {
  return Array.isArray(point) ? new THREE.Vector3(...point) : point;
}

function stretch(mesh, start, end) {
  const a = vector(start);
  const b = vector(end);
  const difference = new THREE.Vector3().subVectors(b, a);
  mesh.position.copy(a);
  mesh.scale.y = difference.length();
  mesh.quaternion.setFromUnitVectors(up, difference.normalize());
}

function oval(parent, material, scale, xyz = [0, 0, 0]) {
  const mesh = new THREE.Mesh(sphere, material);
  mesh.scale.fromArray(scale);
  mesh.position.fromArray(xyz);
  parent.add(mesh);
  return mesh;
}

function limb(parent, material, key, flatness = 1) {
  const steps = profiles[key];
  // The spline controls the contour between joints at every pose.
  const outline = new THREE.SplineCurve(steps.map(([y, radius]) => new THREE.Vector2(radius, y)));
  const points = [new THREE.Vector2(0, 0), ...outline.getPoints(32), new THREE.Vector2(0, 1)];
  const mesh = new THREE.Mesh(new THREE.LatheGeometry(points, 32), material);
  mesh.scale.z = flatness;
  parent.add(mesh);
  return mesh;
}

function makeDumbbell() {
  const group = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: '#aa7862', metalness: .65, roughness: .33 });
  const weight = new THREE.MeshStandardMaterial({ color: '#2c2424', metalness: .29, roughness: .32 });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(.037, .037, .27, 20), steel);
  group.add(handle);
  for (const s of [-1, 1]) {
    const block = new THREE.Mesh(new THREE.CylinderGeometry(.112, .112, .086, 8), weight);
    block.position.y = s * .142;
    group.add(block);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(.048, .048, .012, 20), steel);
    hub.position.y = s * .189;
    group.add(hub);
  }
  return group;
}

export function makeAthlete(scene) {
  const material = (color, roughness = .5, metalness = .12) => new THREE.MeshStandardMaterial({ color, roughness, metalness });
  const body = material('#af5d36', .46, .15);
  const detail = material('#ba633c', .44, .15);
  const jointMaterial = material('#8f452d', .48, .13);
  const fabric = material('#302320', .77, .04);
  const sole = material('#4a3931', .78, .06);
  const accent = material('#a76443', .6, .1);

  const group = new THREE.Group();
  scene.add(group);
  const torso = limb(group, body, 'body', .55);
  const pelvis = oval(group, fabric, [.322, .22, .229]);
  const waist = oval(group, fabric, [.286, .125, .193]);
  const neck = limb(group, detail, 'neck', .9);

  const head = new THREE.Group();
  group.add(head);
  oval(head, body, [.145, .183, .138], [0, .139, -.006]);
  oval(head, detail, [.115, .112, .111], [0, .076, .037]);
  oval(head, detail, [.029, .055, .039], [0, .128, .127]).rotation.x = -.35;
  for (const s of [-1, 1]) {
    oval(head, jointMaterial, [.024, .046, .029], [s * .137, .135, -.008]);
    oval(head, body, [.055, .022, .041], [s * .058, .166, .098]).rotation.z = s * .12;
  }

  const upper = new THREE.Group();
  group.add(upper);
  for (const s of [-1, 1]) {
    oval(upper, body, [.157, .105, .084], [s * .151, -.125, .133]).rotation.z = s * -.12;
    oval(upper, body, [.141, .199, .077], [s * .147, -.220, -.106]).rotation.z = s * -.17;
  }

  const sides = [-1, 1].map(() => {
    const shoe = new THREE.Group();
    group.add(shoe);
    oval(shoe, sole, [.096, .056, .185], [0, -.023, .067]);
    oval(shoe, fabric, [.096, .067, .169], [0, .012, .061]);
    oval(shoe, accent, [.062, .030, .069], [0, .056, .035]);
    return {
      shoulder: oval(group, detail, [.146, .153, .151]),
      upperArm: limb(group, body, 'upperArm'),
      forearm: limb(group, body, 'forearm', .90),
      elbow: oval(group, jointMaterial, [.091, .088, .085]),
      hand: oval(group, detail, [.071, .105, .06]),
      thigh: limb(group, body, 'thigh', .95),
      shorts: limb(group, fabric, 'thigh', .98),
      knee: oval(group, jointMaterial, [.105, .109, .104]),
      calf: limb(group, body, 'calf', .90),
      shoe,
    };
  });

  const dumbbells = [makeDumbbell(), makeDumbbell()];
  group.add(...dumbbells);
  const front = new THREE.Vector3();
  const vertical = new THREE.Vector3();

  function update(exercise, phase) {
    const pose = poseFor(exercise.motion, phase, exercise.load === 'single');
    const hips = vector(pose.hips);
    const chest = vector(pose.chest);
    vertical.subVectors(chest, hips).normalize();
    front.crossVectors(new THREE.Vector3(1, 0, 0), vertical).normalize();
    if (pose.faceDown) front.negate();

    stretch(torso, hips, chest);
    upper.position.copy(chest);
    upper.quaternion.copy(torso.quaternion);
    if (pose.faceDown) upper.rotateY(Math.PI);

    pelvis.position.copy(hips);
    pelvis.quaternion.copy(torso.quaternion);
    waist.position.copy(hips).addScaledVector(vertical, .16);
    waist.quaternion.copy(torso.quaternion);

    const headBase = chest.clone().addScaledVector(vertical, .18).addScaledVector(front, .014);
    stretch(neck, chest.clone().addScaledVector(vertical, -.025), headBase);
    head.position.copy(headBase);
    head.quaternion.copy(torso.quaternion);
    if (pose.faceDown) head.rotateY(Math.PI);

    pose.sides.forEach((p, i) => {
      const side = sides[i];
      side.shoulder.position.fromArray(p.shoulder);
      stretch(side.upperArm, p.shoulder, p.elbow);
      stretch(side.forearm, p.elbow, p.hand);
      side.hand.position.fromArray(p.hand);
      side.hand.quaternion.copy(side.forearm.quaternion);
      side.elbow.position.fromArray(p.elbow);
      stretch(side.thigh, p.hip, p.knee);
      const cover = vector(p.hip).lerp(vector(p.knee), .60);
      stretch(side.shorts, p.hip, cover);
      side.shorts.scale.x = 1.05;
      side.knee.position.fromArray(p.knee);
      stretch(side.calf, p.knee, p.ankle);
      side.shoe.position.fromArray(p.ankle);
      const toe = vector(p.toe);
      side.shoe.lookAt(toe);
      side.shoe.rotateX(-.23);
      const weight = dumbbells[i];
      weight.visible = exercise.load === 'pair' || (exercise.load === 'single' && i === 0);
      if (exercise.load === 'pair') {
        weight.position.fromArray(p.hand);
        weight.position.z += .026;
        weight.rotation.set(0, 0, Math.PI / 2);
      } else if (exercise.load === 'single' && i === 0) {
        weight.position.fromArray(p.hand);
        weight.position.x = 0;
        weight.position.z += .026;
      }
    });
  }

  return { update };
}

function circle(radius, opacity, height = 0) {
  const steps = 96;
  const points = Array.from({ length: steps }, (_, i) => {
    const theta = i / steps * Math.PI * 2;
    return new THREE.Vector3(Math.cos(theta) * radius, height, Math.sin(theta) * radius);
  });
  return new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color: '#ed906a', opacity, transparent: true }),
  );
}

export function addStage(scene) {
  const ambient = new THREE.HemisphereLight('#ffd3b4', '#82443b', 1.5);
  const key = new THREE.DirectionalLight('#ffddbf', 3.0);
  key.position.set(-2.2, 4.3, 3.0);
  const rim = new THREE.DirectionalLight('#ff5b27', 2.5);
  rim.position.set(2.2, 2.0, -2.6);
  const fill = new THREE.DirectionalLight('#a3bbe1', .6);
  fill.position.set(3, 1.2, 3.8);
  scene.add(ambient, key, rim, fill);

  scene.add(circle(1.07, .47), circle(1.19, .18), circle(.91, .13));
  const ticks = [];
  for (let i = 0; i < 64; i++) {
    const a = i / 64 * Math.PI * 2;
    const end = i % 8 === 0 ? 1.16 : 1.11;
    ticks.push(Math.cos(a) * 1.08, .008, Math.sin(a) * 1.08, Math.cos(a) * end, .008, Math.sin(a) * end);
  }
  const tickGeometry = new THREE.BufferGeometry();
  tickGeometry.setAttribute('position', new THREE.Float32BufferAttribute(ticks, 3));
  scene.add(new THREE.LineSegments(tickGeometry, new THREE.LineBasicMaterial({ color: '#f38459', transparent: true, opacity: .42 })));

  const shadowTexture = new THREE.DataTexture(new Uint8Array(Array.from({ length: 64 * 64 * 4 }, (_, i) => {
    const pixel = Math.floor(i / 4);
    const radius = Math.hypot((pixel % 64 - 32) / 32, (Math.floor(pixel / 64) - 32) / 32);
    return i % 4 === 3 ? Math.round(195 * Math.max(0, 1 - radius) ** 1.8) : 18;
  })), 64, 64);
  shadowTexture.needsUpdate = true;
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.05, 1.65), new THREE.MeshBasicMaterial({
    map: shadowTexture, transparent: true, depthWrite: false,
  }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = .013;
  scene.add(shadow);
}
