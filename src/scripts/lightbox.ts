// P4, C3, I6: show one image or video full screen in a native <dialog>.
const dialog = document.querySelector<HTMLDialogElement>('[data-lightbox]');
const stage = dialog?.querySelector<HTMLElement>('[data-lightbox-stage]');

if (dialog && stage) {
  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-enlarge]')) {
    button.addEventListener('click', () => {
      const { full = '', video, alt = '' } = button.dataset;
      if (video) {
        const player = document.createElement('video');
        Object.assign(player, { src: video, poster: full, controls: true, muted: true, loop: true, playsInline: true });
        player.setAttribute('aria-label', alt);
        player.autoplay = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        stage.replaceChildren(player);
      } else {
        const image = new Image();
        image.alt = alt;
        image.src = full;
        stage.replaceChildren(image);
      }
      dialog.showModal();
      document.dispatchEvent(new Event('ui:open'));
    });
  }
  dialog.querySelector('[data-lightbox-close]')?.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => stage.querySelector('video')?.pause());
}

export {};
