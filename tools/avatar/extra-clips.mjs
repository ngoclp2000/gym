// Additional exercise keyframes for the shared Ara rig. Positions use metres at 1.8 m height.
export function exerciseClips({
  clip, bounce, alternating, track, mix, side, both, hand, hands, FISTS, fingers, fist,
  planted, pushUp, dumbbellCurl, bridge, reverseLunge, hipHinge, row, press,
}) {
  const floorHand = (position, pole, direction, palm) => hand(position, pole, direction, palm, 'floor');
  const legTarget = (x, y, z) => ({ pos: [x, y, z], pole: [0, .25, 1] });

  function upperBodyStanding() {
    const bones = {};
    both(bones, 'UpLeg', [4, 0, 6]);
    both(bones, 'Leg', [-5, 0, 0]);
    both(bones, 'Foot', [1, 0, 0]);
    fist(bones);
    return { bones, root: { ground: true }, plant: planted, thumbs: FISTS };
  }

  function push(depth, mode) {
    const time = Math.acos(1 - 2 * .92 * depth) * pushUp.duration / (2 * Math.PI);
    const sample = pushUp.sample(time);
    if (mode === 'close') {
      sample.ik = hands(floorHand([.125, .065, .90], [.24, .1, -1], [0, 0, 1], [0, -1, 0]));
    }
    if (mode === 'incline') {
      sample.root = { drop: .47 + .14 * depth, pitch: 57 + 10 * depth, z: .24 + .10 * depth, floor: true };
      sample.ik = hands(floorHand([.225, .535, .895], [.54, .12, -.90], [0, 0, 1], [0, -1, 0]));
    }
    return sample;
  }

  function pike(depth) {
    const bones = { Neck: [-7, 0, 0], Head: [-3, 0, 0] };
    const pitch = 130 + 12 * depth;
    both(bones, 'UpLeg', [pitch - 25, 0, 7]);
    both(bones, 'Leg', [-8, 0, 0]);
    both(bones, 'Foot', [15, 0, 0]);
    fingers(bones, 5);
    return {
      bones,
      root: { pitch, drop: .20 + .04 * depth, z: -.015, floor: true },
      feet: { Left: legTarget(.14, .104, -.48), Right: legTarget(-.14, .104, -.48) },
      ik: hands(floorHand([.235, .065, .54], [.5, .06, -.85], [0, 0, 1], [0, -1, 0])),
    };
  }

  function upperBodySupine() {
    const sample = bridge(0);
    fist(sample.bones);
    sample.thumbs = FISTS;
    return sample;
  }

  function horizontalPress(depth, close) {
    const sample = upperBodySupine();
    const x = close ? .089 : mix(.218, .337, depth);
    sample.ik = hands(floorHand([x, mix(.665, .27, depth), -.465], close ? [.3, -.85, .44] : [1, -.84, .12], [0, 1, .10], close ? [-1, .02, 0] : [0, .08, .99]));
    return sample;
  }

  function floorFly(depth) {
    const sample = upperBodySupine();
    const angle = depth * Math.PI / 2;
    sample.ik = hands(floorHand(
      [.13 + .45 * Math.sin(angle), .17 + .48 * Math.cos(angle), -.49],
      [.45, -.72, .22],
      [Math.sin(angle), .94 * Math.cos(angle), .12],
      [-Math.cos(angle), Math.sin(angle), 0],
    ));
    return sample;
  }

  function pullover(depth) {
    const sample = upperBodySupine();
    const angle = depth * 1.46;
    sample.ik = hands(floorHand([.08, .13 + .54 * Math.cos(angle), -.46 - .53 * Math.sin(angle)],
      [.48, -.2, -.15], [0, Math.cos(angle), -Math.sin(angle)], [-1, .02, .02]));
    return sample;
  }

  function singleRow(depth) {
    const sample = row(depth);
    sample.ik.Right = floorHand([-.20, .63, -.01], [-.52, -.1, -.8], [-.10, -.30, 1], [0, -1, 0]);
    return sample;
  }

  function reverseFly(depth) {
    const sample = row(0);
    const angle = depth * 1.39;
    sample.ik = hands(floorHand(
      [.23 + .45 * Math.sin(angle), 1.14 - .52 * Math.cos(angle), .14 - .13 * Math.sin(angle)],
      [.61, -.54, -.17], [Math.sin(angle), -Math.cos(angle), .06], [-Math.cos(angle), -Math.sin(angle), .02],
    ));
    return sample;
  }

  function proneW(depth) {
    const bones = { Spine: [-3, 0, 0], Neck: [-7, 0, 0], Head: [-5, 0, 0] };
    both(bones, 'Leg', [-1, 0, 0]);
    both(bones, 'Foot', [20, 0, 0]);
    fingers(bones, 12);
    return {
      bones, root: { drop: 1, pitch: 90, z: -.25, floor: true },
      ik: hands(floorHand([.36, .073 + .125 * depth, .48], [.95, -.22, -.42], [.24, .18, 1], [0, -1, 0])),
    };
  }

  function shrug(depth) {
    const sample = upperBodyStanding();
    both(sample.bones, 'Shoulder', [0, 0, 15 * depth]);
    sample.ik = hands(floorHand([.258, .827 + .047 * depth, .035], [.54, .2, -.9], [0, -1, .01], [-1, .01, 0]));
    return sample;
  }

  function standingRaise(depth, front) {
    const sample = upperBodyStanding();
    const angle = depth * 1.38;
    const away = Math.sin(angle);
    sample.ik = hands(floorHand(
      [front ? .229 : .235 + .49 * away, 1.424 - .591 * Math.cos(angle), front ? .10 + .485 * away : .055 + .07 * away],
      [.40, -.55, -.18],
      [front ? 0 : away, -.98 * Math.cos(angle), front ? away : .08],
      front ? [0, -away, -Math.cos(angle)] : [-Math.cos(angle), -away, .02],
    ));
    return sample;
  }

  function arnold(depth) {
    const sample = press(depth);
    const rotation = Math.min(1, depth * 2.6);
    sample.ik = hands(hand([mix(.136, .228, depth), mix(-.09, .45, depth), mix(.245, .088, depth)],
      [mix(.24, .72, rotation), -.91, mix(.25, -.22, rotation)], [.07, .98 - .34 * depth, .18 + .49 * depth], [-.84 * rotation, .03, -1 + rotation]));
    return sample;
  }

  function hammer(depth) {
    const sample = upperBodyStanding();
    const angle = depth * 2.27;
    sample.ik = hands(hand([.244, -.38 - .252 * Math.cos(angle), .035 + .258 * Math.sin(angle)],
      [.15, -.74, -.6], [0, -Math.cos(angle), Math.sin(angle)], [-1, .02, 0]));
    return sample;
  }

  function kickback(depth) {
    const sample = row(0);
    sample.ik = hands(floorHand([.252, mix(.907, 1.13, depth), mix(-.020, -.457, depth)],
      [.39, .45, -.88], [0, mix(-1, -.21, depth), mix(0, -.98, depth)], [-1, 0, 0]));
    return sample;
  }

  function overheadExtension(depth) {
    const sample = upperBodyStanding();
    const angle = depth * 1.54;
    sample.ik = hands(hand([.084, .21 + .27 * Math.cos(angle), .08 - .325 * Math.sin(angle)],
      [.33, .77, .52], [0, Math.cos(angle), -Math.sin(angle)], [-1, .04, .03]));
    return sample;
  }

  function lyingExtension(depth) {
    const sample = upperBodySupine();
    const angle = depth * 1.62;
    sample.ik = hands(floorHand([.206, .412 + .246 * Math.cos(angle), -.51 - .24 * Math.sin(angle)],
      [.37, .9, .35], [0, Math.cos(angle), -Math.sin(angle)], [-1, .04, .02]));
    return sample;
  }

  function sideLunge(phase) {
    const step = track([0, .20, .50, .62, .81, 1], [0, 1, 1, 1, 1, 0])(phase);
    const depth = bounce(phase);
    const bones = { Spine: [15 * depth, 0, 0], Neck: [-9 * depth, 0, 0] };
    side(bones, 'UpLeg', [54 * depth, 0, 24 * step], [6 * depth, 0, 13 * step]);
    side(bones, 'Leg', [-78 * depth, 0, 0], [-9 * depth, 0, 0]);
    side(bones, 'Foot', [24 * depth, 0, 0], [3 * depth, 0, 0]);
    fingers(bones, 13);
    return {
      bones,
      root: { ground: true, x: .33 * depth + .055 * step, z: -.14 * depth, lift: -.185 * depth },
      plant: { Right: 1 },
      feet: { Left: { ...legTarget(.665, .104, .024), weight: step } },
      ik: hands(hand([.10, -.19, .19], [.48, -.87, -.36], [-.35, .23, .91], [-1, .1, 0])),
    };
  }

  function calfRaise(depth) {
    const bones = {};
    both(bones, 'UpLeg', [2, 0, 6]);
    both(bones, 'Leg', [-3, 0, 0]);
    both(bones, 'Foot', [-39 * depth, 0, 0]);
    both(bones, 'ToeBase', [42 * depth, 0, 0]);
    return { bones, root: { ground: true, z: .048 * depth } };
  }

  function wallSit() {
    const bones = {};
    both(bones, 'UpLeg', [84, 0, 10]);
    both(bones, 'Leg', [-96, 0, 0]);
    both(bones, 'Foot', [12, 0, 0]);
    return {
      bones,
      root: { drop: .51, z: -.25 },
      feet: { Left: legTarget(.17, .105, .29), Right: legTarget(-.17, .105, .29) },
      ik: hands(floorHand([.18, .54, .05], [.65, .08, -.8], [0, -.1, 1], [0, -1, 0])),
    };
  }

  function singleBridge(depth) {
    const sample = bridge(depth);
    delete sample.feet.Right;
    sample.bones.RightUpLeg = [101 + 10 * depth, 0, 6];
    sample.bones.RightLeg = [-76, 0, 0];
    sample.bones.RightFoot = [-19, 0, 0];
    return sample;
  }

  function sideLeg(depth) {
    const bones = {};
    side(bones, 'UpLeg', [2, 0, 1], [3, 0, 29 * depth]);
    both(bones, 'Leg', [-3, 0, 0]);
    both(bones, 'Foot', [0, 0, 0]);
    return {
      bones, root: { yaw: 90, roll: 90, drop: 1, y: .026, z: .035, floor: true },
      ik: {
        Left: floorHand([.025, .096, -.58], [.5, -.87, -.57], [0, 0, -1], [0, 1, 0]),
        Right: floorHand([.15, .235, -.12], [-.42, .5, -.85], [1, 0, .32], [0, -1, 0]),
      },
    };
  }

  function quadruped(depth, reach) {
    const bones = { Spine: [-6, 0, 0], Neck: [-4, 0, 0], Head: [-9, 0, 0] };
    side(bones, 'UpLeg', [87, 0, 6], [mix(87, reach ? -.7 : -11, depth), 0, 6]);
    side(bones, 'Leg', [-89, 0, 0], [reach ? mix(-89, -4, depth) : -89, 0, 0]);
    both(bones, 'Foot', [16, 0, 0]);
    fingers(bones, 7);
    const grounded = hands(floorHand([.208, .061, .47], [.34, .08, -.68], [0, 0, 1], [0, -1, 0]));
    if (reach) grounded.Left = floorHand([.195, mix(.061, .421, depth), mix(.47, .995, depth)],
      [.31, -.55, -.23], [0, .15 * depth, 1], [0, -1, 0]);
    return { bones, root: { pitch: 91, drop: .63, z: -.025, floor: true }, ik: grounded };
  }

  function singleRdl(depth) {
    const sample = hipHinge(.83 * depth, false);
    const pitch = sample.root.pitch;
    sample.root.x = .11 * depth;
    sample.root.z = -.13 * depth;
    sample.root.lift = -.045 * depth;
    sample.plant = { Left: 1 };
    sample.bones.RightUpLeg = [4 - 13 * depth, 0, -3];
    sample.bones.RightLeg = [-7 - 9 * depth, 0, 0];
    sample.bones.RightFoot = [pitch * .08, 0, 0];
    sample.ik = hands(hand([.213, -.55, .21 * depth + .035], [.28, -.20, -.85], [0, -1, .08], [-1, .02, 0]));
    return sample;
  }

  function sidePlank() {
    const bones = { Neck: [-4, 0, 0], Head: [-3, 0, 0] };
    both(bones, 'UpLeg', [1, 0, 1]);
    both(bones, 'Leg', [-2, 0, 0]);
    return {
      bones, root: { yaw: 90, roll: 76, drop: .72, z: .01 },
      feet: {
        Left: legTarget(.018, .057, .815),
        Right: legTarget(.025, .144, .842),
      },
      ik: {
        Left: floorHand([.25, .071, -.535], [-.46, -1, -.12], [1, .01, 0], [0, -1, 0]),
        Right: floorHand([.09, .37, -.16], [-.65, .60, -.72], [0, -.4, 1], [0, -1, 0]),
      },
    };
  }

  function crunch(depth) {
    const sample = bridge(0);
    sample.bones.Spine = [9 * depth, 0, 0];
    sample.bones.Spine1 = [16 * depth, 0, 0];
    sample.bones.Spine2 = [23 * depth, 0, 0];
    sample.bones.Neck = [8 + 3 * depth, 0, 0];
    sample.ik = hands(hand([.106, -.24, .155], [.78, -.70, -.24], [-.54, .16, .72], [-.2, -.08, -1]));
    return sample;
  }

  function reverseCrunch(depth) {
    const sample = bridge(0);
    sample.root = { pitch: -90 - 13 * depth, drop: 1, y: .095 * depth, z: -.05, floor: true };
    sample.bones.Spine = [4 * depth, 0, 0];
    sample.bones.Spine1 = [5 * depth, 0, 0];
    both(sample.bones, 'UpLeg', [91 + 32 * depth, 0, 6]);
    both(sample.bones, 'Leg', [-91 - 8 * depth, 0, 0]);
    both(sample.bones, 'Foot', [-9, 0, 0]);
    delete sample.feet;
    return sample;
  }

  function climber(phase) {
    const drive = bounce(phase);
    const sample = pushUp.sample(0);
    sample.root = { ...sample.root, floor: false, reach: false };
    sample.bones.LeftUpLeg = [134 * drive, 0, 3];
    sample.bones.LeftLeg = [-2 - 123 * drive, 0, 0];
    sample.bones.LeftFoot = [52 - 47 * drive, 0, 0];
    sample.feet = {
      Left: { ...legTarget(.124, .19, .43), weight: drive },
      Right: legTarget(-.236, .093, -.409),
    };
    return sample;
  }

  const rep = (id, duration, sample) => clip(id, duration, (phase) => sample(bounce(phase)));
  const alternate = (id, duration, sample) => clip(id, duration, (phase) => alternating(sample, phase));

  return [
    rep('full_pushup', 3.15, (d) => push(d, 'regular')),
    rep('incline_pushup', 3.20, (d) => push(d, 'incline')),
    rep('floor_press', 3.25, (d) => horizontalPress(d, false)),
    rep('floor_fly', 3.5, floorFly),
    rep('squeeze_press', 3.25, (d) => horizontalPress(d, true)),
    rep('one_arm_row', 3.2, singleRow),
    rep('reverse_fly', 3.25, reverseFly),
    rep('pullover', 3.5, pullover),
    rep('prone_w', 3.2, proneW),
    rep('shrug', 2.8, shrug),
    rep('lateral_raise', 3.3, (d) => standingRaise(d, false)),
    rep('front_raise', 3.3, (d) => standingRaise(d, true)),
    rep('arnold_press', 3.45, arnold),
    rep('pike_pushup', 3.3, pike),
    clip('curl', 3.2, (p) => dumbbellCurl.sample(p * dumbbellCurl.duration)),
    rep('hammer_curl', 3.15, hammer),
    rep('kickback', 3.3, kickback),
    rep('overhead_extension', 3.35, overheadExtension),
    rep('lying_extension', 3.3, lyingExtension),
    rep('close_pushup', 3.2, (d) => push(d, 'close')),
    alternate('forward_lunge', 6.1, (p) => reverseLunge(p, 'forward')),
    rep('split_squat', 3.3, (d) => reverseLunge(d, 'split')),
    alternate('lateral_lunge', 6.2, sideLunge),
    rep('calf_raise', 3.0, calfRaise),
    clip('wall_sit', 1, wallSit),
    rep('single_bridge', 3.3, singleBridge),
    rep('side_leg_raise', 3.2, sideLeg),
    rep('donkey_kick', 3.3, (d) => quadruped(d, false)),
    rep('single_rdl', 3.5, singleRdl),
    clip('side_plank', 1, sidePlank),
    alternate('bird_dog', 6.4, (p) => quadruped(bounce(p), true)),
    rep('crunch', 3.1, crunch),
    rep('reverse_crunch', 3.1, reverseCrunch),
    alternate('mountain_climber', 3.2, climber),
  ];
}
