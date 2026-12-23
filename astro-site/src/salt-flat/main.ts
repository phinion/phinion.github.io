import { dayGradient, nameAt } from './day';
import { createRenderer } from './render';

const LOOP_SECONDS = 600;
const START_HOUR = 5.4;

const canvas = document.querySelector<HTMLCanvasElement>('#scene')!;
const panel = document.querySelector<HTMLElement>('#dev')!;
const slider = panel.querySelector<HTMLInputElement>('input')!;
const toggle = panel.querySelector<HTMLButtonElement>('button')!;
const clock = panel.querySelector<HTMLOutputElement>('output')!;

// ?t=18.2 opens at that hour.
const asked = parseFloat(new URLSearchParams(location.search).get('t') ?? '');
let day = (((Number.isFinite(asked) ? asked : START_HOUR) / 24) % 1 + 1) % 1;
let playing = !matchMedia('(prefers-reduced-motion: reduce)').matches;
let holding = false;

function showTime() {
  const minutes = Math.floor(day * 1440 + 1e-6);
  const time = [minutes / 60, minutes % 60].map((v) => String(Math.floor(v)).padStart(2, '0')).join(':');
  const label = `${time} ${nameAt(day * 24)}`;
  if (clock.value === label) return;
  clock.value = label;
  slider.setAttribute('aria-valuetext', label);
  if (!holding) slider.value = String(day * 1440);
}

function setPlaying(on: boolean) {
  playing = on;
  toggle.dataset.playing = String(on);
  toggle.setAttribute('aria-label', on ? 'Pause' : 'Play');
}

slider.style.setProperty('--day', dayGradient());
slider.addEventListener('input', () => {
  // The right-hand end is the last minute of the day, not midnight again.
  day = Math.min(slider.valueAsNumber / 1440, 0.99999);
  showTime();
});
slider.addEventListener('pointerdown', () => (holding = true));
for (const end of ['pointerup', 'pointercancel']) addEventListener(end, () => (holding = false));
toggle.addEventListener('click', () => setPlaying(!playing));
addEventListener('keydown', (event) => {
  if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
  if (event.key === ' ' && event.target !== toggle) {
    event.preventDefault();
    setPlaying(!playing);
  } else if (event.key.toLowerCase() === 'h') {
    panel.hidden = !panel.hidden;
  }
});
setPlaying(playing);
showTime();

const renderer = createRenderer(canvas);
if (!renderer) {
  document.body.classList.add('unsupported');
} else {
  canvas.addEventListener('webglcontextlost', (event) => event.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => location.reload());

  let last = performance.now();
  let seconds = 0;
  let slow = 0;
  let counted = 0;
  let adapting = true;

  const tick = (now: number) => {
    const gap = (now - last) / 1000;
    last = now;
    // A long gap means the tab was hidden, not that the machine is slow.
    const step = Math.min(gap, 0.1);
    seconds += step;
    if (playing && !holding) day = (day + step / LOOP_SECONDS) % 1;
    renderer.draw(day, seconds);
    showTime();

    if (adapting && gap < 0.5 && seconds > 1) {
      counted++;
      if (gap > 0.036) slow++; // Under 30 fps; screens capped at 30 are fine.
      if (counted === 60) {
        if (slow > 30) adapting = renderer.ease();
        counted = slow = 0;
      }
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
