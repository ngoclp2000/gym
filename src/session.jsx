import { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, Clock3, Play, SkipForward } from 'lucide-react';
import { CuePanel, exerciseAmount, PageHeading } from './dashboard.jsx';
import { Stage } from './Stage.jsx';
import { exercises, findNextSet, workoutTitle } from './training.js';

function useCountdown(deadline) {
  const timeLeft = () => Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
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
  return deadline ? seconds : 0;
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

  function doneSet() {
    changeSession((current) => {
      if (!current || current.id !== session.id || current.done[index] !== done[index] || current.restUntil > Date.now()) return current;
      const next = current.done.map((number, i) => number + (i === index ? 1 : 0));
      return {
        ...current,
        done: next,
        holdUntil: 0,
        holdSide: 0,
        restUntil: findNextSet(workout, next) === -1 ? 0 : Date.now() + workout.rest * 1000,
      };
    });
  }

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
                <button className="button button-orange" onClick={doneSet}>Ghi hiệp đã tập <Check size={17} /></button>
              )}
            </div>
          )}
        </Stage>
        <CuePanel exercise={exercise} />
      </div>
      {cancel}
    </>
  );
}
