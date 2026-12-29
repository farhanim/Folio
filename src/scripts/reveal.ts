// Content below the fold fades in up the first time it is reached. A group ([data-reveal-group])
// enters as one, so an image and its caption always move together. Content already on screen
// animates from CSS alone, so nothing here can delay the first paint.
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const groups = new Map<Element, HTMLElement[]>();
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        for (const element of groups.get(target) ?? []) {
          element.removeAttribute('data-waiting');
          element.setAttribute('data-revealed', '');
        }
        observer.unobserve(target);
      }
    },
    { rootMargin: '0px 0px -5% 0px' },
  );
  for (const element of document.querySelectorAll<HTMLElement>('[data-reveal]')) {
    const group = element.closest('[data-reveal-group]') ?? element;
    groups.set(group, [...(groups.get(group) ?? []), element]);
  }
  for (const [group, elements] of groups) {
    if (group.getBoundingClientRect().top < window.innerHeight) continue;
    for (const element of elements) element.setAttribute('data-waiting', '');
    observer.observe(group);
  }
}

export {};
