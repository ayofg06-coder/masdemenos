// Sobre mí: intro, words that light up, line and image reveals, project index with cursor preview.
(() => {
  const { $, $$, motion, fine, split, riseLines } = window.site;

  // Project index from the same data as the home; each row opens its case there (#slug deep link)
  $('.ab-projects').innerHTML = window.PROJECTS.map((p, i) =>
    `<li><a href="proyectos.html#${p.slug}" data-img="${p.cover[0]}"><span class="idx">P_${String(i + 1).padStart(2, '0')}</span><span class="name">${p.title}</span><span class="desc">${p.cat}</span></a></li>`).join('');

  // Hover preview follows the cursor (mouse only)
  const pv = $('.ab-preview'), pvImg = $('img', pv);
  if (fine) {
    gsap.set(pv, { xPercent: -50, yPercent: -50 });
    const x = gsap.quickTo(pv, 'x', { duration: 0.6, ease: 'expo.out' }), y = gsap.quickTo(pv, 'y', { duration: 0.6, ease: 'expo.out' });
    addEventListener('pointermove', e => { x(e.clientX); y(e.clientY); });
    $$('.ab-projects a').forEach(a => {
      a.addEventListener('mouseenter', () => { pvImg.src = `assets/thumb/${a.dataset.img}.webp`; gsap.to(pv, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'expo.out', overwrite: true }); });
      a.addEventListener('mouseleave', () => gsap.to(pv, { autoAlpha: 0, scale: 0.8, duration: 0.4, ease: 'expo.out', overwrite: true }));
    });
  }

  if (!motion) return;
  document.fonts.ready.then(() => {
    // Intro: curtain lifts, title rises letter by letter, portrait opens from blur
    const title = split('.ab-title', { type: 'chars' }); // no mask: it would clip the accent of "mí"
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .to('.transition', { yPercent: -100, duration: 1.2, ease: 'expo.inOut' }, 0.1)
      .fromTo('.ab-portrait', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6 }, 0.6)
      .fromTo('.ab-portrait img', { scale: 1.4, filter: 'blur(24px)' }, { scale: 1, filter: 'blur(0px)', duration: 2.2 }, 0.6)
      .from(title.chars, { yPercent: 60, opacity: 0, filter: 'blur(14px)', duration: 1.5, stagger: 0.06 }, 0.7)
      .from('.ab-bio > *', { y: 24, opacity: 0, duration: 1.2, stagger: 0.08 }, 1.1)
      .from('.logo, .nav-links', { opacity: 0, y: -12, duration: 1.2 }, 0.8);

    // Hero scrolls away: title drifts up, portrait parallax
    const hero = { trigger: '.ab-hero', start: 'top top', end: 'bottom top', scrub: true };
    gsap.to('.ab-title', { yPercent: -40, ease: 'none', scrollTrigger: hero });
    gsap.to('.ab-portrait', { yPercent: 18, ease: 'none', scrollTrigger: hero });

    // Statements: words light up while scrolling
    $$('[data-words]').forEach(el => {
      const s = split(el, { type: 'words', wordsClass: 'w' });
      gsap.to(s.words, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: el, start: 'top 80%', end: 'bottom 45%', scrub: true } });
    });

    riseLines('[data-lines], [data-quote], .ab-h2, .services-list .name, .services-list .desc');

    // Images open from the bottom with a slow parallax inside, like the project cards
    $$('.ab-img').forEach(f => {
      const img = $('img', f);
      gsap.timeline({ defaults: { ease: 'expo.out' }, scrollTrigger: { trigger: f, start: 'top 85%' } })
        .fromTo(f, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6 })
        .fromTo(img, { scale: 1.35 }, { scale: 1.1, duration: 2 }, 0);
      gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // Tables: rules draw left→right, indexes slide in
    $$('.services-list li').forEach(li => gsap.from(li, { '--line': 0, duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: li, start: 'top 92%' } }));
    $$('.services-list').forEach(l => gsap.from($$('.idx', l), { opacity: 0, x: -20, duration: 1, stagger: 0.06, ease: 'expo.out',
      scrollTrigger: { trigger: l, start: 'top 85%' } }));

    ScrollTrigger.refresh();
  });
})();
