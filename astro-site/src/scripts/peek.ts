// Opens a project on top of the page it was clicked on. The clicked bubble grows
// into the project, and going back shrinks it to where it was, with the page
// underneath untouched. The address still changes, so a link to an open project
// works, and leads to the project's own page.

declare global {
  interface Window { peekPopstate?: (event: PopStateEvent) => void }
}

interface Project { title: string; article: HTMLElement; styles: Promise<unknown> }
interface Box { left: number; top: number; width: number; height: number }

const CARD = 'main a.card.bubble[href^="/projects/"]';
const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const still = matchMedia('(prefers-reduced-motion: reduce)');
const time = (ms: number) => (still.matches ? 0 : ms);

let open: { dialog: HTMLDialogElement; card: HTMLElement; title: string } | undefined;
let opening = false;
/** The page underneath. An open project changes the address, but not this. */
let home = location.pathname;
const loaded = new Map<string, Promise<Project>>();

/** Fetches a project's page. Starts on hover, so a click rarely has to wait. */
function load(url: string) {
  let project = loaded.get(url);
  if (!project) {
    project = fetchProject(url);
    project.catch(() => loaded.delete(url));
    loaded.set(url, project);
  }
  return project;
}

async function fetchProject(url: string): Promise<Project> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  const page = new DOMParser().parseFromString(await response.text(), 'text/html');
  const article = page.querySelector<HTMLElement>('.project-page');
  if (!article) throw new Error(`No project in ${url}`);
  return { title: page.title, article, styles: addStyles(page) };
}

/** Adds the styles that the project page has and this one lacks. */
function addStyles(page: Document) {
  const waits: Promise<unknown>[] = [];
  for (const link of page.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]')) {
    const href = link.getAttribute('href')!;
    if (document.head.querySelector(`link[href="${CSS.escape(href)}"]`)) continue;
    const copy = document.importNode(link);
    waits.push(new Promise((done) => { copy.onload = copy.onerror = done; }));
    document.head.append(copy);
  }
  const present = new Set([...document.head.querySelectorAll('style')].map((style) => style.textContent));
  for (const style of page.head.querySelectorAll('style')) {
    if (!present.has(style.textContent)) document.head.append(document.importNode(style, true));
  }
  return Promise.all(waits);
}

const boxOf = (el: Element, scroller: Element): Box => {
  const { left, top, width, height } = el.getBoundingClientRect();
  return { left, top: top + scroller.scrollTop, width, height };
};
const px = (box: Box) => ({
  left: `${box.left}px`, top: `${box.top}px`, width: `${box.width}px`, height: `${box.height}px`,
});

/** An empty bubble that changes size in place of the real one, which would reflow its text. */
function addShell(dialog: HTMLElement) {
  const shell = document.createElement('div');
  shell.className = 'bubble panel peek-shell';
  shell.innerHTML = '<div class="case"></div>';
  dialog.prepend(shell);
  return shell;
}

/** The card's picture, which travels to and from the project's own. */
function addPicture(dialog: HTMLElement, card: HTMLElement) {
  const image = card.querySelector('.art img');
  if (!image) return;
  const picture = document.createElement('div');
  picture.className = 'card peek-picture';
  picture.innerHTML = '<div class="art"></div>';
  picture.firstElementChild!.append(image.cloneNode());
  dialog.append(picture);
  return picture;
}

async function show(card: HTMLAnchorElement, push: boolean) {
  if (open || opening) return;
  opening = true;
  let project: Project;
  try {
    project = await load(card.pathname);
    await project.styles;
  } catch {
    location.assign(card.href);
    return;
  } finally {
    opening = false;
  }
  // The visitor may have gone elsewhere while it loaded.
  if (!card.isConnected) return;

  const dialog = document.createElement('dialog');
  dialog.className = 'peek';
  dialog.setAttribute('aria-label', project.title);
  dialog.innerHTML = '<button class="peek-close" type="button" aria-label="Close project">×</button>';
  const article = document.importNode(project.article, true);
  // Players load once everything has stopped moving.
  const players = [...article.querySelectorAll('iframe')].map((frame) => {
    const src = frame.src;
    frame.removeAttribute('src');
    return () => { frame.src = src; };
  });
  dialog.append(article);
  document.body.append(dialog);

  open = { dialog, card, title: document.title };
  if (push) {
    history.replaceState({ ...history.state, scrollX, scrollY }, '');
    history.pushState({ index: (history.state?.index ?? 0) + 1, scrollX: 0, scrollY: 0, peek: true }, '', card.href);
  }
  document.title = project.title;

  const from = card.getBoundingClientRect();
  const art = card.querySelector('.art')!.getBoundingClientRect();
  const panel = article.querySelector<HTMLElement>('.bubble')!;
  const hero = article.querySelector('.project-media');
  panel.classList.add('bare');
  dialog.showModal();

  // Its height is needed to know where the picture lands. It is usually cached.
  const heroImage = hero?.querySelector('img');
  if (heroImage) await Promise.race([heroImage.decode().catch(() => {}), new Promise((done) => setTimeout(done, 300))]);
  if (open?.dialog !== dialog) return;

  const shell = addShell(dialog);
  const picture = addPicture(dialog, card);
  card.style.visibility = 'hidden';
  dialog.classList.add('open');

  const options = { duration: time(560), easing: EASE, fill: 'both' } as const;
  const moves = [
    shell.animate([px(from), px(boxOf(panel, dialog))], options),
    panel.firstElementChild!.animate({ opacity: [0, 1] }, { duration: time(320), delay: time(180), fill: 'backwards' }),
  ];
  if (picture) {
    moves.push(picture.animate([px(art), px(hero ? boxOf(hero, dialog) : art)], options));
    picture.querySelector('img')!.animate({ scale: [getComputedStyle(picture.querySelector('img')!).scale, '1'] }, options);
    moves.push(picture.animate({ opacity: [1, 0] }, { duration: time(220), delay: time(hero ? 480 : 0), fill: 'both' }));
  }
  await Promise.allSettled(moves.map((move) => move.finished));
  if (open?.dialog !== dialog || dialog.classList.contains('closing')) return;
  panel.classList.remove('bare');
  shell.remove();
  picture?.remove();
  for (const play of players) play();
}

async function hide() {
  if (!open) return;
  const { dialog, card, title } = open;
  open = undefined;
  document.title = title;
  dialog.classList.add('closing');
  dialog.classList.remove('open');

  const panel = dialog.querySelector<HTMLElement>('.project-page .bubble')!;
  const hero = dialog.querySelector('.project-page .project-media');
  const top = dialog.scrollTop;
  // Closed mid-opening, it carries on from the size it had reached.
  const early = dialog.querySelector('.peek-shell');
  const all = boxOf(early ?? panel, dialog);
  const from = { ...all, top: Math.max(all.top, top - 40), height: 0 };
  from.height = Math.min(all.top + all.height, top + innerHeight + 40) - from.top;
  const seen = hero?.getBoundingClientRect();
  const start = early || !seen || seen.bottom < 0 || seen.top > innerHeight ? from : boxOf(hero!, dialog);
  for (const old of dialog.querySelectorAll('.peek-shell, .peek-picture')) old.remove();

  const to = boxOf(card, dialog);
  const shell = addShell(dialog);
  const picture = addPicture(dialog, card);
  panel.classList.add('bare');

  const options = { duration: time(430), easing: EASE, fill: 'both' } as const;
  const moves = [
    shell.animate([px(from), px(to)], options),
    panel.firstElementChild!.animate({ opacity: [1, 0] }, { duration: time(130), fill: 'forwards' }),
  ];
  if (picture) {
    moves.push(picture.animate([px(start), px(boxOf(card.querySelector('.art')!, dialog))], options));
    moves.push(picture.animate({ opacity: [0, 1] }, { duration: time(130), fill: 'both' }));
  }
  await Promise.allSettled(moves.map((move) => move.finished));
  card.style.visibility = '';
  dialog.close();
  dialog.remove();
}

const cardIn = (target: EventTarget | null) =>
  target instanceof Element ? target.closest<HTMLAnchorElement>(CARD) : null;

export function startPeek() {
  const warm = (event: Event) => {
    const card = cardIn(event.target);
    if (card) load(card.pathname).catch(() => {});
  };
  document.addEventListener('pointerover', warm, { passive: true });
  document.addEventListener('focusin', warm);

  // Ahead of the router's own listener
  document.addEventListener('click', (event) => {
    if (event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const card = cardIn(event.target);
    if (card) {
      event.preventDefault();
      show(card, true);
      return;
    }
    const target = event.target as Element;
    if (!open?.dialog.contains(target)) return;
    if (target.closest('.back-link, .peek-close') || !target.closest('.bubble')) {
      event.preventDefault();
      history.back();
    }
  }, { capture: true });

  document.addEventListener('cancel', (event) => {
    if (event.target !== open?.dialog) return;
    event.preventDefault();
    history.back();
  }, { capture: true });

  // Called from BaseLayout, ahead of the router
  window.peekPopstate = (event) => {
    if (open) {
      // Going further forward is a normal page change.
      if (location.pathname !== home) return;
      event.stopImmediatePropagation();
      hide();
    } else if (event.state?.peek) {
      const card = [...document.querySelectorAll<HTMLAnchorElement>(CARD)]
        .find((at) => at.pathname === location.pathname && at.offsetWidth);
      if (!card) return;
      event.stopImmediatePropagation();
      show(card, false);
    }
  };

  // Following a link from an open project: coming back lands where it was read to.
  document.addEventListener('astro:before-preparation', () => {
    if (open) history.replaceState({ ...history.state, scrollY: open.dialog.scrollTop }, '');
  });
  // A page change takes the dialog away with the old page.
  document.addEventListener('astro:after-swap', () => { open = undefined; });
  document.addEventListener('astro:page-load', () => { home = location.pathname; });
}
