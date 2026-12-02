const joint = (x, y, z) => [x, y, z];

export function poseFor(motion, phase, loaded) {
  const amount = (1 - Math.cos(phase * Math.PI * 2)) / 2;

  switch (motion) {
    case 'hinge': return hinge(amount);
    case 'lunge': return lunge(amount);
    case 'bridge': return bridge(amount);
    case 'pushup': return pushup(amount);
    case 'row': return row(amount);
    case 'press': return press(amount);
    case 'deadbug': return deadbug(phase);
    case 'plank': return plank();
    default: return squat(amount, loaded);
  }
}

function squat(t, loaded) {
  return {
    hips: joint(0, 1.31 - .49 * t, -.06 - .39 * t),
    chest: joint(0, 2.02 - .53 * t, .02 - .14 * t),
    sides: [-1, 1].map((s) => ({
      shoulder: joint(s * .34, 1.98 - .54 * t, .02 - .14 * t),
      elbow: loaded ? joint(s * .33, 1.51 - .48 * t, .19 - .08 * t) : joint(s * .31, 1.62 - .52 * t, .24 + .21 * t),
      hand: loaded ? joint(s * .13, 1.81 - .51 * t, .46 - .06 * t) : joint(s * .23, 1.79 - .53 * t, .54 + .20 * t),
      hip: joint(s * .20, 1.31 - .49 * t, -.06 - .39 * t),
      knee: joint(s * (.24 + .15 * t), .71 - .15 * t, .11 + .38 * t),
      ankle: joint(s * .39, .14, .05),
      toe: joint(s * .49, .085, .34),
    })),
  };
}

function hinge(t) {
  const a = t * 1.18;
  const y = 1.29 - t * .10;
  const z = -.08 - t * .38;
  const chest = joint(0, y + .7 * Math.cos(a), z + .7 * Math.sin(a));
  return {
    hips: joint(0, y, z), chest,
    sides: [-1, 1].map((s) => ({
      shoulder: joint(s * .35, chest[1] - .04, chest[2]),
      elbow: joint(s * .30, chest[1] - .37, chest[2] + .04),
      hand: joint(s * .33, chest[1] - .72, chest[2] + .07),
      hip: joint(s * .19, y, z),
      knee: joint(s * .23, .70 - .06 * t, .13 + .04 * t),
      ankle: joint(s * .23, .14, .03),
      toe: joint(s * .27, .08, .33),
    })),
  };
}

function lunge(t) {
  const y = 1.31 - .49 * t;
  const z = -.24 * t;
  return {
    hips: joint(0, y, z), chest: joint(0, y + .69, z + .14 * t),
    sides: [-1, 1].map((s) => {
      const back = s < 0;
      return {
        shoulder: joint(s * .35, y + .65, z + .12 * t),
        elbow: joint(s * .34, y + .21, z + .19 * t),
        hand: joint(s * .21, y + .47, z + .36),
        hip: joint(s * .18, y, z),
        knee: joint(s * .22, back ? .70 - .54 * t : .72 - .13 * t, back ? .09 - .58 * t : .15 + .28 * t),
        ankle: joint(s * .23, back ? .14 + .16 * t : .14, back ? .04 - .96 * t : .08),
        toe: joint(s * .25, .08, back ? .34 - 1.12 * t : .38),
      };
    }),
  };
}

function bridge(t) {
  return {
    hips: joint(0, .22 + .52 * t, .15 - .07 * t),
    chest: joint(0, .26, -.53),
    sides: [-1, 1].map((s) => ({
      shoulder: joint(s * .35, .20, -.52),
      elbow: joint(s * .45, .12, -.11),
      hand: joint(s * .46, .09, .24),
      hip: joint(s * .20, .22 + .52 * t, .15 - .07 * t),
      knee: joint(s * .28, .70, .67),
      ankle: joint(s * .28, .14, .86),
      toe: joint(s * .30, .08, 1.16),
    })),
  };
}

function pushup(t) {
  return {
    faceDown: true,
    hips: joint(0, .47 - .19 * t, -.28),
    chest: joint(0, .72 - .43 * t, .41 + .09 * t),
    sides: [-1, 1].map((s) => ({
      shoulder: joint(s * .34, .71 - .42 * t, .42 + .09 * t),
      elbow: joint(s * (.36 + .24 * t), .38 - .05 * t, .41 - .16 * t),
      hand: joint(s * .43, .085, .45),
      hip: joint(s * .19, .47 - .19 * t, -.28),
      knee: joint(s * .22, .13, -.85),
      ankle: joint(s * .25, .38, -1.29),
      toe: joint(s * .27, .30, -1.51),
    })),
  };
}

function row(t) {
  const pose = hinge(.86);
  pose.sides.forEach((side) => {
    const [sx, sy, sz] = side.shoulder;
    side.elbow = joint(sx * 1.1, sy - .36 + .32 * t, sz + .03 - .39 * t);
    side.hand = joint(sx, sy - .73 + .49 * t, sz + .09 - .34 * t);
  });
  return pose;
}

function press(t) {
  const pose = squat(0, true);
  pose.sides.forEach((side) => {
    const s = Math.sign(side.shoulder[0]);
    side.elbow = joint(s * (.64 - .16 * t), 1.86 + .43 * t, .09);
    side.hand = joint(s * (.62 - .24 * t), 2.18 + .46 * t, .12);
  });
  return pose;
}

function deadbug(phase) {
  return {
    hips: joint(0, .22, .19),
    chest: joint(0, .24, -.49),
    sides: [-1, 1].map((s) => {
      const reaching = s === (phase < .5 ? -1 : 1);
      const r = (1 - Math.cos(phase * Math.PI * 4)) / 2;
      const arm = reaching ? r : 0;
      const leg = reaching ? 0 : r;
      return {
        shoulder: joint(s * .34, .22, -.47),
        elbow: joint(s * .34, .61 - .22 * arm, -.49 - .31 * arm),
        hand: joint(s * .34, .94 - .58 * arm, -.53 - .67 * arm),
        hip: joint(s * .18, .22, .19),
        knee: joint(s * .24, .79 - .48 * leg, .36 + .42 * leg),
        ankle: joint(s * .22, .80 - .65 * leg, .94 + .42 * leg),
        toe: joint(s * .22, .92 - .68 * leg, 1.04 + .47 * leg),
      };
    }),
  };
}

function plank() {
  const pose = pushup(1);
  pose.hips = joint(0, .42, -.22);
  pose.chest = joint(0, .48, .46);
  pose.sides.forEach((side) => {
    const s = Math.sign(side.shoulder[0]);
    side.shoulder = joint(s * .34, .45, .43);
    side.elbow = joint(s * .34, .12, .42);
    side.hand = joint(s * .27, .08, .78);
    side.hip = joint(s * .19, .43, -.22);
    side.knee = joint(s * .22, .30, -.78);
    side.ankle = joint(s * .22, .17, -1.32);
    side.toe = joint(s * .22, .07, -1.52);
  });
  return pose;
}
