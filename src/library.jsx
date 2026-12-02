import { useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, ChevronDown, ChevronRight, Dumbbell, ListChecks, Plus, Search, X } from 'lucide-react';
import { CuePanel, PageHeading, shortDate } from './dashboard.jsx';
import { exercises, filterExercises, gear, groups } from './exercises.js';
import { Stage } from './Stage.jsx';

function ExerciseAdd({ exercise, selected, onAdd, compact }) {
  const Icon = selected ? Check : Plus;
  const label = selected ? `Đã chọn ${exercise.name}` : `Thêm ${exercise.name} vào hôm nay`;
  return (
    <button type="button" className={compact ? 'catalog-add' : 'button button-solid'} aria-label={label}
      title={label} aria-disabled={selected} onClick={() => { if (!selected) onAdd(); }}>
      <Icon size={compact ? 19 : 17} />{!compact && (selected ? 'Đã có trong hôm nay' : 'Thêm vào hôm nay')}
    </button>
  );
}

function ExerciseCatalog({ hidden, selectedIds, onAdd, route }) {
  const [group, setGroup] = useState('');
  const [equipment, setEquipment] = useState('');
  const [query, setQuery] = useState('');
  const results = filterExercises(query, equipment);
  const buckets = groups.map((label) => ({ label, matches: results.filter(({ item }) => item.group === label) }));
  const visible = group ? buckets.filter(({ label }) => label === group) : buckets;
  const count = visible.reduce((total, { matches }) => total + matches.length, 0);

  function reset() {
    setGroup('');
    setEquipment('');
    setQuery('');
  }

  return (
    <div className="catalog" hidden={hidden}>
      <div className="catalog-tools">
        <label className="search">
          <Search size={18} /><input type="search" aria-label="Tìm bài tập hoặc nhóm cơ" placeholder="Tìm tên bài hoặc nhóm cơ"
            value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        <label className="catalog-equipment">
          <span>Dụng cụ</span>
          <select aria-label="Dụng cụ" value={equipment} onChange={(event) => setEquipment(event.target.value)}>
            <option value="">Tất cả dụng cụ</option>
            {Object.values(gear).map((value) => <option key={value}>{value}</option>)}
          </select>
        </label>
      </div>
      <div className="filter-group catalog-groups" role="group" aria-label="Nhóm cơ chính">
        {[{ label: '', matches: results }, ...buckets].map(({ label, matches }) => (
          <button type="button" key={label} className="button button-outline filter" aria-pressed={group === label}
            onClick={() => setGroup(label)}>{label || 'Tất cả'} <span>{matches.length}</span></button>
        ))}
      </div>
      <div className="catalog-count">
        <p role="status">{count} bài tập{group ? ` · ${group}` : ''}</p>
        {(group || equipment || query) && <button className="quiet-link" type="button" onClick={reset}>Xóa bộ lọc</button>}
      </div>
      {count ? visible.filter(({ matches }) => matches.length).map(({ label, matches }) => (
        <section className="catalog-group" key={label}>
          <h2>{label}</h2>
          <div className="library-list">
            {matches.map(({ id, item }) => (
              <div className="library-item" key={id}>
                <a className="library-exercise" href={`#${route}/${id}`}>
                  <span className="library-thumb"><img src={`${import.meta.env.BASE_URL}posters/${id}.webp`} width="520" height="420" loading="lazy" alt="" /></span>
                  <div><strong>{item.name}</strong><span>{item.equipment} · {item.muscles}</span></div>
                  <ChevronRight size={15} className="library-chevron" />
                </a>
                <ExerciseAdd exercise={item} selected={selectedIds.has(id)} onAdd={() => onAdd(id)} compact />
              </div>
            ))}
          </div>
        </section>
      )) : (
        <p className="empty-inline">Chưa tìm thấy bài phù hợp. Thử từ khóa ngắn hơn hoặc đổi nhóm cơ, dụng cụ.</p>
      )}
    </div>
  );
}

function ExerciseDetail({ id, inPlan, onAdd, back, children }) {
  const exercise = exercises[id];
  const unit = exercise.seconds ? `${exercise.seconds} giây` : `${exercise.reps} lần`;

  return (
    <>
      <PageHeading title={exercise.name} description={`${exercise.group} · ${exercise.muscles}`}>
        <div className="page-actions">
          <button className="button button-outline" type="button" onClick={back}><ArrowLeft size={17} /> {children}</button>
          <ExerciseAdd exercise={exercise} selected={inPlan} onAdd={onAdd} />
        </div>
      </PageHeading>
      <div className="dashboard-grid detail-grid">
        <Stage key={id} exerciseId={id} exercise={exercise} stats={{ primary: `${unit}${exercise.perSide ? '/bên' : ''}` }} />
        <CuePanel exercise={exercise} />
      </div>
    </>
  );
}

function DoseInput({ field, value, exercise, unit, max, onChange }) {
  return (
    <label className="dose-field">
      <input type="number" min="1" max={max} key={value} defaultValue={value}
        aria-label={`${unit} · ${exercise}`} onKeyDown={(event) => { if (event.key === 'Enter') event.currentTarget.blur(); }}
        onBlur={(event) => {
          const input = event.currentTarget;
          const number = Number.isFinite(input.valueAsNumber) ? Math.max(1, Math.min(max, Math.round(input.valueAsNumber))) : value;
          input.value = number;
          if (number !== value) onChange(field, number);
        }} />
      <span>{unit}</span>
    </label>
  );
}

function DailySelection({ daily, custom, active, edit, navigate }) {
  const [confirm, setConfirm] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const items = daily.exercises;
  const sets = items.reduce((total, item) => total + item.sets, 0);

  function move(id, direction) {
    edit((current) => {
      const index = current.findIndex((item) => item.id === id);
      const next = index + direction;
      if (index < 0 || !current[next]) return current;
      const reordered = [...current];
      [reordered[index], reordered[next]] = [reordered[next], reordered[index]];
      return reordered;
    });
  }

  return (
    <section className="daily-selection" aria-labelledby="daily-selection-heading">
      <div className="section-heading">
        <div><h2 id="daily-selection-heading">Danh sách hôm nay</h2><p role="status">{items.length} bài · {sets} hiệp{items.length > 0 && ` · Nghỉ ${daily.rest} giây`}</p></div>
        <ListChecks size={23} />
      </div>
      <button className="button button-outline daily-mobile-toggle" type="button" aria-expanded={expanded}
        aria-controls="daily-edit" onClick={() => setExpanded(!expanded)}>
        {expanded ? 'Thu gọn danh sách' : 'Chỉnh danh sách'} <ChevronDown size={17} />
      </button>
      <div className="daily-edit" id="daily-edit" data-expanded={expanded}>
        <p className="daily-note">{active ? 'Danh sách này áp dụng khi bắt đầu buổi tiếp theo.' : custom ? 'Đã lưu cho hôm nay.' : 'Đang dùng buổi gợi ý. Thay đổi sẽ được lưu cho hôm nay.'}</p>
        {items.length ? (
          <ol className="daily-items">
            {items.map((item, index) => {
              const exercise = exercises[item.id];
              const change = (field, value) => edit((list) => list.map((entry) => entry.id === item.id ? { ...entry, [field]: value } : entry));
              const timer = Boolean(item.seconds);
              return (
                <li key={item.id} className="daily-item">
                  <div className="daily-item-title"><span>{index + 1}</span><a href={`#chon-bai/${item.id}`}>{exercise.name}</a>
                    <button type="button" className="daily-icon" aria-label={`Bỏ ${exercise.name}`} title="Bỏ bài"
                      onClick={() => edit((current) => current.filter((entry) => entry.id !== item.id))}><X size={16} /></button>
                  </div>
                  <div className="daily-item-options">
                    <DoseInput field="sets" value={item.sets} exercise={exercise.name} unit="hiệp" max={99} onChange={change} />
                    <DoseInput field={timer ? 'seconds' : 'reps'} value={timer ? item.seconds : item.reps} exercise={exercise.name}
                      unit={(timer ? 'giây' : 'lần') + (exercise.perSide ? '/bên' : '')} max={timer ? 3600 : 999} onChange={change} />
                    <div className="daily-order">
                      <button type="button" className="daily-icon" disabled={index === 0} aria-label={`Đưa ${exercise.name} lên`} title="Đưa lên"
                        onClick={() => move(item.id, -1)}><ArrowUp size={15} /></button>
                      <button type="button" className="daily-icon" disabled={index === items.length - 1} aria-label={`Đưa ${exercise.name} xuống`} title="Đưa xuống"
                        onClick={() => move(item.id, 1)}><ArrowDown size={15} /></button>
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        ) : <p className="daily-empty">Bấm dấu + bên cạnh bài tập để thêm vào buổi hôm nay.</p>}
        <div className="daily-selection-actions">
          {confirm ? (
            <div className="daily-confirm">
              <p>Bỏ toàn bộ bài trong danh sách này?</p>
              <button type="button" className="button button-outline" onClick={() => setConfirm(false)}>Quay lại</button>
              <button type="button" className="button button-solid" onClick={() => { edit(() => []); setConfirm(false); }}>Bỏ hết bài</button>
            </div>
          ) : (
            <div className="daily-action-links">
              {items.length > 0 && <button type="button" className="quiet-link" onClick={() => setConfirm(true)}>Chọn lại từ đầu</button>}
              {custom && <button type="button" className="quiet-link" onClick={() => edit(null)}>Dùng buổi gợi ý</button>}
            </div>
          )}
          <button type="button" className="button button-solid" onClick={() => navigate('hom-nay')}>Về buổi tập <ArrowRight size={17} /></button>
        </div>
      </div>
    </section>
  );
}

export function LibraryPage({ selected, daily, addExercise, navigate }) {
  const ids = new Set(daily.exercises.map(({ id }) => id));
  const hasDetail = Object.hasOwn(exercises, selected);
  return (
    <>
      {hasDetail ? (
        <ExerciseDetail id={selected} inPlan={ids.has(selected)} onAdd={() => addExercise(selected)} back={() => navigate('thu-vien')}>Về thư viện</ExerciseDetail>
      ) : (
        <PageHeading title="Thư viện bài tập" description={`${Object.keys(exercises).length} bài tập · ${groups.length} nhóm cơ · Mô phỏng 3D`}>
          <button type="button" className="button button-solid" onClick={() => navigate('chon-bai')}><Dumbbell size={17} /> Danh sách hôm nay ({ids.size})</button>
        </PageHeading>
      )}
      <ExerciseCatalog hidden={hasDetail} selectedIds={ids} onAdd={addExercise} route="thu-vien" />
    </>
  );
}

export function DailyPage({ selected, daily, now, custom, active, edit, addExercise, navigate }) {
  const ids = new Set(daily.exercises.map(({ id }) => id));
  const detail = Object.hasOwn(exercises, selected);

  return (
    <>
      {detail ? (
        <ExerciseDetail id={selected} inPlan={ids.has(selected)} onAdd={() => addExercise(selected)} back={() => navigate('chon-bai')}>Quay lại chọn bài</ExerciseDetail>
      ) : (
        <PageHeading title="Chọn bài hôm nay" description={`${shortDate.format(now)} · Thêm bài theo nhóm cơ hoặc tìm bằng tên.`}>
          <button type="button" className="button button-outline" onClick={() => navigate('hom-nay')}><ArrowLeft size={17} /> Buổi tập hôm nay</button>
        </PageHeading>
      )}
      <div className="daily-grid" hidden={detail}>
        <DailySelection daily={daily} custom={custom} active={active} edit={edit} navigate={navigate} />
        <ExerciseCatalog selectedIds={ids} onAdd={addExercise} route="chon-bai" />
      </div>
    </>
  );
}
