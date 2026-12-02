import { useState } from 'react';
import { ArrowLeft, ArrowRight, CalendarDays, Check, Dumbbell, Flame, History, Search, Target } from 'lucide-react';
import { CuePanel, dayLabels, ExerciseIcon, exerciseAmount, GoalCard, PageHeading, shortDate, StreakCard, weekRecords } from './dashboard.jsx';
import { Stage } from './Stage.jsx';
import { dateFromKey, dateKey, exercises, goalLabels, planFor, streakFor, weekFor } from './training.js';

const fields = [
  ['goal', 'Mục tiêu', Object.entries(goalLabels)],
  ['level', 'Kinh nghiệm', [['beginner', 'Mới bắt đầu'], ['experienced', 'Đã tập thường xuyên']]],
  ['equipment', 'Dụng cụ', [['dumbbells', 'Có tạ đơn'], ['bodyweight', 'Không dụng cụ']]],
  ['days', 'Số buổi mỗi tuần', [[2, '2 buổi'], [3, '3 buổi'], [4, '4 buổi'], [5, '5 buổi']]],
  ['minutes', 'Thời lượng mỗi buổi', [[15, '15 phút'], [30, '30 phút'], [45, '45 phút']]],
];

export function PlanPage({ preferences, save, navigate }) {
  const [draft, setDraft] = useState(preferences);
  const [saved, setSaved] = useState(false);
  const plan = planFor(draft);

  function submit(event) {
    event.preventDefault();
    save(draft);
    setSaved(true);
  }

  return (
    <>
      <PageHeading title="Lộ trình của bạn" description="Chọn mục tiêu, dụng cụ và thời gian bạn có thể dành cho mỗi tuần." />
      <div className="preferences-grid">
        <form className="preference-form" onSubmit={submit}>
          <h2>Thiết lập buổi tập</h2>
          {fields.map(([key, label, values]) => (
            <fieldset key={key}>
              <legend>{label}</legend>
              <div className="option-group">
                {values.map(([value, text]) => (
                  <label key={value} className="option">
                    <input type="radio" name={key} checked={draft[key] === value} onChange={() => { setDraft({ ...draft, [key]: value }); setSaved(false); }} />
                    <span>{text}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <div className="form-actions">
            <button type="submit" className="button button-solid"><Check size={17} /> Lưu lộ trình</button>
            {saved && <div className="saved-message" role="status">Đã lưu. <button type="button" onClick={() => navigate('hom-nay')}>Xem buổi tập <ArrowRight size={14} /></button></div>}
          </div>
        </form>
        <section className="plan-preview">
          <div className="section-heading"><div><h2>Lịch gợi ý</h2><p>{draft.days} buổi/tuần · {draft.minutes} phút/buổi</p></div><CalendarDays size={21} /></div>
          {plan.map((entry) => (
            <div className="schedule-item" key={entry.code}>
              <span className="schedule-day">{dayLabels[entry.weekday]}</span>
              <div><h3>Buổi {entry.code} · {entry.name}</h3><p>{entry.exercises.map(({ id }) => exercises[id].name).join(' · ')}</p></div>
            </div>
          ))}
        </section>
      </div>
    </>
  );
}

const normalize = (value) => value.toLocaleLowerCase('vi').normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/đ/g, 'd');

export function LibraryPage({ selected, navigate }) {
  const [group, setGroup] = useState('Tất cả');
  const [query, setQuery] = useState('');
  const exercise = exercises[selected];

  if (exercise) {
    const detail = exercise.seconds ? `${exercise.seconds} giây` : `${exercise.reps} lần${exercise.perSide ? '/bên' : ''}`;
    return (
      <>
        <PageHeading title={exercise.name} description={`${exercise.group} · ${exercise.muscles}`}>
          <button className="button button-outline" onClick={() => navigate('thu-vien')}><ArrowLeft size={17} /> Về thư viện</button>
        </PageHeading>
        <div className="dashboard-grid detail-grid">
          <Stage key={selected} exerciseId={selected} exercise={exercise} stats={{ primary: detail }} />
          <CuePanel exercise={exercise} />
        </div>
      </>
    );
  }

  const filtered = Object.entries(exercises).filter(([, value]) =>
    (group === 'Tất cả' || group === value.group) &&
    normalize(`${value.name} ${value.muscles} ${value.equipment}`).includes(normalize(query.trim())),
  );

  return (
    <>
      <PageHeading title="Thư viện bài tập" description="Chọn bài để xem chuyển động 3D và từng bước thực hiện." />
      <div className="library-tools">
        <label className="search"><Search size={18} /><input type="search" placeholder="Tìm bài tập hoặc nhóm cơ" aria-label="Tìm bài tập hoặc nhóm cơ" value={query} onChange={(event) => setQuery(event.target.value)} /></label>
        <div className="filter-group" role="group" aria-label="Nhóm cơ">
          {['Tất cả', 'Thân dưới', 'Thân trên', 'Cơ lõi'].map((value) => (
            <button key={value} className="button button-outline filter" aria-pressed={group === value} onClick={() => setGroup(value)}>{value}</button>
          ))}
        </div>
      </div>
      {filtered.length ? (
        <div className="library-list">
          {filtered.map(([id, value]) => (
            <button className="library-item" key={id} onClick={() => navigate(`thu-vien/${id}`)}>
              <ExerciseIcon item={value} /><div><strong>{value.name}</strong><span>{value.muscles} · {value.equipment}</span></div><ArrowRight size={18} />
            </button>
          ))}
        </div>
      ) : <p className="empty-inline" role="status">Chưa tìm thấy bài phù hợp. Thử từ khóa ngắn hơn hoặc chọn nhóm cơ khác.</p>}
    </>
  );
}

export function ProgressPage({ history, now, preferences, navigate }) {
  const { best } = streakFor(history, now);
  const week = weekFor(now);
  const currentWeek = weekRecords(history, now);
  const values = week.map((day) => currentWeek.filter((entry) => entry.date === dateKey(day)).length);
  const max = Math.max(1, ...values);

  return (
    <>
      <PageHeading title="Tiến độ của bạn" description="Xem số buổi đã tập, chuỗi ngày liên tiếp và lịch sử tập luyện." />
      <div className="dashboard-grid">
        <section className="progress-chart">
          <div className="section-heading"><div><h2>Số buổi trong tuần</h2><p>{shortDate.format(week[0])} – {shortDate.format(week[6])}</p></div><CalendarDays size={21} /></div>
          <div className="chart-columns" role="group" aria-label="Số buổi theo từng ngày trong tuần">
            {values.map((count, index) => (
              <div key={dayLabels[index]} className="chart-column" role="img" aria-label={`${dayLabels[index]}: ${count} buổi`}>
                <strong>{count}</strong><div className="chart-bar-slot"><i style={{ '--bar-height': `${count / max * 100}%` }} className={count ? 'positive' : ''} /></div><span>{dayLabels[index]}</span>
              </div>
            ))}
          </div>
        </section>
        <aside className="overview-rail" aria-label="Mục tiêu và chuỗi tập">
          <StreakCard history={history} now={now} />
          <GoalCard history={history} now={now} preferences={preferences} navigate={navigate} />
        </aside>
        <section className="history" aria-labelledby="history-heading">
          <div className="section-heading"><div><h2 id="history-heading">Lịch sử tập</h2><p>{history.length} buổi đã lưu · Kỷ lục {best} ngày liên tiếp</p></div><History size={21} /></div>
          {history.length ? (
            <ul className="history-list">
              {[...history].reverse().map((item) => (
                <li key={item.id}>
                  <span className="exercise-icon"><Check size={19} /></span>
                  <div><strong>Buổi {item.code} · {item.name}</strong><span>{shortDate.format(dateFromKey(item.date))}</span></div>
                  <span><Dumbbell size={15} /> {item.sets} hiệp</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="progress-empty">
              <Target size={28} />
              <h3>Chưa có buổi tập nào</h3>
              <p>Buổi tập đầu tiên sẽ xuất hiện ở đây khi bạn hoàn tất.</p>
              <button className="button button-outline" onClick={() => navigate('hom-nay')}>Xem buổi tập hôm nay <ArrowRight size={17} /></button>
            </div>
          )}
        </section>
        <section className="progress-note"><Flame size={25} /><p>Hoàn tất ít nhất một buổi trong ngày để tính ngày đó vào chuỗi tập.</p></section>
      </div>
    </>
  );
}
