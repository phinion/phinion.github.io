import { closePanels, showPanel, showProject, onProjectClose } from './panels';

// Scenes stay mounted so the map camera and room scroll positions survive navigation.
const scenes = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let active = 'island';
let lastFocus: HTMLElement | null = null;

function sync() {
  const [name,key] = location.hash.slice(1).split('/');
  const scene = scenes.find(s => s.dataset.scene === name) ?? scenes[0];
  const changed = active !== scene.dataset.scene;
  closePanels();
  if (changed) {
    active = scene.dataset.scene!;
    for (const el of scenes) el.hidden = el !== scene;
    scene.querySelectorAll<SVGImageElement>('image[data-src]').forEach(image => {
      image.setAttribute('href',image.dataset.src!);
      delete image.dataset.src;
    });
    if (!reduced.matches) scene.animate([
      {opacity:0,transform:'scale(1.055)'}, {opacity:1,transform:'scale(1)'}
    ], {duration:390,easing:'ease-out'});
    if (active === 'island') lastFocus?.focus({preventScroll:true});
    else scene.querySelector('button')?.focus({preventScroll:true});
  }
  if (key && scene.querySelector(`[data-open="${CSS.escape(active+'/'+key)}"]`)) {
    showProject(active,key);
  }
}

function navigate(route:string) {
  const current = location.hash.slice(1) || 'island';
  if (current === route) return closePanels();
  if (history.state?.parent === route) {
    history.back();
    return;
  }
  history.pushState({parent:current}, '', route === 'island' ? location.pathname + location.search : '#' + route);
  sync();
}

document.addEventListener('click', event => {
  const button = (event.target as Element).closest<HTMLElement>('[data-open]');
  const id = button?.dataset.open;
  if (!id) return;
  if (scenes.some(s => s.dataset.scene === id.split('/')[0])) {
    if (active === 'island') lastFocus = button!.closest('main') ? button : document.querySelector('.quick');
    navigate(id);
  } else showPanel(id);
});

onProjectClose(() => navigate(active));
window.addEventListener('popstate', sync);
window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !document.querySelector('dialog[open]') && active !== 'island') navigate('island');
});
sync();
export {};

