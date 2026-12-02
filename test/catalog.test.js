import assert from 'node:assert/strict';
import { test } from 'node:test';
import { exercises, filterExercises, gear, groups } from '../src/exercises.js';
import { defaults, doseFor, planFor, workoutForToday, workoutTitle } from '../src/training.js';

test('all exercises are grouped, searchable, and have a dose and a training reference', () => {
  assert.equal(groups.length, 7);
  assert.ok(Object.keys(exercises).length >= 40);
  for (const group of groups) {
    assert.ok(Object.values(exercises).filter((exercise) => exercise.group === group).length >= 5, group);
  }
  for (const [id, exercise] of Object.entries(exercises)) {
    assert.ok(exercise.reps > 0 || exercise.seconds > 0, id);
    assert.match(exercise.source.url, /^https:\/\//, id);
  }
  assert.deepEqual(filterExercises('dang ta ngang vai', gear.dumbbell).map(({ id }) => id), ['lateral_raise']);
  assert.ok(filterExercises('hammer curl', '').some(({ id }) => id === 'hammer_curl'));
  assert.deepEqual(filterExercises('incline push up', gear.bench).map(({ id }) => id), ['incline_pushup']);
});

test('today uses the selected order and doses, and expires at the next local date', () => {
  const [suggested] = planFor(defaults);
  const first = { ...doseFor('side_plank', defaults), sets: 2, seconds: 20 };
  const second = { ...doseFor('floor_press', defaults), sets: 3, reps: 12 };
  const selection = { date: '2026-12-02', exercises: [first, second] };
  const today = workoutForToday(selection, suggested, '2026-12-02');
  assert.equal(workoutTitle(today), 'Buổi tự chọn');
  assert.deepEqual(today.exercises, [first, second]);
  assert.equal(today.minutes, Math.ceil((2 * 20 * 2 + 3 * 12 * 3 + 4 * 45) / 60));
  assert.equal(workoutForToday({ ...selection, exercises: [] }, suggested, '2026-12-02').exercises.length, 0);
  assert.equal(workoutForToday(selection, suggested, '2026-12-03'), suggested);
});

test('machine and cable exercises are filterable and the gym preference recommends them', () => {
  const [machines, cables] = [gear.machine, gear.cable].map((equipment) => filterExercises('', equipment));
  assert.equal(machines.length, 5);
  assert.equal(cables.length, 5);
  assert.deepEqual(filterExercises('lat pulldown', gear.cable).map(({ id }) => id), ['lat_pulldown']);
  assert.deepEqual(filterExercises('lat pulldown', gear.machine), []);
  const plan = planFor({ ...defaults, equipment: 'gym', days: 5 });
  for (const workout of plan) {
    assert.ok(workout.exercises.some(({ id }) => [gear.machine, gear.cable].includes(exercises[id].equipment)));
  }
});
