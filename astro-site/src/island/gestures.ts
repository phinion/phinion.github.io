import { motion } from './motion';
import { moving } from './transitions';

function atEdge(page: HTMLElement, direction: number) {
  // The map clips oversized decorative layers and never scrolls internally.
  if (page.dataset.scene === 'island') return true;
  const remaining = direction < 0 ? page.scrollTop : page.scrollHeight - page.clientHeight - page.scrollTop;
  return remaining <= motion.edgeTolerance;
}

function nested(target: EventTarget | null, page: HTMLElement) {
  for (let el = target instanceof Element ? target : null; el && el !== page; el = el.parentElement) {
    if (el.matches('input,textarea,select,[contenteditable]')) return true;
    if (el.scrollHeight > el.clientHeight && /auto|scroll/.test(getComputedStyle(el).overflowY)) return true;
  }
  return false;
}

// Bound once. The current page is null in interactive mode and inside dialogs.
export function bindGestures(getPage: () => HTMLElement | null, step: (direction:number) => void) {
  let last = -Infinity;
  let distance = 0;
  let previousDelta = 0;
  let native = false;
  let consumed = false;
  let touch: {page:HTMLElement; x:number; y:number; top:boolean; bottom:boolean} | undefined;

  // A click or keyboard action ends the previous wheel burst. Otherwise
  // settling a keyboard flip can swallow the first scroll in the new mode.
  function endWheelBurst() {
    consumed = false;
    last = -Infinity;
  }
  window.addEventListener('pointerdown', endWheelBurst);

  window.addEventListener('wheel', event => {
    const page = getPage();
    if (!page || event.defaultPrevented || event.ctrlKey || event.shiftKey ||
        Math.abs(event.deltaX) >= Math.abs(event.deltaY) || nested(event.target,page)) return;

    // One owner per burst, including the inertial tail after a slide.
    const now = event.timeStamp;
    const direction = Math.sign(event.deltaY);
    const unit = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? page.clientHeight : 1;
    const delta = event.deltaY * unit;
    // Small same-direction deltas often trail a trackpad flick. Give them
    // a longer quiet period without delaying a new wheel notch.
    const reversed = Math.sign(previousDelta) !== direction;
    const tail = consumed && Math.abs(delta) < motion.wheelThreshold;
    if (!moving() && (reversed || now - last > (tail ? motion.momentumQuiet : motion.wheelQuiet))) {
      distance = 0;
      consumed = false;
      native = !atEdge(page,direction);
    }
    last = now;
    previousDelta = delta;
    if (moving()) {
      consumed = true;
      distance = delta;
    }
    if (!consumed && native) {
      // Fixed controls sit outside the native scrollport.
      if (event.target instanceof Node && !page.contains(event.target)) {
        event.preventDefault();
        page.scrollTop += delta;
      }
      return;
    }
    event.preventDefault();
    if (consumed) return;

    if (Math.sign(distance) !== direction) distance = 0;
    distance += delta;
    if (Math.abs(distance) >= motion.wheelThreshold && atEdge(page,direction)) {
      consumed = true;
      step(direction);
    }
  },{passive:false});

  // Native touch scrolling owns the entire swipe unless it BEGAN at a boundary.
  window.addEventListener('touchstart', event => {
    touch = undefined;
    const page = getPage();
    if (!page || moving() || event.touches.length !== 1 || nested(event.target,page) ||
        (window.visualViewport?.scale ?? 1) > 1) return;
    const finger = event.touches[0];
    touch = {page,x:finger.clientX,y:finger.clientY,top:atEdge(page,-1),bottom:atEdge(page,1)};
  },{passive:true});
  window.addEventListener('touchcancel', () => { touch = undefined; });
  window.addEventListener('touchend', event => {
    const start = touch;
    touch = undefined;
    if (!start || start.page !== getPage() || moving() || event.defaultPrevented) return;
    const finger = event.changedTouches[0];
    const dy = start.y - finger.clientY;
    if (Math.abs(dy) < motion.swipeThreshold || Math.abs(dy) <= Math.abs(start.x - finger.clientX)) return;
    if ((dy > 0 ? start.bottom : start.top) && atEdge(start.page,dy)) step(Math.sign(dy));
  },{passive:true});

  window.addEventListener('keydown', event => {
    endWheelBurst();
    const page = getPage();
    if (!page || event.defaultPrevented || event.altKey || event.metaKey || event.ctrlKey ||
        nested(event.target,page)) return;
    const key = event.key;
    if (key === ' ' && event.target instanceof Element && event.target.closest('button,summary,a')) return;
    if (!['ArrowDown','ArrowUp','PageDown','PageUp',' ','Home','End'].includes(key)) return;
    event.preventDefault();
    if (moving()) return;
    if (key === 'Home' || key === 'End') {
      page.scrollTop = key === 'Home' ? 0 : page.scrollHeight;
      return;
    }
    const direction = key.endsWith('Up') || (key === ' ' && event.shiftKey) ? -1 : 1;
    if (!atEdge(page,direction)) {
      page.scrollTop += direction * (key.startsWith('Arrow') ? 48 : page.clientHeight * .85);
    } else if (!event.repeat) step(direction);
  });

  // A long first render can delay delivery of momentum events until after
  // the animation. Start the final quiet period when the page has settled.
  return () => {
    if (consumed) last = performance.now();
    touch = undefined;
  };
}
