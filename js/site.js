// Shared by every page: smooth scroll, nav, scramble, header colour, video footer, local time, favicon, text reveals.
window.site = (() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const mobile = () => innerWidth <= 900;
  gsap.registerPlugin(ScrollTrigger, SplitText, ScrambleTextPlugin);
  const split = (t, o) => SplitText.create(t, { charsClass: 'char', linesClass: 'line', wordsClass: 'word', ...o });

  /* ---------- Smooth scroll (Lenis, reference settings) ---------- */
  const lenis = motion ? new Lenis({ lerp: 0.1, wheelMultiplier: 0.7 }) : null;
  if (lenis) {
    lenis.on('scroll', ScrollTrigger.update);
    gsap.ticker.add(t => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }
  const scrollTo = (target, opts = {}) =>
    lenis ? lenis.scrollTo(target, { duration: 1.6, ...opts }) : (typeof target === 'number' ? window.scrollTo(0, target) : $(target).scrollIntoView());
  // #contacto is the fixed footer: it is reached at the very end of the page
  const go = (id, opts) => id === '#contacto' ? scrollTo(document.documentElement.scrollHeight, opts) : scrollTo(id === '#top' ? 0 : id, opts);

  $$('.nav-links a, .logo, .back-top').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (!id.startsWith('#')) return; // links to the other page load normally
    e.preventDefault();
    go(id);
  }));

  /* ---------- Scramble (hover on nav/buttons, counters, labels) ---------- */
  const scramble = (el, text, duration = 0.6, chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ') =>
    motion ? gsap.to(el, { duration, scrambleText: { text, chars, speed: 0.6 }, overwrite: true }) : (el.textContent = text);
  $$('[data-scramble]').forEach(el => {
    const t = el.textContent;
    el.addEventListener('mouseenter', () => scramble(el, t));
  });

  /* ---------- Header colour: plain white over [data-dark] blocks ---------- */
  const dark = new Set();
  const setDark = (k, on) => {
    on ? dark.add(k) : dark.delete(k);
    document.body.classList.toggle('on-dark', dark.size > 0);
  };
  $$('[data-dark]').forEach((el, k) => ScrollTrigger.create({ trigger: el, start: 'top 6%', end: 'bottom 6%', onToggle: s => setDark(k, s.isActive) }));
  let glitchLoop = null; // set once the footer name is split (motion only)
  const footer = on => { document.body.classList.toggle('in-footer', on); setDark('footer', on); glitchLoop?.(on); };
  ScrollTrigger.create({ trigger: '.main', start: 'bottom 6%', // enter/leave-back: at max scroll a range would read as left
    onEnter: () => footer(true), onLeaveBack: () => footer(false) });

  /* ---------- Footer video: only plays while the footer is showing ---------- */
  const fv = $('.footer-video');
  if (fv && motion) ScrollTrigger.create({ trigger: '.main', start: 'bottom bottom', // enter/leave-back: max scroll counts as leaving a range
    onEnter: () => { fv.preload = 'auto'; fv.play().catch(() => {}); }, onLeaveBack: () => fv.pause() });

  /* ---------- Local time (Tenerife) ---------- */
  const fmt = new Intl.DateTimeFormat('es-ES', { timeZone: 'Atlantic/Canary', hour: '2-digit', minute: '2-digit' });
  const tick = () => $$('.local-time').forEach(t => { t.textContent = fmt.format(new Date()); });
  tick(); setInterval(tick, 15000);

  /* ---------- Animated favicon (two frames, like the reference) ---------- */
  const iso = c => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -40 127 127"><rect x="-6" y="-40" width="127" height="127" rx="20" fill="${c[0]}"/><g fill="${c[1]}"><polygon points="0 23 0 46 23 46 23 23"/><polygon points="23 0 46 0 69 23 69 46 46 46 23 23"/><polygon points="69 0 92 0 115 23 115 46 92 46 69 23"/></g></svg>`)}`;
  const frames = [iso(['#0b0b0b', '#f2f4f1']), iso(['#e02029', '#f2f4f1'])];
  const fav = $('link[rel="icon"]');
  let fi = 0;
  setInterval(() => { fav.href = frames[fi ^= 1]; }, 900);

  // Text lines rise out of a mask when they scroll into view (re-split on resize)
  const riseLines = sel => motion && $$(sel).forEach(el => split(el, {
    type: 'lines', mask: 'lines', autoSplit: true,
    onSplit: s => gsap.from(s.lines, { yPercent: 105, duration: 1.2, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%' } })
  }));

  if (!motion) gsap.set('.transition', { autoAlpha: 0 });
  else document.fonts.ready.then(() => {
    // Section labels scramble in, like the reference's UI text
    $$('main .label').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true,
      onEnter: () => scramble(el, el.textContent, 1) }));
    // Footer reveal: content rises from under the page, the name settles letter by letter, the video zooms out
    const nameHTML = $('.footer-name').innerHTML; // unsplit copy for the glitch layers
    const name = split('.footer-name', { type: 'chars' });
    gsap.timeline({ scrollTrigger: { trigger: '.main', start: 'bottom bottom', end: 'bottom top', scrub: true } })
      .fromTo('.footer-inner', { yPercent: -30, opacity: 0.2 }, { yPercent: 0, opacity: 1, ease: 'none' })
      .fromTo(name.chars, { yPercent: 60, filter: 'blur(12px)' }, { yPercent: 0, filter: 'blur(0px)', stagger: 0.03, ease: 'none' }, 0)
      .fromTo('.footer-video', { scale: 1.6 }, { scale: 1.15, ease: 'none' }, 0);

    // Glitch: red/cyan copies of the name flash in random slices, the name and video jolt
    const nm = $('.footer-name'), R = gsap.utils.random;
    const ghosts = ['g1', 'g2'].map(c => {
      const g = document.createElement('span');
      g.className = `footer-ghost ${c}`; g.setAttribute('aria-hidden', 'true'); g.innerHTML = nameHTML;
      return nm.appendChild(g);
    });
    const slice = () => { const top = R(0, 85, 1); return `inset(${top}% 0 ${Math.max(0, 100 - top - R(6, 30, 1))}% 0)`; };
    const glitch = () => {
      const tl = gsap.timeline();
      for (let i = 0; i < 7; i++) tl
        .set(ghosts[0], { opacity: 1, x: R(-40, 40), clipPath: slice() }, i * 0.045)
        .set(ghosts[1], { opacity: 1, x: R(-40, 40), clipPath: slice() }, i * 0.045)
        .set(nm, { x: R(-8, 8), skewX: R(-10, 10) }, i * 0.045)
        .set('.footer-bg', { x: R(-24, 24) }, i * 0.045);
      tl.set(ghosts, { opacity: 0 }, 0.33).set([nm, '.footer-bg'], { x: 0, skewX: 0 }, 0.33);
    };
    let next;
    glitchLoop = on => { next?.kill(); if (on) (function loop() { glitch(); next = gsap.delayedCall(R(2.2, 4.5), loop); })(); };
    if (document.body.classList.contains('in-footer')) glitchLoop(true);
    if (fine) nm.addEventListener('mouseenter', glitch);
  });

  return { $, $$, motion, fine, mobile, split, scramble, scrollTo, go, lenis, setDark, riseLines };
})();
