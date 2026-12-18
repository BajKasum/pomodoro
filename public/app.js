import { ROUNDS, suggestBreaks, durationMs, createTimer, start, pause, tick, completedRounds } from './timer.js';
const LABELS = { focus: 'Focus', shortBreak: 'Short break', longBreak: 'Long break' };

const form = document.querySelector('#settings');
const ring = document.querySelector('#ring');
const phaseText = document.querySelector('#phase');
const timeText = document.querySelector('#time');
const roundText = document.querySelector('#round');
const toggleButton = document.querySelector('#toggle');
const resetButton = document.querySelector('#reset');
const dots = document.querySelectorAll('.dots span');
const presetButtons = document.querySelectorAll('[data-preset]');

let settings = readSettings();
let timer = createTimer(settings);
let audio;

function readSettings() {
  const read = ({ value, max }) => Math.min(Number(max), Math.max(1, Math.round(Number(value)) || 1));
  const { focus, shortBreak, longBreak } = form.elements;
  return { focus: read(focus), shortBreak: read(shortBreak), longBreak: read(longBreak) };
}

function fillForm(values) {
  Object.entries(values).forEach(([name, value]) => { form.elements[name].value = value; });
}

function applySettings() {
  settings = readSettings();
  fillForm(settings);
  timer = createTimer(settings);
  render();
}

function formatTime(ms) {
  const seconds = Math.ceil(ms / 1000);
  return [Math.floor(seconds / 60), seconds % 60].map((part) => String(part).padStart(2, '0')).join(':');
}

function render() {
  const time = formatTime(timer.remaining);
  const running = timer.endsAt !== null;
  const current = `${settings.focus},${settings.shortBreak},${settings.longBreak}`;

  document.body.dataset.phase = timer.phase;
  document.title = running ? `${time} · ${LABELS[timer.phase]}` : 'Pomodoro';
  phaseText.textContent = LABELS[timer.phase];
  timeText.textContent = time;
  roundText.textContent = `Round ${timer.round} of ${ROUNDS}`;
  toggleButton.textContent = running ? 'Pause' : 'Start';
  ring.style.setProperty('--progress', 1 - timer.remaining / durationMs(settings, timer.phase));
  dots.forEach((dot, index) => dot.classList.toggle('done', index < completedRounds(timer)));
  presetButtons.forEach((button) => button.classList.toggle('active', button.dataset.preset === current));
}

function ringBell() {
  [0, 0.45, 0.9].forEach((delay) => {
    const at = audio.currentTime + delay;
    const volume = audio.createGain();
    volume.gain.setValueAtTime(0.3, at);
    volume.gain.exponentialRampToValueAtTime(0.001, at + 0.6);
    volume.connect(audio.destination);
    [1318.5, 2637].forEach((frequency) => {
      const tone = audio.createOscillator();
      tone.frequency.value = frequency;
      tone.connect(volume);
      tone.start(at);
      tone.stop(at + 0.6);
    });
  });
}

toggleButton.addEventListener('click', () => {
  audio ??= new AudioContext();
  audio.resume();
  timer = timer.endsAt === null ? start(timer, Date.now()) : pause(timer, Date.now());
  render();
});

resetButton.addEventListener('click', () => {
  timer = createTimer(settings);
  render();
});

presetButtons.forEach((button) => button.addEventListener('click', () => {
  const [focus, shortBreak, longBreak] = button.dataset.preset.split(',');
  fillForm({ focus, shortBreak, longBreak });
  applySettings();
}));

form.addEventListener('change', (event) => {
  if (event.target.name === 'focus') fillForm(suggestBreaks(readSettings().focus));
  applySettings();
});

// Ticks from a worker: browsers slow down normal timers in background tabs, so the bell would be late.
const ticker = new Worker(URL.createObjectURL(new Blob(['setInterval(() => postMessage(0), 250)'], { type: 'text/javascript' })));

ticker.onmessage = () => {
  if (timer.endsAt === null) return;
  const next = tick(timer, settings, Date.now());
  if (next.phase !== timer.phase) ringBell();
  timer = next;
  render();
};

render();
