import {
  Activity, ArrowRight, ArrowUpRight, CalendarDays, Check, ChevronRight, Clock3,
  Dumbbell, Flame, Focus, Footprints, Lightbulb, ListPlus, SlidersHorizontal, Target,
} from 'lucide-react';
import { dateKey, exercises, goalLabels, streakFor, weekFor, workoutTitle } from './training.js';
import { Stage } from './Stage.jsx';

const icons = { Activity, Dumbbell, Focus, Footprints };
export const dayLabels = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'];
export const longDate = new Intl.DateTimeFormat('vi-VN', { weekday: 'long', day: 'numeric', month: 'long' });
export const shortDate = new Intl.DateTimeFormat('vi-VN', { day: 'numeric', month: 'long' });

export function exerciseAmount(item) {
  if (item.seconds) return `${item.seconds} giây${exercises[item.id].perSide ? '/bên' : ''}`;
  return `${item.reps} lần${exercises[item.id].perSide ? '/bên' : ''}`;
}

export function ExerciseIcon({ item }) {
  const Icon = icons[item.icon];
  return <span className={`exercise-icon exercise-icon--${item.icon.toLowerCase()}`}><Icon size={20} strokeWidth={1.8} /></span>;
}

export function PageHeading({ title, description, children }) {
  return (
    <header className="page-heading">
      <div>
        <h1>{title}<span className="heading-dot" aria-hidden="true">.</span></h1>
        <p>{description}</p>
      </div>
      {children}
    </header>
  );
}

export function CuePanel({ exercise }) {
  return (
    <section className="cue-panel">
      <div className="cue-title"><Lightbulb size={20} /><h2>Lưu ý kỹ thuật</h2></div>
      <p className="cue-muscles"><Target size={15} /> {exercise.muscles}</p>
      <ol>
        {exercise.cues.map((cue, i) => <li key={cue}><span aria-hidden="true">{i + 1}</span><p>{cue}</p></li>)}
      </ol>
      {exercise.source && (
        <a className="cue-source" href={exercise.source.url} target="_blank" rel="noreferrer">
          {exercise.related ? 'Kỹ thuật liên quan' : 'Nguồn kỹ thuật'} · {exercise.source.label} <ArrowUpRight size={14} />
        </a>
      )}
    </section>
  );
}

export function StreakCard({ history, now }) {
  const streak = streakFor(history, now);
  const recorded = new Set(history.map((record) => record.date));
  return (
    <section className="streak-card">
      <div className="streak-header">
        <h2>Chuỗi ngày tập</h2>
        <span className="flame"><Flame size={21} /></span>
      </div>
      <div className="streak-count"><strong>{streak.current}</strong> <span>ngày liên tiếp</span></div>
      <div className="streak-week" role="group" aria-label="Số ngày đã tập trong tuần">
        {weekFor(now).map((day, index) => {
          const key = dateKey(day);
          const done = recorded.has(key);
          return (
            <div className="streak-day" key={key} title={`${longDate.format(day)} · ${done ? 'Đã tập' : 'Chưa ghi buổi tập'}`}>
              <span aria-hidden="true">{dayLabels[index]}</span>
              <span className={`day-dot${done ? ' done' : ''}${key === dateKey(now) ? ' today' : ''}`} role="img" aria-label={`${longDate.format(day)}: ${done ? 'Đã tập' : 'Chưa ghi buổi tập'}`}>
                {done ? <Check size={13} /> : <i />}
              </span>
            </div>
          );
        })}
      </div>
      <p className="streak-note">{streak.current ? `Kỷ lục của bạn: ${streak.best} ngày` : 'Hoàn tất buổi đầu để bắt đầu chuỗi.'}</p>
    </section>
  );
}

export function weekRecords(history, now) {
  const week = weekFor(now);
  return history.filter(({ date }) => date >= dateKey(week[0]) && date <= dateKey(week[6]));
}

export function GoalCard({ history, now, preferences, navigate }) {
  const done = weekRecords(history, now).length;
  return (
    <section className="goal-card">
      <div className="goal-header"><h2><Target size={19} /> Mục tiêu tuần</h2><CalendarDays size={17} /></div>
      <div className="goal-count"><strong>{done}<span>/{preferences.days}</span></strong> <span>buổi đã tập</span></div>
      <div className="goal-track" role="progressbar" aria-label="Tiến độ mục tiêu tuần" aria-valuenow={Math.min(done, preferences.days)} aria-valuemax={preferences.days} aria-valuemin={0} aria-valuetext={`${done} trên ${preferences.days} buổi`}>
        {Array.from({ length: preferences.days }, (_, i) => <i className={i < done ? 'filled' : ''} key={i} />)}
      </div>
      <button className="goal-link" type="button" onClick={() => navigate('tien-do')}>Xem tiến độ <ArrowUpRight size={16} /></button>
    </section>
  );
}

export function Dashboard({ preferences, workout, history, now, index, select, navigate, start, active }) {
  const item = workout.exercises[index] || workout.exercises[0];
  const exercise = item && exercises[item.id];

  return (
    <>
      <PageHeading title="Buổi tập hôm nay" description={`${workoutTitle(workout)} · ${goalLabels[preferences.goal]}`}>
        <div className="page-actions">
          <button className="button button-outline" onClick={() => navigate('lo-trinh')}><SlidersHorizontal size={17} /> Cá nhân hóa</button>
          <button className="button button-solid" onClick={() => navigate('chon-bai')}><ListPlus size={18} /> Chọn bài hôm nay</button>
        </div>
      </PageHeading>

      <div className="dashboard-grid">
        {exercise ? <Stage
          key={item.id}
          exerciseId={item.id}
          exercise={exercise}
          stats={{ primary: `${item.sets} hiệp × ${exerciseAmount(item)}`, secondary: workout.code ? `${workout.minutes} phút/buổi` : `Khoảng ${workout.minutes} phút` }}
          position={`${String(index + 1).padStart(2, '0')} / ${String(workout.exercises.length).padStart(2, '0')}`}
          action={{ label: active ? 'Tiếp tục buổi tập' : 'Bắt đầu buổi tập', onClick: start }}
        /> : (
          <section className="today-empty">
            <ListPlus size={30} /><h2>Buổi hôm nay chưa có bài tập</h2>
            <p>Chọn theo nhóm cơ hoặc tìm tên bài để lên buổi tập.</p>
            <button className="button button-solid" onClick={() => navigate('chon-bai')}>Chọn bài tập <ArrowRight size={17} /></button>
          </section>
        )}
        <aside className="overview-rail" aria-label="Tiến độ của bạn">
          <StreakCard history={history} now={now} />
          <GoalCard history={history} now={now} preferences={preferences} navigate={navigate} />
        </aside>

        {exercise && <section className="workout-list" aria-labelledby="workout-heading">
          <header className="section-heading">
            <div><h2 id="workout-heading">Bài tập trong buổi</h2><p>{workout.exercises.length} bài <span>·</span> Nghỉ {workout.rest} giây giữa hiệp</p></div>
            <button className="quiet-link" onClick={() => navigate('thu-vien')}>Thư viện bài tập <ArrowRight size={16} /></button>
          </header>
          <div className="exercise-rows">
            {workout.exercises.map((entry, i) => {
              const metadata = exercises[entry.id];
              return (
                <button key={entry.id} className="exercise-row" aria-pressed={index === i} onClick={() => select(i)}>
                  <span className="row-number">{String(i + 1).padStart(2, '0')}</span>
                  <ExerciseIcon item={metadata} />
                  <span className="row-title"><strong>{metadata.name}</strong><span>{metadata.muscles}</span></span>
                  <span className="row-reps">{entry.sets} hiệp <span>·</span> {exerciseAmount(entry)}</span>
                  <ChevronRight size={17} className="row-arrow" />
                </button>
              );
            })}
          </div>
        </section>}
        {exercise && <CuePanel exercise={exercise} />}
      </div>
    </>
  );
}
