// I7: the "see grid" button or Ctrl+G shows and hides the column bands.
const overlay = document.querySelector<HTMLElement>('[data-grid-overlay]');
const button = document.querySelector<HTMLButtonElement>('[data-grid-toggle]');

function toggle() {
  const visible = overlay?.toggleAttribute('data-visible') ?? false;
  button?.setAttribute('aria-pressed', String(visible));
}

button?.addEventListener('click', toggle);
document.addEventListener('keydown', (event) => {
  if (!event.ctrlKey || event.altKey || event.shiftKey || event.metaKey) return;
  if (event.key.toLowerCase() !== 'g') return;
  event.preventDefault(); // Ctrl+G is "find next" in most browsers.
  if (!event.repeat) toggle();
});

export {};
