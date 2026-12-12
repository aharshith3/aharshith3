{
  const root = document.documentElement;
  // Reduced-motion users still get the animations, just shorter and without movement
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const speed = reduced ? 0.5 : 1;
  const ease = t => 1 - Math.pow(1 - t, 3);

  /* ---------- Hero entrance (plays once) ---------- */
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('loaded')));

  /* ---------- What-If margin model: 41.6% actual -> 69.2% full scenario ---------- */
  const ACTUAL = 41.6, TARGET = 69.2;
  const slider = document.getElementById('scenario');
  const out = document.getElementById('margin');
  const delta = document.getElementById('delta');
  const pct = document.getElementById('pct');
  const fill = document.getElementById('fill');
  const stepBtns = [...document.querySelectorAll('.whatif__steps [data-v]')];
  let anim = null;
  let reachedTarget = false;

  function render() {
    const v = Number(slider.value);
    const m = ACTUAL + (TARGET - ACTUAL) * v / 100;
    const d = m - ACTUAL;
    out.textContent = m.toFixed(1) + '%';
    delta.textContent = '+' + d.toFixed(1) + ' pts vs. actual';
    delta.classList.toggle('up', d > 0);
    pct.textContent = v + '%';
    fill.style.width = m + '%';
    stepBtns.forEach(b => b.setAttribute('aria-pressed', String(Number(b.dataset.v) === v)));
    if (v === 100 && !reachedTarget) {
      out.classList.remove('pop'); void out.offsetWidth; out.classList.add('pop');
    }
    reachedTarget = v === 100;
  }

  function animateTo(target, ms = 1400) {
    cancelAnimationFrame(anim);
    const from = Number(slider.value);
        const start = performance.now();
    const tick = now => {
      const t = Math.min(1, (now - start) / (ms * speed));
      slider.value = Math.round(from + (target - from) * ease(t));
      render();
      if (t < 1) anim = requestAnimationFrame(tick);
    };
    anim = requestAnimationFrame(tick);
  }

  slider.addEventListener('input', () => { cancelAnimationFrame(anim); render(); });
  stepBtns.forEach(b => b.addEventListener('click', () => animateTo(Number(b.dataset.v), 700)));
  document.getElementById('play').addEventListener('click', () => {
    slider.value = 0; render(); animateTo(100, 1800);
  });
  render();
  // Let the model run itself once the panel has arrived
  setTimeout(() => { if (Number(slider.value) === 0) animateTo(100, 1800); }, reduced ? 500 : 1300);

  /* ---------- Nav: scroll progress, active section, mobile menu ---------- */
  const progress = document.getElementById('progress');
  const navLinks = [...document.querySelectorAll('#menu a')];
  const sections = navLinks.map(a => document.querySelector(a.getAttribute('href')));
  const onScroll = () => {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
    let current = null;
    sections.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.35) current = i; });
    navLinks.forEach((a, i) => a.classList.toggle('is-active', i === current));
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const menuBtn = document.getElementById('menu-btn');
  const menu = document.getElementById('menu');
  menuBtn.addEventListener('click', () => {
    const open = menu.classList.toggle('is-open');
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu';
  });
  navLinks.forEach(a => a.addEventListener('click', () => {
    menu.classList.remove('is-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.textContent = 'Menu';
  }));

  /* ---------- Scroll reveals + count-up figures ---------- */
  document.querySelectorAll('.block h2, .timeline > li, .project, .skills > div, .contact p, .more, .sub')
    .forEach(el => el.classList.add('reveal'));

  const countUp = el => {
    const to = parseFloat(el.dataset.to), dec = Number(el.dataset.dec || 0);
    const start = performance.now(), ms = 1200 * speed;
    const tick = now => {
      const t = Math.min(1, (now - start) / ms);
      el.textContent = (to * ease(t)).toFixed(dec);
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  const revealObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      e.target.querySelectorAll('[data-to]').forEach(countUp);
      revealObs.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
  document.querySelectorAll('.reveal').forEach(el => revealObs.observe(el));

  /* ---------- Generic filter with a short fade between states ---------- */
  function setupFilter(buttons, items, attr, match, onDone) {
    buttons.forEach(btn => btn.addEventListener('click', () => {
      buttons.forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
      const key = btn.dataset[attr];
      items().forEach(el => el.classList.add('is-leaving'));
      setTimeout(() => {
        let shown = 0;
        items().forEach(el => {
          const ok = key === 'all' || match(el, key);
          el.classList.toggle('is-hidden', !ok);
          if (ok) { shown++; el.classList.add('in'); }
        });
        requestAnimationFrame(() => items().forEach(el => el.classList.remove('is-leaving')));
        if (onDone) onDone(shown);
      }, 180);
    }));
  }

  const projCount = document.getElementById('proj-count');
  setupFilter(
    [...document.querySelectorAll('[data-f]')],
    () => [...document.querySelectorAll('.project')],
    'f',
    (el, k) => el.dataset.tags.split(' ').includes(k),
    n => { projCount.textContent = `Showing ${n} project${n === 1 ? '' : 's'}`; }
  );

  /* ---------- Certificates ---------- */
  const CERTS = [
    { file: 'microsoft-pl300', cat: 'bi', title: 'Power BI Data Analyst Associate (PL-300)', issuer: 'Microsoft', date: 'Aug 2024' },
    { file: 'codebasics-power-bi', cat: 'bi', title: 'Get Job Ready: Power BI Data Analytics 3.0', issuer: 'Codebasics', date: 'Mar 2025', url: 'https://codebasics.io/certificate/CB-49-171921' },
    { file: 'pwc-power-bi-forage', cat: 'bi', title: 'Power BI Virtual Case Experience', issuer: 'PwC Switzerland via Forage', date: 'Jul 2023' },
    { file: 'kpmg-data-analytics-forage', cat: 'bi', title: 'Data Analytics Consulting Virtual Internship', issuer: 'KPMG Australia via Forage', date: 'Oct 2023' },
    { file: 'tata-data-visualisation-forage', cat: 'bi', title: 'Data Visualisation: Empowering Business with Effective Insights', issuer: 'TATA via Forage', date: 'Aug 2023' },
    { file: 'psyliq-internship', cat: 'bi', title: 'Power BI Developer Internship', issuer: 'Psyliq' },
    { file: 'techtip24-power-bi-workshop', ext: 'png', cat: 'bi', title: 'Data Analytics & Interactive Dashboards Workshop', issuer: 'Tech Tip 24', date: 'Feb 2023' },
    { file: 'udemy-sql-bootcamp', cat: 'code', title: 'The Complete SQL Bootcamp', issuer: 'Udemy', date: 'Mar 2023', url: 'https://www.udemy.com/certificate/UC-854b90d8-8acc-481e-b775-4148c30e1228/' },
    { file: 'udemy-html-css', cat: 'code', title: 'Modern HTML & CSS From The Beginning (Including Sass)', issuer: 'Udemy', date: 'Sep 2022', url: 'https://www.udemy.com/certificate/UC-958d2bfd-3be8-49f0-a080-641069b85273/' },
    { file: 'educba-javascript', cat: 'code', title: 'JavaScript', issuer: 'EDUCBA', date: 'Mar 2023', url: 'https://www.educba.com/certificate/?c=2J2GCYCDT' },
    { file: 'techtonica-recommendation', cat: 'letter', title: 'Letter of recommendation', issuer: 'Techtonica, Director', date: 'Aug 2025' },
    { file: 'psyliq-recommendation', cat: 'letter', title: 'Letter of recommendation', issuer: 'Psyliq' }
  ];
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const meta = c => [c.issuer, c.date].filter(Boolean).join(', ');

  const list = document.getElementById('cert-list');
  list.innerHTML = CERTS.map((c, i) => `
    <li class="cert reveal" data-cat="${c.cat}">
      <button type="button" data-i="${i}" aria-label="View ${esc(c.title)}">
        <img src="assets/certificates/thumbs/${c.file}.jpg" alt="${esc(c.title)} certificate" loading="lazy" width="640" height="480">
      </button>
      <h3>${esc(c.title)}</h3>
      <p>${esc(meta(c))}${c.url ? ` · <a href="${c.url}" target="_blank" rel="noopener">Verify</a>` : ''}</p>
    </li>`).join('');
  list.querySelectorAll('.cert').forEach(el => revealObs.observe(el));

  setupFilter(
    [...document.querySelectorAll('[data-c]')],
    () => [...list.querySelectorAll('.cert')],
    'c',
    (el, k) => el.dataset.cat === k
  );

  /* ---------- Certificate viewer with previous / next and arrow keys ---------- */
  const viewer = document.getElementById('viewer');
  const vImg = document.getElementById('viewer-img');
  const vCap = document.getElementById('viewer-cap');
  let order = [], pos = 0;

  function show(i) {
    const c = CERTS[order[i]];
    pos = i;
    vImg.classList.remove('swap'); void vImg.offsetWidth; vImg.classList.add('swap');
    vImg.src = `assets/certificates/${c.file}.${c.ext || 'jpg'}`;
    vImg.alt = c.title;
    vCap.textContent = `${c.title} — ${meta(c)} (${i + 1} of ${order.length})`;
  }
  const step = d => show((pos + d + order.length) % order.length);

  list.addEventListener('click', e => {
    const btn = e.target.closest('button[data-i]');
    if (!btn) return;
    order = [...list.querySelectorAll('.cert:not(.is-hidden) button')].map(b => Number(b.dataset.i));
    show(order.indexOf(Number(btn.dataset.i)));
    viewer.showModal();
  });
  document.getElementById('v-prev').addEventListener('click', () => step(-1));
  document.getElementById('v-next').addEventListener('click', () => step(1));
  viewer.addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') step(1);
    if (e.key === 'ArrowLeft') step(-1);
  });
  viewer.querySelector('.viewer__close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', e => { if (e.target === viewer) viewer.close(); });

  /* ---------- Copy email ---------- */
  const status = document.getElementById('copy-status');
  document.getElementById('copy-email').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText('aharshith2309@gmail.com');
      status.textContent = 'Copied';
    } catch {
      status.textContent = 'Select the address to copy it';
    }
    setTimeout(() => { status.textContent = ''; }, 2500);
  });

  document.getElementById('year').textContent = new Date().getFullYear();
}
