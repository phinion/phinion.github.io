const phone = document.querySelector<HTMLDialogElement>('#phone')!;
const details = document.querySelector<HTMLDialogElement>('#details')!;
const slot = details.querySelector('article')!;

export function closePanels() {
  phone.close();
  details.close();
  // Removing the video frames also stops playback.
  slot.replaceChildren();
}

export function showPhone(room:string) {
  for (const button of phone.querySelectorAll<HTMLButtonElement>('[data-open]')) {
    if (button.dataset.open === room) button.setAttribute('aria-current','location');
    else button.removeAttribute('aria-current');
  }
  phone.showModal();
}

function clickedBackdrop(event:MouseEvent, dialog:HTMLDialogElement) {
  if (event.target !== dialog) return false;
  const r = dialog.getBoundingClientRect();
  return event.clientX < r.left || event.clientX > r.right ||
    event.clientY < r.top || event.clientY > r.bottom;
}

export function onPhoneBackdrop(returnToMap: () => void) {
  phone.onclick = event => {
    if (!clickedBackdrop(event,phone)) return;
    phone.close();
    returnToMap();
  };
}

details.onclick = event => {
  if (clickedBackdrop(event,details)) details.requestClose();
};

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
