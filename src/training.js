import { exercises } from './exercises.js';
export { exercises } from './exercises.js';

export const defaults = {
  goal: 'muscle', level: 'beginner', equipment: 'dumbbells', days: 3, minutes: 30,
};

export const goalLabels = {
  muscle: 'Tăng cơ', strength: 'Tăng sức mạnh', endurance: 'Tăng sức bền',
};

const templates = {
  gym: [
    ['Thân dưới', ['leg_press', 'seated_leg_curl', 'leg_extension', 'calf_raise', 'plank']],
    ['Thân trên', ['machine_chest_press', 'lat_pulldown', 'machine_shoulder_press', 'seated_cable_row', 'triceps_pushdown']],
    ['Toàn thân', ['leg_press', 'seated_cable_row', 'machine_chest_press', 'face_pull', 'deadbug']],
    ['Thân dưới & cơ lõi', ['leg_extension', 'seated_leg_curl', 'leg_press', 'bird_dog', 'side_plank']],
    ['Thân trên & cơ lõi', ['lat_pulldown', 'cable_crossover', 'face_pull', 'triceps_pushdown', 'reverse_crunch']],
  ],
  dumbbells: [
    ['Thân dưới', ['goblet', 'deadlift', 'lunge', 'bridge', 'plank']],
    ['Thân trên', ['row', 'floor_press', 'press', 'hammer_curl', 'deadbug']],
    ['Toàn thân', ['goblet', 'front_raise', 'one_arm_row', 'bird_dog', 'bridge']],
    ['Thân dưới & cơ lõi', ['deadlift', 'forward_lunge', 'single_bridge', 'calf_raise', 'side_plank']],
    ['Thân trên & cơ lõi', ['press', 'reverse_fly', 'squeeze_press', 'kickback', 'reverse_crunch']],
  ],
  bodyweight: [
    ['Thân dưới', ['squat', 'hinge', 'lunge', 'bridge', 'plank']],
    ['Thân trên & cơ lõi', ['pushup', 'prone_w', 'bird_dog', 'plank', 'reverse_crunch']],
    ['Toàn thân', ['squat', 'full_pushup', 'lateral_lunge', 'deadbug', 'bridge']],
    ['Thân dưới & cơ lõi', ['hinge', 'split_squat', 'donkey_kick', 'calf_raise', 'side_plank']],
    ['Toàn thân', ['close_pushup', 'squat', 'single_bridge', 'prone_w', 'mountain_climber']],
  ],
};

const schedule = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 5], 5: [0, 1, 2, 4, 5] };

export function doseFor(id, preferences) {
  const { goal, level, minutes } = preferences;
  const { reps, seconds } = exercises[id];
  const experienced = level === 'experienced';
  const sets = minutes === 15 ? 2 : minutes === 45 && experienced ? 4 : 3;

  return seconds ? {
    id, sets, seconds: seconds + (goal === 'endurance' ? 10 : 0) + (experienced ? 10 : 0),
  } : {
    id, sets, reps: Math.max(6, reps + (goal === 'strength' ? -4 : goal === 'endurance' ? 4 : 0) + (experienced ? 2 : 0)),
  };
}

export function planFor(preferences) {
  const { goal, equipment, days, minutes } = preferences;
  const count = minutes === 15 ? 3 : minutes === 30 ? 4 : 5;
  const rest = goal === 'strength' ? 75 : goal === 'endurance' ? 30 : 45;

  return templates[equipment].slice(0, days).map(([name, ids], index) => ({
    code: 'ABCDE'[index], name, minutes, rest, weekday: schedule[days][index],
    exercises: ids.slice(0, count).map((id) => doseFor(id, preferences)),
  }));
}

export function workoutTitle({ code, name }) {
  return code ? `Buổi ${code} · ${name}` : name;
}

export function workoutForToday(selection, suggested, day) {
  if (selection?.date !== day) return suggested;
  const { rest } = suggested;
  const items = selection.exercises;
  const sets = items.reduce((sum, item) => sum + item.sets, 0);
  const work = items.reduce((sum, item) => {
    const sides = exercises[item.id].perSide ? 2 : 1;
    return sum + item.sets * (item.seconds ?? item.reps * 3) * sides;
  }, 0);

  return {
    name: 'Buổi tự chọn', rest, exercises: items,
    minutes: Math.ceil((work + Math.max(0, sets - 1) * rest) / 60),
  };
}

export function dateKey(date = new Date()) {
  return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
}

export function dateFromKey(key) {
  return new Date(key + 'T12:00:00');
}

export function offsetDay(date, count) {
  const next = new Date(date);
  next.setDate(next.getDate() + count);
  return next;
}

export function weekFor(date) {
  const monday = offsetDay(date, -((date.getDay() + 6) % 7));
  return Array.from({ length: 7 }, (_, index) => offsetDay(monday, index));
}

export function streakFor(records, now) {
  const days = new Set(records.map((record) => record.date));
  let date = days.has(dateKey(now)) ? now : offsetDay(now, -1);
  let current = 0;
  while (days.has(dateKey(date))) {
    current++;
    date = offsetDay(date, -1);
  }

  let best = 0;
  let chain = 0;
  let last;
  for (const day of [...days].sort()) {
    chain = last && dateKey(offsetDay(dateFromKey(last), 1)) === day ? chain + 1 : 1;
    best = Math.max(best, chain);
    last = day;
  }
  return { current, best };
}

export function recommendedWorkout(plan, history, now) {
  const [monday] = weekFor(now);
  const key = dateKey(monday);
  const trained = new Set(history.filter((record) => record.date >= key && record.date <= dateKey(now)).map((record) => record.code));
  return plan.find((workout) => !trained.has(workout.code)) || plan[0];
}

export function findNextSet(workout, completed) {
  return workout.exercises.findIndex((item, index) => completed[index] < item.sets);
}
