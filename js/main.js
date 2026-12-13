(() => {
  const P = window.PROJECTS;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const mobile = () => innerWidth <= 900;
  gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin);
  const split = (t, o) => SplitText.create(t, { charsClass: 'char', linesClass: 'line', wordsClass: 'word', ...o });

  const pad3 = n => String(n).padStart(3, '0');
  const img = (n, cls = '', alt = '', w, h) =>
    `<img class="${cls}" src="assets/img/${n}.webp" srcset="assets/thumb/${n}.webp 720w, assets/img/${n}.webp 1800w" sizes="(max-width: 900px) 90vw, 50vw"${w ? ` width="${w}" height="${h}"` : ''} alt="${alt}" loading="lazy" decoding="async">`;
  const vid = (n, attrs = '') => `<video src="assets/video/${n}.mp4" muted loop playsinline preload="none" ${attrs}></video>`;

  /* ---------- Render cards (editorial + grid share the same nodes) ---------- */
  const LAYOUT = ['l-a', 'l-b', 'l-c', 'l-d', 'l-e', 'l-f'];
  $('.work-list').innerHTML = P.map((p, i) => {
    const [c, w, h] = p.cover;
    const pv = p.preview ? (p.preview.video ? vid(p.preview.video) : img(p.preview.img, '', '')) : '';
    return `<article class="card ${LAYOUT[i % 6]}${h > w ? ' is-tall' : ''}" data-i="${i}">
      <div class="card-head"><span class="card-num">${pad3(i + 1)}</span>${p.preview ? `<button class="card-switch" aria-pressed="false" aria-label="Vista previa de ${p.title}">Preview <i></i></button>` : ''}</div>
      <a class="card-link" href="#${p.slug}" aria-label="Ver proyecto ${p.title}">
        <div class="card-media">${img(c, 'card-cover', `${p.title} · ${p.cat}`, w, h)}
          ${pv ? `<div class="card-preview">${pv}</div>` : ''}
          <div class="card-corners"><i></i><i></i><i></i><i></i></div>
        </div>
      </a>
      <h3 class="card-title">${p.title}</h3>
      <p class="card-cat">${p.cat}</p>
    </article>`;
  }).join('');
  const cards = $$('.card');
  const workNum = $('#t-work .bt-num');
  workNum.dataset.count = P.length;
  workNum.textContent = `/${pad3(P.length)}`;
  $('.counter-total').textContent = pad3(P.length);

  /* ---------- Smooth scroll (Lenis, reference settings) ---------- */
  const lenis = motion ? new Lenis({ lerp: 0.1, wheelMultiplier: 0.7 }) : null;
  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollTo = (target, opts = {}) =>
    lenis ? lenis.scrollTo(target, { duration: 1.6, ...opts }) : (typeof target === 'number' ? window.scrollTo(0, target) : $(target).scrollIntoView());

  $$('.nav-links a, .logo, .back-top').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const id = a.getAttribute('href');
    if (id === '#contacto') scrollTo(document.documentElement.scrollHeight);
    else scrollTo(id === '#top' ? 0 : id);
  }));

  /* ---------- Scramble (hover on nav/buttons, counters, labels) ---------- */
  const scramble = (el, text, duration = 0.6, chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') =>
    motion ? gsap.to(el, { duration, scrambleText: { text, chars, speed: 0.6 }, overwrite: true }) : (el.textContent = text);
  $$('[data-scramble]').forEach(el => {
    const t = el.textContent;
    el.addEventListener('mouseenter', () => scramble(el, t));
  });

  /* ---------- Header colour: white over the red hero, the method block and the footer ---------- */
  const dark = new Set(['hero']);
  const setDark = (k, on) => {
    on ? dark.add(k) : dark.delete(k);
    document.body.classList.toggle('on-dark', dark.size > 0);
  };
  $$('[data-dark]').forEach((el, k) => ScrollTrigger.create({ trigger: el, start: 'top 6%', end: 'bottom 6%', onToggle: s => setDark(k, s.isActive) }));
  const footer = on => { setDark('footer', on); document.body.classList.toggle('in-footer', on); };
  ScrollTrigger.create({ trigger: '.main', start: 'bottom 6%', // enter/leave-back: at max scroll a range would read as left
    onEnter: () => footer(true), onLeaveBack: () => footer(false) });

  /* ---------- Project counter 001/014 follows the card in view ---------- */
  const now = $('.counter-now');
  cards.forEach((card, i) => ScrollTrigger.create({ trigger: card, start: 'top 60%', end: 'bottom 60%',
    onToggle: s => s.isActive && now.textContent !== pad3(i + 1) && scramble(now, pad3(i + 1), 0.5, '0123456789') }));

  /* ---------- Disciplines: the black bar walks the list (decorative, as in the PDF) ---------- */
  const disc = $('.disciplines'), items = $$('li', disc);
  let di = 2, hovering = false;
  const hi = k => {
    di = k;
    items.forEach((li, j) => li.classList.toggle('is-on', j === k));
    disc.style.setProperty('--y', `${items[k].offsetTop}px`);
  };
  hi(di);
  items.forEach((li, j) => {
    li.addEventListener('mouseenter', () => { hovering = true; hi(j); });
    li.addEventListener('mouseleave', () => { hovering = false; });
  });
  if (motion) setInterval(() => !hovering && hi((di + 1) % items.length), 1800);
  addEventListener('resize', () => hi(di));

  /* ---------- Hover info panel + cursor label ---------- */
  const infoT = $('.work-info_title'), infoD = $('.work-info_text'), label = $('.cursor-label');
  const lx = gsap.quickTo(label, 'x', { duration: 0.35, ease: 'power3' });
  const ly = gsap.quickTo(label, 'y', { duration: 0.35, ease: 'power3' });
  cards.forEach(card => {
    const p = P[card.dataset.i], media = $('.card-media', card);
    card.addEventListener('mouseenter', () => { scramble(infoT, `© ${p.title}`, 0.7); scramble(infoD, p.desc, 1.1); });
    card.addEventListener('mouseleave', () => { scramble(infoT, '', 0.4); scramble(infoD, '', 0.4); });
    if (!fine) return;
    media.addEventListener('mouseenter', () => gsap.to(label, { opacity: 1, duration: 0.25 }));
    media.addEventListener('mouseleave', () => gsap.to(label, { opacity: 0, duration: 0.25 }));
    media.addEventListener('mousemove', e => { lx(e.clientX); ly(e.clientY); });
  });

  /* ---------- Preview toggle (cover ↔ second image / video) ---------- */
  cards.forEach(card => {
    const btn = $('.card-switch', card);
    if (!btn) return;
    btn.addEventListener('click', () => {
      const on = card.classList.toggle('is-preview');
      btn.setAttribute('aria-pressed', on);
      const v = $('.card-preview video', card);
      if (v) on ? v.play().catch(() => {}) : v.pause();
    });
  });

  /* ---------- Square button: editorial (−) ↔ grid (+), blur swap as in the reference ---------- */
  const work = $('.work'), blur = $('.view-blur'), viewBtn = $('.view-btn');
  viewBtn.addEventListener('click', () => {
    const grid = !work.classList.contains('is-grid');
    viewBtn.setAttribute('aria-pressed', grid);
    viewBtn.setAttribute('aria-label', grid ? 'Ver los proyectos en vista editorial' : 'Ver los proyectos en cuadrícula');
    viewBtn.title = grid ? 'Vista editorial' : 'Vista cuadrícula';
    $('span', viewBtn).textContent = grid ? '+' : '−';
    if (!motion) { work.classList.toggle('is-grid', grid); ScrollTrigger.refresh(); return $('#work').scrollIntoView(); }
    gsap.timeline()
      .to(blur, { backdropFilter: 'blur(16px)', webkitBackdropFilter: 'blur(16px)', duration: 0.45, ease: 'power2.in' })
      .to(cards, { opacity: 0, duration: 0.3 }, '<')
      .add(() => {
        work.classList.toggle('is-grid', grid);
        ScrollTrigger.refresh();
        lenis.scrollTo('#work', { immediate: true });
      })
      .to(blur, { backdropFilter: 'blur(0px)', webkitBackdropFilter: 'blur(0px)', duration: 0.8, ease: 'power2.out' })
      .fromTo(cards, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.03, ease: 'expo.out', clearProps: 'transform' }, '<');
  });

  /* ---------- Case overlay ---------- */
  const kase = $('.case'), scroller = $('.case-scroll');
  let current = -1, opener = null;
  const fill = i => {
    const p = P[i];
    current = i;
    $('.case-num').textContent = `${pad3(i + 1)}/${pad3(P.length)}`;
    $('.case-title').textContent = p.title;
    $('.case-cat').textContent = p.cat;
    $('.case-sub').textContent = p.sub;
    $('.case-desc').textContent = p.desc;
    const link = $('.case-link');
    link.hidden = !!p.noLink;
    link.href = `${window.CASE_BASE}${p.slug}/`;
    $('.case-gallery').innerHTML = p.gallery.map(g => g.video
      ? `<figure>${vid(g.video, 'autoplay preload="auto"')}</figure>`
      : `<figure>${img(g, '', `${p.title} · imagen del proyecto`)}</figure>`).join('');
    $$('.case-gallery img').forEach(im => im.addEventListener('load', () => {
      if (im.naturalHeight > im.naturalWidth) im.parentNode.classList.add('is-tall');
    }, { once: true }));
    $$('.case-gallery video').forEach(v => v.addEventListener('loadedmetadata', () => {
      if (v.videoHeight > v.videoWidth) v.parentNode.classList.add('is-tall');
    }, { once: true }));
    scroller.scrollTop = 0;
    history.replaceState(null, '', `#${p.slug}`);
  };
  const introCase = () => {
    if (!motion) return;
    const title = split('.case-title', { type: 'words,chars', mask: 'chars' });
    const desc = split('.case-desc', { type: 'lines', mask: 'lines' });
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .from(title.chars, { yPercent: 110, duration: 1.2, stagger: { amount: 0.5 } }, 0.25)
      .from('.case-cat, .case-sub', { opacity: 0, y: 20, duration: 1, stagger: 0.08 }, 0.5)
      .from(desc.lines, { yPercent: 105, duration: 1.2, stagger: 0.07 }, 0.55)
      .from('.case-gallery figure:first-child', { opacity: 0, y: 40, duration: 1.2 }, 0.7);
  };
  const openCase = (i, from) => {
    opener = from || null;
    fill(i);
    kase.hidden = false;
    lenis && lenis.stop();
    if (motion) gsap.fromTo(kase, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut' });
    introCase();
    $('.case-close').focus({ preventScroll: true });
  };
  const closeCase = () => {
    const done = () => {
      kase.hidden = true;
      $('.case-gallery').innerHTML = '';
      lenis && lenis.start();
      history.replaceState(null, '', location.pathname);
      opener && opener.focus({ preventScroll: true });
    };
    motion ? gsap.to(kase, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, ease: 'expo.inOut', onComplete: done }) : done();
  };
  cards.forEach(card => $('.card-link', card).addEventListener('click', e => {
    e.preventDefault();
    openCase(+card.dataset.i, e.currentTarget);
  }));
  $('.case-close').addEventListener('click', closeCase);
  $('.case-next').addEventListener('click', () => {
    const next = (current + 1) % P.length;
    if (!motion) return fill(next);
    gsap.to(scroller, { opacity: 0, filter: 'blur(10px)', duration: 0.4, onComplete: () => {
      fill(next);
      gsap.to(scroller, { opacity: 1, filter: 'blur(0px)', duration: 0.6 });
      introCase();
    } });
  });
  document.addEventListener('keydown', e => {
    if (kase.hidden) return;
    if (e.key === 'Escape') closeCase();
    if (e.key === 'Tab') { // keep focus inside the dialog
      const f = $$('button, a[href]:not([hidden])', kase), first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* ---------- Local time (Tenerife) ---------- */
  const fmt = new Intl.DateTimeFormat('es-ES', { timeZone: 'Atlantic/Canary', hour: '2-digit', minute: '2-digit' });
  const tick = () => { $('.local-time').textContent = fmt.format(new Date()); };
  tick(); setInterval(tick, 15000);

  /* ---------- Animated favicon (two frames, like the reference) ---------- */
  const iso = c => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -40 127 127"><rect x="-6" y="-40" width="127" height="127" rx="20" fill="${c[0]}"/><g fill="${c[1]}"><polygon points="0 23 0 46 23 46 23 23"/><polygon points="23 0 46 0 69 23 69 46 46 46 23 23"/><polygon points="69 0 92 0 115 23 115 46 92 46 69 23"/></g></svg>`)}`;
  const frames = [iso(['#0b0b0b', '#f2f4f1']), iso(['#e02029', '#f2f4f1'])];
  const fav = $('link[rel="icon"]');
  let fi = 0;
  setInterval(() => { fav.href = frames[fi ^= 1]; }, 900);

  /* ---------- Deep link ---------- */
  const deep = P.findIndex(p => `#${p.slug}` === location.hash);

  if (!motion) {
    gsap.set('.transition', { autoAlpha: 0 });
    ScrollTrigger.create({ trigger: '.hero', start: 'top bottom', end: 'bottom 6%', onToggle: s => setDark('hero', s.isActive) });
    if (deep > -1) openCase(deep);
    return;
  }

  /* ---------- Motion ---------- */
  // Text lines rise out of a mask when they scroll into view (re-split on resize)
  const riseLines = sel => $$(sel).forEach(el => split(el, {
    type: 'lines', mask: 'lines', autoSplit: true,
    onSplit: s => gsap.from(s.lines, { yPercent: 105, duration: 1.2, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } })
  }));

  document.fonts.ready.then(() => {
    // Intro: black curtain lifts, MSD / MNS rise letter by letter, cursor bar draws in
    const msd = split('.hero .h-msd', { type: 'chars', mask: 'chars' });
    const mns = split('.hero .h-mns', { type: 'chars', mask: 'chars' });
    const tag = split('.hero-tag > span', { type: 'lines', mask: 'lines' });
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .to('.transition', { yPercent: -100, duration: 1.2, ease: 'expo.inOut' }, 0.1)
      .from('.hero-red', { scale: 1.25, duration: 2.4 }, 0.3)
      .from(msd.chars, { yPercent: 110, duration: 1.5, stagger: 0.07 }, 0.65)
      .from(mns.chars, { yPercent: 110, duration: 1.5, stagger: 0.07 }, 0.85)
      .from('.hero .h-bar', { scaleX: 0, transformOrigin: 'left', duration: 1 }, 1.3)
      .from(tag.lines, { yPercent: 110, duration: 1.3, stagger: 0.1 }, 1)
      .from('.logo', { opacity: 0, y: -12, duration: 1.2 }, 0.8)
      .add(() => {
        $$('.nav-links a').forEach(el => scramble(el, el.textContent, 0.9));
        scramble(now, now.textContent, 0.9, '0123456789');
        scramble($('.counter-total'), $('.counter-total').textContent, 0.9, '0123456789');
      }, 0.8);

    // Hero scroll story (PDF p1 → p2): the red texture wipes upwards revealing the light blob; each text
    // turns black as the edge passes it, MNS_ drops to its own line. Pinned and scrubbed.
    const heroTl = gsap.timeline({
      scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=130%', pin: true, scrub: 1, refreshPriority: 1, // pin spacing first
        onUpdate: s => { // the wipe edge (0 = top of the screen) decides the colour of the header and the counter
          const edge = 1 - Math.min(1, s.progress * heroTl.duration());
          setDark('hero', edge > 0.05);
          document.body.classList.toggle('counter-light', edge > 0.05 && edge < $('.counter').getBoundingClientRect().bottom / innerHeight);
        } }
    })
      .fromTo('.hero-red', { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'none' }, 0)
      .to('.hero-red img', { scale: 1.15, yPercent: -6, duration: 1, ease: 'none' }, 0)
      .to('.hero-tag', { color: '#0b0b0b', duration: 0.12, ease: 'none' }, 0.08)
      .to('.hero-title', { color: '#0b0b0b', duration: 0.2, ease: 'none' }, 0.4)
      .fromTo('.hero-light img', { scale: 0.75, filter: 'blur(24px)' }, { scale: 1, filter: 'blur(0px)', duration: 1.1, ease: 'power2.out' }, 0.1)
      .to('.hero .h-mns', { x: '2vw', y: () => innerHeight * (mobile() ? 0.16 : 0.27), duration: 1, ease: 'power3.inOut' }, 0.2)
      .to({}, { duration: 0.35 });

    // Big heads (PRYCTS /014, SRVCS /004): letters rise, the number counts up and slides in, slow parallax
    $$('.big-head').forEach(h => {
      const word = split($('.bt-word', h), { type: 'chars', mask: 'chars' });
      const num = $('.bt-num', h), n = +num.dataset.count, o = { v: 0 };
      gsap.timeline({ defaults: { ease: 'expo.out' }, scrollTrigger: { trigger: h, start: 'top 55%' } })
        .from(word.chars, { yPercent: 110, duration: 1.4, stagger: 0.06 })
        .from(num, { xPercent: 18, opacity: 0, duration: 1.6 }, 0.25)
        .to(o, { v: n, duration: 1.6, ease: 'power3.out', onUpdate: () => { num.textContent = `/${pad3(Math.round(o.v))}`; } }, 0.25);
      gsap.fromTo($('.bt-word', h), { xPercent: 0 }, { xPercent: -5, ease: 'none',
        scrollTrigger: { trigger: h, start: 'top top', end: 'bottom top', scrub: true } });
      gsap.fromTo(num, { yPercent: 0 }, { yPercent: -25, ease: 'none',
        scrollTrigger: { trigger: h, start: 'top top', end: 'bottom top', scrub: true } });
    });
    gsap.from(items, { yPercent: 100, opacity: 0, duration: 1, stagger: 0.07, ease: 'expo.out',
      scrollTrigger: { trigger: disc, start: 'top 90%' } });

    // Cards: clip reveal from the bottom + image settle, then gentle parallax
    cards.forEach(card => {
      const media = $('.card-media', card), cover = $('.card-cover', card);
      gsap.timeline({ defaults: { ease: 'expo.out' }, scrollTrigger: { trigger: card, start: 'top 88%' } })
        .fromTo(media, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5 })
        .fromTo(cover, { scale: 1.4 }, { scale: 1.12, duration: 1.8 }, 0)
        .from($$('.card-head, .card-title, .card-cat', card), { opacity: 0, y: 14, duration: 1, stagger: 0.08 }, 0.3);
      gsap.fromTo(cover, { yPercent: -5 }, { yPercent: 5, ease: 'none',
        scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // Section labels scramble in, like the reference's UI text
    $$('main .label').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true,
      onEnter: () => scramble(el, el.textContent, 1) }));

    // Services + method: rules draw left→right, names and descriptions rise line by line
    $$('.services-list li, .method-steps li').forEach(li => gsap.from(li, { '--line': 0, duration: 1.4, ease: 'expo.inOut',
      scrollTrigger: { trigger: li, start: 'top 90%' } }));
    riseLines('.services-list .name, .services-list .desc, [data-lines]');
    gsap.from('.services-list .idx', { opacity: 0, x: -20, duration: 1, stagger: 0.1, ease: 'expo.out',
      scrollTrigger: { trigger: '.services-list', start: 'top 85%' } });
    const mt = split('.method-title', { type: 'words', mask: 'words' });
    gsap.from(mt.words, { yPercent: 110, duration: 1.4, stagger: 0.12, ease: 'expo.out',
      scrollTrigger: { trigger: '.method-title', start: 'top 80%' } });
    gsap.from('.method-steps li', { y: 40, opacity: 0, duration: 1.2, stagger: 0.1, ease: 'expo.out',
      scrollTrigger: { trigger: '.method-steps', start: 'top 85%' } });

    // About: words light up while scrolling, portrait opens
    const words = split('[data-words]', { type: 'words', wordsClass: 'w' });
    gsap.to(words.words, { opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: '.studio-text', start: 'top 80%', end: 'bottom 45%', scrub: true } });
    gsap.timeline({ defaults: { ease: 'expo.out' }, scrollTrigger: { trigger: '.studio-portrait', start: 'top 85%' } })
      .fromTo('.studio-portrait', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6 })
      .fromTo('.studio-portrait img', { scale: 1.3 }, { scale: 1, duration: 2 }, 0);

    // Footer reveal: content rises from under the page, MSDMNS_ settles, texture zooms out
    gsap.timeline({ scrollTrigger: { trigger: '.main', start: 'bottom bottom', end: 'bottom top', scrub: true } })
      .fromTo('.footer-inner', { yPercent: -30, opacity: 0.2 }, { yPercent: 0, opacity: 1, ease: 'none' })
      .fromTo('.footer-word > span', { yPercent: 70 }, { yPercent: 0, stagger: 0.1, ease: 'none' }, 0)
      .fromTo('.footer-bg img', { scale: 1.3 }, { scale: 1, ease: 'none' }, 0);

    // Preload preview videos only once their card is near
    $$('.card-preview video').forEach(v => ScrollTrigger.create({ trigger: v, start: 'top 150%', once: true, onEnter: () => { v.preload = 'auto'; } }));

    // triggers made before the hero pin must be measured after it
    ScrollTrigger.sort();
    ScrollTrigger.refresh();
    addEventListener('load', () => { ScrollTrigger.refresh(); hi(di); });
    if (deep > -1) openCase(deep);
  });
})();
