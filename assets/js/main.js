(() => {
  const S = window.SITE, $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const toTop = $('#to-top');
  if (toTop) {
    const updateToTop = () => { toTop.hidden = scrollY < 360; };
    addEventListener('scroll', updateToTop, { passive: true });
    updateToTop();
    toTop.addEventListener('click', () => scrollTo({ top: 0, behavior: reduce ? 'instant' : 'smooth' }));
  }

  /* Persistent light/dark theme */
  const root = document.documentElement;
  let savedTheme = 'light';
  try { savedTheme = localStorage.getItem('confratus-theme') || 'light'; } catch (_) {}
  root.setAttribute('data-bs-theme', savedTheme === 'dark' ? 'dark' : 'light');
  function updateThemeButtons() {
    const dark = root.getAttribute('data-bs-theme') === 'dark';
    $$('.theme-toggle').forEach(button => {
      button.innerHTML = `<i class="bi ${dark ? 'bi-sun' : 'bi-moon-stars'}" aria-hidden="true"></i>`;
      button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
      button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    });
  }
  $$('.theme-toggle').forEach(button => button.addEventListener('click', () => {
    const nextTheme = root.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-bs-theme', nextTheme);
    try { localStorage.setItem('confratus-theme', nextTheme); } catch (_) {}
    updateThemeButtons();
  }));
  updateThemeButtons();
  $$('.section').forEach(section => section.setAttribute('data-aos', 'fade-up'));

  /* Site config -> DOM */
  $('#year').textContent = new Date().getFullYear();
  $$('.js-github').forEach(a => a.href = S.github);
  [['facebook', 'Facebook'], ['linkedin', 'LinkedIn'], ['instagram', 'Instagram']].forEach(([key]) => {
    if (!S[key]) return;
    $$('.js-' + key).forEach(a => { a.href = S[key]; a.hidden = false; });
    $('.js-' + key + '-row').hidden = false;
  });
  if (S.location) { $('.js-location').textContent = S.location; $('.js-location-row').hidden = false; }
  $('#availability span:last-child').textContent = S.availability.text;
  if (!S.availability.open) $('#availability').classList.add('closed');
  if (S.email) {
    $$('.js-email-text').forEach(e => e.textContent = S.email);
    $$('.js-email-link, .js-mailto').forEach(a => { a.href = 'mailto:' + S.email; });
  } else {
    $('.js-email-row').hidden = true;
    $$('.js-mailto').forEach(a => { a.href = '#contact'; });
  }
  /* Projects */
  const P = window.PROJECTS.sort((a, b) => (Date.parse(b.date || '') || 0) - (Date.parse(a.date || '') || 0)), grid = $('#project-grid'), filters = $('#filters');
  filters.innerHTML = [['all', 'All Projects'], ...Object.entries(S.categories)].map(([k, v], i) => `<button type="button" class="pill${i ? '' : ' active'}" data-filter="${k}" aria-pressed="${!i}">${v}</button>`).join('');
  function thumb(p) { return p.screenshots[0] ? `<img class="skeleton-image" src="${esc(p.screenshots[0])}" alt="Screenshot of ${esc(p.name)}" loading="lazy">` : `<div class="project-placeholder" aria-hidden="true"><i class="bi ${p.icon}"></i></div>`; }
  function renderGrid(f) {
    const list = P.filter(p => f === 'all' || p.cats.includes(f));
    grid.innerHTML = list.map(p => `<div class="col-md-6"><article class="card project-card">
      <div class="thumb${p.screenshots[0] ? ' is-loading' : ''}">${thumb(p)}</div>
      <button class="project-card-trigger" type="button" data-open="${p.id}" aria-label="View ${esc(p.name)} project details"></button>
      <div class="card-body d-flex flex-column">
        <div class="d-flex justify-content-between align-items-start gap-2 mb-1"><h3 class="h5 fw-bold mb-0">${esc(p.name)}</h3><span class="badge-status">${esc(p.status)}</span></div>
        <p class="small text-body-secondary mb-1">${p.cats.map(c => S.categories[c]).join(', ')}</p>
        ${p.date ? `<p class="project-card-date">Repository created · ${new Date(p.date + 'T00:00:00').toLocaleDateString(undefined, { year: 'numeric', month: 'short' })}</p>` : ''}
        <p class="mb-3">${esc(p.short)}</p>
        <div class="d-flex flex-wrap gap-1 mb-3">${p.tech.map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
        <div class="project-links mt-auto d-flex flex-wrap gap-2">
          ${p.links.live ? `<a class="btn btn-sm btn-outline-secondary" href="${esc(p.links.live)}" target="_blank" rel="noopener">Live demo</a>` : ''}
          ${p.links.repo ? `<a class="btn btn-sm btn-outline-secondary" href="${esc(p.links.repo)}" target="_blank" rel="noopener">Source code</a>` : ''}
        </div></div></article></div>`).join('');
    grid.setAttribute('aria-busy', 'false');
  }
  grid.addEventListener('load', e => {
    if (!e.target.matches('.skeleton-image')) return;
    e.target.classList.add('loaded');
    e.target.parentElement.classList.remove('is-loading');
  }, true);
  grid.addEventListener('error', e => {
    if (!e.target.matches('.skeleton-image')) return;
    e.target.classList.add('loaded');
    e.target.parentElement.classList.remove('is-loading');
  }, true);
  filters.addEventListener('click', e => {
    const b = e.target.closest('[data-filter]'); if (!b) return;
    $$('.pill', filters).forEach(x => { x.classList.toggle('active', x === b); x.setAttribute('aria-pressed', x === b); });
    renderGrid(b.dataset.filter);
  });
  renderGrid('all');

  /* Project details have their own shareable page. */
  grid.addEventListener('click', e => {
    const trigger = e.target.closest('[data-open]');
    if (trigger) location.href = 'project.html?id=' + encodeURIComponent(trigger.dataset.open);
  });

  /* Smooth in-page navigation */
  let scrollFrame = 0;
  const cancelScroll = () => {
    if (scrollFrame) cancelAnimationFrame(scrollFrame);
    scrollFrame = 0;
  };
  addEventListener('wheel', cancelScroll, { passive: true });
  addEventListener('touchstart', cancelScroll, { passive: true });
  document.addEventListener('click', e => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const link = e.target.closest('a[href^="#"]');
    if (!link || link.target || link.getAttribute('href') === '#') return;
    const target = document.getElementById(link.getAttribute('href').slice(1));
    if (!target) return;
    e.preventDefault();
    if (location.hash !== link.hash) history.pushState(null, '', link.hash);
    cancelScroll();
    const rootStyle = getComputedStyle(document.documentElement);
    const offset = parseFloat(rootStyle.scrollPaddingTop) || 0;
    const maxScroll = document.documentElement.scrollHeight - innerHeight;
    const start = scrollY;
    const end = Math.max(0, Math.min(maxScroll, target.getBoundingClientRect().top + start - offset));
    if (reduce || Math.abs(end - start) < 2) {
      scrollTo({ top: end, behavior: 'instant' });
      return;
    }
    const duration = Math.min(900, Math.max(450, Math.abs(end - start) * .35));
    let startTime;
    const animate = time => {
      if (startTime === undefined) startTime = time;
      const progress = Math.min((time - startTime) / duration, 1);
      const eased = progress < .5 ? 4 * progress ** 3 : 1 - Math.pow(-2 * progress + 2, 3) / 2;
      scrollTo({ top: start + (end - start) * eased, behavior: 'instant' });
      if (progress < 1) scrollFrame = requestAnimationFrame(animate);
      else scrollFrame = 0;
    };
    scrollFrame = requestAnimationFrame(animate);
  });

  /* Active nav (scroll spy) */
  const links = $$('[data-nav]');
  const siteNav = $('#site-navigation');
  if (siteNav) $$('a[data-nav]', siteNav).forEach(a => a.addEventListener('click', () => {
    if (matchMedia('(max-width: 991.98px)').matches) bootstrap.Collapse.getOrCreateInstance(siteNav, { toggle: false }).hide();
  }));
  const spy = new IntersectionObserver(es => es.forEach(en => {
    if (en.isIntersecting) links.forEach(a => { const on = a.dataset.nav === en.target.id; a.classList.toggle('active', on); on ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'); });
  }), { rootMargin: '-40% 0px -55% 0px' });
  $$('main section[id]').forEach(s => spy.observe(s));

  $$('[data-bs-toggle="tooltip"]').forEach(el => new bootstrap.Tooltip(el, { trigger: 'hover' }));
  /* Structured data for projects */
  const ld = document.createElement('script'); ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': P.map(p => ({ '@type': 'CreativeWork', name: `${p.name}: ${p.full}`, description: p.short, creator: { '@type': 'Organization', name: 'Confratus IT Solutions' }, keywords: p.tech.join(', '), ...(p.links.live ? { url: p.links.live } : {}) })) });
  document.head.append(ld);

  /* Contact form */
  const form = $('#contact-form'), fb = $('#form-feedback'), btn = $('#send-btn'), spin = $('.spinner-border', btn), label = $('span:last-child', btn);
  const show = (type, msg) => fb.innerHTML = `<div class="alert alert-${type} mb-0">${msg}</div>`;
  form.addEventListener('submit', async e => {
    e.preventDefault(); fb.innerHTML = '';
    form.classList.add('was-validated');
    if (!form.checkValidity()) { $(':invalid', form).focus(); return; }
    if (!S.formEndpoint) {
      if (!S.email) { show('warning', 'Email is not configured yet. Add your email address in <code>assets/js/data.js</code> to enable message delivery.'); return; }
      const data = Object.fromEntries(new FormData(form));
      const body = `From: ${data.name} (${data.email})\n\n${data.message}`;
      location.href = `mailto:${S.email}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(body)}`;
      show('info', 'Your email app should open with your message ready to send.');
      return;
    }
    btn.disabled = true; spin.classList.remove('d-none'); label.textContent = 'Sending...';
    try {
      const r = await fetch(S.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(Object.fromEntries(new FormData(form))) });
      if (!r.ok) throw new Error(r.status);
      show('success', 'Message sent. Thank you, I will reply soon.'); form.reset(); form.classList.remove('was-validated');
    } catch (err) { show('danger', 'Message not sent. Check your connection and try again, or email me directly.'); }
    finally { btn.disabled = false; spin.classList.add('d-none'); label.textContent = 'Send message'; }
  });
})();
