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

  // scripts/nav.ts closes the menu for links on this page. Links to another page leave it open, so
  // it blends into that page. If the browser restores this page with Back, close it.
  window.addEventListener('pageshow', ({ persisted }) => {
    if (persisted) dialog.close();
  });

  // The sidebar takes over when a device is rotated or a window is widened.
  window.matchMedia('(min-width: 48rem)').addEventListener('change', ({ matches }) => {
    if (matches) dialog.close();
  });
}

export {};
