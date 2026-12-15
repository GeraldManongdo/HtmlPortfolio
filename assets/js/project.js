(() => {
  const root = document.documentElement;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character]));
  let savedTheme = 'light';
  try { savedTheme = localStorage.getItem('confratus-theme') || 'light'; } catch (_) {}
  root.setAttribute('data-bs-theme', savedTheme === 'dark' ? 'dark' : 'light');
  function updateThemeButtons() {
    const dark = root.getAttribute('data-bs-theme') === 'dark';
    document.querySelectorAll('.theme-toggle').forEach(button => {
      button.innerHTML = `<i class="bi ${dark ? 'bi-sun' : 'bi-moon-stars'}" aria-hidden="true"></i>`;
      button.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
      button.title = dark ? 'Switch to light mode' : 'Switch to dark mode';
    });
  }
  document.querySelectorAll('.theme-toggle').forEach(button => button.addEventListener('click', () => {
    const theme = root.getAttribute('data-bs-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-bs-theme', theme);
    try { localStorage.setItem('confratus-theme', theme); } catch (_) {}
    updateThemeButtons();
  }));
  updateThemeButtons();

  const project = window.PROJECTS.find(item => item.id === new URLSearchParams(location.search).get('id'));
  const content = document.querySelector('#project-content');
  if (!project) {
    document.title = 'Project not found | Confratus IT Solutions';
    content.innerHTML = '<p class="eyebrow">Project not found</p><h1>This project may have moved.</h1><p class="project-page-lead">Browse Confratus selected system design and development work.</p><a class="button button-dark" href="index.html#projects">Back to all projects <i class="bi bi-arrow-right" aria-hidden="true"></i></a>';
    return;
  }

  const title = `${project.name}: ${project.full}`;
  document.title = `${title} | Confratus IT Solutions`;
  const description = `${project.short} Read the ${project.name} project case study by Confratus IT Solutions.`;
  document.querySelector('meta[name="description"]').content = description;
  document.querySelector('meta[property="og:title"]').content = document.title;
  document.querySelector('meta[property="og:description"]').content = description;
  if (project.screenshots?.[0]) document.querySelector('meta[property="og:image"]').content = new URL(project.screenshots[0], location.href).href;
  document.querySelector('#project-breadcrumb-current').textContent = project.name;
  const canonical = new URL(`project.html?id=${encodeURIComponent(project.id)}`, location.href);
  document.querySelector('link[rel="canonical"]').href = canonical.href;
  const paragraph = (id, heading, text) => text && !text.startsWith('[Edit') ? `<section class="project-case-section" id="${id}"><h2>${heading}</h2><p>${esc(text)}</p></section>` : '';
  const features = Array.isArray(project.features) ? project.features : [];
  const technologies = Array.isArray(project.tech) ? project.tech : [];
  const screenshots = (project.screenshots || []).map((shot, index) => `<figure class="project-case-shot"><img src="${esc(shot)}" alt="${esc(project.name)} project screenshot ${index + 1}" loading="lazy"><figcaption>${esc(project.name)} · ${index + 1}</figcaption></figure>`).join('');
  const links = `${project.links?.live ? `<a class="button button-dark" href="${esc(project.links.live)}" target="_blank" rel="noopener">View live project <i class="bi bi-arrow-up-right" aria-hidden="true"></i></a>` : ''}${project.links?.repo ? `<a class="button button-light" href="${esc(project.links.repo)}" target="_blank" rel="noopener">Explore source code <i class="bi bi-github" aria-hidden="true"></i></a>` : ''}`;
  const gallery = screenshots.length ? `
    <div class="project-image-carousel" aria-label="${esc(project.name)} project images">
      <div class="project-image-stage">
        <img class="project-image-current" src="${esc(project.screenshots[0])}" alt="${esc(project.name)} project image 1 of ${project.screenshots.length}" decoding="async">
        ${project.screenshots.length > 1 ? `<button class="project-image-control project-image-prev" type="button" aria-label="Previous project image"><i class="bi bi-chevron-left" aria-hidden="true"></i></button><button class="project-image-control project-image-next" type="button" aria-label="Next project image"><i class="bi bi-chevron-right" aria-hidden="true"></i></button>` : ''}
      </div>
      ${screenshots.length > 1 ? `<div class="project-image-thumbnails" role="group" aria-label="Choose a project image">${project.screenshots.map((shot, index) => `<button class="project-image-thumb${index === 0 ? ' active' : ''}" type="button" data-slide="${index}" aria-label="Show project image ${index + 1}" aria-pressed="${index === 0}"><img src="${esc(shot)}" alt="" loading="lazy"></button>`).join('')}</div>` : ''}
    </div>` : `<div class="project-gallery-empty"><i class="bi ${esc(project.icon)}" aria-hidden="true"></i><strong>${esc(project.name)}</strong><span>Project images have not been added yet.</span></div>`;
  content.innerHTML = `
    <article class="project-article">
      <header class="project-article-header">
        <p class="eyebrow">${esc(project.status)} <span aria-hidden="true">·</span> ${(project.cats || []).map(category => esc(window.SITE.categories[category] || category)).join(' · ')}</p>
        <h1 class="project-page-title">${esc(project.name)}</h1>
        <p class="project-page-subtitle">${esc(project.full)}</p>
        <p class="project-page-lead">${esc(project.short)}</p>
        <div class="project-article-byline"><span>Confratus IT Solutions</span>${project.date ? `<span>Repository created · ${new Date(project.date + 'T00:00:00').toLocaleDateString(undefined, { year: 'numeric', month: 'long' })}</span>` : ''}<span class="project-reading-time">Calculating reading time…</span></div>
        <div class="project-page-tags" aria-label="Project technologies">${technologies.map(tech => `<span class="tag">${esc(tech)}</span>`).join('')}</div>
      </header>
      <section class="project-case-gallery" aria-label="Project images">
      <h2>Project overview</h2>
      ${gallery}
      </section>
      ${paragraph('overview', 'Overview', project.overview)}
      ${paragraph('challenge', 'The challenge', project.problem)}
      ${paragraph('approach', 'The approach', project.solution)}
      ${features.length ? `<section class="project-case-section" id="features"><h2>Key features</h2><ul>${features.map(feature => `<li>${esc(feature)}</li>`).join('')}</ul></section>` : ''}
      <section class="project-case-section project-case-notes"><h2>Designing the system experience</h2>
        <p>A useful way to review ${esc(project.name)} is to follow the people, information, and decisions represented in its documented scope. The project is not just a collection of screens: its features describe responsibilities that need to be clear to the people using them. That framing helps keep design choices connected to the original need instead of adding interface elements without a reason.</p>
        <p>The documented feature areas include ${(features.length ? features : technologies).map(esc).join(', ')}. Consider how each area supports the project’s purpose, what information a user needs before taking an action, and how the interface should make the result understandable. These questions turn a feature list into a practical review plan without assuming that undocumented workflows are already implemented.</p>
        <p>Clarity matters especially when a product brings several responsibilities together. A person should be able to recognize where a task belongs, understand what information is required, and find related records without having to learn the internal structure of the application. Grouping related functions and using consistent labels can make that experience easier to navigate as a system grows.</p>
      </section>
      <section class="project-case-section project-case-notes"><h2>Implementation, evidence, and next steps</h2>
        <p>The documented technology stack is ${technologies.length ? technologies.map(esc).join(', ') : 'not specified in the available project notes'}. That stack describes the tools associated with the project; it does not, by itself, establish that every planned feature is complete or deployed. The repository and project notes are the appropriate basis for understanding what is implemented, what remains a concept, and what needs further validation.</p>
        <p>${esc(project.outcomes || 'The available project information does not document a final outcome.') } The next useful step is to validate each core workflow with its intended users, check how the interface responds to incomplete or incorrect information, and record the results. These checks help prioritize improvements around actual use and provide evidence for decisions about what to build next.</p>
        <p>A considered development process makes room for review at every stage. Requirements can change, users may interpret a control differently than expected, and a promising concept still needs testing before its benefits can be claimed. Keeping project notes and outcomes specific makes progress easier to communicate and gives future development a clear starting point.</p>
      </section>
      ${paragraph('contribution', 'My contribution', project.role)}
      ${paragraph('implementation', 'Implementation', project.challenges)}
      ${paragraph('outcome', 'Outcome', project.outcomes)}
      <section class="project-case-links"><h2>Explore the project</h2><div class="d-flex flex-wrap gap-2">${links || '<p>Project links are not public yet.</p>'}</div></section>
    </article>`;
  const articleWords = content.querySelector('.project-article').textContent.trim().split(/\s+/).filter(Boolean).length;
  content.querySelector('.project-reading-time').textContent = `${Math.max(1, Math.ceil(articleWords / 200))} min read`;
  if (project.screenshots?.length > 1) {
    const currentImage = content.querySelector('.project-image-current');
    const thumbs = [...content.querySelectorAll('[data-slide]')];
    let activeSlide = 0;
    const showSlide = index => {
      activeSlide = (index + project.screenshots.length) % project.screenshots.length;
      currentImage.src = project.screenshots[activeSlide];
      currentImage.alt = `${project.name} project image ${activeSlide + 1} of ${project.screenshots.length}`;
      thumbs.forEach((thumb, thumbIndex) => {
        const active = thumbIndex === activeSlide;
        thumb.classList.toggle('active', active);
        thumb.setAttribute('aria-pressed', String(active));
      });
    };
    content.querySelector('.project-image-prev').addEventListener('click', () => showSlide(activeSlide - 1));
    content.querySelector('.project-image-next').addEventListener('click', () => showSlide(activeSlide + 1));
    thumbs.forEach(thumb => thumb.addEventListener('click', () => showSlide(Number(thumb.dataset.slide))));
    content.querySelector('.project-image-stage').addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') showSlide(activeSlide - 1);
      if (event.key === 'ArrowRight') showSlide(activeSlide + 1);
    });
  }
  const structuredData = document.createElement('script');
  structuredData.type = 'application/ld+json';
  structuredData.textContent = JSON.stringify({ '@context': 'https://schema.org', '@type': 'CreativeWork', name: title, headline: title, description, creator: { '@type': 'Organization', name: 'Confratus IT Solutions' }, keywords: technologies.join(', '), url: canonical.href, ...(project.date ? { dateCreated: project.date } : {}) });
  document.head.append(structuredData);
})();
