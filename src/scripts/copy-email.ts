// G5: copy the address and say so for 2 seconds. If copying fails, open the mail app.
const timers = new WeakMap<HTMLElement, number>();

for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-copy-email]')) {
  const text = link.querySelector<HTMLElement>('[data-text]');
  const status = link.parentElement?.querySelector<HTMLElement>('[data-copy-status]');
  const label = text?.textContent ?? '';

  link.addEventListener('click', async (event) => {
    event.preventDefault();
    try {
      await navigator.clipboard.writeText(link.dataset.copyEmail ?? '');
    } catch {
      window.location.href = link.href;
      return;
    }
    if (text) text.textContent = 'copied';
    if (status) status.textContent = 'Email address copied';
    clearTimeout(timers.get(link));
    timers.set(
      link,
      window.setTimeout(() => {
        if (text) text.textContent = label;
        if (status) status.textContent = '';
      }, 2000),
    );
  });
}

export {};
