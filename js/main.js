(() => {
  const P = window.PROJECTS;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin);

  const img = (n, cls = '', alt = '', w, h) =>
    `<img class="${cls}" src="assets/img/${n}.webp" srcset="assets/thumb/${n}.webp 720w, assets/img/${n}.webp 1800w" sizes="(max-width: 900px) 90vw, 50vw"${w ? ` width="${w}" height="${h}"` : ''} alt="${alt}" loading="lazy" decoding="async">`;
  const vid = (n, attrs = '') => `<video src="assets/video/${n}.mp4" muted loop playsinline preload="none" ${attrs}></video>`;
  const num = i => `00-${i + 1}`;

  /* ---------- Render cards (editorial + grid share the same nodes) ---------- */
  const LAYOUT = ['l-a', 'l-b', 'l-c', 'l-d', 'l-e', 'l-f'];
  const list = $('.work-list');
  list.innerHTML = P.map((p, i) => {
    const [c, w, h] = p.cover;
    const pv = p.preview ? (p.preview.video ? vid(p.preview.video) : img(p.preview.img, '', '')) : '';
    return `<article class="card ${LAYOUT[i % 6]}${h > w ? ' is-tall' : ''}" data-i="${i}">
      <div class="card-head"><span>${num(i)}</span>${p.preview ? `<button class="card-switch" aria-pressed="false" aria-label="Vista previa de ${p.title}">Preview <i></i></button>` : ''}</div>
      <a class="card-link" href="#${p.slug}" aria-label="Ver proyecto ${p.title}">
        <div class="card-media">${img(c, 'card-cover', `${p.title} · ${p.cat}`, w, h)}
          ${pv ? `<div class="card-preview">${pv}</div>` : ''}
          <div class="card-corners"><i></i><i></i><i></i><i></i></div>
        </div>
      </a>
    </article>`;
  }).join('');
  $('.work-title_text').textContent = `P_${P.length}`;
  const cards = $$('.card');

  /* ---------- Smooth scroll (Lenis, reference settings) ---------- */
  const lenis = motion ? new Lenis({ lerp: 0.1, wheelMultiplier: 0.7 }) : null;
  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollTo = (target, opts = {}) =>
    lenis ? lenis.scrollTo(target, { duration: 1.6, ...opts }) : (typeof target === 'number' ? window.scrollTo(0, target) : $(target).scrollIntoView());

  $$('.nav-links a, .back-top').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    const id = a.getAttribute('href');
    if (id === '#contacto') scrollTo(document.documentElement.scrollHeight);
    else scrollTo(id === '#top' ? 0 : id);
  }));

  /* ---------- Scramble hover (nav, buttons) ---------- */
  const scramble = (el, text, duration = 0.6) =>
    motion ? gsap.to(el, { duration, scrambleText: { text, chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ', speed: 0.6 }, overwrite: true }) : (el.textContent = text);
  $$('[data-scramble]').forEach(el => {
    const t = el.textContent;
    el.addEventListener('mouseenter', () => scramble(el, t));
  });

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

  /* ---------- Editorial ↔ grid (blur swap, as in the reference) ---------- */
  const work = $('.work'), blur = $('.view-blur');
  $$('.view-btn').forEach(btn => btn.addEventListener('click', () => {
    const grid = btn.dataset.view === 'grid';
    $$('.view-btn').forEach(b => { b.classList.toggle('is-active', b === btn); b.setAttribute('aria-pressed', b === btn); });
    if (!motion) { work.classList.toggle('is-grid', grid); return ScrollTrigger.refresh(); }
    gsap.timeline()
      .to(blur, { backdropFilter: 'blur(16px)', webkitBackdropFilter: 'blur(16px)', duration: 0.45, ease: 'power2.in' })
      .to(cards, { opacity: 0, duration: 0.3 }, '<')
      .add(() => {
        work.classList.toggle('is-grid', grid);
        ScrollTrigger.refresh();
        lenis.scrollTo('#work', { immediate: true, offset: grid ? -window.innerHeight * 0.3 : 0 });
      })
      .to(blur, { backdropFilter: 'blur(0px)', webkitBackdropFilter: 'blur(0px)', duration: 0.8, ease: 'power2.out' })
      .fromTo(cards, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, stagger: 0.03, ease: 'expo.out', clearProps: 'transform' }, '<');
  }));

  /* ---------- Case overlay ---------- */
  const kase = $('.case'), scroller = $('.case-scroll');
  let current = -1, opener = null;
  const fill = i => {
    const p = P[i];
    current = i;
    $('.case-num').textContent = `${num(i)} / ${String(P.length).padStart(2, '0')}`;
    $('.case-title').textContent = p.title;
    $('.case-cat').textContent = p.cat;
    $('.case-sub').textContent = p.sub;
    $('.case-desc').textContent = p.desc;
    const link = $('.case-link');
    link.hidden = !!p.noLink;
    link.href = `${window.CASE_BASE}${p.slug}/`;
    $('.case-gallery').innerHTML = p.gallery.map(g => g.video
      ? `<figure class="${g.video === 'exotic' || g.video === 'concept-v1' ? 'is-tall' : ''}">${vid(g.video, 'autoplay preload="auto"')}</figure>`
      : `<figure>${img(g, '', `${p.title} · imagen del proyecto`)}</figure>`).join('');
    $$('.case-gallery img').forEach(im => im.addEventListener('load', () => {
      if (im.naturalHeight > im.naturalWidth) im.parentNode.classList.add('is-tall');
    }, { once: true }));
    scroller.scrollTop = 0;
    history.replaceState(null, '', `#${p.slug}`);
  };
  const introCase = () => {
    if (!motion) return;
    const split = SplitText.create('.case-title', { type: 'chars', mask: 'chars' });
    gsap.timeline()
      .from(split.chars, { yPercent: 110, duration: 1.1, stagger: 0.035, ease: 'expo.out' }, 0.25)
      .from('.case-meta > *, .case-gallery figure:first-child', { opacity: 0, y: 30, duration: 1, stagger: 0.08, ease: 'expo.out' }, 0.45);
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
  const frames = [iso(['#0a0a0a', '#f2f0ea']), iso(['#d7102f', '#f2f0ea'])];
  const fav = $('link[rel="icon"]');
  let fi = 0;
  setInterval(() => { fav.href = frames[fi ^= 1]; }, 900);

  /* ---------- Deep link ---------- */
  const deep = P.findIndex(p => `#${p.slug}` === location.hash);

  if (!motion) {
    gsap.set('.transition', { autoAlpha: 0 });
    if (deep > -1) openCase(deep);
    return;
  }

  /* ---------- Motion ---------- */
  document.fonts.ready.then(() => {
    // Intro: black screen with blur lifts, giant title rises letter by letter
    const title = SplitText.create('.work-title_text', { type: 'chars', mask: 'chars' });
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .to('.transition-blur', { backdropFilter: 'blur(12px)', webkitBackdropFilter: 'blur(12px)', duration: 0.01 })
      .to('.transition', { autoAlpha: 0, duration: 1.2, ease: 'power2.inOut' }, 0.15)
      .from(title.chars, { yPercent: 115, duration: 1.6, stagger: 0.07 }, 0.35)
      .add(() => $$('.view-btn, .nav-links a').forEach(el => scramble(el, el.textContent, 0.8)), 0.6)
      .from('.work-intro, .side-mark', { opacity: 0, y: 20, duration: 1.2, stagger: 0.1 }, 0.9);

    // Title drifts and fades as the list scrolls over it
    gsap.to('.work-title', { yPercent: 40, opacity: 0.12, ease: 'none',
      scrollTrigger: { trigger: '.work-head', start: 'top top', end: 'bottom top', scrub: true } });

    // Cards: clip reveal from the bottom + image settle, then gentle parallax
    cards.forEach(card => {
      const media = $('.card-media', card), cover = $('.card-cover', card);
      gsap.timeline({ scrollTrigger: { trigger: card, start: 'top 88%' } })
        .fromTo(media, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5, ease: 'expo.out' })
        .fromTo(cover, { scale: 1.4 }, { scale: 1.12, duration: 1.8, ease: 'expo.out' }, 0)
        .from($('.card-head', card), { opacity: 0, y: 10, duration: 0.8 }, 0.2);
      gsap.fromTo(cover, { yPercent: -5 }, { yPercent: 5, ease: 'none',
        scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // Studio: words light up while scrolling, service lines draw in
    const words = SplitText.create('[data-words]', { type: 'words', wordsClass: 'w' });
    gsap.to(words.words, { opacity: 1, stagger: 0.1, ease: 'none',
      scrollTrigger: { trigger: '.studio-text', start: 'top 80%', end: 'bottom 45%', scrub: true } });
    gsap.from('.services-list li', { '--line': 0, opacity: 0, duration: 1.2, stagger: 0.12, ease: 'expo.out',
      scrollTrigger: { trigger: '.services-list', start: 'top 80%' } });
    gsap.fromTo('.studio-portrait', { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6, ease: 'expo.out',
      scrollTrigger: { trigger: '.studio-portrait', start: 'top 85%' } });
    gsap.fromTo('.studio-portrait img', { scale: 1.3 }, { scale: 1, duration: 2, ease: 'expo.out',
      scrollTrigger: { trigger: '.studio-portrait', start: 'top 85%' } });

    // Footer reveal: the content rises out from under the page, wordmark grows in
    gsap.timeline({ scrollTrigger: { trigger: '.main', start: 'bottom bottom', end: 'bottom top', scrub: true } })
      .fromTo('.footer-inner', { yPercent: -35, opacity: 0.3 }, { yPercent: 0, opacity: 1, ease: 'none' })
      .fromTo('.footer-word span', { yPercent: 60 }, { yPercent: 0, ease: 'none' }, 0);
    $$('.footer-bg i').forEach((b, k) => gsap.to(b, {
      xPercent: gsap.utils.random(-35, 35), yPercent: gsap.utils.random(-30, 30), scale: gsap.utils.random(0.8, 1.3),
      duration: 7 + k * 2, ease: 'sine.inOut', repeat: -1, yoyo: true }));

    // Preload preview videos only once their card is near
    $$('.card-preview video').forEach(v => ScrollTrigger.create({ trigger: v, start: 'top 150%', once: true, onEnter: () => { v.preload = 'auto'; } }));

    window.addEventListener('load', () => ScrollTrigger.refresh());
    if (deep > -1) openCase(deep);
  });
})();
