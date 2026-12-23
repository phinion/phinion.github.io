// Runs once per visit. Page changes keep the scene and swap what is in front of it.
import { startBackground } from '../salt-flat/background';
import { startBubbles } from './bubbles';
import { startPeek } from './peek';

const root = document.documentElement;
const saved = () => localStorage.getItem('motion') === 'paused';

function showMotion() {
  const paused = saved();
  root.dataset.motion = paused ? 'paused' : 'on';
  for (const button of document.querySelectorAll('.motion-toggle')) {
    button.setAttribute('aria-pressed', String(paused));
  }
}

document.addEventListener('click', (event) => {
  if (!(event.target as Element).closest('.motion-toggle')) return;
  localStorage.setItem('motion', saved() ? 'on' : 'paused');
  showMotion();
});
document.addEventListener('astro:after-swap', showMotion);
showMotion();

// Hides the "Scroll" hint once it has been taken.
const showScrolled = () => root.classList.toggle('scrolled', scrollY > 40);
addEventListener('scroll', showScrolled, { passive: true });
document.addEventListener('astro:page-load', showScrolled);

// Playable demos load only when asked for.
document.addEventListener('click', (event) => {
  const container = (event.target as Element).closest('.play-button')?.closest<HTMLElement>('.game-container');
  if (!container?.dataset.embedUrl) return;
  const frame = document.createElement('iframe');
  frame.src = container.dataset.embedUrl;
  frame.title = 'Playable game hosted on itch.io';
  frame.allowFullscreen = true;
  frame.allow = 'fullscreen; gamepad';
  container.replaceChildren(frame);
});

startPeek();
startBubbles();
const canvas = document.querySelector<HTMLCanvasElement>('.sky');
if (canvas) startBackground(canvas);
