import { motion } from './motion';

const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const root = document.documentElement;
const closed = {clipPath:'circle(0% at center)'};
// A percentage radius uses the normalised diagonal. 71% reaches every corner.
const open = {clipPath:'circle(72% at center)'};

let finish: (() => void) | undefined;
export const moving = () => !!finish;
export const settle = () => finish?.();
window.addEventListener('resize', settle);
window.addEventListener('pagehide', settle);
reduced.addEventListener('change', settle);

type Play = (target: HTMLElement, frames: Keyframe[], duration: number, easing: string) => Promise<void>;

// A superseded effect always settles at its destination, even mid-close.
// Only cancel animations owned by this transition (never the scene artwork).
function run(effect: (play: Play, current: () => boolean) => Promise<void>, done: () => void) {
  settle();
  if (reduced.matches || !document.body.animate) return done();
  const animations: Animation[] = [];
  const current = () => finish === complete;
  function complete() {
    if (!current()) return;
    finish = undefined;
    for (const animation of animations) animation.cancel();
    done();
  }
  finish = complete;
  const play: Play = async (target,frames,duration,easing) => {
    if (!current()) return;
    const animation = target.animate(frames,{duration,easing,fill:'both'});
    animations.push(animation);
    await animation.finished;
  };
  effect(play,current).catch(error => {
    if (current()) console.warn('Island transition interrupted',error);
  }).finally(complete);
}

export function enter(ready: Promise<unknown>, done: () => void) {
  if (!root.hasAttribute('data-enter')) return done();
  run(async play => {
    await ready;
    const banks = document.querySelectorAll<HTMLElement>('.cloud-bank');
    await Promise.all([
      play(document.body,[closed,open],motion.entrance * .68,motion.revealEase),
      ...Array.from(banks, bank => play(bank,[
        {transform:'translate(0,0)'},
        {transform:'translate(-80%, -9%)'}
      ],motion.entrance,motion.cloudEase))
    ]);
  }, () => {
    delete root.dataset.enter;
    done();
  });
}

export function iris(ready: Promise<unknown>, swap: () => void, done: () => void) {
  let swapped = false;
  function reveal() {
    if (!swapped) swap();
    swapped = true;
  }
  run(async (play,current) => {
    await play(document.body,[open,closed],motion.close,motion.closeEase);
    if (!current()) return;
    reveal();
    await ready;
    await play(document.body,[closed,open],motion.open,motion.revealEase);
  }, () => {
    reveal();
    done();
  });
}

export function slide(from: HTMLElement, to: HTMLElement, direction: number, done: () => void) {
  const at = (offset:number) => ({transform:'translateY(' + offset * 100 + '%)'});
  run(async play => {
    await Promise.all([
      play(from,[at(0),at(-direction)],motion.slide,motion.slideEase),
      play(to,[at(direction),at(0)],motion.slide,motion.slideEase)
    ]);
  },done);
}

export function recenter(world:HTMLElement, reset:() => void, done:() => void) {
  // Sample the rendered pose, including a wheel zoom still in progress.
  const parts = [world,...world.querySelectorAll<HTMLElement>('.sign')];
  const pose = () => parts.map(part => getComputedStyle(part).transform);
  const from = pose();
  reset();
  const to = pose();
  if (from[0] === to[0]) return done();
  run(async play => {
    await Promise.all(parts.map((part,i) => play(part,[
      {transform:from[i]}, {transform:to[i]}
    ],motion.recenter,motion.recenterEase)));
  },done);
}

export function flipIsland(map: HTMLElement, opening: boolean, done: () => void) {
  const board = map.querySelector<HTMLElement>('#board')!;
  const world = map.querySelector<HTMLElement>('#world')!;
  const welcome = map.querySelector<HTMLElement>('.welcome')!;
  const pieces = board.querySelectorAll<HTMLElement>('.place');
  map.setAttribute('data-flipping','');
  run(async play => {
    function tilt(node:HTMLElement, folded:Keyframe, flat:Keyframe) {
      return play(node,opening ? [folded,flat] : [flat,folded],motion.unfold,motion.unfoldEase);
    }
    await Promise.all([
      tilt(welcome,{transform:'translateY(0)'},{transform:'translateY(-60dvh)'}),
      tilt(world,{translate:'0 var(--lift)'},{translate:'0 0'}),
      tilt(board,{transform:'var(--board-pose)'},{transform:'perspective(1750px) rotateX(0deg) scale(1)'}),
      ...Array.from(pieces, piece => tilt(piece,
        {transform:'var(--piece-pose)'},{transform:'translateY(0px) rotateX(0deg) scale(1)'})),
      ...Array.from(board.querySelectorAll<HTMLElement>('.sign,.cloud'), node =>
        tilt(node,{opacity:0},{opacity:node.matches('.cloud') ? .82 : 1}))
    ]);
  },() => {
    map.removeAttribute('data-flipping');
    done();
  });
}
