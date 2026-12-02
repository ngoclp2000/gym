export function machineClips({ clip, bounce, mix, both, side, hands, hand, FISTS, fist, planted }) {
  const floor = (position, pole, direction, palm) => hand(position, pole, direction, palm, 'floor');

  function seated(drop = .51, knee = -86) {
    const bones = { Spine: [-3, 0, 0], Head: [2, 0, 0] };
    both(bones, 'UpLeg', [87, 0, 6]);
    both(bones, 'Leg', [knee, 0, 0]);
    both(bones, 'Foot', [-(87 + knee), 0, 0]);
    fist(bones);
    return { bones, root: { drop }, thumbs: FISTS };
  }

  function standing(split = false) {
    const bones = {};
    if (split) {
      side(bones, 'UpLeg', [21, 0, 5], [-12, 0, 7]);
      side(bones, 'Leg', [-27, 0, 0], [-8, 0, 0]);
      side(bones, 'Foot', [6, 0, 0], [28, 0, 0]);
    } else {
      both(bones, 'UpLeg', [4, 0, 5]);
      both(bones, 'Leg', [-6, 0, 0]);
      both(bones, 'Foot', [2, 0, 0]);
    }
    fist(bones);
    return { bones, root: { ground: true }, plant: planted, thumbs: FISTS };
  }

  function withHands(pose, target) {
    return { ...pose, ik: hands(target) };
  }

  function stableLegs(pose) {
    pose.ik = hands(floor([.266, .62, .09], [.47, -.38, -.8], [0, -.14, 1], [0, -1, 0]));
    return pose;
  }

  function legPress(depth) {
    const sample = seated(.60, -72 + 52 * depth);
    sample.root = { drop: .60, z: -.08, pitch: -8 };
    both(sample.bones, 'UpLeg', [69 + 17 * depth, 0, 6]);
    both(sample.bones, 'Foot', [42 - 16 * depth, 0, 0]);
    sample.feet = Object.fromEntries(['Left', 'Right'].map((name, i) => [name, {
      pos: [i ? -.175 : .175, .54, .57 + .244 * depth],
      pole: [i ? -.11 : .11, .92, .05],
    }]));
    return stableLegs(sample);
  }

  const rep = (id, sample, duration = 3.35) => clip(id, duration, (phase) => sample(bounce(phase)));

  return [
    rep('machine_chest_press', (d) => withHands(seated(),
      floor([mix(.343, .293, d), .98, mix(.273, .636, d)], [.92, -.21, -.38], [0, .92, .20], [0, .08, 1]))),
    rep('cable_crossover', (d) => withHands(standing(true),
      floor([mix(.650, .041, d), mix(1.37, 1.20, d), mix(.075, .653, d)], [.95, -.48, -.32], [0, .61, .77], [-1, .02, .03]))),
    rep('lat_pulldown', (d) => withHands(seated(),
      floor([.385, mix(1.60, 1.024, d), mix(.17, .250, d)], [.92, -.20, -.43], [0, .99, .13], [0, 0, -1]))),
    rep('seated_cable_row', (d) => withHands(seated(.62, -31),
      floor([.121, mix(.681, .743, d), mix(.64, .241, d)], [.33, -.58, -.86], [0, .87, .22], [-1, .03, 0]))),
    rep('machine_shoulder_press', (d) => withHands(seated(),
      floor([mix(.321, .258, d), mix(1.12, 1.615, d), mix(.15, .207, d)], [.86, -.72, -.17], [0, .93, .27], [-1, .02, 0]))),
    rep('face_pull', (d) => withHands(standing(),
      floor([mix(.096, .278, d), mix(1.39, 1.59, d), mix(.60, .149, d)], [.87, -.20, -.73], [0, .79, .51], [-1, .03, 0]))),
    rep('triceps_pushdown', (d) => withHands(standing(),
      floor([mix(.145, .243, d), mix(1.17, .884, d), mix(.263, .132, d)], [.21, -.82, -.819], [0, mix(.18, -.83, d), .68], [-1, .03, 0]))),
    rep('leg_press', legPress, 3.65),
    rep('leg_extension', (d) => stableLegs(seated(.50, mix(-88, -12, d)))),
    rep('seated_leg_curl', (d) => stableLegs(seated(.50, mix(-15, -112, d)))),
  ];
}
