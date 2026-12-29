// I3, H4, H6: filters work from the URL. CSS in WorkList hides rows based on <html data-focus>.
import { replay } from './replay';

const root = document.documentElement;
const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-focus-link]')];
const rows = [...document.querySelectorAll<HTMLElement>('[data-project]')];
const list = document.querySelector<HTMLElement>('[data-project-list]');
const status = document.querySelector<HTMLElement>('[data-filter-status]');

function apply() {
  const wanted = new URLSearchParams(location.search).get('focus') ?? '';
  const focus = links.some((link) => link.dataset.focusLink === wanted) ? wanted : '';
  const changed = (root.dataset.focus ?? '') !== focus;

  if (focus) root.dataset.focus = focus;
  else delete root.dataset.focus;

  for (const link of links) {
    if (link.dataset.focusLink === focus) link.setAttribute('aria-current', 'true');
    else link.removeAttribute('aria-current');
  }
  return changed;
}

function update() {
  if (!apply()) return;
  // Rows that were off screen may now be on it.
  for (const row of rows) row.removeAttribute('data-waiting');
  if (list) replay(list);
  const count = rows.filter((row) => row.checkVisibility()).length;
  if (status) status.textContent = `${count} ${count === 1 ? 'project' : 'projects'}`;
}

for (const link of links) {
  link.addEventListener('click', (event) => {
    // Leave "open in new tab" and similar to the browser.
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (link.href !== location.href) history.pushState(null, '', link.href);
    update();
    // From further down the page, bring the list the filter changed into view.
    const work = document.querySelector('#work');
    if (work && work.getBoundingClientRect().top < 0) work.scrollIntoView();
  });
}

window.addEventListener('popstate', update);
apply();
