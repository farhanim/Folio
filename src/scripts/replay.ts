/** Runs the entrance animation of [data-replay] again, for content that changed in place. */
export function replay(element: HTMLElement) {
  element.removeAttribute('data-replay');
  void element.offsetWidth; // Forces a style update, so the animation restarts.
  element.setAttribute('data-replay', '');
}
