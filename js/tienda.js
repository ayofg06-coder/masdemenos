// Tienda: products, head TND /004, Sudadera Nombre story, collection, illustrations index,
// product detail and a cart that is sent as an email (no payment on the site).
(() => {
  const { $, $$, motion, fine, mobile, split, scramble, go, lenis, enter, walk, riseLines } = window.site;
  const MAIL = 'info@masdemenos.com';

  // shortcut: prices, sizes and specs are placeholders, confirm them with the studio before launch
  const ART = {
    teide: { name: 'Teide', desc: 'El Teide con gafas de sol, a pleno grito.' },
    bichos: { name: 'Bichos', desc: 'Una cabeza llena de bichos rojos que no paran de hablar.' },
    oso: { name: 'Oso', desc: 'Un oso con gorra y cara de pocos amigos.' },
    abduccion: { name: 'Abducción', desc: 'Una cabra abducida por un ovni.' },
  };
  const PRODUCTS = [
    { slug: 'sudadera-nombre', name: 'Sudadera Nombre', type: 'Sudadera', price: 59, badge: 'Personalizada', named: true,
      desc: 'Tu nombre bordado con tu propia letra. Nos mandas una foto del nombre escrito a mano y lo bordamos tal cual, con sus curvas y sus letras torcidas.',
      imgs: ['sudadera-02', 'sudadera-01', 'sudadera-03'], sizes: ['XS', 'S', 'M', 'L', 'XL'],
      specs: [['Color', 'Crudo'], ['Bordado', 'Hilo negro, con tu letra'], ['Prueba', 'Te la enviamos antes de bordar']] },
    { slug: 'camiseta-art', name: 'Camiseta Art', type: 'Camiseta', price: 29,
      desc: 'Camiseta blanca con una de nuestras ilustraciones al frente. Trazo negro, un toque de rojo y nada más.',
      designs: [['bichos', 'camisa-01'], ['teide', 'camisa-02']], sizes: ['S', 'M', 'L', 'XL'],
      specs: [['Color', 'Blanco'], ['Ilustración', 'Al frente']] },
    { slug: 'totebag-art', name: 'Totebag Art', type: 'Totebag', price: 19,
      desc: 'Bolsa de tela en crudo para llevarlo todo encima. Tres ilustraciones para elegir.',
      designs: [['bichos', 'totebag-01'], ['teide', 'totebag-02'], ['oso', 'totebag-03']],
      specs: [['Color', 'Crudo'], ['Asas', 'Largas, para el hombro']] },
    { slug: 'agenda-art', name: 'Agenda Art', type: 'Agenda', price: 24,
      desc: 'Agenda con tapa de tela y una ilustración en la portada. Para apuntar las ideas antes de que se escapen.',
      designs: [['abduccion', 'agenda-01'], ['teide', 'agenda-02']],
      specs: [['Tapa', 'Tela, con ilustración'], ['Detalle', 'Cinta marcapáginas']] },
  ];

  const pad3 = n => String(n).padStart(3, '0');
  const eur = n => `${n} €`;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const imgsOf = p => p.imgs || p.designs.map(d => d[1]);
  const prod = slug => PRODUCTS.find(p => p.slug === slug);
  const pic = (n, { cls = '', alt = '', sizes = '(max-width: 900px) 100vw, 40vw', eager = false } = {}) =>
    `<img class="${cls}" src="assets/img/tienda-${n}.webp" srcset="assets/thumb/tienda-${n}.webp 600w, assets/img/tienda-${n}.webp 1350w" sizes="${sizes}" width="1350" height="1800" alt="${alt}"${eager ? '' : ' loading="lazy"'} decoding="async">`;

  /* ---------- Render: head list, cards, illustrations ---------- */
  $('.shop-cats').innerHTML = PRODUCTS.map(p => `<li><a href="#p-${p.slug}">${p.name.toLowerCase()}</a></li>`).join('');
  $('.nombre-price').textContent = eur(PRODUCTS[0].price);
  $('.shop-list').innerHTML = PRODUCTS.map((p, i) => {
    const im = imgsOf(p);
    return `<article class="card" id="p-${p.slug}" data-i="${i}">
      <div class="card-head"><span class="card-num">${pad3(i + 1)}</span><span>${p.type}</span></div>
      <a class="card-link" href="#${p.slug}" aria-label="Ver ${p.name}, ${eur(p.price)}">
        <div class="card-media">${pic(im[0], { cls: 'card-cover', alt: p.name })}
          <div class="card-preview">${pic(im[1])}</div>
          ${p.badge ? `<span class="card-badge">${p.badge}</span>` : ''}
          <div class="card-corners"><i></i><i></i><i></i><i></i></div>
        </div>
      </a>
      <div class="card-foot"><h3 class="card-title">${p.name}</h3><p class="card-price">${eur(p.price)}</p></div>
      <p class="card-cat">${p.designs ? p.designs.map(d => ART[d[0]].name).join(' · ') : 'Con tu nombre, con tu letra'}</p>
    </article>`;
  }).join('');
  const withArt = k => PRODUCTS.filter(p => p.designs?.some(d => d[0] === k));
  $('.art-list').innerHTML = Object.entries(ART).map(([k, a], i) =>
    `<li><a href="#${withArt(k)[0].slug}" data-art="${k}"><span class="idx">I_0${i + 1}</span><span class="name">${a.name}</span><span class="desc">${a.desc}<em>${withArt(k).map(p => p.type).join(' · ')}</em></span></a></li>`).join('');
  const cards = $$('.shop-list .card');
  const items = walk($('.shop-cats'));

  /* ---------- Cursor label with the price (mouse only) ---------- */
  const label = $('.cursor-label');
  if (fine) {
    const lx = gsap.quickTo(label, 'x', { duration: 0.35, ease: 'power3' }), ly = gsap.quickTo(label, 'y', { duration: 0.35, ease: 'power3' });
    cards.forEach(card => {
      const media = $('.card-media', card), p = PRODUCTS[card.dataset.i];
      media.addEventListener('mouseenter', () => { $('span', label).textContent = `→ Ver pieza · ${eur(p.price)}`; gsap.to(label, { opacity: 1, duration: 0.25 }); });
      media.addEventListener('mouseleave', () => gsap.to(label, { opacity: 0, duration: 0.25 }));
      media.addEventListener('mousemove', e => { lx(e.clientX); ly(e.clientY); });
    });
    // Illustrations: the drawing follows the cursor (overwrite: a quick pass must not let the show tween outlast the hide)
    const pv = $('.art-preview'), pvImg = $('img', pv);
    gsap.set(pv, { xPercent: -50, yPercent: -50 });
    const x = gsap.quickTo(pv, 'x', { duration: 0.6, ease: 'expo.out' }), y = gsap.quickTo(pv, 'y', { duration: 0.6, ease: 'expo.out' });
    addEventListener('pointermove', e => { x(e.clientX); y(e.clientY); });
    $$('.art-list a').forEach(a => {
      a.addEventListener('mouseenter', () => { pvImg.src = `assets/thumb/tienda-art-${a.dataset.art}.webp`; gsap.to(pv, { autoAlpha: 1, scale: 1, rotate: 0, duration: 0.5, ease: 'expo.out', overwrite: true }); });
      a.addEventListener('mouseleave', () => gsap.to(pv, { autoAlpha: 0, scale: 0.8, rotate: -6, duration: 0.4, ease: 'expo.out', overwrite: true }));
    });
  }

  /* ---------- Locking the page under a dialog; focus stays inside the top one ---------- */
  const pd = $('.pd'), pdScroll = $('.pd-scroll'), form = $('.pd-info'), cartEl = $('.cart'), panel = $('.cart-panel'), shade = $('.cart-shade');
  const cartBtn = $('.cart-btn');
  const lock = on => {
    if (!on && !(pd.hidden && cartEl.hidden)) return; // another dialog is still open
    if (lenis) on ? lenis.stop() : lenis.start();
    else document.documentElement.style.overflow = on ? 'hidden' : '';
  };
  document.addEventListener('keydown', e => {
    const top = !cartEl.hidden ? cartEl : !pd.hidden ? pd : null;
    if (!top) return;
    if (e.key === 'Escape') return top === cartEl ? closeCart() : closePd();
    if (e.key !== 'Tab') return;
    const f = $$('button, a[href], input', top).filter(el => el.getClientRects().length);
    const first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* ---------- Product detail ---------- */
  let cur = -1, opener = null;
  const showDesign = (k, smooth) => {
    const j = PRODUCTS[cur].designs.findIndex(d => d[0] === k), fig = $$('.pd-gallery figure')[j], gal = $('.pd-gallery');
    if (!fig) return;
    const f = fig.getBoundingClientRect(), behavior = smooth && motion ? 'smooth' : 'auto';
    // phones: the gallery is a sideways strip; desktop: the column scrolls down to the image
    if (mobile()) gal.scrollTo({ left: gal.scrollLeft + f.left - gal.getBoundingClientRect().left - (gal.clientWidth - f.width) / 2, behavior });
    else pdScroll.scrollTo({ top: pdScroll.scrollTop + f.top - pdScroll.getBoundingClientRect().top - 24, behavior });
  };
  const fillPd = (i, art) => {
    const p = PRODUCTS[i];
    cur = i;
    $('.pd-num').textContent = `${pad3(i + 1)}/${pad3(PRODUCTS.length)}`;
    $('.pd-type').textContent = p.badge ? `${p.type} · ${p.badge}` : p.type;
    $('.pd-title').textContent = p.name;
    $('.pd-price').textContent = $('.pd-add-price').textContent = eur(p.price);
    $('.pd-desc').textContent = p.desc;
    $('.pd-gallery').innerHTML = imgsOf(p).map((n, j) => `<figure>${pic(n, { alt: `${p.name}, imagen ${j + 1}`, sizes: '(max-width: 900px) 82vw, 55vw', eager: !j })}${p.designs ? `<figcaption>${ART[p.designs[j][0]].name}</figcaption>` : ''}</figure>`).join('');
    $('.pd-designs').hidden = !p.designs;
    if (p.designs) $('.pd-designs .pd-choices').innerHTML = p.designs.map(([k], j) =>
      `<label><input type="radio" name="design" value="${k}"${(art ? k === art : !j) ? ' checked' : ''}><span><img src="assets/thumb/tienda-art-${k}.webp" alt="" width="26" height="26">${ART[k].name}</span></label>`).join('');
    $('.pd-sizes').hidden = !p.sizes;
    if (p.sizes) $('.pd-sizes .pd-choices').innerHTML = p.sizes.map(s => `<label><input type="radio" name="size" value="${s}"><span>${s}</span></label>`).join('');
    $('.pd-name').hidden = !p.named;
    form.nombre.value = '';
    $('.pd-error').textContent = '';
    $('.pd-add-text').textContent = 'Añadir a la cesta';
    $('.pd-specs').innerHTML = [...p.specs, ['Envío', 'Desde Tenerife a toda España']].map(([t, d]) => `<dt>${t}</dt><dd>${d}</dd>`).join('');
    pdScroll.scrollTop = 0;
    history.replaceState(null, '', `#${p.slug}`);
  };
  const openPd = (i, art, from) => {
    opener = from || null;
    fillPd(i, art);
    pd.hidden = false;
    lock(true);
    if (art) showDesign(art, false);
    $('.pd-close').focus({ preventScroll: true });
    if (!motion) return;
    const t = split('.pd-title', { type: 'chars', mask: 'chars' });
    gsap.timeline({ defaults: { ease: 'expo.out' } })
      .fromTo(pd, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1, ease: 'expo.inOut' }, 0)
      .from('.pd-gallery figure', { clipPath: 'inset(100% 0% 0% 0%)', duration: 1.3, stagger: 0.12 }, 0.35)
      .from('.pd-gallery img', { scale: 1.3, duration: 1.8, stagger: 0.12 }, 0.35)
      .from(t.chars, { yPercent: 110, duration: 1.1, stagger: 0.03 }, 0.45)
      .from($$('.pd-info > *').filter(el => !el.matches('.pd-bar, .pd-title')), { opacity: 0, y: 24, duration: 1, stagger: 0.05 }, 0.55);
  };
  const closePd = then => {
    const done = () => {
      pd.hidden = true;
      $('.pd-gallery').innerHTML = '';
      lock(false);
      history.replaceState(null, '', location.pathname);
      typeof then === 'function' ? then() : opener?.focus({ preventScroll: true });
    };
    motion ? gsap.to(pd, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.9, ease: 'expo.inOut', onComplete: done }) : done();
  };
  $('.pd-close').addEventListener('click', closePd);
  form.addEventListener('change', e => e.target.name === 'design' && showDesign(e.target.value, true));
  cards.forEach(card => $('.card-link', card).addEventListener('click', e => { e.preventDefault(); openPd(+card.dataset.i, null, e.currentTarget); }));
  $('.nombre-go').addEventListener('click', e => { e.preventDefault(); openPd(0, null, e.currentTarget); });
  $$('.art-list a').forEach(a => a.addEventListener('click', e => {
    e.preventDefault();
    openPd(PRODUCTS.indexOf(withArt(a.dataset.art)[0]), a.dataset.art, a);
  }));

  // Letters (any alphabet, accents), spaces, dots, apostrophes and hyphens; it is embroidered, so 14 at most
  const NAME_OK = /^[\p{L}\p{M} .'-]{1,14}$/u;
  console.assert(NAME_OK.test('Ancor') && NAME_OK.test('María José') && !NAME_OK.test('<b>') && !NAME_OK.test('Nombremuylarguisimo'), 'NAME_OK');
  const fail = (msg, el) => {
    const err = $('.pd-error');
    scramble(err, msg, 0.5);
    el.focus();
    motion && gsap.fromTo(el.closest('.pd-opt'), { x: -8 }, { x: 0, duration: 0.6, ease: 'elastic.out(1, .3)' });
  };
  form.addEventListener('submit', e => {
    e.preventDefault();
    const p = PRODUCTS[cur], f = new FormData(form);
    const size = f.get('size'), nombre = (f.get('nombre') || '').trim().replace(/\s+/g, ' ');
    if (p.sizes && !size) return fail('Elige una talla', $('.pd-sizes input'));
    if (p.named && !NAME_OK.test(nombre)) return fail(nombre ? 'Solo letras, hasta 14' : 'Escribe el nombre a bordar', form.nombre);
    $('.pd-error').textContent = '';
    add({ slug: p.slug, design: p.designs ? f.get('design') : null, size: size || null, nombre: p.named ? nombre.toUpperCase() : null });
    scramble($('.pd-add-text'), 'Añadido ✓', 0.5);
    setTimeout(() => scramble($('.pd-add-text'), 'Añadir otra', 0.5), 1800);
    openCart($('.pd-add'));
  });

  /* ---------- Cart (kept in this browser; sent as an email) ---------- */
  const KEY = 'mdm-cart';
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { /* storage blocked: the cart lives in memory */ }
  // stored data is untrusted: keep only lines that still match a product and its options
  const valid = l => {
    const p = l && prod(l.slug);
    return !!p && Number.isInteger(l.qty) && l.qty > 0 && l.qty < 100
      && (p.designs ? p.designs.some(d => d[0] === l.design) : l.design === null)
      && (p.sizes ? p.sizes.includes(l.size) : l.size === null)
      && (p.named ? typeof l.nombre === 'string' && NAME_OK.test(l.nombre) : l.nombre === null);
  };
  cart = Array.isArray(cart) ? cart.filter(valid) : [];
  const same = (a, b) => a.slug === b.slug && a.design === b.design && a.size === b.size && a.nombre === b.nombre;
  const opts = l => [l.design && ART[l.design].name, l.size && `Talla ${l.size}`, l.nombre && `«${l.nombre}»`].filter(Boolean).join(' · ');
  const lineImg = l => { const p = prod(l.slug); return p.designs ? p.designs.find(d => d[0] === l.design)[1] : p.imgs[0]; };
  const count = () => cart.reduce((a, l) => a + l.qty, 0);
  const total = () => cart.reduce((a, l) => a + l.qty * prod(l.slug).price, 0);
  const mailto = () => {
    const lines = cart.map(l => { const p = prod(l.slug), o = opts(l); return `${l.qty} × ${p.name}${o ? ` (${o})` : ''}: ${eur(p.price * l.qty)}`; });
    const body = ['Hola, me gustaría hacer este pedido:', '', ...lines, '', `Subtotal: ${eur(total())} (envío aparte)`,
      ...(cart.some(l => l.nombre) ? ['', 'Os mando la foto del nombre escrito a mano en este mismo correo.'] : []),
      '', 'Nombre:', 'Dirección de envío:', 'Teléfono:'].join('\n');
    return `mailto:${MAIL}?subject=${encodeURIComponent('Pedido tienda masdemenos')}&body=${encodeURIComponent(body)}`;
  };
  const render = () => {
    const n = count();
    $('.cart-count').textContent = n;
    cartBtn.setAttribute('aria-label', `Abrir la cesta: ${n} ${n === 1 ? 'pieza' : 'piezas'}`);
    $('.cart-n').textContent = `(${n})`;
    cartEl.classList.toggle('is-empty', !n);
    $('.cart-list').innerHTML = cart.map((l, i) => {
      const p = prod(l.slug);
      return `<li data-i="${i}">
        <img src="assets/thumb/tienda-${lineImg(l)}.webp" alt="" width="84" height="112">
        <div><p class="ci-name">${p.name}</p><p class="ci-opts">${esc(opts(l))}</p>
          <div class="ci-qty"><button type="button" data-q="-1" aria-label="Una menos de ${p.name}">−</button><span>${l.qty}</span><button type="button" data-q="1" aria-label="Una más de ${p.name}">+</button></div></div>
        <div class="ci-side"><p class="ci-price">${eur(p.price * l.qty)}</p><button type="button" class="ci-del" aria-label="Quitar ${p.name} de la cesta">Quitar</button></div>
      </li>`;
    }).join('');
    $('.cart-sum').textContent = eur(total());
    $('.cart-go').href = mailto();
    try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch (e) { /* not kept between visits */ }
  };
  const add = line => {
    const had = cart.find(l => same(l, line));
    had ? had.qty = Math.min(99, had.qty + 1) : cart.push({ ...line, qty: 1 });
    render();
    motion && gsap.fromTo(cartBtn, { scale: 1.4 }, { scale: 1, duration: 0.9, ease: 'elastic.out(1, .4)', clearProps: 'transform' });
  };
  $('.cart-list').addEventListener('click', e => {
    const b = e.target.closest('button'), li = b?.closest('li');
    if (!li) return;
    const i = +li.dataset.i, change = () => {
      if (b.classList.contains('ci-del')) cart.splice(i, 1);
      else if ((cart[i].qty = Math.min(99, cart[i].qty + +b.dataset.q)) < 1) cart.splice(i, 1);
      render();
      // keep the keyboard on the same row (or the panel's close button when the row is gone)
      ($$('.cart-list li')[Math.min(i, cart.length - 1)]?.querySelector(b.dataset.q ? `[data-q="${b.dataset.q}"]` : '.ci-del') || $('.cart-close')).focus();
    };
    const gone = b.classList.contains('ci-del') || cart[i].qty + +b.dataset.q < 1;
    gone && motion ? gsap.to(li, { opacity: 0, x: 40, duration: 0.35, ease: 'power2.in', onComplete: change }) : change();
  });

  let cartOpener = null;
  function openCart(from) {
    cartOpener = from || null;
    cartEl.hidden = false;
    lock(true);
    $('.cart-close').focus({ preventScroll: true });
    if (motion) gsap.timeline({ defaults: { ease: 'expo.out' } })
      .fromTo(shade, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0)
      .fromTo(panel, { xPercent: 100 }, { xPercent: 0, duration: 1 }, 0)
      .from($$('.cart-list li, .cart-empty, .cart-foot', panel), { opacity: 0, x: 40, duration: 0.9, stagger: 0.05, clearProps: 'all' }, 0.25);
  }
  function closeCart(then) {
    const done = () => { cartEl.hidden = true; lock(false); typeof then === 'function' ? then() : cartOpener?.focus({ preventScroll: true }); };
    motion ? gsap.timeline({ onComplete: done }).to(panel, { xPercent: 100, duration: 0.7, ease: 'expo.in' }, 0).to(shade, { opacity: 0, duration: 0.5 }, 0.2) : done();
  }
  cartBtn.addEventListener('click', () => openCart(cartBtn));
  $('.cart-close').addEventListener('click', closeCart);
  shade.addEventListener('click', closeCart);
  $('.cart-browse').addEventListener('click', e => {
    e.preventDefault();
    const browse = () => go('#coleccion');
    closeCart(() => pd.hidden ? browse() : closePd(browse));
  });
  render();

  /* ---------- Sudadera Nombre: three steps, the next image opens over the last ---------- */
  const steps = $$('.nombre-steps li'), figs = $$('.nombre-media figure'), nowEl = $('.nombre-now');
  let step = 0;
  const setStep = j => {
    if (j === step) return;
    const prev = step;
    step = j;
    steps.forEach((li, k) => li.classList.toggle('is-on', k === j));
    scramble(nowEl, `0${j + 1}`, 0.5, '0123456789');
    const open = { clipPath: 'inset(0% 0% 0% 0%)' }, shut = { clipPath: 'inset(100% 0% 0% 0%)' };
    if (j > prev) {
      if (j > prev + 1) gsap.set(figs.slice(prev + 1, j), open); // skipped by a fast scroll: open, so going back shows them
      gsap.fromTo(figs[j], shut, { ...open, duration: 1.1, ease: 'expo.inOut', overwrite: true });
      gsap.fromTo($('img', figs[j]), { scale: 1.3 }, { scale: 1, duration: 1.6, ease: 'expo.out' });
    } else figs.slice(j + 1).forEach(f => gsap.to(f, { ...shut, duration: 0.9, ease: 'expo.inOut', overwrite: true }));
  };

  /* ---------- Deep links: #slug opens a piece, #coleccion and the like scroll ---------- */
  const deep = PRODUCTS.findIndex(p => `#${p.slug}` === location.hash);
  const toHash = () => deep < 0 && location.hash.length > 1 && $(location.hash) && go(location.hash, { immediate: true });

  if (!motion) {
    if (deep > -1) openPd(deep);
    toHash();
    return;
  }

  /* ---------- Motion ---------- */
  document.fonts.ready.then(() => {
    // Arrival: curtain and blur clear, TND rises letter by letter, /004 counts up, the pieces drop in
    const h = $('.shop-head'), word = split($('.bt-word', h), { type: 'chars', mask: 'chars' });
    const num = $('.bt-num', h), o = { v: 0 };
    enter()
      .from(word.chars, { yPercent: 110, duration: 1.4, stagger: 0.08, ease: 'expo.out' }, 0.5)
      .from('.shop-head .h-bar', { scaleX: 0, transformOrigin: 'left', duration: 1.2, ease: 'expo.out' }, 0.9)
      .from(num, { xPercent: 18, opacity: 0, duration: 1.6, ease: 'expo.out' }, 0.8)
      .to(o, { v: PRODUCTS.length, duration: 1.6, ease: 'power3.out', onUpdate: () => { num.textContent = `/${pad3(Math.round(o.v))}`; } }, 0.8)
      .from(items, { yPercent: 100, opacity: 0, duration: 1, stagger: 0.07, ease: 'expo.out' }, 1)
      .from(split('.shop-lead', { type: 'lines', mask: 'lines' }).lines, { yPercent: 105, duration: 1.2, stagger: 0.08, ease: 'expo.out' }, 1.1)
      .from('.shop-intro .label', { opacity: 0, duration: 1 }, 1.5);
    const head = { trigger: h, start: 'top top', end: 'bottom top', scrub: true };
    gsap.to($('.bt-word', h), { xPercent: -5, ease: 'none', scrollTrigger: head });
    gsap.to(num, { yPercent: -25, ease: 'none', scrollTrigger: head });
    gsap.matchMedia().add('(min-width: 901px)', () => gsap.to('.shop-intro', { yPercent: -40, ease: 'none', scrollTrigger: head }));

    // Band: runs faster with the scroll
    const run = $('.shop-band-track').getAnimations()[0];
    if (run && lenis) lenis.on('scroll', ({ velocity }) => { run.playbackRate = 1 + Math.min(Math.abs(velocity) / 3, 8); });

    // Sudadera Nombre: pinned on desktop, the scroll walks the three steps
    const title = split('.nombre-title', { type: 'lines', mask: 'lines' });
    gsap.timeline({ defaults: { ease: 'expo.out' }, scrollTrigger: { trigger: '.nombre', start: 'top 70%' } })
      .from(title.lines, { yPercent: 110, duration: 1.4, stagger: 0.1 })
      .from('.nombre-steps li, .nombre-cta', { opacity: 0, y: 30, duration: 1.2, stagger: 0.08, clearProps: 'opacity,transform' }, 0.3)
      .fromTo('.nombre-media', { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.6 }, 0.1)
      .fromTo(figs[0].firstElementChild, { scale: 1.35 }, { scale: 1, duration: 2 }, 0.1);
    gsap.matchMedia().add('(min-width: 901px)', () => {
      ScrollTrigger.create({ trigger: '.nombre', start: 'top top', end: '+=200%', pin: true,
        onUpdate: s => setStep(Math.min(2, Math.floor(s.progress * 3))) });
    });

    // Cards: clip reveal from the bottom + image settle, then a gentle parallax (as on Proyectos)
    cards.forEach(card => {
      const media = $('.card-media', card), cover = $('.card-cover', card);
      gsap.timeline({ defaults: { ease: 'expo.out' }, scrollTrigger: { trigger: card, start: 'top 88%' } })
        .fromTo(media, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.5 })
        .fromTo(cover, { scale: 1.4 }, { scale: 1.12, duration: 1.8 }, 0)
        .from($$('.card-head, .card-foot, .card-cat', card), { opacity: 0, y: 14, duration: 1, stagger: 0.08 }, 0.3);
      gsap.fromTo(cover, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } });
    });

    // Headings and texts rise; rules draw left → right
    riseLines('.shop-h2, .art-list .name, .info-list h3, .info-list p');
    $$('.art-list li, .info-list li').forEach(li => gsap.from(li, { '--line': 0, duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: li, start: 'top 92%' } }));

    ScrollTrigger.refresh();
    addEventListener('load', () => ScrollTrigger.refresh());
    if (deep > -1) openPd(deep);
    toHash();
  });
})();
