import * as THREE from 'three';
import { addStage, makeAthlete } from './model.js';

const referenceAngle = .83;
const initialPhase = .29;
const angles = { angled: referenceAngle, front: 0, side: Math.PI / 2 };
const floorMotions = new Set(['bridge', 'plank', 'pushup', 'deadbug']);

export function createScene(canvas, exercise, onFailure) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera();
  const athlete = makeAthlete(scene);
  addStage(scene);

  let playing = false;
  let speed = 1;
  let phase = initialPhase;
  let azimuth = referenceAngle;
  let elevation = .19;
  let previousTime = 0;
  let frame = 0;
  let drag;
  let lost = false;
  let shaderFailed = false;
  renderer.debug.onShaderError = () => { shaderFailed = true; };

  const floor = floorMotions.has(exercise.motion);
  const inPress = exercise.motion === 'press';
  const target = new THREE.Vector3(0, floor ? .68 : (inPress ? 1.38 : 1.08), floor ? .03 : 0);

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
    athlete.update(exercise, phase);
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
    const vertical = Math.max(inPress ? 3.28 : 2.84, (floor ? 3.05 : 2.68) / aspect) / 2;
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

  function tick(time) {
    if (previousTime) phase = (phase + Math.min(time - previousTime, 80) * speed / 3450) % 1;
    previousTime = time;
    render();
    if (!lost) frame = requestAnimationFrame(tick);
  }

  function play(next) {
    playing = next;
    previousTime = 0;
    cancelAnimationFrame(frame);
    if (next && !lost && exercise.motion !== 'plank') frame = requestAnimationFrame(tick);
  }

  function setView(view) {
    azimuth = angles[view];
    elevation = floor ? .35 : .19;
    render();
  }

  function reset() {
    phase = initialPhase;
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
    play, setView, reset,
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
    },
  };
}
