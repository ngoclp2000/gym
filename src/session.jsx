import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Clock3, Play, SkipForward } from 'lucide-react';
import { CuePanel, exerciseAmount, PageHeading } from './dashboard.jsx';
import { Stage } from './Stage.jsx';
import { logSet, parseSet, undoSet } from './journal.js';
import { gear } from './exercises.js';
import { exercises, findNextSet, workoutTitle } from './training.js';

function useCountdown(deadline) {
  const timeLeft = () => Math.max(0, Math.ceil(((deadline || 0) - Date.now()) / 1000));
  const [seconds, setSeconds] = useState(timeLeft);

  useEffect(() => {
    const refresh = () => setSeconds(timeLeft());
    refresh();
    if (!deadline || deadline <= Date.now()) return;
    const id = window.setInterval(() => {
      refresh();
      if (Date.now() >= deadline) window.clearInterval(id);
    }, 200);
    return () => window.clearInterval(id);
  }, [deadline]);
  return deadline ? Math.min(seconds, timeLeft()) : 0;
}

export function SessionPage({ session, buildSession, changeSession, discard, record, navigate }) {
  const rest = useCountdown(session?.restUntil);
  const hold = useCountdown(session?.holdUntil);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  if (!session) {
    return (
      <>
        <PageHeading title="Buổi tập" description="Chọn một buổi để bắt đầu đếm hiệp." />
        <button className="button button-solid" onClick={buildSession}>Bắt đầu buổi tập <ArrowRight size={17} /></button>
      </>
    );
  }

  const { workout, done } = session;
  const index = findNextSet(workout, done);
  const total = workout.exercises.reduce((sum, exercise) => sum + exercise.sets, 0);
  const doneCount = done.reduce((sum, count) => sum + count, 0);

  function doneSet(metrics) {
    changeSession(current => current.id === session.id ? logSet(current, index, done[index], metrics, Date.now()) : current);
  }

  const undo = doneCount > 0 && (
    <button className="button button-outline" onClick={() => changeSession(current => current.id === session.id ? undoSet(current) : current)}>
      Hoàn tác hiệp vừa ghi
    </button>
  );

  const cancel = (
    <div className="workout-cancel">
      {confirmDiscard ? (
        <>
          <p>Số hiệp đã ghi trong buổi này sẽ bị xóa.</p>
          <button className="button button-outline" onClick={() => setConfirmDiscard(false)}>Quay lại</button>
          <button className="button button-solid" onClick={discard}>Hủy buổi tập</button>
        </>
      ) : (
        <button className="quiet-link" onClick={() => setConfirmDiscard(true)}>Hủy buổi tập</button>
      )}
    </div>
  );

  if (index === -1) {
    return (
      <>
        <PageHeading title="Hoàn tất buổi tập" description={workoutTitle(workout)} />
        <section className="session-complete">
          <CheckCircle2 size={42} />
          <h2>Đã tập đủ {total} hiệp</h2>
          <p>Lưu buổi tập để cập nhật lịch sử và chuỗi ngày tập.</p>
          <button className="button button-solid" onClick={record}>Lưu buổi tập <ArrowRight size={17} /></button>
        </section>
        {undo}
        {cancel}
      </>
    );
  }

  const item = workout.exercises[index];
  const exercise = exercises[item.id];
  const startedHold = Boolean(session.holdUntil);
  const side = exercise.perSide && item.seconds ? (session.holdSide || 0) + 1 : 0;

  return (
    <>
      <PageHeading title={workout.code ? `Đang tập buổi ${workout.code}` : 'Đang tập buổi tự chọn'} description={`${workout.name} · ${doneCount}/${total} hiệp đã tập`}>
        <button className="button button-outline" onClick={() => navigate('hom-nay')}><ArrowLeft size={17} /> Tập tiếp sau</button>
      </PageHeading>
      <div className="session-progress" role="progressbar" aria-label="Số hiệp đã tập" aria-valuemin={0} aria-valuemax={total} aria-valuenow={doneCount}>
        <i style={{ width: `${doneCount / total * 100}%` }} />
      </div>
      <div className="dashboard-grid detail-grid">
        <Stage
          key={item.id}
          exerciseId={item.id}
          exercise={exercise}
          stats={{ primary: exerciseAmount(item), secondary: `Hiệp ${done[index] + 1}/${item.sets}` }}
          position={`BÀI ${index + 1} / ${workout.exercises.length}`}
        >
          {rest > 0 ? (
            <div className="session-actions">
              <p className="session-timer"><Clock3 size={16} /> Đang nghỉ <strong aria-label={`${rest} giây còn lại`}>{rest}s</strong></p>
              <button className="button button-stage-outline" onClick={() => changeSession((current) => ({ ...current, restUntil: 0 }))}>Bỏ qua nghỉ <SkipForward size={16} /></button>
            </div>
          ) : (
            <div className="session-actions">
              {item.seconds && !startedHold ? (
                <button className="button button-orange" onClick={() => changeSession((current) => ({ ...current, holdUntil: Date.now() + item.seconds * 1000 }))}>{side ? `Giữ bên ${side} · ${item.seconds} giây` : `Bắt đầu giữ ${item.seconds} giây`} <Play size={16} /></button>
              ) : hold > 0 ? (
                <p className="session-timer"><Clock3 size={17} /> Đang giữ <strong aria-label={`${hold} giây còn lại`}>{hold}s</strong></p>
              ) : side === 1 ? (
                <button className="button button-orange" onClick={() => changeSession((current) => ({ ...current, holdSide: 1, holdUntil: 0 }))}>Đổi bên <ArrowRight size={17} /></button>
              ) : (
                <SetEntry key={item.id + ':' + done[index]} item={item} previous={session.logs?.findLast(row => row.exerciseId === item.id)} onSave={doneSet} />
              )}
            </div>
          )}
        </Stage>
        <CuePanel exercise={exercise} />
      </div>
      {undo}
      {cancel}
    </>
  );
}

function SetEntry({ item, previous, onSave }) {
  const [reps, setReps] = useState(String(item.reps ?? ''));
  const [kg, setKg] = useState(String(previous?.kg ?? ''));
  const [error, setError] = useState('');
  const loaded = [gear.dumbbell, gear.machine, gear.cable].includes(exercises[item.id].equipment);
  function submit(event) {
    event.preventDefault();
    try {
      const metrics = parseSet(item, reps, loaded ? kg : '');
      setError('');
      onSave(metrics);
    } catch (err) { setError(err.message); }
  }

  return (
    <form className="set-entry" onSubmit={submit}>
      <div className="set-fields">
        {!item.seconds && <label>Số lần thực tế{exercises[item.id].perSide ? ' / bên' : ''} <input inputMode="numeric" name="reps" value={reps} maxLength={4} onChange={e => { setReps(e.target.value); setError(''); }} /></label>}
        {loaded && <label>Mức tạ (kg, tùy chọn) <input inputMode="decimal" name="kg" value={kg} maxLength={7} placeholder="Ví dụ: 12,5" onChange={e => { setKg(e.target.value); setError(''); }} /></label>}
      </div>
      {error && <p role="alert" className="set-error">{error}</p>}
      <button className="button button-orange" type="submit">Ghi hiệp đã tập <Check size={17} /></button>
    </form>
  );
}
