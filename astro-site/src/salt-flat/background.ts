// The salt flat as the backdrop of the site. Scrolling turns the day and lowers
// the viewer toward the water; the cursor leaves ripples in it.
import { createRenderer, RIPPLES, type Ripple } from './render';
import { isNight } from './night';

const LENS = 1.2; // sky.glsl
const EYE = 1.6; // metres above the salt, as in scene.glsl
const GROUND: [number, number] = [0.34, 0.6]; // horizon at the top and bottom of a page

const still = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
const paused = () => root.dataset.motion === 'paused';

/** Each page names the hours it scrolls through: <body data-hours="6.6 21.4">. */
function target() {
  const [from, to] = (document.body.dataset.hours ?? '7 18').split(' ').map(Number);
  const room = root.scrollHeight - innerHeight;
  const p = room > 40 ? Math.min(1, Math.max(0, scrollY / room)) : 0;
  return { hour: from + (to - from) * p, ground: GROUND[0] + (GROUND[1] - GROUND[0]) * p };
}

export function startBackground(canvas: HTMLCanvasElement) {
  const renderer = createRenderer(canvas, 1);
  if (!renderer) return;

  canvas.addEventListener('webglcontextlost', (event) => event.preventDefault());
  canvas.addEventListener('webglcontextrestored', () => location.reload());

  let { hour, ground } = target();
  let travel = scrollY * 0.006;
  let seconds = 40;
  let last = performance.now();
  let ripples: Ripple[] = [];
  let nextDrop = 1;
  let px = -1;
  let py = -1;
  let slow = 0;
  let counted = 0;
  let adapting = true;
  let shown = 0;
  let night = root.hasAttribute('data-night');
  // Page changes replace the attributes of <html>.
  document.addEventListener('astro:after-swap', () => root.toggleAttribute('data-night', night));

  /** Drops a ripple at a point on the screen, if there is water there. */
  function drop(x: number, y: number, size = 1) {
    const down = (ground - (1 - y / innerHeight)) * LENS;
    if (down < 0.035) return;
    const reach = EYE / down;
    ripples.push([(x / innerWidth - 0.5) * (innerWidth / innerHeight) * LENS * reach, reach, 0, reach * 0.34 * size]);
    ripples = ripples.slice(-RIPPLES);
  }

  addEventListener('pointermove', (event) => {
    if (Math.hypot(event.clientX - px, event.clientY - py) < 70) return;
    px = event.clientX;
    py = event.clientY;
    drop(px, py, 0.7);
  }, { passive: true });
  addEventListener('pointerdown', (event) => drop(event.clientX, event.clientY, 1.8), { passive: true });

  function tick(now: number) {
    requestAnimationFrame(tick);
    const gap = (now - last) / 1000;
    last = now;
    const frozen = still.matches || paused();
    // Held still, it needs only enough frames to settle, then a look after changes.
    const aim = target();
    const settled = Math.abs(aim.hour - hour) < 0.01 && Math.abs(aim.ground - ground) < 0.0005;
    if (frozen && settled && shown > 24 && canvas.clientWidth === width && canvas.clientHeight === height) return;
    shown = settled ? shown + 1 : 0;
    width = canvas.clientWidth;
    height = canvas.clientHeight;

    const step = Math.min(gap, 0.1);
    const ease = still.matches ? 1 : 1 - Math.exp(-step * 3.2);
    hour += (aim.hour - hour) * ease;
    ground += (aim.ground - ground) * ease;
    travel += (scrollY * 0.006 - travel) * ease;

    if (!frozen) {
      seconds += step;
      for (const ripple of ripples) ripple[2] += step;
      ripples = ripples.filter((ripple) => ripple[2] < 4);
      nextDrop -= step;
      if (nextDrop < 0) {
        nextDrop = 0.5 + Math.random() * 1.6;
        drop(Math.random() * innerWidth, innerHeight * (1 - ground * Math.random() * 0.9), 0.6 + Math.random());
      }
    }
    if (isNight(hour) !== night) {
      night = !night;
      root.toggleAttribute('data-night', night);
    }

    renderer!.draw(hour / 24, seconds, { ground, travel, ripples });
    canvas.dataset.ready = '';

    if (adapting && gap < 0.5 && seconds > 42) {
      counted++;
      if (gap > 0.036) slow++; // Under 30 fps; screens capped at 30 are fine.
      if (counted === 60) {
        if (slow > 24) adapting = renderer!.ease();
        counted = slow = 0;
      }
    }
  }
  let width = 0;
  let height = 0;
  requestAnimationFrame(tick);
}
