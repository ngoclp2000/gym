import { dateFromKey, dateKey, defaults, exercises, findNextSet, goalLabels } from './training.js';

export const storageKey = 'nhip-workout-v1';
export const emptyData = { preferences: defaults, history: [], session: null, today: null };
const plain = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const int = (n, min, max) => Number.isInteger(n) && n >= min && n <= max;
const text = (s) => typeof s === 'string' && s.trim().length > 0 && s.length <= 160;
const known = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);
const validDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && dateKey(dateFromKey(s)) === s;
const validCode = (s) => s == null || ['A','B','C','D','E'].includes(s);
const validKg = (n) => typeof n === 'number' && Number.isFinite(n) && n >= 0 && n <= 1000;
const optionalKg = (n) => n == null || validKg(n);
const validItem = (item) => plain(item) && known(exercises, item.id) && int(item.sets, 1, 99)
  && (exercises[item.id].seconds ? int(item.seconds, 1, 3600) && item.reps == null : int(item.reps, 1, 999) && item.seconds == null);
const validItems = (items) => Array.isArray(items) && items.length <= Object.keys(exercises).length && items.every(validItem)
  && new Set(items.map(item => item.id)).size === items.length;
const validLog = (entry) => plain(entry) && known(exercises, entry.exerciseId) && int(entry.set, 1, 99)
  && (exercises[entry.exerciseId].seconds ? int(entry.seconds, 1, 3600) && entry.reps == null
    : int(entry.reps, 1, 999) && entry.seconds == null) && optionalKg(entry.kg);
const validLogs = (rows) => Array.isArray(rows) && rows.length <= 5500 && rows.every(validLog)
  && new Set(rows.map(row => row.exerciseId + ':' + row.set)).size === rows.length;
const validRecord = (entry) => plain(entry) && text(entry.id) && validDate(entry.date) && text(entry.name)
  && validCode(entry.code) && int(entry.sets, 1, 5500)
  && (entry.logs === undefined || (validLogs(entry.logs) && entry.logs.length <= entry.sets));
const validSession = (s) => plain(s) && text(s.id) && plain(s.workout) && text(s.workout.name)
  && validCode(s.workout.code) && int(s.workout.rest, 0, 600) && int(s.workout.minutes, 0, 1000000)
  && validItems(s.workout.exercises) && s.workout.exercises.length > 0
  && Array.isArray(s.done) && s.done.length === s.workout.exercises.length
  && s.done.every((n, i) => int(n, 0, s.workout.exercises[i].sets) && (!n || i === 0 || s.done[i - 1] === s.workout.exercises[i - 1].sets))
  && int(s.restUntil, 0, Number.MAX_SAFE_INTEGER) && int(s.holdUntil, 0, Number.MAX_SAFE_INTEGER)
  && (s.holdSide === undefined || int(s.holdSide, 0, 1))
  && (s.logs === undefined || (validLogs(s.logs) && s.logs.every(row => {
    const i = s.workout.exercises.findIndex(item => item.id === row.exerciseId);
    return i >= 0 && row.set <= s.done[i];
  })));

export function normalizeData(raw) {
  if (!plain(raw)) return emptyData;
  const p = plain(raw.preferences) ? raw.preferences : {};
  return {
    preferences: {
      goal: known(goalLabels, p.goal) ? p.goal : defaults.goal,
      level: ['beginner','experienced'].includes(p.level) ? p.level : defaults.level,
      equipment: ['gym','dumbbells','bodyweight'].includes(p.equipment) ? p.equipment : defaults.equipment,
      days: [2,3,4,5].includes(p.days) ? p.days : defaults.days,
      minutes: [15,30,45].includes(p.minutes) ? p.minutes : defaults.minutes,
    },
    history: Array.isArray(raw.history) ? [...new Map(raw.history.filter(validRecord).map(row => [row.id, row])).values()] : [],
    session: validSession(raw.session) ? raw.session : null,
    today: plain(raw.today) && validDate(raw.today.date) && validItems(raw.today.exercises) ? raw.today : null,
  };
}

export function makeBackup(data) {
  return JSON.stringify({ format: 'nhip-gym', version: 1, data }, null, 2);
}

export function readBackup(json) {
  const file = JSON.parse(json);
  // Also accepts an unwrapped dump of the previous localStorage data.
  const wrapped = plain(file) && Object.hasOwn(file, 'format');
  if (wrapped && (file.format !== 'nhip-gym' || file.version !== 1)) throw Error('Phiên bản bản sao lưu không được hỗ trợ.');
  const raw = wrapped ? file.data : file;
  if (!plain(raw) || !plain(raw.preferences) || !Array.isArray(raw.history)) throw Error('Không phải bản sao lưu NHỊP.');
  const clean = normalizeData(raw);
  if (clean.history.length !== raw.history.length || (raw.session != null && !clean.session) ||
      (raw.today != null && !clean.today) || Object.keys(defaults).some(key => raw.preferences[key] !== clean.preferences[key])) {
    throw Error('Bản sao lưu có dữ liệu không hợp lệ.');
  }
  return clean;
}

export function mergeBackup(current, backup, today) {
  const history = new Map(backup.history.map(row => [row.id, row]));
  for (const row of current.history) history.set(row.id, row);
  const session = current.session ?? backup.session;
  return {
    preferences: backup.preferences,
    history: [...history.values()].sort((a, b) => a.date.localeCompare(b.date)),
    session: session && !history.has(session.id) ? session : null,
    today: current.today?.date === today ? current.today : backup.today?.date === today ? backup.today : current.today,
  };
}

export function parseSet(item, repsInput, kgInput) {
  const reps = Number(repsInput);
  const hasWeight = kgInput.trim() !== '';
  const kg = hasWeight ? Number(kgInput.trim().replace(',', '.')) : null;
  if (!item.seconds && (!/^\d+$/.test(repsInput.trim()) || !int(reps, 1, 999))) throw Error('Nhập số lần từ 1 đến 999.');
  if (hasWeight && (!/^\d+(?:[.,]\d{1,2})?$/.test(kgInput.trim()) || !validKg(kg))) throw Error('Nhập mức tạ từ 0 đến 1.000 kg, tối đa 2 chữ số thập phân.');
  return item.seconds ? { seconds: item.seconds, kg } : { reps, kg };
}

export function logSet(session, index, expected, metrics, now) {
  const item = session.workout.exercises[index];
  if (!item || findNextSet(session.workout, session.done) !== index || session.done[index] !== expected || session.restUntil > now) return session;
  if (item.seconds && (!session.holdUntil || session.holdUntil > now || (exercises[item.id].perSide && session.holdSide !== 1))) return session;
  const entry = { ...metrics, exerciseId: item.id, set: expected + 1 };
  if (!validLog(entry) || (item.seconds && entry.seconds !== item.seconds)) return session;
  const done = session.done.map((count, i) => i === index ? count + 1 : count);
  return { ...session, done, logs: [...(session.logs ?? []), entry], holdUntil: 0, holdSide: 0,
    restUntil: findNextSet(session.workout, done) === -1 ? 0 : now + session.workout.rest * 1000 };
}

export function undoSet(session) {
  const index = session.done.findLastIndex(n => n > 0);
  if (index === -1) return session;
  const { id } = session.workout.exercises[index];
  return { ...session, done: session.done.map((n, i) => i === index ? n - 1 : n),
    logs: (session.logs ?? []).filter(row => row.exerciseId !== id || row.set !== session.done[index]),
    holdUntil: 0, holdSide: 0, restUntil: 0 };
}
