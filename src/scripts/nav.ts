// G3, C1, C5: nav items follow the scroll position, and clicking one scrolls smoothly to its section.
function follow(
  sections: HTMLElement[],
  attribute: string,
  { clearAbove = false, onChange }: { clearAbove?: boolean; onChange?: (id: string) => void } = {},
) {
  const activate = (id: string) => {
    for (const link of document.querySelectorAll(`a[${attribute}]`)) {
      if (link.getAttribute(attribute) === id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    onChange?.(id);
  };
  // A thin line 40% down the screen: whichever section crosses it is the active one.
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target, boundingClientRect } of entries) {
        if (isIntersecting) activate(target.id);
        // Back at the title, above the first section: nothing is active.
        else if (clearAbove && target === sections[0] && boundingClientRect.top > 0) activate('');
      }
    },
    { rootMargin: '-40% 0px -60% 0px' },
  );
  for (const section of sections) observer.observe(section);
}

const label = document.querySelector('[data-section-label]');

follow([...document.querySelectorAll<HTMLElement>('[data-nav-section]')], 'data-section', {
  onChange: (id) => {
    if (label) label.textContent = id;
  },
});
follow([...document.querySelectorAll<HTMLElement>('[data-index-section]')], 'data-index-link', {
  clearAbove: true,
});

for (const link of document.querySelectorAll<HTMLAnchorElement>('a[data-section], a[data-index-link]')) {
  link.addEventListener('click', (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (link.pathname !== location.pathname || !target) return; // Another page: a normal link.
    event.preventDefault();
    link.closest('dialog')?.close();
    if (link.href !== location.href) history.pushState(null, '', link.href);
    // Lets an open preview or an active filter react to the new URL.
    window.dispatchEvent(new PopStateEvent('popstate', { state: null }));
    target.focus({ preventScroll: true });
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: still ? 'instant' : 'smooth' });
  });
}

export {};
