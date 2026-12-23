// Makes the bubbles behave like bubbles. Each one is a small spring: it drifts,
// swells under the cursor, leans toward it, and is nudged aside by its
// neighbours. Columns also slide at their own pace as the page scrolls.
//
// Positions are measured once per layout, never per frame, and only `transform`
// changes, so nothing here causes reflow.

interface Bubble {
  el: HTMLElement;
  grow: number;
  // At rest, in page coordinates
  cx: number;
  cy: number;
  w: number;
  h: number;
  /** Middle of its set of columns, and how fast its column slides past it. */
  middle: number;
  depth: number;
  seed: number;
  // Springs: value and velocity
  x: number;
  y: number;
  s: number;
  vx: number;
  vy: number;
  vs: number;
  tx: number;
  ty: number;
  near: boolean;
}

const COLUMN_DEPTH = [0.055, -0.075, 0.03, -0.05];
const STIFFNESS = 150;
const DAMPING = 15;

const still = matchMedia('(prefers-reduced-motion: reduce)');
const touch = matchMedia('(hover: none)');
const root = document.documentElement;

let bubbles: Bubble[] = [];
let active: Bubble | undefined;
let pointer = { x: 0, y: 0 };
let lastScroll = 0;
let rush = 0;
let last = 0;
let clock = 0;
let running = false;

function pagePosition(el: HTMLElement) {
  let x = 0;
  let y = 0;
  for (let at: HTMLElement | null = el; at; at = at.offsetParent as HTMLElement | null) {
    x += at.offsetLeft;
    y += at.offsetTop;
  }
  return { x, y };
}

function measure() {
  const known = new Map(bubbles.map((bubble) => [bubble.el, bubble]));
  bubbles = [...document.querySelectorAll<HTMLElement>('main .bubble:not([data-grow="1"])')]
    .filter((el) => el.offsetWidth > 0)
    .map((el, i) => {
      const { x, y } = pagePosition(el);
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      const columns = el.closest<HTMLElement>('.columns');
      let middle = 0;
      let depth = 0;
      if (columns) {
        const box = pagePosition(columns);
        const count = Number(getComputedStyle(columns).columnCount) || 1;
        const column = Math.min(count - 1, Math.floor(((x + w / 2 - box.x) / columns.offsetWidth) * count));
        middle = box.y + columns.offsetHeight / 2;
        depth = count > 1 ? COLUMN_DEPTH[column % 4] * Math.min(1, innerWidth / 1100) : 0;
      }
      const from = known.get(el);
      return {
        el, w, h, middle, depth,
        grow: Number(el.dataset.grow),
        cx: x + w / 2, cy: y + h / 2,
        seed: i * 2.4,
        x: from?.x ?? 0, y: from?.y ?? 0, s: from?.s ?? 1,
        vx: 0, vy: 0, vs: 0, tx: from?.tx ?? 0, ty: from?.ty ?? 0,
        near: true,
      };
    });
  active = active && bubbles.find((bubble) => bubble.el === active!.el);
}

const slide = (b: Bubble) =>
  Math.max(-80, Math.min(80, (b.middle - scrollY - innerHeight / 2) * b.depth));

function setActive(next?: Bubble) {
  if (next === active) return;
  active?.el.classList.remove('big', 'settled');
  active = next;
  active?.el.classList.add('big');
}

const find = (target: EventTarget | null) => {
  const el = target instanceof Element ? target.closest<HTMLElement>('.bubble') : null;
  return el ? bubbles.find((bubble) => bubble.el === el) : undefined;
};

/** With no cursor to follow, the bubble in the middle of the screen swells. */
function pickCentre() {
  let best: Bubble | undefined;
  let distance = innerHeight * 0.3;
  for (const b of bubbles) {
    if (!b.near || b.w < 120) continue;
    const away = Math.abs(b.cy + slide(b) - scrollY - innerHeight * 0.45) + Math.abs(b.cx - innerWidth / 2) * 0.12;
    if (away < distance) {
      distance = away;
      best = b;
    }
  }
  setActive(best);
}

function frame(now: number) {
  if (still.matches) {
    running = false;
    root.classList.remove('live');
    for (const b of bubbles) b.el.style.transform = '';
    return;
  }
  requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, 1 / 30);
  last = now;
  const drifting = root.dataset.motion !== 'paused';
  if (drifting) clock += dt;

  // Scrolling fast stretches everything a little, like bubbles in a current.
  const scrolled = scrollY - lastScroll;
  lastScroll = scrollY;
  rush += (Math.max(-60, Math.min(60, scrolled)) - rush) * 0.12;
  if (touch.matches && Math.abs(rush) > 0.3) pickCentre();

  const swell = active ? Math.min(active.grow, (innerWidth - 16) / active.w) : 1;
  const push = active && {
    x: (active.w * (swell - 1)) / 2,
    y: (active.h * (swell - 1)) / 2,
    cy: active.cy + slide(active),
  };

  for (const b of bubbles) {
    const shift = slide(b);
    const top = b.cy + shift - scrollY;
    const near = top > -b.h - 200 && top < innerHeight + b.h + 200;
    if (!near && !b.near) continue;
    b.near = near;

    let goalX = 0;
    let goalY = 0;
    let goalS = 1;
    let leanX = 0;
    let leanY = 0;

    if (b === active) {
      goalS = swell;
      if (!touch.matches) {
        leanX = Math.max(-1, Math.min(1, (pointer.x - b.cx) / (b.w / 2)));
        leanY = Math.max(-1, Math.min(1, (pointer.y - top) / (b.h / 2)));
        if (!b.el.matches(':hover')) leanX = leanY = 0;
      }
      // Keep the swollen bubble on the screen.
      const half = (b.w * swell) / 2 + 8;
      goalX = Math.max(half - b.cx, 0) + Math.min(root.clientWidth - half - b.cx, 0) + leanX * 4;
      goalY = leanY * 4;
    } else if (active && push && active.grow > 1) {
      const dx = b.cx - active.cx;
      const dy = b.cy + shift - push.cy;
      // How far apart they are, where 1 means touching on that axis.
      const ax = dx / ((b.w + active.w) / 2);
      const ay = dy / ((b.h + active.h) / 2);
      const gap = Math.hypot(Math.max(0, Math.abs(dx) - (b.w + active.w) / 2), Math.max(0, Math.abs(dy) - (b.h + active.h) / 2));
      const felt = Math.exp(-gap / 190);
      const total = ax ** 4 + ay ** 4 || 1;
      goalX = Math.sign(dx) * push.x * felt * (ax ** 4 / total);
      goalY = Math.sign(dy) * push.y * felt * (ay ** 4 / total);
      goalS = 1 - 0.05 * felt;
    }

    if (drifting && b !== active) {
      const reach = Math.min(5, b.w * 0.03);
      goalX += Math.sin(clock * 0.7 + b.seed) * reach;
      goalY += Math.cos(clock * 0.55 + b.seed * 1.7) * reach;
    }

    b.vx += ((goalX - b.x) * STIFFNESS - b.vx * DAMPING) * dt;
    b.vy += ((goalY - b.y) * STIFFNESS - b.vy * DAMPING) * dt;
    b.vs += ((goalS - b.s) * STIFFNESS - b.vs * (DAMPING - 3)) * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.s += b.vs * dt;
    b.tx += (leanX - b.tx) * Math.min(1, dt * 9);
    b.ty += (leanY - b.ty) * Math.min(1, dt * 9);

    // A swelling bubble wobbles: wide while it grows, tall as it springs back.
    const wobble = Math.max(-0.05, Math.min(0.05, b.vs * 0.018 - Math.abs(rush) * 0.0005));
    const tilt = Math.min(1, 260 / b.w) * 9;
    b.el.style.transform =
      `translate3d(${b.x.toFixed(2)}px,${(b.y + shift).toFixed(2)}px,0) perspective(900px) ` +
      `rotateX(${(-b.ty * tilt).toFixed(2)}deg) rotateY(${(b.tx * tilt).toFixed(2)}deg) ` +
      `scale(${(b.s * (1 + wobble)).toFixed(4)},${(b.s * (1 - wobble)).toFixed(4)})`;

    if (b === active) b.el.classList.toggle('settled', Math.abs(b.vs) < 0.01 && Math.abs(b.s - goalS) < 0.004);

    if (b === active || Math.abs(b.tx) + Math.abs(b.ty) > 0.01) {
      const { style } = b.el;
      style.setProperty('--mx', (-0.5 + b.tx * 0.8).toFixed(3));
      style.setProperty('--my', (-0.7 + b.ty * 0.5).toFixed(3));
      style.setProperty('--lean-x', b.tx.toFixed(3));
      style.setProperty('--lean-y', b.ty.toFixed(3));
    }
  }
  fizz(dt, drifting);
}

/* ---- The small ones, which rise, slip past at different depths, and pop ---- */

interface Speck { el: HTMLElement; x: number; y: number; size: number; depth: number; popped: number }
let specks: Speck[] = [];

function gatherSpecks() {
  specks = [...document.querySelectorAll<HTMLElement>('.fizz i')].map((el, i) => {
    const size = el.offsetWidth;
    return { el, size, x: el.offsetLeft, y: ((i * 0.618) % 1) * innerHeight, depth: size / 70, popped: 0 };
  });
}

function fizz(dt: number, drifting: boolean) {
  const span = innerHeight + 160;
  for (const speck of specks) {
    if (speck.popped > 0) {
      speck.popped -= dt;
      if (speck.popped <= 0) {
        speck.y = innerHeight + 60;
        speck.el.classList.remove('popped');
      }
      continue;
    }
    if (drifting) speck.y -= dt * (14 + speck.depth * 26);
    speck.y -= rush * speck.depth * 0.55;
    speck.y = ((((speck.y + 80) % span) + span) % span) - 80;
    const sway = Math.sin(clock * 0.9 + speck.x) * 12;
    speck.el.style.transform = `translate3d(${sway.toFixed(1)}px,${speck.y.toFixed(1)}px,0)`;
    const r = speck.size / 2;
    if (Math.hypot(pointer.x - speck.x - sway - r, pointer.y - speck.y - r) < r + 4) {
      speck.popped = 0.6 + Math.random() * 2;
      speck.el.classList.add('popped');
    }
  }
}

function start() {
  setActive();
  measure();
  gatherSpecks();
  lastScroll = scrollY;
  if (still.matches) return;
  root.classList.add('live');
  if (touch.matches) pickCentre();
  if (running) return;
  running = true;
  last = performance.now();
  requestAnimationFrame(frame);
}

const resized = new ResizeObserver(measure);
// Filtering and sorting move bubbles without always resizing the page.
const rearranged = new MutationObserver(measure);

export function startBubbles() {
  addEventListener('pointermove', (event) => {
    pointer = { x: event.clientX, y: event.clientY };
  }, { passive: true });
  document.addEventListener('pointerover', (event) => {
    if (event.pointerType === 'mouse') setActive(find(event.target));
  });
  document.documentElement.addEventListener('pointerleave', () => setActive());
  document.addEventListener('focusin', (event) => {
    if ((event.target as Element).matches(':focus-visible')) setActive(find(event.target));
  });
  document.addEventListener('focusout', () => {
    if (!touch.matches) setActive();
  });
  still.addEventListener('change', start);

  document.addEventListener('astro:page-load', () => {
    resized.disconnect();
    rearranged.disconnect();
    const main = document.querySelector('main');
    if (main) {
      resized.observe(main);
      rearranged.observe(main, { subtree: true, childList: true, attributeFilter: ['hidden'] });
    }
    start();
  });
}
