import { useState } from 'react';
import { ArrowRight, CalendarDays, Check, Dumbbell, Flame, History, Target } from 'lucide-react';
import { dayLabels, GoalCard, PageHeading, shortDate, StreakCard, weekRecords } from './dashboard.jsx';
import { makeBackup, readBackup } from './journal.js';
import { dateFromKey, dateKey, exercises, goalLabels, planFor, streakFor, weekFor, workoutTitle } from './training.js';

const fields = [
  ['goal', 'Mục tiêu', Object.entries(goalLabels)],
  ['level', 'Kinh nghiệm', [['beginner', 'Mới bắt đầu'], ['experienced', 'Đã tập thường xuyên']]],
  ['equipment', 'Dụng cụ', [['gym', 'Có máy gym'], ['dumbbells', 'Có tạ đơn'], ['bodyweight', 'Không dụng cụ']]],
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

export function ProgressPage({ history, now, preferences, navigate, data, restore }) {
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
                  <div><strong>{workoutTitle(item)}</strong><span>{shortDate.format(dateFromKey(item.date))}</span></div>
                  <span><Dumbbell size={15} /> {item.sets} hiệp</span>
                  {item.logs?.length > 0 && <details className="history-sets">
                    <summary>Chi tiết từng hiệp</summary>
                    <ul>{item.logs.map(row => <li key={row.exerciseId + ':' + row.set}>
                      <strong>{exercises[row.exerciseId].name} · Hiệp {row.set}</strong>
                      <span>{row.seconds ? row.seconds + ' giây' : row.reps + ' lần'}{exercises[row.exerciseId].perSide ? '/bên' : ''}{row.kg == null ? '' : ' · ' + new Intl.NumberFormat('vi-VN').format(row.kg) + ' kg'}</span>
                    </li>)}</ul>
                  </details>}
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
        <DataBackup data={data} restore={restore} />
        <section className="progress-note"><Flame size={25} /><p>Hoàn tất ít nhất một buổi trong ngày để tính ngày đó vào chuỗi tập.</p></section>
      </div>
    </>
  );
}

function DataBackup({ data, restore }) {
  const [candidate, setCandidate] = useState(null);
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);

  function download() {
    const url = URL.createObjectURL(new Blob([makeBackup(data)], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'nhip-sao-luu-' + dateKey() + '.json';
    document.body.append(anchor);
    anchor.click();
    anchor.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  async function choose(event) {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setPending(true);
    setCandidate(null);
    setMessage('');
    try {
      if (file.size > 8 * 1024 * 1024) throw Error('Tệp vượt quá 8 MB.');
      setCandidate(readBackup(await file.text()));
    } catch (error) {
      setMessage(error instanceof SyntaxError ? 'Không đọc được JSON. Hãy chọn bản sao lưu NHỊP.' : error.message);
    } finally { setPending(false); }
  }

  return (
    <section className="data-backup" aria-labelledby="backup-heading">
      <h2 id="backup-heading">Sao lưu dữ liệu</h2>
      <p>Dữ liệu chỉ lưu trên trình duyệt này. Xuất bản sao để mang sang thiết bị hoặc địa chỉ web khác.</p>
      <button className="button button-outline" onClick={download}>Xuất bản sao JSON</button>
      <label className="backup-file">Chọn bản sao JSON để nhập
        <input type="file" accept=".json,application/json" disabled={pending} onChange={choose} />
      </label>
      {message && <p role="alert">{message}</p>}
      {candidate && <div className="backup-confirm">
        <p role="status">Tệp có {candidate.history.length} buổi. Nhật ký sẽ được gộp, không ghi đè buổi trùng. Thiết lập lộ trình trong tệp sẽ thay thiết lập hiện tại. Buổi đang tập và danh sách hôm nay trên máy này được ưu tiên giữ lại.</p>
        <button className="button button-solid" onClick={() => { restore(candidate); setCandidate(null); }}>Nhập và gộp dữ liệu</button>
        <button className="button button-outline" onClick={() => setCandidate(null)}>Hủy nhập</button>
      </div>}
    </section>
  );
}
