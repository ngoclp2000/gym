import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

const yAxis = new THREE.Vector3(0, 1, 0);
let trainer;

export function loadTrainer() {
  if (!trainer) {
    trainer = new GLTFLoader()
      .setMeshoptDecoder(MeshoptDecoder)
      .loadAsync(`${import.meta.env.BASE_URL}models/trainer.glb`)
      .catch((error) => {
        trainer = undefined;
        throw error;
      });
  }
  return trainer;
}

function tube(rings, material) {
  return new THREE.Mesh(
    new THREE.LatheGeometry(rings.map(([radius, y]) => new THREE.Vector2(radius, y)), 8),
    material,
  );
}

function makeDumbbell() {
  const group = new THREE.Group();
  const steel = new THREE.MeshStandardMaterial({ color: '#b7aaa1', metalness: .68, roughness: .28 });
  const rubber = new THREE.MeshStandardMaterial({ color: '#28262a', roughness: .68 });
  group.add(new THREE.Mesh(new THREE.CylinderGeometry(.018, .018, .18, 24), steel));
  for (const s of [-1, 1]) {
    const head = tube([[0, -.032], [.065, -.032], [.075, -.022], [.075, .022], [.065, .032], [0, .032]], rubber);
    head.position.y = s * .10;
    group.add(head);
    const end = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, .003, 20), steel);
    end.position.y = s * .132;
    group.add(end);
  }
  return group;
}

function handBones(actor, side) {
  const wrist = actor.getObjectByName(`${side}Hand`);
  const index = actor.getObjectByName(`${side}HandIndex1`);
  const pinky = actor.getObjectByName(`${side}HandPinky1`);
  return { wrist, index, pinky, side, center: new THREE.Vector3(), axis: new THREE.Vector3() };
}

function gripOf(hand) {
  const wrist = hand.wrist.getWorldPosition(new THREE.Vector3());
  const index = hand.index.getWorldPosition(new THREE.Vector3());
  const pinky = hand.pinky.getWorldPosition(new THREE.Vector3());
  const palm = new THREE.Vector3().addVectors(index, pinky).multiplyScalar(.5);
  hand.axis.subVectors(index, pinky).normalize();
  const normal = new THREE.Vector3().crossVectors(hand.axis, palm.clone().sub(wrist)).normalize();
  if (hand.side === 'Right') normal.negate();
  hand.center.copy(palm).addScaledVector(normal, .024);
  return hand;
}

export function makeAthlete(scene, source, exerciseId, equipment) {
  const clip = source.animations.find((item) => item.name === exerciseId);
  if (!clip) throw new Error(`Animation is missing for ${exerciseId}`);
  const actor = clone(source.scene);
  actor.traverse((item) => {
    if (item.isSkinnedMesh) item.frustumCulled = false;
  });
  scene.add(actor);

  const mixer = new THREE.AnimationMixer(actor);
  const action = mixer.clipAction(clip).setLoop(THREE.LoopOnce, 0);
  action.play();
  action.paused = true;

  const weights = Array.from({ length: equipment === 'pair' ? 2 : equipment ? 1 : 0 }, makeDumbbell);
  const hands = ['Left', 'Right'].map((side) => handBones(actor, side));
  const joints = new Map();
  weights.forEach((weight) => scene.add(weight));

  let previous = -1;
  function update(phase) {
    if (phase === previous) return;
    previous = phase;
    action.time = clip.duration * phase;
    mixer.update(0);
    actor.updateMatrixWorld(true);

    if (equipment === 'single') {
      const [left, right] = hands.map(gripOf);
      weights[0].position.addVectors(left.center, right.center).multiplyScalar(.5);
      // Both palms support the upper plate while the lower plate hangs under the grip.
      weights[0].position.y -= .065;
    } else if (equipment === 'two-hands') {
      const [left, right] = hands.map(gripOf);
      const [weight] = weights;
      weight.position.addVectors(left.center, right.center).multiplyScalar(.5);
      weight.quaternion.setFromUnitVectors(yAxis, left.axis.subVectors(left.center, right.center).normalize());
    } else if (weights.length) {
      weights.forEach((weight, index) => {
        const hand = gripOf(hands[index]);
        weight.position.copy(hand.center);
        weight.quaternion.setFromUnitVectors(yAxis, hand.axis);
      });
    }
  }

  return {
    duration: clip.duration,
    update,
    grip(side, target) {
      return target.copy(gripOf(hands[side === 'Left' ? 0 : 1]).center);
    },
    joint(name, target) {
      if (!joints.has(name)) joints.set(name, actor.getObjectByName(name));
      return joints.get(name).getWorldPosition(target);
    },
    dispose() {
      mixer.stopAllAction();
      mixer.uncacheRoot(actor);
      actor.removeFromParent();
    },
  };
}

function circle(radius, opacity) {
  const steps = 96;
  const points = Array.from({ length: steps }, (_, i) => {
    const theta = i / steps * Math.PI * 2;
    return new THREE.Vector3(Math.cos(theta) * radius, .003, Math.sin(theta) * radius);
  });
  return new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(points),
    new THREE.LineBasicMaterial({ color: '#d69676', opacity, transparent: true }),
  );
}

function makeMat(center) {
  const w = .86;
  const l = 2.31;
  const r = .066;
  const shape = new THREE.Shape()
    .moveTo(r, 0).lineTo(w - r, 0).quadraticCurveTo(w, 0, w, r)
    .lineTo(w, l - r).quadraticCurveTo(w, l, w - r, l)
    .lineTo(r, l).quadraticCurveTo(0, l, 0, l - r)
    .lineTo(0, r).quadraticCurveTo(0, 0, r, 0);
  const mat = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: .009, bevelEnabled: false, curveSegments: 7 }),
    new THREE.MeshStandardMaterial({ color: '#69504a', roughness: .97 }),
  );
  mat.rotation.x = -Math.PI / 2;
  mat.position.set(-w / 2, -.016, center + l / 2);
  return mat;
}

function addSupport(scene, equipment) {
  if (equipment !== 'bench' && equipment !== 'wall') return;
  const frame = new THREE.MeshStandardMaterial({ color: '#44342e', roughness: .86 });
  function box(width, height, depth, x, y, z, material = frame) {
    const object = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), material);
    object.position.set(x, y, z);
    scene.add(object);
  }

  if (equipment === 'wall') {
    box(1.16, 1.83, .075, 0, .916, -.418, new THREE.MeshStandardMaterial({ color: '#6b5045', roughness: .94 }));
    return;
  }

  const pad = new THREE.MeshStandardMaterial({ color: '#766056', roughness: .94 });
  box(.65, .07, .52, 0, .47, .995, pad);
  box(.52, .042, .41, 0, .42, .995);
  for (const x of [-.23, .23]) {
    for (const z of [.83, 1.15]) box(.055, .401, .055, x, .204, z);
  }
}

export function addStage(scene, matCenter, equipment) {
  const ambient = new THREE.HemisphereLight('#f5e8df', '#68514d', 1.45);
  const key = new THREE.DirectionalLight('#fff0de', 2.36);
  key.position.set(2.1, 4, 3.7);
  const rim = new THREE.DirectionalLight('#f9a27b', 1.65);
  rim.position.set(-1.8, 2.6, -3.0);
  const fill = new THREE.DirectionalLight('#c4d5ef', .8);
  fill.position.set(-3.8, 1.7, 3.0);
  scene.add(ambient, key, rim, fill);

  if (matCenter !== undefined) {
    scene.add(makeMat(matCenter));
  } else {
    scene.add(circle(.93, .51), circle(1.02, .18), circle(.80, .16));
    const ticks = [];
    for (let i = 0; i < 64; i++) {
      const angle = i / 64 * Math.PI * 2;
      const end = i % 8 === 0 ? 1.0 : .97;
      ticks.push(Math.cos(angle) * .94, .006, Math.sin(angle) * .94, Math.cos(angle) * end, .006, Math.sin(angle) * end);
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(ticks, 3));
    scene.add(new THREE.LineSegments(
      geometry,
      new THREE.LineBasicMaterial({ color: '#e2916c', transparent: true, opacity: .36 }),
    ));
  }

  addSupport(scene, equipment);

  const size = 64;
  const pixels = new Uint8Array(size * size * 4);
  for (let i = 0; i < size * size; i++) {
    const radius = Math.hypot((i % size - size / 2) / (size / 2), (Math.floor(i / size) - size / 2) / (size / 2));
    pixels[i * 4 + 3] = Math.round(195 * Math.max(0, 1 - radius) ** 1.65);
  }
  const map = new THREE.DataTexture(pixels, size, size);
  map.needsUpdate = true;
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(1.52, matCenter === undefined ? 1.36 : 2.06), new THREE.MeshBasicMaterial({
    map, transparent: true, depthWrite: false,
  }));
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(0, .002, matCenter ?? -.08);
  scene.add(shadow);
}
