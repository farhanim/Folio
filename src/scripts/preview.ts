// P2, P3, I4, I5, I13: playground preview. The URL hash (#pg-slug) is the source of truth.
const preview = document.querySelector<HTMLElement>('[data-preview]');

if (preview) {
  const items = [...preview.querySelectorAll<HTMLElement>('[data-preview-item]')];
  const title = preview.querySelector('[data-preview-title]');
  const status = preview.querySelector('[data-preview-status]');
  // Everything the preview covers. The sidebar stays usable.
  const covered = document.querySelectorAll('#content, .top-bar, .footer');
  let current = -1;

  const slugOf = (i: number) => items[i]?.dataset.previewItem ?? '';
  const indexFromHash = () =>
    location.hash.startsWith('#pg-') ? items.findIndex((_, i) => `#pg-${slugOf(i)}` === location.hash) : -1;

  const show = (i: number, moveFocus: boolean) => {
    const opening = current === -1;
    current = i;
    items.forEach((item, n) => (item.hidden = n !== i));
    const name = items[i]?.dataset.title ?? '';
    if (title) title.textContent = name;
    if (status) status.textContent = `${name}, ${i + 1} of ${items.length}`;
    preview.scrollTop = 0;
    preview.toggleAttribute('data-open', true);
    document.documentElement.toggleAttribute('data-preview-open', true);
    for (const el of covered) el.toggleAttribute('inert', true);
    if (moveFocus) items[i]?.querySelector<HTMLElement>('h2')?.focus();
    if (opening) document.dispatchEvent(new Event('ui:open'));
  };

  const hide = () => {
    if (current === -1) return;
    const slug = slugOf(current);
    const hadFocus = preview.contains(document.activeElement);
    current = -1;
    preview.removeAttribute('data-open');
    document.documentElement.removeAttribute('data-preview-open');
    for (const el of covered) el.removeAttribute('inert');
    // Not when a sidebar link closed it: the visitor is already somewhere else.
    if (hadFocus) document.querySelector<HTMLElement>(`[data-preview-open="${slug}"]`)?.focus();
  };

  const sync = () => {
    const i = indexFromHash();
    if (i === -1) hide();
    else if (i !== current) show(i, true);
  };

  const step = (by: number, moveFocus: boolean) => {
    const i = (current + by + items.length) % items.length;
    // Replace, so Back closes the preview instead of replaying every item.
    history.replaceState(history.state, '', `#pg-${slugOf(i)}`);
    show(i, moveFocus);
  };

  const close = () => {
    if (history.state?.preview) {
      history.back(); // popstate then hides it.
    } else {
      history.replaceState(null, '', location.pathname + location.search);
      hide();
    }
  };

  for (const tile of document.querySelectorAll<HTMLAnchorElement>('a[data-preview-open]')) {
    tile.addEventListener('click', (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.pushState({ preview: true }, '', `#pg-${tile.dataset.previewOpen}`);
      sync();
    });
  }
  for (const button of preview.querySelectorAll('[data-preview-close]')) button.addEventListener('click', close);
  for (const button of preview.querySelectorAll<HTMLElement>('[data-preview-step]')) {
    button.addEventListener('click', () => step(Number(button.dataset.previewStep), false));
  }
  document.addEventListener('keydown', (event) => {
    if (current === -1 || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    if (document.querySelector('dialog[open]')) return; // The top layer handles its own keys.
    if (event.key === 'Escape') close();
    else if (event.key === 'ArrowLeft') step(-1, true);
    else if (event.key === 'ArrowRight') step(1, true);
  });
  window.addEventListener('popstate', sync);
  sync();
}

export {};
