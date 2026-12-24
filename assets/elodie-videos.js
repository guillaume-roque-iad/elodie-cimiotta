// Enable autoplay only after checking the visitor's motion preference.
const areaVideo = document.querySelector('#secteurs .ec-video video');
if (areaVideo) {
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  areaVideo.autoplay = !motion.matches;
  motion.addEventListener('change', ({ matches }) => {
    if (matches) {
      areaVideo.autoplay = false;
      areaVideo.pause();
    }
  });
}
