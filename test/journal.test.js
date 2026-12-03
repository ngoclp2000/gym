import assert from 'node:assert/strict';
import test from 'node:test';
import { emptyData, logSet, makeBackup, mergeBackup, normalizeData, parseSet, readBackup, undoSet } from '../src/journal.js';

const day = '2026-12-03';
const record = { id: 'one', name: 'Test', date: day, sets: 2 };
const goblet = { id: 'goblet', reps: 12, sets: 2 };
const timed = { id: 'side_plank', seconds: 10, sets: 1 };
const active = {
  id: 'active', workout: { name: 'Test', minutes: 4, rest: 45, exercises: [goblet, timed] },
  done: [0, 0], restUntil: 0, holdUntil: 0, holdSide: 0,
};

test('accepts previous backups without detailed logs; exported backups round trip', () => {
  const before = { ...emptyData, history: [record], session: active, today: { date: day, exercises: [goblet] } };
  assert.deepEqual(readBackup(JSON.stringify(before)), before);
  const after = { ...before, session: logSet(active, 0, 0, { kg: 12.5, reps: 8 }, 5000) };
  assert.deepEqual(readBackup(makeBackup(after)), after);
});

test('invalid local state does not crash valid history, unsupported or malformed files cannot import', () => {
  const broken = { ...emptyData, preferences: { equipment: '__proto__' }, history: [record, { ...record, date: '2026-02-31' }], session: { ...active, done: [9, 0] } };
  assert.deepEqual(normalizeData(broken), { ...emptyData, history: [record] });
  assert.throws(() => readBackup(makeBackup(broken)), /không hợp lệ/);
  assert.throws(() => readBackup('{"format":"nhip-gym","version":2}'), /không được hỗ trợ/);
  assert.throws(() => readBackup('{"history":[]}'), /Không phải/);
  assert.throws(() => readBackup(makeBackup({ ...emptyData, session: { ...active, done: [1, 1] } })), /không hợp lệ/);
  assert.throws(() => readBackup(makeBackup({ ...emptyData, history: [record, record] })), /không hợp lệ/);
});

test('merging keeps local duplicate and active session, adds absent history and loads incoming preferences', () => {
  const current = { ...emptyData, history: [record], session: active, today: { date: day, exercises: [] } };
  const incoming = { ...emptyData, preferences: { ...emptyData.preferences, days: 5 },
    history: [{ ...record, name: 'Incoming' }, { ...record, id: 'older', date: '2026-11-30' }],
    today: { date: day, exercises: [goblet] }, session: { ...active, id: 'incoming' } };
  const result = mergeBackup(current, incoming, day);
  assert.deepEqual(result.history, [incoming.history[1], record]);
  assert.equal(result.preferences.days, 5);
  assert.equal(result.today, current.today);
  assert.equal(result.session, active);
  assert.deepEqual(mergeBackup(result, incoming, day), result);
});

test('actual reps and weight validate bounds and Vietnamese decimals', () => {
  assert.deepEqual(parseSet(goblet, ' 8 ', '12,50'), { reps: 8, kg: 12.5 });
  assert.deepEqual(parseSet(timed, '', ''), { seconds: 10, kg: null });
  assert.deepEqual(parseSet(goblet, '1', '0'), { reps: 1, kg: 0 });
  for (const input of ['', '0', '1.5', '1e1', '1000']) assert.throws(() => parseSet(goblet, input, ''));
  for (const input of ['-1', '12.555', 'Infinity', '1000.01']) assert.throws(() => parseSet(goblet, '4', input));
});

test('set transitions reject double submission, enforce rest and both sides, support undo across exercises', () => {
  const metrics = parseSet(goblet, '8', '12.5');
  const first = logSet(active, 0, 0, metrics, 100);
  assert.deepEqual(first.done, [1, 0]);
  assert.equal(first.restUntil, 45100);
  assert.equal(logSet(first, 0, 0, metrics, 45101), first);
  assert.equal(logSet(first, 0, 1, metrics, 1000), first);
  const second = logSet(first, 0, 1, metrics, 45100);
  assert.equal(logSet(second, 1, 0, { seconds: 10 }, 100000), second);
  const left = { ...second, holdUntil: 90000, holdSide: 0 };
  assert.equal(logSet(left, 1, 0, { seconds: 10 }, 100000), left);
  const right = { ...left, holdSide: 1 };
  assert.equal(logSet(right, 1, 0, { seconds: 10 }, 89999), right);
  const final = logSet(right, 1, 0, { seconds: 10 }, 100000);
  assert.deepEqual(final.done, [2, 1]);
  assert.equal(final.restUntil, 0);
  assert.deepEqual(final.logs[2], { exerciseId: 'side_plank', set: 1, seconds: 10 });
  const reverted = undoSet(final);
  assert.deepEqual(reverted.done, [2, 0]);
  assert.equal(reverted.logs.length, 2);
  assert.equal(reverted.holdUntil, 0);
  assert.deepEqual(undoSet(first).done, [0, 0]);
});
