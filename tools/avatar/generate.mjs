// Run with Ara's tsx from a checkout of the revision listed in tools/avatar/README.md.
import { writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { exerciseClips } from './extra-clips.mjs';
import { machineClips } from './machine-clips.mjs';

const [assets, output] = process.argv.slice(2);
if (!assets || !output) throw new Error('Usage: tsx generate.mjs <Ara assets directory> <output.glb>');

const upstream = (path) => import(pathToFileURL(resolve(path)).href);
const [
  { nodeLibrary }, { buildHuman, textureFiles }, { DEFAULT_PARAMS }, { Animator },
  { FISTS, fingers, fist, side, track }, { mirrorSample }, { squat, plank, pushUp, dumbbellCurl }, { exportGLB },
] = await Promise.all([
  upstream('scripts/node-assets.ts'), upstream('src/core/human.ts'), upstream('src/core/params.ts'),
  upstream('src/core/anim/evaluate.ts'), upstream('src/core/anim/clips/helpers.ts'),
  upstream('src/core/anim/clips/mirror.ts'), upstream('src/core/anim/clips/fitness.ts'), upstream('src/export/glb.ts'),
]);

const planted = { Left: 1, Right: 1 };
const bounce = track([0, .08, .47, .57, .94, 1], [0, 0, 1, 1, 0, 0]);
const mix = (a, b, t) => a + (b - a) * t;
const both = (bones, name, angles) => side(bones, name, angles, angles);
const mirror = ([x, y, z]) => [-x, y, z];

function hand(pos, pole, dir, palm, space) {
  return { pos, pole, dir, palm, space };
}

function hands(left) {
  return {
    Left: left,
    Right: { ...left, pos: mirror(left.pos), pole: mirror(left.pole), dir: mirror(left.dir), palm: mirror(left.palm) },
  };
}

function clip(id, duration, sample) {
  return { id, name: id, duration, category: 'Fitness', loop: true, sample: (time) => sample(time / duration) };
}

function squatAt(depth, dumbbell) {
  const time = Math.acos(1 - 2 * .87 * depth) * squat.duration / (2 * Math.PI);
  const sample = squat.sample(time);
  if (!dumbbell) return sample;

  // The open palms support the upper head of a vertical dumbbell at the breastbone.
  fingers(sample.bones, 18);
  sample.ik = hands(hand([.091, -.145, .255], [.29, -1, -.11], [-.37, .44, .82], [-.42, .84, -.11]));
  return sample;
}

function hipHinge(depth, grip) {
  const pitch = 62 * depth;
  const thigh = 6 + pitch + 7 * depth;
  const shin = -8 - 11 * depth;
  const bones = { Spine: [5 * depth, 0, 0], Spine1: [3 * depth, 0, 0], Neck: [-9 * depth, 0, 0] };
  both(bones, 'UpLeg', [thigh, 0, 7]);
  both(bones, 'Leg', [shin, 0, 0]);
  both(bones, 'Foot', [pitch - thigh - shin, 0, 0]);
  const sample = { bones, root: { ground: true, pitch, z: -.275 * depth, lift: -.064 * depth }, plant: planted };
  if (grip) {
    fist(bones);
    sample.thumbs = FISTS;
    sample.ik = hands(hand([.23, .85 - .40 * depth, .145 + .025 * depth], [.35, -.18, -.75], [0, -1, .03], [-.8, .05, -.45], 'floor'));
  } else {
    // Hands stay at waist level while the hips travel backward.
    fingers(bones, 14);
    sample.ik = hands(hand([.19, -.51, .045], [.75, .02, -.55], [-.18, -.18, 1], [-1, .08, .15]));
  }
  return sample;
}

function reverseLunge(phase, variation) {
  const step = variation === 'split' ? 1 : track([0, .2, .48, .61, .81, 1], [0, 1, 1, 1, 1, 0])(phase);
  const depth = variation === 'split' ? phase : track([0, .21, .48, .58, .80, 1], [0, 0, 1, 1, 0, 0])(phase);
  const front = 48 * depth;
  const frontKnee = -78 * depth;
  const back = -28 * step + 11 * depth;
  const backKnee = -14 * step - 83 * depth;
  const bones = { Spine: [10 * depth, 0, 0], Neck: [-6 * depth, 0, 0] };
  side(bones, 'UpLeg', [front, 0, 5], [back, 0, 5]);
  side(bones, 'Leg', [frontKnee, 0, 0], [backKnee, 0, 0]);
  side(bones, 'Foot', [-(front + frontKnee), 0, 0], [34 * step + 9 * depth, 0, 0]);
  side(bones, 'ToeBase', [0, 0, 0], [43 * step + 17 * depth, 0, 0]);
  fingers(bones, 15);

  const sample = {
    bones,
    root: { ground: true, z: -.13 * step - .14 * depth, lift: -.15 * depth },
    plant: { Left: 1 },
    feet: { Right: { pos: [-.15, .17, -.74], pole: [.08, .45, 1], weight: step } },
    ik: hands(hand([.19, -.44, .015], [.8, -.1, -.55], [-.25, -.42, 1], [-1, 0, .15])),
  };
  if (variation === 'forward') {
    sample.root.z += .72 * step;
    sample.plant = { Right: 1 };
    sample.feet = { Left: { pos: [.16, .104, .71], pole: [.10, .16, 1], weight: step } };
  }
  return sample;
}

function bridge(depth) {
  const pitch = -90 - 34 * depth;
  const thigh = 51 + 11 * depth;
  const knee = -112 + 10 * depth;
  const bones = { Spine: [3 * depth, 0, 0], Spine1: [4 * depth, 0, 0], Neck: [8 + 12 * depth, 0, 0], Head: [7 * depth, 0, 0] };
  both(bones, 'UpLeg', [thigh, 0, 9]);
  both(bones, 'Leg', [knee, 0, 0]);
  both(bones, 'Foot', [pitch - thigh - knee, 0, 0]);
  fingers(bones, 5);

  return {
    bones,
    root: { pitch, drop: 1, y: .23 * depth, z: -.08 + .025 * depth, floor: true },
    feet: {
      Left: { pos: [.17, .105, .49], pole: [0, 1, .12] },
      Right: { pos: [-.17, .105, .49], pole: [0, 1, .12] },
    },
    ik: hands(hand([.225, .05, -.080], [.68, -.3, .21], [0, 0, 1], [0, -1, 0], 'floor')),
  };
}

function kneePushup(depth) {
  const pitch = 60 + 23 * depth;
  const bones = { Spine: [-3, 0, 0], Neck: [-10, 0, 0], Head: [-5, 0, 0] };
  both(bones, 'UpLeg', [1, 0, 4]);
  both(bones, 'Leg', [-79, 0, 0]);
  both(bones, 'Foot', [14, 0, 0]);
  fingers(bones, 6);

  return {
    bones,
    root: { drop: .75 + .225 * depth, pitch, z: .04 + .06 * depth, floor: true },
    ik: hands(hand([.235, .065, .49], [.68, .12, -.82], [0, 0, 1], [0, -1, 0], 'floor')),
  };
}

function row(depth) {
  const sample = hipHinge(.76, true);
  sample.root.lift = -.015;
  sample.ik = hands(hand([.248, .62 + .34 * depth, .145 - .30 * depth], [.37, .38, -1], [0, -1, .14], [-1, .03, -.05], 'floor'));
  return sample;
}

function press(depth) {
  const bones = { Spine: [0, 0, 0], Neck: [-2, 0, 0] };
  both(bones, 'UpLeg', [3, 0, 5]);
  both(bones, 'Leg', [-3, 0, 0]);
  fist(bones);
  return {
    bones,
    root: { ground: true },
    plant: planted,
    thumbs: FISTS,
    ik: hands(hand([mix(.32, .21, depth), mix(-.045, .45, depth), .075], [.7, -.70, -.22], [.06, .97 - .3 * depth, .22 + .5 * depth], [-1, .06, -.03])),
  };
}

function deadbug(phase) {
  const depth = bounce(phase);
  const bones = { Neck: [7, 0, 0], Head: [3, 0, 0] };
  side(bones, 'UpLeg', [83, 0, 6], [83 - 78 * depth, 0, 6]);
  side(bones, 'Leg', [-92, 0, 0], [-92 + 86 * depth, 0, 0]);
  side(bones, 'Foot', [-12, 0, 0], [-12 + 3 * depth, 0, 0]);
  fingers(bones, 7);
  const still = hand([.19, .68, -.46], [.26, .1, -.8], [0, 1, .02], [-1, .05, 0], 'floor');
  const angle = depth * (Math.PI / 2);
  const reaching = hand(
    [.19, .15 + .53 * Math.cos(angle), -.46 - .50 * Math.sin(angle)],
    [.34, .14, .10], [0, Math.cos(angle), -Math.sin(angle)], [-1, .03, .02], 'floor',
  );
  return {
    bones,
    root: { pitch: -90, drop: 1, z: .025, floor: true },
    ik: { Left: reaching, Right: hands(still).Right },
  };
}

function alternating(sample, phase) {
  return phase < .5 ? sample(2 * phase) : mirrorSample(sample(2 * phase - 1));
}

const exercises = [
  clip('goblet', 3.6, (p) => squatAt(bounce(p), true)),
  clip('squat', 3.6, (p) => squatAt(bounce(p), false)),
  clip('deadlift', 3.8, (p) => hipHinge(bounce(p), true)),
  clip('hinge', 3.8, (p) => hipHinge(bounce(p), false)),
  clip('lunge', 6.0, (p) => alternating(reverseLunge, p)),
  clip('bridge', 3.5, (p) => bridge(bounce(p))),
  clip('pushup', 3.3, (p) => kneePushup(bounce(p))),
  clip('row', 3.4, (p) => row(bounce(p))),
  clip('press', 3.5, (p) => press(bounce(p))),
  clip('deadbug', 7.0, (p) => alternating(deadbug, p)),
  clip('plank', 4, (p) => plank.sample(p * plank.duration)),
  ...exerciseClips({
    clip, bounce, alternating, track, mix, side, both, hand, hands, FISTS, fingers, fist,
    planted, pushUp, dumbbellCurl, bridge, reverseLunge, hipHinge, row, press,
  }),
  ...machineClips({ clip, bounce, mix, both, side, hands, hand, FISTS, fist, planted }),
];

const library = await nodeLibrary(resolve(assets));
const trainer = await buildHuman(library, {
  ...DEFAULT_PARAMS,
  name: 'NHIP Trainer',
  gender: 1, age: .48, weight: .46, muscle: .76, height: .62, proportions: .70,
  african: .02, asian: .89, caucasian: .09,
  eyes: 'blackbrown', hair: 'buzz', hairTint: '#1d1614', eyebrows: 'eyebrow003',
  facialHair: 'none', expression: 'neutral',
  outfit: 'none', top: 'singlet', bottom: 'resort_shorts',
  shoes: 'sneakers', accessories: [], carry: 'none', weapon: 'none', vehicle: 'none',
  garmentStyles: {
    singlet: { pattern: 'solid', color: '#dbd7c8', color2: '#a4a195' },
    resort_shorts: { pattern: 'solid', color: '#4d534d', color2: '#d8c2a4' },
    sneakers: { pattern: 'workwear', color: '#eee7db', color2: '#59534e' },
  },
  rig: 'game', restPose: 'A', detail: 'medium', faceShapes: false, speechShapes: false,
});

const animator = new Animator(trainer.rig, trainer.face);
const tracks = exercises.map((action) => ({ name: action.id, loop: true, ...animator.bake(action, 24) }));
const textures = await Promise.all(textureFiles(trainer.mesh).map(async (file) => [file, await library.texture(file, true)]));
await writeFile(output, exportGLB(trainer.mesh, trainer.params.name, new Map(textures), trainer.rig, tracks));
console.log(`Exported ${tracks.length} exercise clips for a ${(trainer.height * 100).toFixed(0)} cm trainer`);
