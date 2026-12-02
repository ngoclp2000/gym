import * as THREE from 'three';
import { addStage, loadTrainer, makeAthlete } from './model.js';

const defaultView = { angle: .78, elevation: .14, y: .858, z: 0, height: 2.02, width: 1.77, phase: .32 };
const exerciseViews = {
  deadlift: { angle: 1.01 },
  hinge: { angle: 1.01 },
  lunge: { angle: -.99, z: -.20, phase: .249 },
  bridge: { angle: 1.12, elevation: .26, y: .46, z: -.04, height: 1.53, width: 2.37, mat: -.06, phase: .51 },
  pushup: { angle: 1.17, elevation: .27, y: .42, z: .085, height: 1.55, width: 2.43, mat: .06, phase: .41 },
  row: { angle: 1.05, y: .82, phase: .50 },
  press: { y: 1.10, height: 2.38, phase: .50 },
  deadbug: { angle: -.96, elevation: .40, y: .42, z: -.05, height: 1.65, width: 2.62, mat: -.06, phase: .23 },
  plank: { angle: 1.20, elevation: .21, y: .43, z: .45, height: 1.52, width: 2.46, mat: .45, phase: 0 },
};

export async function createScene(canvas, exerciseId, exercise, onFailure, onPhase = () => {}) {
  const source = await loadTrainer();
  if (!canvas.isConnected) return null;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.01;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera();
  const athlete = makeAthlete(scene, source, exerciseId, exercise.load);
  const framing = { ...defaultView, ...exerciseViews[exerciseId] };
  addStage(scene, framing.mat);

  let playing = false;
  let speed = 1;
  let phase = framing.phase;
  let azimuth = framing.angle;
  let elevation = framing.elevation;
  let previousTime = 0;
  let frame = 0;
  let drag;
  let lost = false;
  let shaderFailed = false;
  renderer.debug.onShaderError = () => { shaderFailed = true; };

  const target = new THREE.Vector3(0, framing.y, framing.z);

  function render() {
    if (lost) return;
    const distance = 6;
    const radius = distance * Math.cos(elevation);
    camera.position.set(
      radius * Math.sin(azimuth),
      target.y + distance * Math.sin(elevation),
      radius * Math.cos(azimuth),
    );
    camera.lookAt(target);
    athlete.update(phase);
    renderer.render(scene, camera);
    if (shaderFailed) {
      lost = true;
      cancelAnimationFrame(frame);
      onFailure(true);
    }
  }

  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    const aspect = width / height;
    const vertical = Math.max(framing.height, framing.width / aspect) / 2;
    camera.top = vertical;
    camera.bottom = -vertical;
    camera.left = -vertical * aspect;
    camera.right = vertical * aspect;
    camera.near = .01;
    camera.far = 30;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    render();
  }

  function setPhase(next) {
    phase = Math.max(0, Math.min(1, next));
    onPhase(phase);
    render();
  }

  function tick(time) {
    if (previousTime) setPhase((phase + Math.min(time - previousTime, 80) * speed / (athlete.duration * 1000)) % 1);
    previousTime = time;
    if (!lost) frame = requestAnimationFrame(tick);
  }

  function play(next) {
    playing = next;
    previousTime = 0;
    cancelAnimationFrame(frame);
    if (next && !lost && exerciseId !== 'plank') frame = requestAnimationFrame(tick);
  }

  function setView(view) {
    azimuth = view === 'front' ? 0 : view === 'side' ? Math.sign(framing.angle) * Math.PI / 2 : framing.angle;
    elevation = view === 'front' && framing.mat !== undefined ? .40 : framing.elevation;
    render();
  }

  function reset() {
    phase = framing.phase;
    onPhase(phase);
    setView('angled');
  }

  function startDrag(event) {
    if (!event.isPrimary || event.button !== 0) return;
    drag = { x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  }

  function moveDrag(event) {
    if (!drag || !event.isPrimary) return;
    azimuth -= (event.clientX - drag.x) * .013;
    elevation += (event.clientY - drag.y) * .009;
    elevation = Math.max(-.09, Math.min(.86, elevation));
    drag = { x: event.clientX, y: event.clientY };
    render();
  }

  function endDrag() {
    drag = undefined;
  }

  function onLoss(event) {
    event.preventDefault();
    lost = true;
    cancelAnimationFrame(frame);
    onFailure(true);
  }

  function onRestore() {
    lost = false;
    shaderFailed = false;
    render();
    if (!lost) onFailure(false);
    play(playing);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(canvas);
  canvas.addEventListener('pointerdown', startDrag);
  canvas.addEventListener('pointermove', moveDrag);
  canvas.addEventListener('lostpointercapture', endDrag);
  canvas.addEventListener('webglcontextlost', onLoss);
  canvas.addEventListener('webglcontextrestored', onRestore);
  reset();
  resize();

  return {
    play, setView, setPhase, reset,
    get available() { return !lost; },
    setSpeed(next) { speed = next; },
    dispose() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      canvas.removeEventListener('pointerdown', startDrag);
      canvas.removeEventListener('pointermove', moveDrag);
      canvas.removeEventListener('lostpointercapture', endDrag);
      canvas.removeEventListener('webglcontextlost', onLoss);
      canvas.removeEventListener('webglcontextrestored', onRestore);
      athlete.dispose();
      const geometries = new Set();
      const materials = new Set();
      scene.traverse((object) => {
        if (object.geometry) geometries.add(object.geometry);
        if (object.material) materials.add(object.material);
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => {
        material.map?.dispose();
        material.dispose();
      });
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
