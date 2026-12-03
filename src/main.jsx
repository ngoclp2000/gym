import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Activity, ArrowUpRight, CalendarDays, CircleUserRound, Dumbbell, House, Layers3 } from 'lucide-react';
import '@fontsource/be-vietnam-pro/latin-400.css';
import '@fontsource/be-vietnam-pro/vietnamese-400.css';
import '@fontsource/be-vietnam-pro/latin-500.css';
import '@fontsource/be-vietnam-pro/vietnamese-500.css';
import '@fontsource/be-vietnam-pro/latin-600.css';
import '@fontsource/be-vietnam-pro/vietnamese-600.css';
import '@fontsource/be-vietnam-pro/latin-700.css';
import '@fontsource/be-vietnam-pro/vietnamese-700.css';
import '@fontsource/be-vietnam-pro/latin-800.css';
import '@fontsource/be-vietnam-pro/vietnamese-800.css';
import '@fontsource/barlow-condensed/latin-700.css';
import '@fontsource/barlow-condensed/vietnamese-700.css';
import './style.css';
import { Dashboard, longDate } from './dashboard.jsx';
import { PlanPage, ProgressPage } from './pages.jsx';
import { DailyPage, LibraryPage } from './library.jsx';
import { SessionPage } from './session.jsx';
import { dateKey, doseFor, findNextSet, goalLabels, planFor, recommendedWorkout, workoutForToday } from './training.js';

import { emptyData, mergeBackup, normalizeData, storageKey } from './journal.js';
const navigation = [
  ['hom-nay', 'Hôm nay', House],
  ['lo-trinh', 'Lộ trình', Layers3],
  ['thu-vien', 'Thư viện bài tập', Dumbbell],
  ['tien-do', 'Tiến độ', Activity],
];

function loadData() {
  try {
    const raw = JSON.parse(localStorage.getItem(storageKey));
    return normalizeData(raw);
  } catch {
    return emptyData;
  }
}

function readRoute() {
  return window.location.hash.slice(1).split('/').filter(Boolean).join('/') || 'hom-nay';
}

function App() {
  const [data, setData] = useState(loadData);
  const [route, setRoute] = useState(readRoute);
  const [now, setNow] = useState(() => new Date());
  const [selected, setSelected] = useState(0);
  const [notice, setNotice] = useState('');
  const [storageFailed, setStorageFailed] = useState(false);
  const stageAnchor = useRef(null);
  const main = useRef(null);
  const previousRoute = useRef(route);
  const { preferences, history, session, today } = data;
  const day = dateKey(now);
  const plan = planFor(preferences);
  const suggested = recommendedWorkout(plan, history, now);
  const daily = workoutForToday(today, suggested, day);
  const workout = session?.workout || daily;
  const [page, exerciseId] = route.split('/');
  const currentPage = navigation.find(([id]) => id === page) || navigation[0];

  useEffect(() => {
    const change = () => setRoute(readRoute());
    const updateDate = () => setNow(new Date());
    const syncData = (event) => {
      if (event.key === storageKey && event.storageArea === localStorage) setData(loadData());
    };
    window.addEventListener('hashchange', change);
    window.addEventListener('focus', updateDate);
    window.addEventListener('storage', syncData);
    const timer = window.setInterval(updateDate, 60_000);
    return () => {
      window.removeEventListener('hashchange', change);
      window.removeEventListener('focus', updateDate);
      window.removeEventListener('storage', syncData);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    try {
      const value = JSON.stringify(data);
      if (localStorage.getItem(storageKey) !== value) localStorage.setItem(storageKey, value);
      setStorageFailed(false);
    } catch {
      setStorageFailed(true);
    }
  }, [data]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(''), 6000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  useLayoutEffect(() => {
    if (previousRoute.current === route) return;
    previousRoute.current = route;
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [route]);

  function navigate(next) {
    window.location.hash = next;
  }

  function select(index) {
    setSelected(index);
    if (!stageAnchor.current) return;
    const stage = stageAnchor.current.querySelector('.stage');
    const bounds = stage?.getBoundingClientRect();
    if (bounds && (bounds.top < 65 || bounds.top > window.innerHeight / 2)) {
      const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
      stage.scrollIntoView({ block: 'start', behavior: reduced ? 'instant' : 'smooth' });
    }
  }

  function start() {
    if (!session && !workout.exercises.length) {
      navigate('chon-bai');
      return;
    }
    const id = typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : String(Date.now()) + Math.random().toString(36);
    setData((current) => {
      if (current.session) return current;
      return {
        ...current,
        session: { id, workout, done: workout.exercises.map(() => 0), restUntil: 0, holdUntil: 0, holdSide: 0, logs: [] },
      };
    });
    navigate('buoi-tap');
  }

  function changeSession(change) {
    setData((current) => current.session ? { ...current, session: change(current.session) } : current);
  }

  function discard() {
    setData((current) => current.session?.id === session?.id ? { ...current, session: null } : current);
    setSelected(0);
    navigate('hom-nay');
  }

  function record() {
    if (!session || findNextSet(session.workout, session.done) !== -1) return;
    const finished = new Date();
    setData((current) => {
      const active = current.session;
      if (active?.id !== session.id || findNextSet(active.workout, active.done) !== -1) return current;
      return {
        ...current,
        session: null,
        history: [...current.history, {
          id: session.id, date: dateKey(finished), code: session.workout.code, name: session.workout.name,
          sets: active.done.reduce((sum, count) => sum + count, 0), logs: active.logs ?? [],
        }],
      };
    });
    setNow(finished);
    setSelected(0);
    setNotice('Đã lưu buổi tập và cập nhật chuỗi ngày.');
    navigate('tien-do');
  }

  function restore(backup) {
    setData(current => mergeBackup(current, backup, dateKey()));
    setSelected(0);
    setNotice('Đã nhập bản sao lưu vào nhật ký trên trình duyệt này.');
  }

  function editToday(change) {
    setData((current) => {
      if (!change) return { ...current, today: null };
      const livePlan = planFor(current.preferences);
      const fallback = recommendedWorkout(livePlan, current.history, now);
      const items = workoutForToday(current.today, fallback, day).exercises;
      const next = change(items, current.preferences);
      return next === items ? current : { ...current, today: { date: day, exercises: next } };
    });
    setSelected(0);
  }

  function addExercise(id) {
    editToday((items, preferences) => items.some((item) => item.id === id) ? items : [...items, doseFor(id, preferences)]);
  }

  function save(next) {
    setData((current) => ({ ...current, preferences: next }));
    setSelected(0);
  }

  return (
    <>
      <a className="skip" href="#main-content" onClick={(event) => { event.preventDefault(); main.current?.focus(); }}>Đến nội dung chính</a>
      <div className="shell">
        <aside className="sidebar">
          <a className="brand" href="#hom-nay" aria-label="Nhịp · Về trang hôm nay">
            <img src={`${import.meta.env.BASE_URL}nhip.svg`} width="40" height="40" alt="" />
            <div><strong>NHỊP<span>.</span></strong><small>PHÒNG TẬP CÁ NHÂN</small></div>
          </a>
          <nav className="navigation" aria-label="Điều hướng chính">
            {navigation.map(([id, label, Icon]) => {
              const active = currentPage[0] === id;
              return (
                <a key={id} href={`#${id}`} className={active ? 'active' : ''} aria-current={active ? 'page' : undefined}>
                  <Icon size={19} strokeWidth={1.9} /><span>{label}</span>
                </a>
              );
            })}
          </nav>
          <a className="side-profile" href="#lo-trinh">
            <span className="profile-icon"><CircleUserRound size={22} /></span>
            <span><strong>Hồ sơ tập</strong><small>{goalLabels[preferences.goal]}</small></span>
            <ArrowUpRight size={15} />
          </a>
        </aside>
        <div className="main-shell">
          <header className="topbar">
            <div className="breadcrumb"><span>Phòng tập</span><span>/</span><strong>{page === 'buoi-tap' ? 'Đang tập' : page === 'chon-bai' ? 'Chọn bài hôm nay' : currentPage[1]}</strong></div>
            <time dateTime={dateKey(now)}><CalendarDays size={16} /> <span>{longDate.format(now)}</span></time>
          </header>
          <main id="main-content" tabIndex="-1" ref={main} className="main-content">
            {storageFailed && <p className="app-notice" role="status">Trình duyệt đang chặn lưu dữ liệu. Tiến độ có thể mất khi đóng trang.</p>}
            {notice && <p className="app-notice" role="status">{notice}</p>}
            {page === 'lo-trinh' ? <PlanPage preferences={preferences} save={save} navigate={navigate} /> :
              page === 'thu-vien' ? <LibraryPage selected={exerciseId} daily={daily} addExercise={addExercise} navigate={navigate} /> :
              page === 'chon-bai' ? <DailyPage selected={exerciseId} daily={daily} now={now} custom={today?.date === day} active={Boolean(session)} edit={editToday} addExercise={addExercise} navigate={navigate} /> :
              page === 'tien-do' ? <ProgressPage data={data} restore={restore} history={history} now={now} preferences={preferences} navigate={navigate} /> :
              page === 'buoi-tap' ? <SessionPage session={session} buildSession={start} changeSession={changeSession} discard={discard} record={record} navigate={navigate} /> :
              <div ref={stageAnchor}><Dashboard preferences={preferences} workout={workout} history={history} now={now} index={Math.max(0, Math.min(selected, workout.exercises.length - 1))} select={select} navigate={navigate} start={start} active={Boolean(session)} /></div>}
          </main>
        </div>
      </div>
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
