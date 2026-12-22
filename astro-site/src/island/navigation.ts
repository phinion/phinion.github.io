import { closePanels, showPhone, onPhoneBackdrop, showProject, onProjectClose } from './panels';
import { centerCamera, setPresentation } from './camera';
import { bindGestures } from './gestures';
import { enter, flipIsland, iris, slide, moving, settle } from './transitions';
import { motion } from './motion';

// Keep one mounted copy of each environment. The chapter includes its summary.
const rooms = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'), scene => ({
  id: scene.dataset.scene!,
  scene,
  page: scene.closest<HTMLElement>('.chapter') ?? scene,
}));
type Room = typeof rooms[number];
const island = rooms[0];
const findRoom = (name:string) => rooms.find(room => room.id === name);
const modes = document.querySelector<HTMLElement>('.modes')!;
const overlay = () => document.querySelector('dialog[open]');
let active = island;
let presenting = true;
let lastFocus: HTMLElement | null = null;
history.scrollRestoration = 'manual';

function prepare(room:Room) {
  room.scene.querySelectorAll<SVGImageElement>('image[data-src]').forEach(image => {
    image.setAttribute('href',image.dataset.src!);
    delete image.dataset.src;
  });
  const images = Array.from(room.page.querySelectorAll<HTMLImageElement>('img'));
  for (const image of images) image.loading = 'eager';
  const ready = Promise.allSettled([
    document.fonts.ready,
    ...images.map(image => image.decode()),
    ...Array.from(room.scene.querySelectorAll<SVGImageElement>('image[href]'),image => {
      const asset = new Image();
      asset.src = image.href.baseVal;
      return asset.decode();
    })
  ]);
  // A broken or stalled asset must never strand the visitor behind the cover.
  return Promise.race([ready,new Promise(resolve => setTimeout(resolve,motion.assetTimeout))]);
}

function display(room:Room, visible:boolean) {
  room.page.hidden = !visible;
  room.scene.hidden = !visible;
  room.scene.classList.toggle('offscreen',!visible);
}

const board = document.getElementById('board')!;
const welcoming = () => island.scene.hasAttribute('data-welcome');

function setWelcome(visible:boolean) {
  island.scene.toggleAttribute('data-welcome',visible);
  board.inert = visible;
}

function flip(opening:boolean) {
  if (moving() || active !== island || welcoming() !== opening) return;
  const animate = () => flipIsland(island.scene,opening,() => {
    setWelcome(!opening);
    finishGesture();
    island.scene.tabIndex = -1;
    island.scene.focus({preventScroll:true});
  });
  if (!opening && !presenting) centerCamera(animate);
  else animate();
}

board.parentElement!.addEventListener('click',() => {
  if (welcoming()) flip(true);
});
island.scene.querySelector('.unfold')!.addEventListener('click', () => flip(true));
island.scene.querySelector('.fold')!.addEventListener('click', () => flip(false));

const tour = rooms.filter(room => room === island || (room.page !== room.scene && !room.page.dataset.optional));
function neighbour(direction:number) {
  const index = active.page.dataset.optional ? tour.length : tour.indexOf(active);
  return tour[index + direction];
}

function showOnly(room:Room) {
  if (room !== island) setWelcome(false);
  for (const item of rooms) display(item,item === room);
  document.body.classList.toggle('in-rooms',room !== island);
  if (presenting && room !== island) {
    document.querySelectorAll<HTMLButtonElement>('[data-step]').forEach(button => {
      const direction = Number(button.dataset.step);
      const target = neighbour(direction);
      button.hidden = !target;
      if (!target) return;
      const label = target.id[0].toUpperCase() + target.id.slice(1);
      button.textContent = direction < 0 ? '\u2191 ' + label : label + ' \u2193';
      button.setAttribute('aria-label', (direction < 0 ? 'Previous section, ' : 'Next section, ') + label);
    });
  }
}

function applyMode(enabled:boolean) {
  presenting = enabled;
  setPresentation(enabled);
  document.documentElement.classList.toggle('tour',enabled);
  modes.querySelectorAll('button').forEach(button => {
    button.setAttribute('aria-pressed',String(button.dataset.mode === (enabled ? 'presentation' : 'interactive')));
  });
  showOnly(active);
}

function url(route:string) {
  return route === 'island' ? location.pathname + location.search : '#' + route;
}

modes.addEventListener('click', event => {
  const mode = (event.target as HTMLElement).dataset.mode;
  if (!mode || moving() || active !== island || presenting === (mode === 'presentation')) return;
  if (mode === 'presentation') centerCamera(() => applyMode(true));
  else applyMode(false);
});

function showDetails(room:Room,key?:string) {
  if (key && room.scene.querySelector(`[data-open="${CSS.escape(room.id+'/'+key)}"]`)) {
    showProject(room.id,key);
  }
}

function focusRoom(room:Room) {
  if (room === island && lastFocus && !lastFocus.closest('[hidden]')) {
    lastFocus.focus({preventScroll:true});
  } else {
    room.page.tabIndex = -1;
    room.page.focus({preventScroll:true});
  }
}

type Intent = 'direct' | 'scroll-up' | 'interactive';

function sync(intent:Intent = 'direct') {
  const interactive = intent === 'interactive';
  settle();
  const [name,key] = location.hash.slice(1).split('/');
  const next = findRoom(name) ?? island;
  const previous = active;
  closePanels();
  if (next === previous && !(presenting && interactive)) return showDetails(next,key);

  const ready = prepare(next);
  active = next;
  const done = () => {
    showOnly(next);
    focusRoom(next);
    showDetails(next,key);
  };

  if (!presenting || interactive || next.id === 'university') {
    iris(ready,() => {
      if (presenting) applyMode(false);
      else showOnly(next);
    },done);
    return;
  }

  // Both fixed scrollports are exactly one viewport tall. Translate them by
  // the same distance, even when their content has very different heights.
  display(next,true);
  previous.page.inert = true;
  next.page.inert = true;
  next.page.scrollTop = intent === 'scroll-up' ? next.page.scrollHeight : 0;
  const direction = rooms.indexOf(next) > rooms.indexOf(previous) ? 1 : -1;
  slide(previous.page,next.page,direction,() => {
    finishGesture();
    previous.page.inert = false;
    next.page.inert = false;
    done();
  });
}

function navigate(route:string, intent:Intent = 'direct') {
  const current = location.hash.slice(1) || 'island';
  if (intent === 'interactive') {
    // Select the new mode under the iris, without flashing the previous room.
    if (current !== route) history.pushState({parent:current},'',url(route));
    return sync(intent);
  }
  if (current === route) return closePanels();
  if (presenting && route !== 'university' && !route.includes('/') && !current.includes('/')) {
    history.replaceState(null,'',url(route));
  } else if (history.state?.parent === route) {
    history.back();
    return;
  } else {
    history.pushState({parent:current},'',url(route));
  }
  sync(intent);
}

const finishGesture = bindGestures(
  () => (presenting || welcoming()) && !overlay() ? active.page : null,
  direction => {
    if (active === island && (welcoming() || direction < 0)) return flip(direction > 0);
    const next = neighbour(direction);
    if (next) navigate(next.id,direction < 0 ? 'scroll-up' : 'direct');
  }
);

document.querySelector('.steps')!.addEventListener('click', event => {
  const direction = (event.target as HTMLElement).dataset.step;
  if (!direction || moving()) return;
  const next = neighbour(Number(direction));
  if (next) navigate(next.id);
});

document.addEventListener('click',event => {
  const button = (event.target as Element).closest<HTMLElement>('[data-open]');
  const id = button?.dataset.open;
  if (!id || moving()) return;
  if (id === 'quick') return showPhone(active.id);
  if (!findRoom(id.split('/')[0])) return;
  if (active === island) lastFocus = button.closest('main') ? button : document.querySelector('.quick');
  navigate(id,button.closest('#phone, #board .place') ? 'interactive' : 'direct');
});

onPhoneBackdrop(() => navigate('island'));
onProjectClose(() => navigate(active.id));
window.addEventListener('popstate',() => sync());
window.addEventListener('keydown',event => {
  if (event.key === 'Escape' && !overlay() && !moving() && active !== island) navigate('island');
});

const [initial,key] = location.hash.slice(1).split('/');
active = findRoom(initial) ?? island;
setWelcome(!initial);
// University is the only room outside the presentation tour.
applyMode(active.id !== 'university');
enter(prepare(active),() => showDetails(active,key));
