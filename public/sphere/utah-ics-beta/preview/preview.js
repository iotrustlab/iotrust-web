'use strict';

// The public IOTrust Lab player supplies both the Unity build and its matching
// synthetic replay. Read the published JSON, without executing the theater HTML.
const walkthrough = 'https://iotrustlab.com/sphere/hello-world-3d/';
const floors = walkthrough + 'floor3d/';
const utilities = {
  treatment: { name: 'Summit Basin Treatment', signals: [
    ['p3_bw_tank_level', 'Backwash tank', 'mm'], ['p3_sequence_state', 'Train sequence'], ['p3_transition_due', 'Transition due'],
  ] },
  distribution: { name: 'North Rim Distribution', signals: [
    ['wd_discharge_kpa', 'Discharge pressure', 'kPa'], ['wd_storage_pct', 'Storage level', '%'], ['wd_power_notice_kw', 'Site power notice', 'kW'],
  ] },
  hydro: { name: 'Canyon Reach Hydro', signals: [
    ['h1_phase_angle', 'Phase angle', '°'], ['h1_speed_pct', 'Unit speed', '%'], ['h1_gen_freq_hz', 'Generator frequency', 'Hz'],
  ] },
};

const id = new URLSearchParams(location.search).get('utility');
const utility = Object.hasOwn(utilities, id) ? utilities[id] : null;
const element = selector => document.querySelector(selector);
const canvas = element('#floor');
const timeline = element('#timeline');
const playButton = element('#play');
const progress = element('#progress');
const canvasStatus = element('#status');
const controller = new AbortController();

let run;
let unity;
let sceneReady = false;
let sentRecord = false;
let disposed = false;
let failed = false;
let startupTimeout;
let time = 0;
let playing = false;
let previousTick = 0;
let animation = 0;
let lastFrame;
const signals = [];

function showFailure() {
  if (disposed) return;
  failed = true;
  clearTimeout(startupTimeout);
  controller.abort();
  canvasStatus.textContent = run
    ? '3D is unavailable here. Explore the modeled readings below.'
    : 'This preview could not load. Open a walkthrough to continue.';
  element('#loading').hidden = false;
  progress.hidden = true;
}

async function readRecord() {
  const response = await fetch(walkthrough + 'theater.html', { credentials: 'omit', signal: controller.signal });
  if (!response.ok) throw new Error('The replay could not be fetched.');
  const html = await response.text();
  const assignment = /<script>\s*window\.ALPINE_THEATER\s*=\s*(\{[\s\S]*?\})\s*;\s*(?:window\.ALPINE_FLOOR3D\s*=|<\/script>)/.exec(html);
  if (!assignment) throw new Error('The replay format has changed.');
  const bundle = JSON.parse(assignment[1]);
  const selected = bundle.runs?.[id + '/take1/off'];
  if (selected?.utility !== id || selected.floor?.utility !== id ||
      selected.floor.schema !== 'sphere-floor-frames/1' || !selected.floor.frames?.length ||
      !selected.frames?.length || !(selected.duration_s > 0)) {
    throw new Error('The matching floor record is unavailable.');
  }
  return selected;
}

function stamp(seconds) {
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}

function clockScene() {
  if (unity && sentRecord && !failed && !disposed) {
    unity.SendMessage('FloorRemote', 'Clock', JSON.stringify({ t: time, playing, speed: 1 }));
  }
}

function draw() {
  timeline.value = String(time);
  element('#time').textContent = stamp(time) + ' / ' + stamp(run.duration_s);
  const frame = run.frames.findLast(item => item.t <= time) || run.frames[0];
  if (lastFrame !== frame) {
    lastFrame = frame;
    for (const { key, unit, output } of signals) {
      const cue = frame.cues[key];
      if (!cue || cue.q === 'unknown' || cue.v == null) output.textContent = 'Unreported';
      else if (typeof cue.v === 'boolean') output.textContent = cue.v ? 'Yes' : 'No';
      else output.textContent = String(cue.v).replaceAll('_', ' ') + (unit ? ' ' + unit : '');
    }
  }
  clockScene();
}

function stop() {
  playing = false;
  cancelAnimationFrame(animation);
  playButton.textContent = 'Play replay';
  clockScene();
}

function tick(now) {
  if (!playing) return;
  const delta = now - previousTick;
  // The scene advances between clock updates, just as it does in the original theater.
  if (delta >= 100) {
    time = Math.min(run.duration_s, time + delta / 1000);
    previousTick = now;
    draw();
    if (time >= run.duration_s) return stop();
  }
  animation = requestAnimationFrame(tick);
}

playButton.addEventListener('click', () => {
  if (playing) return stop();
  if (time >= run.duration_s) time = 0;
  playing = true;
  previousTick = performance.now();
  playButton.textContent = 'Pause replay';
  draw();
  animation = requestAnimationFrame(tick);
});

timeline.addEventListener('input', () => {
  stop();
  time = Number(timeline.value);
  draw();
});

function bindRecord() {
  if (!sceneReady || !unity || !run || sentRecord || failed || disposed) return;
  sentRecord = true;
  unity.SendMessage('FloorRemote', 'Load', JSON.stringify({ name: run.floor.scenario, frames: run.floor }));
  unity.SendMessage('FloorRemote', 'Tour', '1');
  clockScene();
}

// Unity's SphereFloorBridge calls this hook when the scene actually starts and
// acknowledges the record. The loader alone cannot confirm that a floor is ready.
window.sphereFloorPage = {
  fromScene(message) {
    if (disposed || failed || message.bridge !== 'sphere-floor-bridge/1') return;
    if (message.type === 'error') { showFailure(); return; }
    if (message.type === 'ready') {
      sceneReady = true;
      bindRecord();
    }
    if (message.type === 'state' && message.ready && message.name === run?.floor.scenario) {
      clearTimeout(startupTimeout);
      element('#loading').hidden = true;
      canvas.dataset.record = message.name;
      canvas.dataset.replayTime = String(message.t);
    }
  },
};

async function loadUnity() {
  const test = document.createElement('canvas').getContext('webgl2');
  if (!test) throw new Error('WebGL 2 is unavailable.');
  test.getExtension('WEBGL_lose_context')?.loseContext();

  await new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.crossOrigin = 'anonymous';
    script.onload = resolve;
    script.onerror = reject;
    script.src = floors + 'shared/floor.loader.js';
    document.head.append(script);
  });
  if (disposed || failed) return;
  unity = await window.createUnityInstance(canvas, {
    dataUrl: floors + id + '/Build/' + id + '.data',
    frameworkUrl: floors + 'shared/floor.framework.js',
    codeUrl: floors + 'shared/floor.wasm',
    streamingAssetsUrl: floors + id + '/StreamingAssets',
    companyName: 'iotrustlab', productName: 'Alpine Shield · floor view · ' + id,
    productVersion: '1', devicePixelRatio: 1,
  }, value => { progress.value = value; });
  if (disposed || failed) { unity.Quit(); return; }
  bindRecord();
}

async function start() {
  if (!utility) return showFailure();
  document.title = utility.name + ' · Unity floor replay';
  element('#title').textContent = utility.name;
  canvas.setAttribute('aria-label', utility.name + ' modeled process floor');
  for (const [key, label, unit] of utility.signals) {
    const entry = document.createElement('div');
    const term = document.createElement('dt');
    const output = document.createElement('dd');
    term.textContent = label;
    output.textContent = '…';
    entry.append(term, output);
    element('#signals').append(entry);
    signals.push({ key, unit, output });
  }
  startupTimeout = setTimeout(showFailure, 90000);
  try {
    run = await readRecord();
    if (disposed) return;
    timeline.max = String(run.duration_s);
    timeline.disabled = false;
    playButton.disabled = false;
    draw();
    canvasStatus.textContent = 'Loading the Unity floor…';
    await loadUnity();
  } catch { showFailure(); }
}

window.addEventListener('pagehide', () => {
  disposed = true;
  clearTimeout(startupTimeout);
  controller.abort();
  stop();
  if (unity) unity.Quit();
}, { once: true });
canvas.addEventListener('webglcontextlost', showFailure);
document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });

// The permanent lab walkthrough has its own player. Direct workshop-preview
// bookmarks share the shorter access window of the workshop catalog.
async function openWorkshopPreview() {
  const deadline = Date.parse('2026-12-16T08:00:00Z');
  const leavePreview = () => location.replace('../');
  if (Date.now() >= deadline) return leavePreview();
  try {
    const response = await fetch(
      'https://utah-ics-catalog.proud-owlet-9643.chatgpt.site/api/cluster-edition',
      { cache: 'no-store', credentials: 'omit', signal: controller.signal },
    );
    if (response.status === 410) return leavePreview();
    if (!response.ok) return showFailure();
    const {closesAt, serverTime} = await response.json();
    const remaining = Math.min(deadline - Date.now(), closesAt - serverTime);
    if (!Number.isFinite(remaining) || remaining <= 0) return leavePreview();
    setTimeout(leavePreview, remaining);
    await start();
  } catch {
    if (!disposed) showFailure();
  }
}

openWorkshopPreview();
