// A1, A2, I11: hover, focus or tap activates an object. The last one stays active.
import { replay } from './replay';

const board = document.querySelector<HTMLElement>('[data-board]');

if (board) {
  const counter = board.querySelector('[data-board-counter]');
  const name = board.querySelector('[data-board-name]');
  const story = board.querySelector('[data-board-story]');
  const text = board.querySelector<HTMLElement>('[data-board-text]');
  const objects = board.querySelectorAll<HTMLElement>('[data-object]');

  const activate = (object: HTMLElement) => {
    if (object.getAttribute('aria-pressed') === 'true') return;
    for (const other of objects) other.setAttribute('aria-pressed', String(other === object));
    if (counter) counter.textContent = object.dataset.counter ?? '';
    if (name) name.textContent = object.dataset.name ?? '';
    if (story) story.textContent = object.dataset.story ?? '';
    if (text) replay(text);
  };

  for (const object of objects) {
    object.addEventListener('pointerenter', (event) => {
      if (event.pointerType === 'mouse') activate(object);
    });
    object.addEventListener('focus', () => activate(object));
    object.addEventListener('click', () => activate(object));
  }
}
