(() => {
  const P = window.PROJECTS;
  const { $, $$, motion, fine, split, scramble, go, lenis, enter, walk } = window.site;
  const pad = (n, l = 3) => String(n).padStart(l, '0');
  const count = (el, n, f, duration = 1.8) => { const o = { v: 0 };
    return gsap.to(o, { v: n, duration, ease: 'power3.out', onUpdate: () => { el.textContent = f(Math.round(o.v)); } }); };

  /* ---------- Build ---------- */
  // Hero: the light board (002/27) is a black copy of the text, under the strokes
  const light = $('.hero-dark .hero-copy').cloneNode(true);
  $('.hero-num', light).textContent = '002/27';
  $('h1', light).removeAttribute('id');
  $('.hero-strokes').before(light);

  // Featured projects: full-screen cards from the shared data
  const FEAT = ['festival-emec', 'altum', 'concept-art'];
  $('.feat').innerHTML = FEAT.map((slug, i) => {
    const p = P.find(x => x.slug === slug), [c, w, h] = p.cover, v = p.preview?.video;
    const media = v
      ? `<video class="feat-img" src="assets/video/${v}.mp4" poster="assets/img/${c}.webp" muted loop playsinline preload="none"></video>`
      : `<img class="feat-img" src="assets/img/${c}.webp" srcset="assets/thumb/${c}.webp 720w, assets/img/${c}.webp 1800w" sizes="100vw" width="${w}" height="${h}" alt="${p.title} · ${p.cat}" loading="lazy" decoding="async">`;
    return `<article class="feat-card"><a class="feat-link" href="proyectos.html#${p.slug}">
      <div class="feat-inner"><div class="feat-media">${media}</div>
        <div class="feat-info">
          <p class="feat-top"><span class="tag">(destacado)</span><span class="feat-num">${pad(i + 1, 2)}/${pad(FEAT.length, 2)}</span></p>
          <h3 class="feat-title">${p.title}</h3>
          <p class="feat-cat">${p.cat}</p>
          <span class="feat-cta">Ver proyecto →</span>
        </div>
      </div>
      <div class="feat-shade"></div>
    </a></article>`;
  }).join('');

  // All projects: count + a marquee of every cover (twice, for the loop)
  $('.all-count').textContent = `(${P.length})`;
  const covers = P.map(p => `<img src="assets/thumb/${p.cover[0]}.webp" width="${p.cover[1]}" height="${p.cover[2]}" alt="" loading="lazy" decoding="async">`).join('');
  $('.marquee-track').innerHTML = covers + covers;

  walk($('.home-prj .disciplines'));

  /* ---------- Services: the active one is white; the graphic's cells change with it ---------- */
  const lis = $$('.srv-list li'), cells = $$('.srv-cell');
  const SHAPES = ['/s\\', 's\\/', '\\/s', '\\s/']; // per service, what each cell shows: / diagonal, \ diagonal, s square
  const shape = (k, duration) => [...SHAPES[k]].forEach((s, j) => {
    const o = { duration, ease: 'expo.inOut', overwrite: true };
    gsap.to($('.sq', cells[j]), { scale: s === 's' ? 1 : 0, opacity: 1, transformOrigin: '50% 50%', ...o });
    gsap.to($('.up', cells[j]), { strokeDashoffset: s === '/' ? 0 : 1, ...o });
    gsap.to($('.dn', cells[j]), { strokeDashoffset: s === '\\' ? 0 : 1, ...o });
  });
  let cur = 0;
  const setSrv = k => {
    if (k === cur) return;
    cur = k;
    lis.forEach((li, j) => li.classList.toggle('is-on', j === k));
    shape(k, motion ? 0.9 : 0);
  };
  shape(0, 0);

  /* ---------- Intro (first visit): red + isotipo, blue wipe, the black box opens to the hero ---------- */
  const intro = () => {
    const box = $('.intro-box'), word = $('.intro-word'), polys = $$('.intro-iso polygon');
    const W = innerWidth, H = innerHeight, bw = Math.max(W * 0.225, 200), bh = bw / 2;
    const inset = (t, l) => `inset(${t}px ${l}px ${t}px ${l}px)`;
    try { sessionStorage.setItem('mdm-intro', '1'); } catch (e) { /* storage blocked: the intro just plays again */ }
    history.scrollRestoration = 'manual';
    scrollTo(0, 0);
    lenis?.stop();
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      .fromTo('.intro-iso', { scale: 0.86, filter: 'blur(18px)' }, { scale: 1, filter: 'blur(0px)', duration: 1.4 }, 0.15)
      .fromTo(polys, { opacity: 0, yPercent: 35 }, { opacity: 1, yPercent: 0, duration: 1.1, stagger: 0.12 }, 0.15)
      .fromTo('.intro-mark', { opacity: 0, x: i => (i ? 30 : -30) }, { opacity: 1, x: 0, duration: 1.1 }, 0.35)
      .to(polys, { yPercent: -40, opacity: 0, duration: 0.6, stagger: 0.06, ease: 'power3.in' }, 1.45)
      .fromTo('.intro-blue', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut' }, 1.5)
      .fromTo(box, { clipPath: inset(H / 2, W / 2) }, { clipPath: inset((H - bh) / 2, (W - bw) / 2), duration: 0.9 }, 2.25)
      .set(word, { opacity: 1 }, 2.4)
      .add(() => $$('b, span', word).forEach(el => scramble(el, el.textContent, 0.8)), 2.4)
      .to(word, { opacity: 0, filter: 'blur(8px)', duration: 0.45, ease: 'power2.in' }, 3.35)
      .to(box, { clipPath: inset(0, 0), duration: 1.1, ease: 'expo.inOut' }, 3.5)
      .to('.intro', { autoAlpha: 0, duration: 0.9, ease: 'power2.inOut' }, 4.45)
      .add(() => lenis?.start(), 4.6);
    const fast = () => tl.timeScale(4); // a click or a key speeds it up
    addEventListener('pointerdown', fast, { once: true });
    addEventListener('keydown', fast, { once: true });
    return tl;
  };

  // Hero arrival: the astronaut comes into focus, the letters rise, the tagline and numbers follow
  const heroIn = () => {
    const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
      .fromTo('.hero-astro', { scale: 1.3, filter: 'blur(20px)' }, { scale: 1, filter: 'blur(0px)', duration: 2.6, clearProps: 'filter',
        onComplete: () => gsap.to('.hero-astro', { scale: 1.06, duration: 9, ease: 'sine.inOut', yoyo: true, repeat: -1 }) }, 0);
    $$('.hero-title').forEach(t => tl.from(split(t, { type: 'chars', mask: 'chars' }).chars, { yPercent: 115, duration: 1.5, stagger: 0.06 }, 0.35));
    return tl
      .from('.h-bar', { scaleX: 0, transformOrigin: 'left', duration: 1.2 }, 0.9)
      .from(split($$('.hero-tag'), { type: 'lines', mask: 'lines' }).lines, { yPercent: 110, duration: 1.2, stagger: 0.08 }, 0.6)
      .add(() => $$('.hero-num').forEach(n => scramble(n, n.textContent, 1, '0123456789')), 0.5);
  };

  const hash = window.mdmHash; // set and removed from the URL by the head script
  const toHash = () => { if (hash && $(hash)) { go(hash, { immediate: true }); history.replaceState(null, '', hash); } };

  document.fonts.ready.then(() => {
    // Services: pinned and driven by scroll on desktop; one by one as they pass the middle elsewhere
    const mm = gsap.matchMedia();
    const pinSrv = () => {
      mm.add('(min-width: 901px) and (prefers-reduced-motion: no-preference)', () => {
        ScrollTrigger.create({ trigger: '.srv', start: 'top top', end: '+=180%', pin: true,
          onUpdate: s => setSrv(Math.min(3, Math.floor(s.progress * 4))) });
      });
      mm.add('(max-width: 900px), (prefers-reduced-motion: reduce)', () => {
        lis.forEach((li, j) => ScrollTrigger.create({ trigger: li, start: 'top 60%', end: 'bottom 60%', onToggle: s => s.isActive && setSrv(j) }));
      });
    };

    if (!motion) { pinSrv(); toHash(); return; }

    /* ---------- Arrival ---------- */
    const first = document.documentElement.classList.contains('intro-on');
    const at = first ? 4.35 : 0;
    const master = gsap.timeline();
    if (first) master.add(intro(), 0);
    master.add(enter(), at).add(heroIn(), at + 0.1);

    /* ---------- Hero scroll: the dark board lifts away, MNS_ climbs to MSD, the strokes settle ---------- */
    gsap.timeline({ scrollTrigger: { trigger: '.hero', start: 'top top', end: '+=140%', pin: true, scrub: 0.6 } })
      .to('.hh-mns', { top: 0, duration: 0.6, ease: 'power3.inOut' }, 0.15)
      .fromTo('.hero-dark', { clipPath: 'inset(0% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 100% 0%)', duration: 1, ease: 'power1.inOut' }, 0.25)
      .to('.hero-media', { yPercent: -18, duration: 1.25, ease: 'none' }, 0)
      .fromTo('.hero-strokes', { scale: 1.45, xPercent: 14, rotate: -4 }, { scale: 1.02, xPercent: 0, rotate: 0, duration: 1.25, ease: 'power2.out' }, 0);
    if (fine) { // the images drift against the cursor
      const q = (el, p) => gsap.quickTo(el, p, { duration: 1.2, ease: 'power3' });
      const ax = q('.hero-astro', 'x'), ay = q('.hero-astro', 'y'), sx = q('.hero-strokes', 'x'), sy = q('.hero-strokes', 'y');
      $('.hero').addEventListener('mousemove', e => {
        const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5;
        ax(x * -36); ay(y * -24); sx(x * 30); sy(y * 20);
      });
    }

    /* ---------- PRYCTS: letters rise, /003 counts, the list drops in; slow drift ---------- */
    const ph = $('.home-prj'), pn = $('.bt-num', ph);
    gsap.timeline({ defaults: { ease: 'expo.out' }, scrollTrigger: { trigger: ph, start: 'top 62%' } })
      .from(split($('.bt-word', ph), { type: 'chars', mask: 'chars' }).chars, { yPercent: 110, duration: 1.4, stagger: 0.06 })
      .from(pn, { xPercent: 18, opacity: 0, duration: 1.6 }, 0.3)
      .add(count(pn, 3, v => `/${pad(v)}`, 1.2), 0.3)
      .from($$('.disciplines li', ph), { yPercent: 100, opacity: 0, duration: 1, stagger: 0.07 }, 0.5);
    const drift = { trigger: ph, start: 'top bottom', end: 'bottom top', scrub: true };
    gsap.fromTo($('.bt-word', ph), { xPercent: 4 }, { xPercent: -6, ease: 'none', scrollTrigger: drift });
    gsap.fromTo(pn, { yPercent: 20 }, { yPercent: -25, ease: 'none', scrollTrigger: { ...drift } });

    /* ---------- Featured: the first opens from a window to full screen, each one covers the last ---------- */
    const fc = $$('.feat-card');
    gsap.timeline({ scrollTrigger: { trigger: fc[0], start: 'top bottom', end: 'top top', scrub: true } })
      .fromTo($('.feat-inner', fc[0]), { clipPath: 'inset(18% 24% 18% 24%)', rotateX: 14, transformPerspective: 1400, transformOrigin: '50% 0%' },
        { clipPath: 'inset(0% 0% 0% 0%)', rotateX: 0, ease: 'none' })
      .fromTo($('.feat-img', fc[0]), { scale: 1.35 }, { scale: 1, ease: 'none' }, 0);
    fc.forEach((c, i) => {
      const title = split($('.feat-title', c), { type: 'lines', mask: 'lines' });
      gsap.timeline({ defaults: { ease: 'expo.out' }, scrollTrigger: { trigger: c, start: 'top 45%', toggleActions: 'play none none reverse' } })
        .from(title.lines, { yPercent: 110, duration: 1.3, stagger: 0.08 })
        .from($$('.feat-top, .feat-cat, .feat-cta', c), { opacity: 0, y: 16, duration: 1, stagger: 0.08 }, 0.2);
      const v = $('video', c);
      if (v) ScrollTrigger.create({ trigger: c, start: 'top bottom', end: 'bottom top', onToggle: s => (s.isActive ? v.play().catch(() => {}) : v.pause()) });
      if (i === fc.length - 1) return;
      ScrollTrigger.create({ trigger: c, start: 'top top', end: () => `+=${c.offsetHeight}`, pin: true, pinSpacing: false });
      gsap.timeline({ scrollTrigger: { trigger: fc[i + 1], start: 'top bottom', end: 'top top', scrub: true } })
        .to(c, { backgroundColor: '#000', ease: 'none' }, 0)
        .to($('.feat-inner', c), { scale: 0.88, ease: 'none' }, 0)
        .to($('.feat-shade', c), { opacity: 0.75, ease: 'none' }, 0);
    });

    /* ---------- All projects: the title rises; the marquee speeds up with the scroll ---------- */
    gsap.from(split('.all-text', { type: 'chars', mask: 'chars' }).chars, { yPercent: 110, duration: 1.3, stagger: 0.025, ease: 'expo.out',
      scrollTrigger: { trigger: '.all', start: 'top 75%' } });
    const run = $('.marquee-track').getAnimations()[0];
    if (run && lenis) lenis.on('scroll', ({ velocity }) => { run.playbackRate = 1 + Math.min(Math.abs(velocity) / 3, 8); });

    /* ---------- SRVCS ---------- */
    gsap.timeline({ defaults: { ease: 'expo.out' }, scrollTrigger: { trigger: '.srv', start: 'top 60%' } })
      .from(split('.srv-title', { type: 'chars', mask: 'chars' }).chars, { yPercent: 110, duration: 1.4, stagger: 0.06 })
      .from(lis, { y: 30, opacity: 0, duration: 1, stagger: 0.08 }, 0.3)
      .from('.srv-graph', { opacity: 0, scale: 0.94, transformOrigin: '0% 50%', duration: 1.4 }, 0.4)
      .add(count($('.srv-num'), 4, v => `/${pad(v)}`, 1.2), 0.4);
    pinSrv();

    /* ---------- Stats: the quote rises and stretches its i's, the numbers count up, ST>TS drifts ---------- */
    const st = $('.stats'), ii = $('.st-ii');
    gsap.from(split('.st-quote', { type: 'lines', mask: 'lines' }).lines, { yPercent: 110, duration: 1.3, stagger: 0.1, ease: 'expo.out',
      scrollTrigger: { trigger: st, start: 'top 65%' } });
    gsap.fromTo(ii, { width: 0 }, { width: `${ii.offsetWidth / parseFloat(getComputedStyle(ii).fontSize)}em`, ease: 'power1.inOut',
      scrollTrigger: { trigger: st, start: 'top 55%', end: 'top 5%', scrub: true } });
    const big = v => (v >= 1e6 ? `${v / 1e6}M` : v >= 1000 ? `${Math.round(v / 1000)}K` : `${v}`);
    gsap.timeline({ scrollTrigger: { trigger: '.st-nums', start: 'top 85%' } })
      .from('.st-nums li', { y: 40, opacity: 0, duration: 1.2, stagger: 0.1, ease: 'expo.out' })
      .add(() => $$('.st-n').forEach((n, i) => count(n, +n.dataset.count, big, 1.6 + i * 0.2)), 0);
    gsap.fromTo('.st-vert', { yPercent: 14 }, { yPercent: -14, ease: 'none', scrollTrigger: { trigger: st, start: 'top bottom', end: 'bottom top', scrub: true } });

    // before load ScrollTrigger defers its measuring: go to the #section once the pins are in place
    const settle = () => { ScrollTrigger.refresh(); toHash(); };
    document.readyState === 'complete' ? settle() : addEventListener('load', settle, { once: true });
  });
})();
