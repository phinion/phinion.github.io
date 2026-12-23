// Runs once per visit. Page changes keep the scene and swap what is in front of it.
import { startBackground } from '../salt-flat/background';
import { startBubbles } from './bubbles';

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

// The clicked bubble carries over into the next page's picture.
document.addEventListener('astro:before-preparation', (event) => {
  const from = (event as Event & { sourceElement?: Element }).sourceElement;
  const bubble = from?.closest<HTMLElement>('.card.bubble');
  if (bubble) bubble.style.viewTransitionName = 'opened';
});

startBubbles();
const canvas = document.querySelector<HTMLCanvasElement>('.sky');
if (canvas) startBackground(canvas);
