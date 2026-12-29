// I8, I9: load videos near the viewport, play them when 25% visible, never override a manual pause.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const pausedByUser = new WeakSet<HTMLVideoElement>();
const visible = new WeakSet<HTMLVideoElement>();

function load(video: HTMLVideoElement) {
  if (video.src && !video.error) return;
  const { src, av1 } = video.dataset;
  const canAv1 = av1 && video.canPlayType('video/mp4; codecs="av01.0.08M.10"') === 'probably';
  // After a failure, fall back to the main file.
  video.src = (canAv1 && !video.error ? av1 : src) ?? '';
}

function play(video: HTMLVideoElement) {
  load(video);
  // Rejected when autoplay is blocked, the file fails, or a pause arrives first. The poster stays.
  video.play().catch(() => {});
}

function autoplay(video: HTMLVideoElement) {
  if (visible.has(video) && !reducedMotion.matches && !pausedByUser.has(video)) play(video);
}

function start() {
  const near = new IntersectionObserver(
    (entries) => {
      for (const { isIntersecting, target } of entries) {
        if (!isIntersecting || reducedMotion.matches) continue;
        load(target as HTMLVideoElement);
        near.unobserve(target);
      }
    },
    { rootMargin: '300px' },
  );

  const inView = new IntersectionObserver(
    (entries) => {
      for (const { intersectionRatio, target } of entries) {
        const video = target as HTMLVideoElement;
        if (intersectionRatio >= 0.25) {
          visible.add(video);
          autoplay(video);
        } else {
          visible.delete(video);
          video.pause();
        }
      }
    },
    { threshold: 0.25 },
  );

  for (const media of document.querySelectorAll('[data-media]')) {
    const video = media.querySelector('video');
    const button = media.querySelector<HTMLButtonElement>('[data-video-toggle]');
    if (!video || !button) continue;

    const show = (playing: boolean) => {
      button.dataset.state = playing ? 'playing' : 'paused';
      button.setAttribute('aria-label', `${playing ? 'Pause' : 'Play'} ${button.dataset.name}`);
    };
    video.addEventListener('playing', () => {
      video.dataset.ready = '';
      show(true);
    });
    video.addEventListener('pause', () => show(false));
    video.addEventListener('error', () => {
      delete video.dataset.ready;
      show(false);
    });
    button.addEventListener('click', () => {
      if (button.dataset.state === 'playing') {
        pausedByUser.add(video);
        video.pause();
      } else {
        pausedByUser.delete(video);
        play(video);
      }
    });

    near.observe(video);
    inView.observe(video);
  }
}

// Wait for the page itself, so video never competes with the first paint.
if (document.readyState === 'complete') start();
else window.addEventListener('load', start, { once: true });

export {};
