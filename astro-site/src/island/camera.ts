const map = document.querySelector('main')!;
const world = document.getElementById('world')!;
const dialog = document.querySelector('dialog')!;
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const pointers = new Map<number, PointerEvent>();
// Give paths extra vertical space on portrait screens.
const stretch = () => Math.min(1.42,Math.max(1,innerHeight/innerWidth));
const fit = () => Math.min(innerWidth/1050, innerHeight/(905*stretch()));
const clamp = (v:number, bound:number) => Math.min(bound, Math.max(-bound, v));
let scale = fit(), x = 0, y = 0;
let dragged = false;
let tabbing = false;
window.addEventListener('keydown', e => { tabbing = e.key === 'Tab' });
window.addEventListener('pointerdown', () => { tabbing = false });

function render(smooth = false) {
  x = clamp(x,460*scale);
  y = clamp(y,340*scale*stretch());
  world.style.setProperty('--vertical', String(1/stretch()));
  world.style.transition = smooth && !motion.matches ? 'transform .32s ease-out' : '';
  world.style.transform = `translate(${x}px,${y}px) scale(${scale},${scale*stretch()})`;
  world.style.setProperty('--label', String(Math.max(.68, Math.min(2.1,1/scale))));
}

function reset() {
  x = y = 0;
  scale = fit();
  render(true);
}

function zoom(factor:number, cx=innerWidth/2, cy=innerHeight/2, smooth=true) {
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
  if (e.button || pointers.size>=2) return;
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
  e.preventDefault();
  zoom(Math.exp(-clamp(e.deltaY*(e.deltaMode ? 16 : 1),150)*.002),e.clientX,e.clientY);
},{passive:false});

document.getElementById('in')!.onclick = () => zoom(1.3);
document.getElementById('out')!.onclick = () => zoom(1/1.3);
document.getElementById('reset')!.onclick = reset;
document.querySelectorAll<HTMLButtonElement>('[data-open]').forEach(button => {
  button.onclick = e => {
    if (map.contains(button) && dragged && e.detail) return;
    dialog.querySelectorAll('section').forEach(section => {
      section.hidden = section.id !== button.dataset.open;
      section.querySelector('h2')!.id = section.hidden ? '' : 'heading';
    });
    if (!dialog.open) dialog.showModal();
    dialog.querySelector('button')!.focus();
    dialog.scrollTop = 0;
  };
  if (map.contains(button)) button.onfocus = () => {
    if (!tabbing) return;
    const rect = button.getBoundingClientRect();
    if (rect.left >= 0 && rect.right <= innerWidth &&
        rect.top >= 80 && rect.bottom <= innerHeight-100) return;
    x = (600-button.offsetLeft)*scale;
    y = (480-button.offsetTop)*scale*stretch();
    render(true);
  };
});
dialog.onclick = e => {
  const rect = dialog.getBoundingClientRect();
  if (e.target === dialog && (e.clientX < rect.left || e.clientX > rect.right ||
    e.clientY < rect.top || e.clientY > rect.bottom)) dialog.close();
};
window.addEventListener('resize',reset);
render();
export {};
