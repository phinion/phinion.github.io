import { closePanels, showPanel, showProject, onProjectClose } from './panels';

import { setPresentation } from './camera';

// Scenes stay mounted so the map camera and room scroll positions survive navigation.
const scenes = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let active = 'island';
let lastFocus: HTMLElement | null = null;

const modes = document.querySelector<HTMLElement>('.modes')!;
const chapters = scenes.map(scene => scene.closest<HTMLElement>('.chapter') ?? scene);
let presenting = false;
history.scrollRestoration = 'manual';

function loadArt(scene:HTMLElement) {
  scene.querySelectorAll<SVGImageElement>('image[data-src]').forEach(image => {
    image.setAttribute('href',image.dataset.src!);
    delete image.dataset.src;
  });
}

const mapVisibility = new IntersectionObserver(([entry]) => {
  document.body.classList.toggle('in-rooms',entry.intersectionRatio < .5);
},{threshold:.5});
mapVisibility.observe(scenes[0]);

const visibility = new IntersectionObserver(entries => {
  for (const entry of entries) {
    entry.target.classList.toggle('offscreen', !entry.isIntersecting);
    if (entry.isIntersecting) loadArt(entry.target as HTMLElement);
  }
});
scenes.forEach(scene => visibility.observe(scene));

// Keep the core tour short. A selected side room follows the House.
function chapterFor(room:string) {
  const chapter = chapters[scenes.findIndex(scene => scene.dataset.scene === room)];
  if (chapter.dataset.optional || room === 'island') {
    for (const item of chapters) item.classList.toggle('selected',item === chapter);
  }
  return chapter;
}

function visibleRoom() {
  const index = chapters.findIndex(chapter => chapter.getBoundingClientRect().bottom > innerHeight/2);
  return scenes[index < 0 ? scenes.length-1 : index].dataset.scene!;
}

function changeMode(enabled:boolean) {
  if (presenting === enabled) return;
  presenting = enabled;
  setPresentation(enabled);
  document.documentElement.classList.toggle('tour',enabled);
  modes.querySelectorAll('button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.mode === (enabled ? 'presentation' : 'interactive')));
  });
  for (const scene of scenes) {
    scene.hidden = enabled ? scene.dataset.scene === 'university' : scene.dataset.scene !== active;
  }
  if (enabled) {
    chapterFor(active).scrollIntoView({behavior:'instant'});
  } else {
    window.scrollTo({top:0,behavior:'instant'});
    loadArt(scenes.find(scene => scene.dataset.scene === active)!);
  }
}

modes.addEventListener('click', event => {
  const mode = (event.target as HTMLElement).dataset.mode;
  if (!mode || presenting === (mode === 'presentation')) return;
  if (active === 'university') {
    closePanels();
    active = 'island';
  }
  const project = document.querySelector('#details[open]');
  const route = project ? location.hash.slice(1) : presenting ? visibleRoom() : active;
  active = route.split('/')[0];
  changeMode(mode === 'presentation');
  replaceRoute(route);
  try { localStorage.setItem('island-mode',mode); } catch {}
});

function url(route:string) {
  return route === 'island' ? location.pathname + location.search : '#' + route;
}

function replaceRoute(route:string) {
  if ((location.hash.slice(1) || 'island') !== route) history.replaceState(null,'',url(route));
}

let settle:number;
window.addEventListener('scroll', () => {
  if (!presenting) return;
  clearTimeout(settle);
  settle = window.setTimeout(() => {
    if (!presenting || document.querySelector('dialog[open]')) return;
    active = visibleRoom();
    replaceRoute(active);
  },160);
},{passive:true});

function sync() {
  const [name,key] = location.hash.slice(1).split('/');
  const scene = scenes.find(s => s.dataset.scene === name) ?? scenes[0];
  const changed = active !== scene.dataset.scene;
  closePanels();
  active = scene.dataset.scene!;
  if (presenting && active === 'university') changeMode(false);
  if (presenting) {
    if (changed) {
      chapterFor(active).scrollIntoView({behavior:'instant'});
    }
  } else if (changed) {
    for (const el of scenes) el.hidden = el !== scene;
    loadArt(scene);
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
  if (presenting && route !== 'university' && !document.querySelector('#details[open]')) {
    active = route.split('/')[0];
    replaceRoute(active);
    if (!route.includes('/')) {
      closePanels();
      chapterFor(route).scrollIntoView({
        behavior:reduced.matches ? 'instant' : 'smooth'
      });
      return;
    }
  }
  const current = location.hash.slice(1) || 'island';
  if (current === route) return closePanels();
  if (history.state?.parent === route) {
    history.back();
    return;
  }
  history.pushState({parent:current}, '', url(route));
  sync();
}

document.addEventListener('click', event => {
  const button = (event.target as Element).closest<HTMLElement>('[data-open]');
  const id = button?.dataset.open;
  if (!id) return;
  if (scenes.some(s => s.dataset.scene === id.split('/')[0])) {
    if (active === 'island' && !presenting) lastFocus = button!.closest('main') ? button : document.querySelector('.quick');
    navigate(id);
  } else showPanel(id);
});

onProjectClose(() => navigate(active));
window.addEventListener('popstate', () => sync());
window.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !document.querySelector('dialog[open]') && active !== 'island') navigate('island');
});
let initial = 'presentation';
try { initial = localStorage.getItem('island-mode') ?? initial; } catch {}
changeMode(initial === 'presentation');
sync();

