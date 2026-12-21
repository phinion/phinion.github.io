const panels = document.querySelector<HTMLDialogElement>('#panels')!;
const details = document.querySelector<HTMLDialogElement>('#details')!;
const slot = details.querySelector('article')!;

export function closePanels() {
  panels.close();
  details.close();
  // Removing the video frames also stops playback.
  slot.replaceChildren();
}

export function showPanel(id:string) {
  panels.querySelectorAll('section').forEach(section => {
    section.hidden = section.id !== id;
    section.querySelector('h2')!.id = section.hidden ? '' : 'heading';
  });
  if (!panels.open) panels.showModal();
  panels.querySelector('button')!.focus();
  panels.scrollTop = 0;
}

for (const dialog of [panels,details]) {
  dialog.onclick = event => {
    const r = dialog.getBoundingClientRect();
    if (event.target === dialog && (event.clientX < r.left || event.clientX > r.right ||
        event.clientY < r.top || event.clientY > r.bottom)) dialog.requestClose();
  };
}
export function showProject(room:string,key:string) {
  const kind = room === "library" ? "post" : room === "house" ? "profile" : "project";
  const template = document.getElementById(kind + '-' + key);
  if (!template) return;
  const source = template instanceof HTMLTemplateElement ? template.content : template;
  slot.replaceChildren(...Array.from(source.childNodes, node => node.cloneNode(true)));
  slot.querySelector('#profile-career')?.removeAttribute('id');
  slot.querySelector('h2')!.id = 'game-title';
  details.showModal();
  details.scrollTop = 0;
}

export function onProjectClose(close: () => void) {
  details.querySelector<HTMLButtonElement>('[data-close]')!.onclick = close;
  details.oncancel = e => {
    e.preventDefault();
    close();
  };
}
