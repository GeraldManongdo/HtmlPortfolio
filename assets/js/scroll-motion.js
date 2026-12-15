(() => {
  const targets = [
    ...document.querySelectorAll('main .section:not(.experience-section)'),
    ...document.querySelectorAll('#timeline > li'),
    ...document.querySelectorAll('.project-case-gallery, .project-case-section, .project-case-links')
  ];
  if (!('IntersectionObserver' in window)) {
    targets.forEach(element => element.classList.add('scroll-reveal-visible'));
    return;
  }

  targets.forEach((element, index) => {
    element.classList.add('scroll-reveal');
    const delay = element.dataset.aosDelay || (element.closest('#timeline') ? index * 180 : 0);
    element.style.setProperty('--scroll-reveal-delay', `${delay}ms`);
    const direction = element.dataset.aos || (index % 2 ? 'fade-left' : 'fade-right');
    element.dataset.scrollDirection = direction;
  });

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('scroll-reveal-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  targets.forEach(element => observer.observe(element));
})();
