import { moving, recenter } from './transitions';

const map = document.querySelector('main')!;
const world = document.getElementById('world')!;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const pointers = new Map<number, PointerEvent>();
// Tall windows use their own composition. welcome.css and island.css share this query.
const tall = matchMedia('(max-aspect-ratio: 1/1)');
export const layout = () => tall.matches ? 'tall' as const : 'wide' as const;
// Width and height the camera must keep in view, including room for the controls.
const frames = {wide:[1560,1060],tall:[980,2000]} as const;
// Short windows also lose a strip to the mode switch. island.css raises the board to match.
const fit = () => Math.min(innerWidth/frames[layout()][0], (innerHeight-(innerHeight <= 540 ? 70 : 0))/frames[layout()][1]);
const clamp = (v:number, bound:number) => Math.min(bound, Math.max(-bound, v));
let scale = fit(), x = 0, y = 0;
const cameraEnabled = () => !presenting && !map.hasAttribute('data-welcome');
let dragged = false;
let tabbing = false;
window.addEventListener('keydown', e => { tabbing = e.key === 'Tab' });
window.addEventListener('pointerdown', () => { tabbing = false });

function render(smooth = false) {
  x = clamp(x,world.offsetWidth*.42*scale);
  y = clamp(y,world.offsetHeight*.42*scale);
  world.style.transition = smooth && !motion.matches ? 'transform .32s ease-out' : '';
  world.style.transform = `translate(${x}px,${y}px) scale(${scale})`;
  world.style.setProperty('--label', String(Math.max(.5, Math.min(2.4,1/scale))));
}

function reset(smooth = true) {
  x = y = 0;
  scale = fit();
  render(smooth);
}

function zoom(factor:number, cx=innerWidth/2, cy=innerHeight/2, smooth=true) {
  if (moving()) return;
  const next = Math.max(fit()*.8, Math.min(fit()*3.8,scale*factor));
  x += (cx-innerWidth/2-x)*(1-next/scale);
  y += (cy-innerHeight/2-y)*(1-next/scale);
  scale = next;
  render(smooth);
}

function gesture() {
  const [a,b=a] = pointers.values();
  return {cx:(a.clientX+b.clientX)/2,cy:(a.clientY+b.clientY)/2,
    distance:Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY)};
}

map.onpointerdown = e => {
  if (moving() || (e.target as Element).closest('.modes,.fold') || !cameraEnabled() || e.button || pointers.size>=2) return;
  dragged = pointers.size>0;
  pointers.set(e.pointerId,e);
  ((e.target as Element).closest('button') ?? map).setPointerCapture(e.pointerId);
};
map.onpointermove = e => {
  const last = pointers.get(e.pointerId);
  if (!last || (!dragged && Math.hypot(e.clientX-last.clientX,e.clientY-last.clientY)<5)) return;
  dragged = true;
  const before = gesture();
  pointers.set(e.pointerId,e);
  const after = gesture();
  x += after.cx-before.cx;
  y += after.cy-before.cy;
  zoom(before.distance ? after.distance/before.distance : 1,after.cx,after.cy,false);
};
map.onpointerup = map.onpointercancel = (e:PointerEvent) => pointers.delete(e.pointerId);
map.addEventListener('wheel', e => {
  if (!cameraEnabled()) return;
  e.preventDefault();
  zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode ? 16 : 1),150)*.002),e.clientX,e.clientY);
},{passive:false});

document.getElementById('in')!.onclick = () => zoom(1.3);
document.getElementById('out')!.onclick = () => zoom(1/1.3);
document.getElementById('reset')!.onclick = () => { if (!moving()) reset(); };
map.addEventListener('click', e => {
  if (dragged && e.detail && !(e.target as Element).closest('.modes,.fold')) e.stopPropagation();
});
map.addEventListener('focusin', e => {
  if (moving() || !cameraEnabled() || !tabbing || !(e.target instanceof HTMLButtonElement)) return;
  const button = e.target;
  if (!button.matches('.place')) return;
  const rect = button.getBoundingClientRect();
  if (rect.left >= 0 && rect.right <= innerWidth &&
      rect.top >= 80 && rect.bottom <= innerHeight-100) return;
  x = (world.offsetWidth/2-button.offsetLeft-button.offsetWidth/2)*scale;
  y = (world.offsetHeight/2-button.offsetTop-button.offsetHeight/2)*scale;
  render(true);
});
let previousFit = fit();
window.addEventListener('resize', () => {
  const ratio = fit()/previousFit;
  scale *= ratio;
  x *= ratio;
  y *= ratio;
  previousFit = fit();
  render();
});
render();

let presenting = true;
export function setPresentation(enabled:boolean) {
  if (presenting === enabled) return;
  presenting = enabled;
  pointers.clear();
  dragged = false;
}

export function centerCamera(done:() => void) {
  pointers.clear();
  recenter(world,() => reset(false),done);
}
