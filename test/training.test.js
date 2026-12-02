import assert from 'node:assert/strict';
import { test } from 'node:test';
import { dateFromKey, dateKey, defaults, exercises, findNextSet, planFor, recommendedWorkout, streakFor, weekFor } from '../src/training.js';

test('the suggested plan uses the selected equipment, available time and days', () => {
  const plan = planFor({ ...defaults, equipment: 'bodyweight', days: 5, minutes: 15, goal: 'endurance' });
  assert.equal(plan.length, 5);
  assert.equal(new Set(plan.map((workout) => workout.weekday)).size, 5);
  for (const workout of plan) {
    assert.equal(workout.rest, 30);
    assert.equal(workout.exercises.length, 3);
    for (const item of workout.exercises) {
      assert.equal(item.sets, 2);
      assert.equal(exercises[item.id].equipment, 'Không dụng cụ');
      assert.ok(item.reps > 0 || item.seconds > 0);
    }
  }
});

test('streaks count distinct local dates, carry over year ends and survive until the end of today', () => {
  const records = ['2025-12-29', '2025-12-30', '2025-12-31', '2025-12-31', '2026-01-01'].map((date) => ({ date }));
  assert.deepEqual(streakFor(records, dateFromKey('2026-01-02')), { current: 4, best: 4 });
  assert.deepEqual(streakFor(records, dateFromKey('2026-01-03')), { current: 0, best: 4 });
  assert.equal(dateKey(weekFor(dateFromKey('2026-01-04'))[0]), '2025-12-29');
});

test('workouts advance within the current week and skip fully completed exercises', () => {
  const plan = planFor(defaults);
  const history = [{ date: '2026-10-05', code: 'A' }, { date: '2026-10-04', code: 'B' }];
  assert.equal(recommendedWorkout(plan, history, dateFromKey('2026-10-07')).code, 'B');
  assert.equal(recommendedWorkout(plan, history, dateFromKey('2026-10-12')).code, 'A');
  assert.equal(findNextSet(plan[0], [3, 2, 0, 0]), 1);
  assert.equal(findNextSet(plan[0], [3, 3, 3, 3]), -1);
});
