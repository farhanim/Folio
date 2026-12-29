// Mobile menu. A modal <dialog> keeps focus inside, handles Esc and returns focus on close.
const dialog = document.querySelector<HTMLDialogElement>('[data-menu]');
const opener = document.querySelector<HTMLButtonElement>('[data-menu-open]');

if (dialog && opener) {
  opener.addEventListener('click', () => {
    dialog.showModal();
    document.dispatchEvent(new Event('ui:open'));
    opener.setAttribute('aria-expanded', 'true');
  });
  dialog.addEventListener('close', () => opener.setAttribute('aria-expanded', 'false'));
  dialog.querySelector('[data-menu-close]')?.addEventListener('click', () => dialog.close());

  // In-page links such as /#playground do not reload, so close the menu for them.
  for (const link of dialog.querySelectorAll('a[data-section], a[data-index-link]')) {
    link.addEventListener('click', () => dialog.close());
  }

  // The sidebar takes over when a device is rotated or a window is widened.
  window.matchMedia('(min-width: 48rem)').addEventListener('change', ({ matches }) => {
    if (matches) dialog.close();
  });
}

export {};
