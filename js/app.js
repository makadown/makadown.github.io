(() => {
  const DATA_URL = './data/cv.json';
  const STORAGE_LANG = 'makadown_lang';
  const STORAGE_THEME = 'makadown_theme';

  let cvData = null;
  let currentLang = getInitialLang();
  let activeCategory = 'all';

  function getInitialLang() {
    const saved = localStorage.getItem(STORAGE_LANG);
    if (saved === 'es' || saved === 'en') return saved;
    const browserLang = (navigator.language || 'es').toLowerCase();
    return browserLang.startsWith('en') ? 'en' : 'es';
  }

  function getInitialTheme() {
    const saved = localStorage.getItem(STORAGE_THEME);
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(STORAGE_THEME, theme);
  }

  function t(obj) {
    if (obj == null) return '';
    if (typeof obj === 'string') return obj;
    return obj[currentLang] ?? obj.es ?? obj.en ?? '';
  }

  function getNested(obj, path) {
    return path.split('.').reduce((acc, key) => (acc ? acc[key] : undefined), obj);
  }

  function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function renderUI() {
    const ui = cvData.ui[currentLang];
    document.documentElement.lang = currentLang;
    document.title = `${cvData.profile.shortName} | ${t(cvData.profile.role)}`;

    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const value = getNested(ui, node.dataset.i18n);
      if (typeof value === 'string') {
        node.textContent = value;
      }
    });

    const langBtn = document.getElementById('lang-toggle');
    if (langBtn) {
      langBtn.textContent = ui.actions.toggleLang;
      langBtn.setAttribute(
        'aria-label',
        currentLang === 'es' ? 'Switch to English' : 'Cambiar a Español'
      );
    }

    const themeBtn = document.getElementById('theme-toggle');
    if (themeBtn) {
      themeBtn.title = ui.actions.toggleTheme;
      themeBtn.setAttribute('aria-label', ui.actions.toggleTheme);
    }
  }

  function renderProfile() {
    const p = cvData.profile;
    document.getElementById('brand-name').textContent = p.shortName;
    document.getElementById('hero-location').textContent = t(p.location);
    document.getElementById('hero-name').textContent = p.name;
    document.getElementById('hero-role').textContent = t(p.role);
    document.getElementById('hero-tagline').textContent = t(p.tagline);

    const photo = document.getElementById('profile-photo');
    photo.src = p.photo;
    photo.alt = p.name;

    document.getElementById('hero-linkedin').href = p.links.linkedin;
    document.getElementById('hero-github').href = p.links.github;
    document.getElementById('contact-email-btn').href = `mailto:${p.email}`;
    document.getElementById('contact-direct-email').textContent = p.email;
    document.getElementById('contact-linkedin-btn').href = p.links.linkedin;
    document.getElementById('contact-github-btn').href = p.links.github;
    document.getElementById('footer-linkedin').href = p.links.linkedin;
    document.getElementById('footer-github').href = p.links.github;
    document.getElementById('footer-codepen').href = p.links.codepen;

    const statsContainer = document.getElementById('hero-stats');
    statsContainer.innerHTML = '';
    p.stats.forEach((stat) => {
      const item = el('div', 'stat-item');
      item.appendChild(el('span', 'stat-value', stat.value));
      item.appendChild(el('span', 'stat-label', t(stat.label)));
      statsContainer.appendChild(item);
    });

    const summaryContainer = document.getElementById('about-summary');
    summaryContainer.innerHTML = '';
    (p.summary[currentLang] || []).forEach((paragraph) => {
      summaryContainer.appendChild(el('p', '', paragraph));
    });
  }

  function renderSkills() {
    const container = document.getElementById('skills-groups');
    container.innerHTML = '';
    cvData.skills.forEach((group) => {
      const wrap = el('div');
      wrap.appendChild(el('h4', 'skill-group-title', t(group.group)));
      const tags = el('div', 'tag-list');
      group.items.forEach((skill) => {
        tags.appendChild(el('span', 'tag', t(skill)));
      });
      wrap.appendChild(tags);
      container.appendChild(wrap);
    });
  }

  function renderProjectFilters() {
    const container = document.getElementById('project-filters');
    container.innerHTML = '';

    cvData.categories.forEach((cat) => {
      const count =
        cat.id === 'all'
          ? cvData.projects.length
          : cvData.projects.filter((proj) => proj.categories.includes(cat.id)).length;

      const btn = el('button', `filter-btn${activeCategory === cat.id ? ' is-active' : ''}`);
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(activeCategory === cat.id));
      btn.appendChild(document.createTextNode(t(cat.label)));
      btn.appendChild(el('span', 'filter-count', String(count)));

      btn.addEventListener('click', () => {
        activeCategory = cat.id;
        renderProjectFilters();
        renderProjects();
      });

      container.appendChild(btn);
    });
  }

  function renderProjects() {
    const ui = cvData.ui[currentLang];
    const container = document.getElementById('projects-grid');
    container.innerHTML = '';

    const filtered =
      activeCategory === 'all'
        ? cvData.projects
        : cvData.projects.filter((proj) => proj.categories.includes(activeCategory));

    if (filtered.length === 0) {
      container.appendChild(el('div', 'empty-state', ui.emptyFilter));
      return;
    }

    filtered.forEach((proj) => {
      const card = el('article', 'project-card');

      if (proj.image) {
        const media = el('div', 'project-media');
        const img = document.createElement('img');
        img.src = proj.image;
        img.alt = t(proj.title);
        img.loading = 'lazy';
        media.appendChild(img);
        card.appendChild(media);
      }

      const body = el('div', 'project-body');

      const meta = el('div', 'project-meta');
      const badgeLabel = proj.type === 'case-study' ? ui.badges.caseStudy : ui.badges.demo;
      meta.appendChild(el('span', 'tag tag-accent', badgeLabel));
      meta.appendChild(el('span', 'project-org', `${proj.organization} · ${t(proj.year)}`));
      body.appendChild(meta);

      body.appendChild(el('h3', 'project-title', t(proj.title)));
      body.appendChild(el('p', 'project-desc', t(proj.description)));

      const highlights = proj.highlights ? proj.highlights[currentLang] : null;
      if (Array.isArray(highlights) && highlights.length > 0) {
        const ul = el('ul', 'project-highlights');
        highlights.forEach((item) => ul.appendChild(el('li', '', item)));
        body.appendChild(ul);
      }

      if (Array.isArray(proj.tech) && proj.tech.length > 0) {
        const tags = el('div', 'tag-list');
        proj.tech.forEach((tech) => tags.appendChild(el('span', 'tag', tech)));
        body.appendChild(tags);
      }

      const footer = el('div', 'project-footer no-print');
      if (Array.isArray(proj.links) && proj.links.length > 0) {
        proj.links.forEach((link) => {
          const a = el(
            'a',
            `btn btn-sm ${link.primary ? 'btn-primary' : 'btn-secondary'}`,
            t(link.label)
          );
          a.href = link.url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          footer.appendChild(a);
        });
      } else {
        footer.appendChild(el('span', 'private-note', ui.badges.privateCode));
      }

      body.appendChild(footer);
      card.appendChild(body);
      container.appendChild(card);
    });
  }

  function renderGithubCallout() {
    const notice = cvData.githubNotice;
    const container = document.getElementById('github-callout');
    container.innerHTML = '';

    const textWrap = el('div');
    textWrap.appendChild(el('h3', '', t(notice.title)));
    textWrap.appendChild(el('p', '', t(notice.description)));
    container.appendChild(textWrap);

    const actions = el('div', 'github-callout-actions no-print');
    const links = Array.isArray(notice.links) && notice.links.length > 0
      ? notice.links
      : [{ label: notice.cta, url: notice.url, primary: true }];

    links.forEach((link) => {
      const a = el('a', `btn ${link.primary ? 'btn-primary' : 'btn-secondary'}`, t(link.label));
      a.href = link.url;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      actions.appendChild(a);
    });
    container.appendChild(actions);
  }

  function renderExperience() {
    const container = document.getElementById('experience-timeline');
    container.innerHTML = '';

    cvData.experience.forEach((exp) => {
      const item = el('article', 'timeline-item');

      const top = el('div', 'timeline-top');
      top.appendChild(el('h3', 'timeline-role', t(exp.role)));
      top.appendChild(el('span', 'timeline-period', t(exp.period)));
      item.appendChild(top);

      item.appendChild(
        el('p', 'timeline-company', `${exp.company} · ${t(exp.location)}`)
      );

      const bullets = exp.bullets[currentLang] || [];
      if (bullets.length > 0) {
        const ul = el('ul', 'timeline-bullets');
        bullets.forEach((b) => ul.appendChild(el('li', '', b)));
        item.appendChild(ul);
      }

      if (Array.isArray(exp.tech) && exp.tech.length > 0) {
        const tags = el('div', 'tag-list');
        exp.tech.forEach((tech) => tags.appendChild(el('span', 'tag', tech)));
        item.appendChild(tags);
      }

      container.appendChild(item);
    });
  }

  function renderCredentials() {
    const eduContainer = document.getElementById('education-list');
    eduContainer.innerHTML = '';
    cvData.education.forEach((edu) => {
      const card = el('article', 'edu-card');
      const top = el('div', 'edu-top');
      top.appendChild(el('h3', 'edu-inst', edu.institution));
      top.appendChild(el('span', 'edu-period', edu.period));
      card.appendChild(top);
      card.appendChild(el('p', 'edu-degree', t(edu.degree)));
      eduContainer.appendChild(card);
    });

    const certContainer = document.getElementById('certifications-list');
    certContainer.innerHTML = '';
    cvData.certifications.forEach((cert) => {
      certContainer.appendChild(el('li', '', cert));
    });

    const langContainer = document.getElementById('languages-list');
    langContainer.innerHTML = '';
    cvData.languages.forEach((lang) => {
      const card = el('div', 'lang-card');
      card.appendChild(el('span', 'lang-name', t(lang.name)));
      card.appendChild(el('span', 'lang-level', t(lang.level)));
      langContainer.appendChild(card);
    });
  }

  function renderAll() {
    if (!cvData) return;
    renderUI();
    renderProfile();
    renderSkills();
    renderProjectFilters();
    renderProjects();
    renderGithubCallout();
    renderExperience();
    renderCredentials();
  }

  function bindEvents() {
    const langBtn = document.getElementById('lang-toggle');
    langBtn.addEventListener('click', () => {
      currentLang = currentLang === 'es' ? 'en' : 'es';
      localStorage.setItem(STORAGE_LANG, currentLang);
      renderAll();
    });

    const themeBtn = document.getElementById('theme-toggle');
    themeBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });

    const printBtn = document.getElementById('print-cv-btn');
    printBtn.addEventListener('click', () => window.print());

    const menuBtn = document.getElementById('menu-toggle');
    const nav = document.getElementById('site-nav');
    menuBtn.addEventListener('click', () => {
      const isOpen = nav.classList.toggle('is-open');
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        nav.classList.remove('is-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });

    const yearNode = document.getElementById('current-year');
    if (yearNode) {
      yearNode.textContent = String(new Date().getFullYear());
    }
  }

  async function init() {
    applyTheme(getInitialTheme());
    bindEvents();

    try {
      const response = await fetch(DATA_URL, { cache: 'no-cache' });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      cvData = await response.json();
      renderAll();
    } catch (error) {
      console.error('Failed to load CV data:', error);
      const grid = document.getElementById('projects-grid');
      if (grid) {
        grid.innerHTML =
          '<div class="empty-state">No se pudo cargar <code>data/cv.json</code>. Si abriste el archivo directamente (<code>file://</code>), ejecuta un servidor local (ej. <code>npx serve .</code> o Live Server).</div>';
      }
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
