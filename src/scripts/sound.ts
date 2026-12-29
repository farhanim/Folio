// I12: three short tones made in code, so there are no files to load. The choice is remembered.
const buttons = document.querySelectorAll<HTMLButtonElement>('[data-sound-toggle]');
let context: AudioContext | undefined;
let on = false;

try {
  on = localStorage.getItem('sound') === 'on';
} catch {
  // Storage blocked: start off.
}

/** One tone, under 100ms. */
function tone(frequency: number, seconds: number) {
  if (!on) return;
  context ??= new AudioContext();
  if (context.state === 'suspended') void context.resume();
  const oscillator = context.createOscillator();
  const volume = context.createGain();
  const now = context.currentTime;
  oscillator.frequency.value = frequency;
  volume.gain.setValueAtTime(0.05, now);
  volume.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
  oscillator.connect(volume).connect(context.destination);
  oscillator.start(now);
  oscillator.stop(now + seconds);
}

function render() {
  for (const button of buttons) button.textContent = on ? 'sound on' : 'sound off';
}

for (const button of buttons) {
  button.addEventListener('click', () => {
    on = !on;
    try {
      localStorage.setItem('sound', on ? 'on' : 'off');
    } catch {
      // Not remembered, but still works on this page.
    }
    render();
    tone(660, 0.09);
  });
}
document.addEventListener('click', ({ target }) => {
  if (!(target instanceof Element) || target.closest('[data-sound-toggle]')) return;
  if (target.closest('a, button')) tone(440, 0.04);
});
document.addEventListener('ui:open', () => tone(880, 0.08));
render();

export {};
