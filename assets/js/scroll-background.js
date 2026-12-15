(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let frame = 0;
  const update = () => {
    document.documentElement.style.setProperty('--page-scroll', `${Math.min(scrollY, 6000) * .1}px`);
    frame = 0;
  };

  addEventListener('scroll', () => {
    if (frame) return;
    frame = requestAnimationFrame(update);
  }, { passive: true });
  update();
})();
