const areaVideo = document.querySelector('#secteurs .ec-video video');
if (areaVideo) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let stopped = false;
  let attempts = 0;
  let pending = false;

  async function startAreaVideo() {
    if (!visible || motion.matches || stopped || pending ||
        !areaVideo.paused || attempts >= 2) return;

    pending = true;
    attempts++;
    areaVideo.muted = true;
    // Set autoplay only after the motion check, before requesting playback.
    areaVideo.autoplay = true;
    try {
      await areaVideo.play();
    } catch (error) {
      if (error.name === "AbortError") stopped = true;
      areaVideo.autoplay = false;
      // canplay may already have fired before the video entered the viewport.
      if (attempts === 1 && areaVideo.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
        queueMicrotask(startAreaVideo);
      }
    } finally {
      pending = false;
    }
  }

  areaVideo.addEventListener('canplay', () => {
    if (attempts === 1) startAreaVideo();
  });
  areaVideo.addEventListener('pause', () => {
    stopped = true;
    areaVideo.autoplay = false;
  });
  motion.addEventListener('change', () => {
    if (motion.matches) {
      areaVideo.autoplay = false;
      areaVideo.pause();
    } else {
      startAreaVideo();
    }
  });
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) startAreaVideo();
  }).observe(areaVideo);
}
