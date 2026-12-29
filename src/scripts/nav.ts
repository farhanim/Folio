// G3, C1: nav items follow the scroll position, on the home page and in case studies.
function follow(sections: Iterable<HTMLElement>, attribute: string, onChange?: (id: string) => void) {
  // A thin line 40% down the screen: whichever section crosses it is the active one.
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting) continue;
        for (const link of document.querySelectorAll(`a[${attribute}]`)) {
          if (link.getAttribute(attribute) === target.id) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        }
        onChange?.(target.id);
      }
    },
    { rootMargin: '-40% 0px -60% 0px' },
  );
  for (const section of sections) observer.observe(section);
}

const label = document.querySelector('[data-section-label]');

follow(document.querySelectorAll<HTMLElement>('[data-nav-section]'), 'data-section', (id) => {
  if (label) label.textContent = id;
});
follow(document.querySelectorAll<HTMLElement>('[data-index-section]'), 'data-index-link');

export {};
