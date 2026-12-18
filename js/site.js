// Shared by every page: smooth scroll, links and page transitions, scramble, header colour,
// footer reveal, local time, favicon, text reveals.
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
  // targets become page offsets, measured now
  const scrollTo = (target, opts = {}) => {
    const y = typeof target === 'number' ? target : $(target) ? $(target).getBoundingClientRect().top + window.scrollY : null;
    if (y === null) return;
    lenis?.resize(); // pins may have grown the page since Lenis last measured it; it would clamp the target
    lenis ? lenis.scrollTo(y, { duration: 1.6, ...opts }) : window.scrollTo(0, y);
  };
  // #contacto is the fixed footer: it is reached at the very end of the page
  const go = (id, opts) => id === '#contacto' ? scrollTo(document.documentElement.scrollHeight, opts) : scrollTo(id === '#top' || !id ? 0 : id, opts);

  /* ---------- Page transitions (reference: the page blurs and fades out, the next one loads at 1.4 s) ---------- */
  const page = u => u.pathname.replace(/index\.html$/, '');
  const leave = href => {
    if (!motion) return location.assign(href);
    lenis?.stop();
    gsap.timeline({ onComplete: () => location.assign(href) })
      .set('.transition-blur', { autoAlpha: 1, backdropFilter: 'blur(0px)' })
      .to('.transition-blur', { backdropFilter: 'blur(10px)', duration: 1, ease: 'power3.inOut' }, 0.3)
      .to('.nav, .side-marks', { filter: 'blur(10px)', opacity: 0, duration: 1, ease: 'power3.inOut' }, 0)
      .fromTo('.transition', { autoAlpha: 0, yPercent: 0 }, { autoAlpha: 1, duration: 1, ease: 'power3.inOut' }, 0.3)
      .to({}, { duration: 0.1 });
  };
  // One listener for every link: same-page anchors scroll, other pages of the site get the transition
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || a.target === '_blank' || a.hasAttribute('download') || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const url = new URL(a.getAttribute('href'), location.href);
    if (url.origin !== location.origin) return; // mailto:, external sites
    e.preventDefault();
    if (page(url) === page(location)) return go(url.hash || '#top');
    leave(url.href);
  });
  // Back/forward cache would show the faded-out page: reload it, as the reference does
  addEventListener('pageshow', e => e.persisted && location.reload());

  // Arrival on pages without their own intro: the curtain fades while the blur clears
  const enter = () => {
    if (!motion) return gsap.timeline();
    return gsap.timeline({ defaults: { ease: 'power3.inOut' } })
      .fromTo('.transition-blur', { autoAlpha: 1, backdropFilter: 'blur(10px)' },
        { backdropFilter: 'blur(0px)', duration: 1.1 }, 0)
      .set('.transition-blur', { autoAlpha: 0 })
      .to('.transition', { autoAlpha: 0, duration: 0.9 }, 0)
      .from('.nav', { filter: 'blur(10px)', opacity: 0, duration: 1, clearProps: 'filter' }, 0.2)
      .from('.side-marks span', { opacity: 0, x: i => (i ? 20 : -20), duration: 1, ease: 'expo.out' }, 0.6)
      .add(() => $$('.nav-links a').forEach(el => scramble(el, el.textContent, 0.9)), 0.3);
  };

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
  $$('[data-dark]').forEach((el, k) => ScrollTrigger.create({ trigger: el, start: 'top 6%', end: 'bottom 6%', refreshPriority: -1, onToggle: s => setDark(k, s.isActive) }));
  const footer = on => document.body.classList.toggle('in-footer', on);
  // refreshPriority -1 everywhere here: these are made before a page's own pins and must be measured after them
  ScrollTrigger.create({ trigger: '.main', start: 'bottom 6%', refreshPriority: -1, // enter/leave-back: at max scroll a range would read as left
    onEnter: () => footer(true), onLeaveBack: () => footer(false) });

  /* ---------- Footer video: only plays while the footer is showing ---------- */
  const fv = $('.footer-video');
  if (fv && motion) ScrollTrigger.create({ trigger: '.main', start: 'bottom bottom', refreshPriority: -1, // enter/leave-back: max scroll counts as leaving a range
    onEnter: () => { fv.preload = 'auto'; fv.play().catch(() => {}); }, onLeaveBack: () => fv.pause() });

  /* ---------- Local time (Tenerife) ---------- */
  const fmt = new Intl.DateTimeFormat('es-ES', { timeZone: 'Atlantic/Canary', hour: '2-digit', minute: '2-digit' });
  const tick = () => $$('.local-time').forEach(t => { t.textContent = fmt.format(new Date()); });
  tick(); setInterval(tick, 15000);

  /* ---------- Animated favicon (two frames, like the reference) ---------- */
  const iso = c => `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -40 127 127"><rect x="-6" y="-40" width="127" height="127" rx="20" fill="${c[0]}"/><g fill="${c[1]}"><polygon points="0 23 0 46 23 46 23 23"/><polygon points="23 0 46 0 69 23 69 46 46 46 23 23"/><polygon points="69 0 92 0 115 23 115 46 92 46 69 23"/></g></svg>`)}`;
  const frames = [iso(['#0b0b0b', '#f2f4f1']), iso(['#ea002a', '#f2f4f1'])];
  // created if missing: inside WordPress the page head is the theme's, with or without a site icon
  const fav = $('link[rel~="icon"]') || document.head.appendChild(Object.assign(document.createElement('link'), { rel: 'icon' }));
  let fi = 0;
  setInterval(() => { fav.href = frames[fi ^= 1]; }, 900);

  // Text lines rise out of a mask when they scroll into view (re-split on resize)
  const riseLines = sel => motion && $$(sel).forEach(el => split(el, {
    type: 'lines', mask: 'lines', autoSplit: true,
    onSplit: s => gsap.from(s.lines, { yPercent: 105, duration: 1.2, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 90%', refreshPriority: -1 } })
  }));

  // Disciplines list: a black bar walks the items (decorative, as in the PDF); hover takes it over
  const walk = list => {
    const items = $$('li', list);
    let k = 2, hovering = false;
    const hi = j => {
      k = j;
      items.forEach((li, i) => li.classList.toggle('is-on', i === j));
      list.style.setProperty('--y', `${items[j].offsetTop}px`);
    };
    hi(k);
    items.forEach((li, j) => {
      li.addEventListener('mouseenter', () => { hovering = true; hi(j); });
      li.addEventListener('mouseleave', () => { hovering = false; });
    });
    if (motion) setInterval(() => !hovering && hi((k + 1) % items.length), 1800);
    addEventListener('resize', () => hi(k));
    addEventListener('load', () => hi(k));
    return items;
  };

  if (!motion) gsap.set('.transition, .transition-blur', { autoAlpha: 0 });
  else document.fonts.ready.then(() => {
    // Small labels and section numbers scramble in, like the reference's UI text
    $$('main .label, main .tag, main .sec-num').forEach(el => ScrollTrigger.create({ trigger: el, start: 'top 92%', once: true, refreshPriority: -1,
      onEnter: () => scramble(el, el.textContent, 1, el.classList.contains('sec-num') ? '0123456789' : undefined) }));
    // Footer reveal: content rises from under the page, the name settles letter by letter, the video zooms out
    const name = split('.footer-name', { type: 'chars' });
    gsap.timeline({ scrollTrigger: { trigger: '.main', start: 'bottom bottom', end: 'bottom top', scrub: true, refreshPriority: -1 } })
      .fromTo('.footer-inner', { yPercent: -30, opacity: 0.2 }, { yPercent: 0, opacity: 1, ease: 'none' })
      .fromTo(name.chars, { yPercent: 60, filter: 'blur(12px)' }, { yPercent: 0, filter: 'blur(0px)', stagger: 0.03, ease: 'none' }, 0)
      .fromTo('.footer-video', { scale: 1.6 }, { scale: 1.15, ease: 'none' }, 0);
  });

  return { $, $$, motion, fine, mobile, split, scramble, scrollTo, go, lenis, setDark, riseLines, enter, walk };
})();
