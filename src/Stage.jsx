import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Box, Clock3, Dumbbell, Move3d, Pause, Play, RotateCcw, ScanLine } from 'lucide-react';

export function Stage({ exerciseId, exercise, stats, position, action, children }) {
  const canvas = useRef(null);
  const slider = useRef(null);
  const scene = useRef(null);
  const [status, setStatus] = useState('loading');
  const [playing, setPlaying] = useState(false);
  const [view, setView] = useState('angled');
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    let disposed = false;
    import('./scene.js').then(async ({ createScene }) => {
      if (disposed) return;
      const model = await createScene(
        canvas.current,
        exerciseId,
        exercise,
        (lost) => { if (!disposed) setStatus(lost ? 'unavailable' : 'ready'); },
        (phase) => {
          if (!slider.current) return;
          slider.current.value = Math.round(phase * 1000);
          slider.current.style.setProperty('--phase', `${phase * 100}%`);
        },
      );
      if (disposed) {
        model?.dispose();
        return;
      }
      scene.current = model;
      setStatus(model?.available ? 'ready' : 'unavailable');
    }).catch(() => {
      if (!disposed) setStatus('unavailable');
    });

    return () => {
      disposed = true;
      scene.current?.dispose();
      scene.current = null;
    };
  }, [exerciseId, exercise]);

  function togglePlay() {
    scene.current?.play(!playing);
    setPlaying(!playing);
  }

  function selectView(next) {
    setView(next);
    scene.current?.setView(next);
  }

  function changeSpeed() {
    scene.current?.setSpeed(slow ? 1 : .5);
    setSlow(!slow);
  }

  function seek(event) {
    scene.current?.play(false);
    setPlaying(false);
    scene.current?.setPhase(event.target.valueAsNumber / 1000);
  }

  const canModel = status === 'ready';
  const hasMotion = exerciseId !== 'plank';

  return (
    <section className="stage" aria-label={`Mô phỏng 3D · ${exercise.name}`} data-enter>
      <div className="stage-grid" aria-hidden="true" />
      <header className="stage-header">
        <div className="stage-label"><Box size={16} /> MÔ PHỎNG 3D</div>
        {position && <span className="stage-index">{position}</span>}
      </header>
      <div className="stage-model" data-status={status}>
        <div className="stage-guide" aria-hidden="true"><i /><i /><i /><i /></div>
        <img className="stage-poster" src={`${import.meta.env.BASE_URL}posters/${exerciseId}.webp`} width="520" height="420" alt={`Tư thế minh họa ${exercise.name}`} />
        <canvas ref={canvas} role="img" aria-label={`Hình 3D minh họa ${exercise.name}`} />
        {status !== 'ready' && (
          <p className="stage-placeholder" role="status">
            {status === 'loading' ? 'Đang tải mô hình…' : 'Ảnh tư thế · 3D chưa khả dụng'}
          </p>
        )}
      </div>
      <div className="stage-copy">
        <p className="stage-kind">{exercise.group} <span /> {exercise.equipment}</p>
        <h2>{exercise.name}</h2>
        <div className="stage-stats">
          <span><Dumbbell size={16} /> {stats.primary}</span>
          {stats.secondary && <span><Clock3 size={16} /> {stats.secondary}</span>}
        </div>
        {action && (
          <button className="button button-orange stage-action" onClick={action.onClick}>
            {action.label} <ArrowUpRight size={18} />
          </button>
        )}
        {children}
      </div>
      <footer className="stage-footer">
        <div className="stage-controls" role="group" aria-label="Điều khiển mô phỏng">
          {hasMotion && <button type="button" className="stage-play" onClick={togglePlay} disabled={!canModel} aria-label={playing ? 'Tạm dừng mô phỏng' : 'Phát mô phỏng'} title={playing ? 'Tạm dừng' : 'Phát mô phỏng'}>{playing ? <Pause size={16} /> : <Play size={16} />}</button>}
          <button type="button" onClick={() => selectView(view === 'front' ? 'side' : 'front')} disabled={!canModel} aria-label={view === 'front' ? 'Xem góc bên' : 'Xem chính diện'} title={view === 'front' ? 'Xem góc bên' : 'Xem chính diện'}><ScanLine size={16} /></button>
          <button type="button" onClick={() => { scene.current?.reset(); setView('angled'); }} disabled={!canModel} aria-label="Đặt lại góc nhìn và tư thế" title="Đặt lại góc nhìn"><RotateCcw size={15} /></button>
          {hasMotion && <button type="button" onClick={changeSpeed} disabled={!canModel} aria-label={slow ? 'Chạy ở tốc độ thường' : 'Chạy chậm một nửa'} aria-pressed={slow}>{slow ? '0.5×' : '1×'}</button>}
        </div>
        {hasMotion && (
          <input ref={slider} className="stage-timeline" type="range" min="0" max="1000" defaultValue="0"
            onChange={seek} disabled={!canModel} aria-label="Tua qua động tác" title="Tua qua động tác" />
        )}
        {canModel && <span className="stage-hint"><Move3d size={15} /> Kéo để xoay</span>}
      </footer>
    </section>
  );
}
