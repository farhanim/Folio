// G4: Western Indonesia time (UTC+7), refreshed as each minute starts. The zone id below is never shown.
const clocks = document.querySelectorAll<HTMLElement>('[data-clock]');
const format = new Intl.DateTimeFormat('en-US', {
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: 'Asia/Jakarta',
});

function tick() {
  const now = new Date();
  const text = format.format(now).replace(/\s/g, '').toLowerCase();
  for (const clock of clocks) clock.textContent = text;
  setTimeout(tick, 60_000 - (now.getTime() % 60_000));
}

tick();

export {};
