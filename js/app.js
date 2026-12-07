/* Restó.SCA · demo */
(() => {
  const d = document.documentElement;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const celu = matchMedia('(max-width: 699px)').matches;
  const espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const WA = '5491130732352';

  /* ---------- escalonados del hero ---------- */
  $$('.hA .barra > *').forEach((el, i) => el.style.setProperty('--d', i));
  $$('.hA .nota, .hA .cota').forEach((el, i) => el.style.setProperty('--d', i + 2));
  $$('.hA .cajetin > *').forEach((el, i) => el.style.setProperty('--d', i + 4));

  /* ---------- intro: el compás ---------- */
  function ubicaCompas() {
    const p = $('.hA-plato'); if (!p) return;
    const r = p.getBoundingClientRect();
    const ia = $('.introA');
    ia.style.setProperty('--cx', (r.left + r.width / 2) + 'px');
    ia.style.setProperty('--cy', (r.top + r.height / 2) + 'px');
    ia.style.setProperty('--cd', Math.min(r.width * 1.12, innerWidth * .92) + 'px');
  }
  async function cargaHero() {
    const img = $('.hA-img');
    const listo = Promise.all([document.fonts ? document.fonts.ready : 0, img && img.decode ? img.decode().catch(() => 0) : 0]);
    await Promise.race([listo, espera(celu ? 1100 : 1500)]);
  }
  async function intro() {
    if (!d.classList.contains('con-intro')) { d.classList.add('listo'); return; }
    ubicaCompas();
    d.classList.add('i1');
    await Promise.all([cargaHero(), espera(celu ? 800 : 950)]);
    d.classList.add('i2');
    await espera(120);
    d.classList.add('i3', 'listo');
    await espera(600);
    d.classList.remove('con-intro', 'i1', 'i2', 'i3');
  }
  intro();

  /* ---------- revelados ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('visto'); io.unobserve(e.target);
    if (e.target.classList.contains('tablero')) demo();
  }), { threshold: .18 });
  $$('.rv').forEach((el) => io.observe(el));

  /* ---------- barra fija y píldora del panel ---------- */
  const hero = $('.hA'), wow = $('.tablero'), pie = $('.pie');
  const vis = new Map();
  const ioBar = new IntersectionObserver((es) => {
    es.forEach((e) => vis.set(e.target, e.isIntersecting));
    d.classList.toggle('con-fija', !vis.get(hero));
    d.classList.toggle('pill-off', !!vis.get(hero) || !!vis.get(wow) || !!vis.get(pie));
  }, { threshold: 0, rootMargin: '-64px 0px 0px 0px' });
  ioBar.observe(hero); ioBar.observe(wow); ioBar.observe(pie);

  /* ---------- popups propios (índice, evento, torta) ---------- */
  let abierto = null, volver = null, y0 = 0;
  function abre(id, btn) {
    const p = document.getElementById(id); if (!p) return;
    if (abierto) cierra(false);
    abierto = p; volver = btn || null; y0 = scrollY;
    p.hidden = false; d.classList.add('con-pop');
    document.body.style.cssText = `position:fixed;top:-${y0}px;left:0;right:0`;
    (p.querySelector('input:not([type=radio]), .pop-x, .visor-x') || p).focus({ preventScroll: true });
  }
  function cierra(devolver = true) {
    if (!abierto) return;
    abierto.hidden = true; abierto = null; d.classList.remove('con-pop');
    document.body.style.cssText = ''; scrollTo({ top: y0, behavior: 'instant' });
    if (devolver) volver?.focus({ preventScroll: true });
  }
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-abre]');
    if (b) { abre(b.dataset.abre, b); return; }
    if (!abierto) return;
    if (e.target === abierto) return cierra();
    const c = e.target.closest('[data-cierra]');
    if (c && abierto.contains(c)) {
      const href = c.getAttribute('href');
      cierra(!href);
      if (href && href.startsWith('#')) { e.preventDefault(); document.querySelector(href)?.scrollIntoView({ behavior: 'smooth' }); }
    }
  });
  addEventListener('keydown', (e) => {
    if (!abierto) return;
    if (e.key === 'Escape') { cierra(); return; }
    if (abierto.id === 'visor') { if (e.key === 'ArrowRight') muestra(fi + 1); if (e.key === 'ArrowLeft') muestra(fi - 1); }
  });

  /* fechas mínimas */
  const hoyMas = (n) => { const x = new Date(); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  const fEv = $('[data-form="evento"] [name="fecha"]'); fEv.min = hoyMas(2); fEv.value = hoyMas(14);
  const fTo = $('[data-form="torta"] [name="fecha"]'); fTo.min = hoyMas(3);
  (function () { let x = new Date(); x.setDate(x.getDate() + 3); while ([0, 6].includes(x.getDay())) x.setDate(x.getDate() + 1); fTo.value = x.toISOString().slice(0, 10); })();
  const fechaLarga = (v) => { const [a, m, dd] = v.split('-').map(Number); return new Date(a, m - 1, dd).toLocaleDateString('es-AR', { weekday: 'long', day: 'numeric', month: 'long' }); };

  $$('[data-form]').forEach((f) => f.addEventListener('submit', (e) => {
    e.preventDefault();
    const tipo = f.dataset.form, err = $('.pop-err', f);
    const v = Object.fromEntries(new FormData(f));
    const falta = [];
    if (!v.fecha) falta.push('la fecha');
    if (!String(v.nombre || '').trim()) falta.push('tu nombre');
    if (tipo === 'evento' && !(Number(v.personas) >= 2)) falta.push('cuántas personas');
    if (tipo === 'torta' && v.fecha) { const dw = new Date(v.fecha + 'T12:00').getDay(); if (dw === 0 || dw === 6) { err.textContent = 'Las tortas se retiran de lunes a viernes: elegí otro día.'; return; } }
    if (falta.length) { err.textContent = `Falta completar ${falta.join(', ')}.`; return; }
    err.textContent = '';
    const txt = tipo === 'evento'
      ? `Hola Restó, quiero armar un evento ${v.tipo.toLowerCase()} para ${v.personas} personas, el ${fechaLarga(v.fecha)}.${v.idea ? `\nLa idea: ${v.idea}` : ''}\nSoy ${v.nombre}.`
      : `Hola Restó, quiero encargar una torta para ${v.tam}, para retirar el ${fechaLarga(v.fecha)}.${v.idea ? `\nSabor o idea: ${v.idea}` : ''}\nSoy ${v.nombre}.`;
    window.open(`https://wa.me/${WA}?text=${encodeURIComponent(txt)}`, '_blank', 'noopener');
    cierra();
  }));

  /* ---------- L.03 · cuadro de platos ---------- */
  const grilla = $('.vd-grilla'), vtabs = $('.vd-tabs'), vref = $('.vd-ref');
  const CAT1 = { entradas: 'Entrada', principales: 'Principal', postres: 'Postre' };
  let carta = null, catSel = null, vistos = [];
  const vinfo = $('.vd-info');
  function info(i) {
    const p = vistos[i]; if (!p) return;
    $('b', vinfo).textContent = `${String(p.n).padStart(2, '0')} · ${p.nombre}`;
    $('span', vinfo).textContent = p.descripcion || '';
    $$('.pl', grilla).forEach((f) => f.classList.toggle('sel', Number(f.dataset.i) === i));
  }
  grilla.addEventListener('click', (e) => { const f = e.target.closest('.pl'); if (f) info(Number(f.dataset.i)); });
  grilla.addEventListener('keydown', (e) => { if (e.key === 'Enter') { const f = e.target.closest('.pl'); if (f) info(Number(f.dataset.i)); } });
  const desk = matchMedia('(min-width: 1100px)');
  function pinta(animar = true) {
    if (!carta) return;
    const { categorias, productos } = carta;
    const vis = productos.filter((p) => p.visible !== false && p.disponible !== false);
    const numerados = []; let n = 0;
    categorias.forEach((c) => vis.filter((p) => p.categoria === c.id).forEach((p) => numerados.push({ ...p, n: ++n, cat: c })));
    if (!catSel || !categorias.some((c) => c.id === catSel)) catSel = categorias[0]?.id;
    vtabs.innerHTML = categorias.map((c) => `<button class="vd-tab" type="button" role="tab" data-cat="${esc(c.id)}" aria-selected="${c.id === catSel}">${esc(c.nombre)}</button>`).join('');
    const mostrar = desk.matches ? numerados : numerados.filter((p) => p.categoria === catSel);
    grilla.innerHTML = mostrar.map((p, i) => `
      <figure class="pl${animar ? ' entra' : ''}${i === 0 ? ' sel' : ''}" style="--i:${i}" data-i="${i}" tabindex="0">
        <div class="pl-circ">${p.foto ? `<img src="${esc(p.foto)}" width="480" height="480" alt="${esc(p.nombre)}" loading="lazy" decoding="async">` : ''}</div>
        <figcaption>
          <p class="pl-num">${String(p.n).padStart(2, '0')}<span> · ${esc(CAT1[p.categoria] || p.cat.nombre)}</span></p>
          <p class="pl-nom">${esc(p.nombre)}</p>
          <p class="pl-desc">${esc(p.descripcion || '')}</p>
        </figcaption>
      </figure>`).join('');
    vistos = mostrar; info(0);
    const rangos = []; let k = 0;
    categorias.forEach((c) => { const cant = numerados.filter((p) => p.categoria === c.id).length; if (cant) { rangos.push(`${c.nombre} ${String(k + 1).padStart(2, '0')}–${String(k + cant).padStart(2, '0')}`); k += cant; } });
    vref.textContent = `${rangos.join(' · ')} · precios en el local`;
  }
  vtabs.addEventListener('click', (e) => { const t = e.target.closest('[data-cat]'); if (!t) return; catSel = t.dataset.cat; pinta(); grilla.scrollLeft = 0; });
  desk.addEventListener('change', () => pinta(false));
  document.addEventListener('kit:carta', (e) => { carta = { categorias: e.detail.categorias, productos: e.detail.productos }; pinta(false); });
  fetch('cliente.json').then((r) => r.json()).then((c) => { if (!carta) { carta = c.carta; pinta(false); } }).catch(() => {});

  /* ---------- L.05 · próxima noche de maridaje (eventos del panel) ---------- */
  document.addEventListener('kit:eventos', (e) => {
    const ev = (e.detail.proximos || []).sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))[0];
    const box = $('[data-proxima]'); if (!box || !ev) return;
    $('.px-fecha', box).textContent = `${fechaLarga(ev.fecha)} · ${ev.hora} hs`;
    $('.px-sub', box).textContent = `${ev.nombre}${ev.precio ? ` · $${Number(ev.precio).toLocaleString('es-AR')} por persona` : ''}${ev.cupo ? ` · ${ev.cupo} lugares` : ''}`;
    const a = $('.px-cta', box);
    if (ev.reserva !== false) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'cj-cta px-cta'; b.innerHTML = '<span>Anotarme</span><i aria-hidden="true"></i>';
      b.addEventListener('click', () => window.__kit?.reservas?.abrir({ fecha: ev.fecha, hora: ev.hora, personas: 2 }));
      a.replaceWith(b);
    }
  });

  /* ---------- L.07 · galería: arrastre + visor ---------- */
  const gal = $('[data-galeria]'), visor = $('#visor');
  const fotos = $$('.gal-it img', gal).map((im) => ({ src: im.currentSrc || im.src, alt: im.alt, big: im.getAttribute('srcset').split(',').pop().trim().split(' ')[0] }));
  let fi = 0, movio = false;
  (function arrastre() {
    let x0 = 0, s0 = 0, abajo = false, vel = 0, lx = 0, lt = 0, raf = 0;
    gal.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || getComputedStyle(gal).overflowX === 'visible') return;
      abajo = true; movio = false; x0 = lx = e.clientX; s0 = gal.scrollLeft; lt = performance.now(); vel = 0; cancelAnimationFrame(raf);
      gal.setPointerCapture(e.pointerId);
    });
    gal.addEventListener('pointermove', (e) => {
      if (!abajo) return;
      const dx = e.clientX - x0;
      if (Math.abs(dx) > 5 && !movio) { movio = true; gal.classList.add('arrastrando'); }
      if (movio) { gal.scrollLeft = s0 - dx; const t = performance.now(); vel = (e.clientX - lx) / Math.max(1, t - lt); lx = e.clientX; lt = t; }
    });
    const suelta = () => {
      if (!abajo) return; abajo = false;
      if (movio) {
        let v = vel * 16;
        const paso = () => { if (Math.abs(v) < .5) { gal.classList.remove('arrastrando'); return; } gal.scrollLeft -= v; v *= .92; raf = requestAnimationFrame(paso); };
        paso();
      }
    };
    gal.addEventListener('pointerup', suelta); gal.addEventListener('pointercancel', suelta);
    gal.addEventListener('dragstart', (e) => e.preventDefault());
  })();
  function muestra(i) {
    fi = (i + fotos.length) % fotos.length;
    const im = $('img', visor);
    im.style.opacity = '0';
    const n = new Image(); n.src = fotos[fi].big;
    n.decode().catch(() => 0).then(() => { im.src = n.src; im.alt = fotos[fi].alt; im.style.opacity = '1'; });
    $('figcaption', visor).textContent = `${fotos[fi].alt} · ${fi + 1} / ${fotos.length}`;
  }
  gal.addEventListener('click', (e) => {
    const b = e.target.closest('[data-foto]'); if (!b || movio) { movio = false; return; }
    muestra(Number(b.dataset.foto)); abre('visor', b);
  });
  $('.visor-ant').addEventListener('click', () => muestra(fi - 1));
  $('.visor-sig').addEventListener('click', () => muestra(fi + 1));
  visor.addEventListener('click', (e) => { if (e.target === visor || e.target.classList.contains('visor-fig')) cierra(); });
  (function swipe() { let sx = null; visor.addEventListener('pointerdown', (e) => { sx = e.clientX; }); visor.addEventListener('pointerup', (e) => { if (sx == null) return; const dx = e.clientX - sx; sx = null; if (Math.abs(dx) > 50) muestra(fi + (dx < 0 ? 1 : -1)); }); })();

  /* ---------- L.08 · abierto ahora ---------- */
  (function estado() {
    const el = $('[data-estado]'); if (!el) return;
    const H = { 1: [[720, 900]], 2: [[720, 900]], 3: [[720, 900]], 4: [[720, 900], [1200, 1380]], 5: [[720, 900], [1200, 1380]], 6: [], 0: [] };
    const a = new Date(new Date().toLocaleString('en-US', { timeZone: 'America/Argentina/Buenos_Aires' }));
    const m = a.getHours() * 60 + a.getMinutes();
    const hoy = H[a.getDay()];
    const fmt = (x) => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')} hs`;
    const ahora = hoy.find(([i, f]) => m >= i && m < f);
    let txt;
    if (ahora) { el.classList.add('abierto'); txt = `Abierto ahora · hasta las ${fmt(ahora[1])}`; }
    else {
      const luego = hoy.find(([i]) => m < i);
      if (luego) txt = `Cerrado ahora · abre hoy a las ${fmt(luego[0])}`;
      else { let k = 1; while (k < 8 && !H[(a.getDay() + k) % 7].length) k++; const dia = k === 1 ? 'mañana' : ['el domingo', 'el lunes', 'el martes', 'el miércoles', 'el jueves', 'el viernes', 'el sábado'][(a.getDay() + k) % 7]; txt = `Cerrado ahora · abre ${dia} a las ${fmt(H[(a.getDay() + k) % 7][0][0])}`; }
    }
    $('span', el).textContent = txt;
  })();

  /* ---------- WOW: planos de cocina ---------- */
  const LAMINAS = [
    { id: 'noquis', nom: 'Ñoquis de ricota', corto: 'Ñoquis', desc: 'Shiitake, morillas y su salsa, en plato hondo.', tag: 'Principal' },
    { id: 'langostinos', nom: 'Langostinos', corto: 'Langostinos', desc: 'A la plancha, con crema de arvejas y hojas verdes, en cuenco de barro.', tag: 'Principal' },
    { id: 'bife', nom: 'Lomo y espárragos', corto: 'Lomo', desc: 'Lomo jugoso, espárragos verdes y pesto.', tag: 'Principal' },
    { id: 'frutillas', nom: 'Frutillas y crema', corto: 'Frutillas', desc: 'Frutillas, cítricos confitados y crema sobre coulis.', tag: 'Postre' },
  ];
  const plato = $('.tb-plato'), regla = $('.regla'), plano = $('.tb-plano'), foto = $('.tb-foto');
  const tabs = $('.tb-tabs'), caj = $('.tb-cajetin');
  let actual = 0, x = 50, arrastrando = false;
  const pon = (v, animar = true) => {
    x = Math.max(0, Math.min(100, v));
    plato.classList.toggle('arrastra', !animar);
    plato.style.setProperty('--x', x + '%');
    regla.setAttribute('aria-valuenow', Math.round(x));
  };
  LAMINAS.forEach((l, i) => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'tb-tab'; b.setAttribute('role', 'tab');
    b.setAttribute('aria-selected', i === 0); b.setAttribute('aria-label', `Lámina ${String(i + 1).padStart(2, '0')}: ${l.nom}`);
    b.innerHTML = `L.${String(i + 1).padStart(2, '0')}<span>${l.corto}</span>`;
    b.addEventListener('click', () => elige(i));
    tabs.appendChild(b);
  });
  const pre = (i) => { const l = LAMINAS[i % LAMINAS.length]; [l.id, l.id + '-plano'].forEach((n) => { const im = new Image(); im.src = `img/${n}-${innerWidth > 900 ? 1000 : 620}.webp`; }); };
  async function elige(i) {
    if (i === actual) return;
    actual = i; const l = LAMINAS[i];
    $$('.tb-tab', tabs).forEach((t, k) => t.setAttribute('aria-selected', k === i));
    const src = (n) => ({ src: `img/${n}-620.webp`, srcset: `img/${n}-620.webp 620w, img/${n}-1000.webp 1000w` });
    const a = src(l.id + '-plano'), b = src(l.id);
    const n1 = new Image(), n2 = new Image();
    n1.sizes = n2.sizes = plano.sizes;
    n1.srcset = a.srcset; n2.srcset = b.srcset; n1.src = a.src; n2.src = b.src;
    await Promise.all([n1.decode().catch(() => 0), n2.decode().catch(() => 0)]);
    if (actual !== i) return;
    plano.srcset = a.srcset; plano.src = a.src; foto.srcset = b.srcset; foto.src = b.src; foto.alt = `${l.nom} de Restó, visto desde arriba`;
    plato.classList.remove('traza-in'); void plato.offsetWidth; plato.classList.add('traza-in');
    caj.classList.remove('cambia'); void caj.offsetWidth; caj.classList.add('cambia');
    $('.tc-num', caj).textContent = String(i + 1).padStart(2, '0');
    $('.tc-nom', caj).textContent = l.nom;
    $('.tc-desc', caj).textContent = l.desc;
    $('.tc-tag', caj).textContent = l.tag;
    pon(50);
    pre(i + 1);
  }
  let demoHecha = false, tocado = false;
  async function demo() {
    if (demoHecha) return; demoHecha = true; pre(1);
    await espera(700); if (tocado) return;
    pon(96); await espera(650); if (tocado) return;
    pon(6); await espera(800); if (tocado) return;
    pon(50);
  }
  const posX = (e) => { const r = plato.getBoundingClientRect(); return (e.clientX - r.left) / r.width * 100; };
  const fino = matchMedia('(hover: hover) and (pointer: fine)');
  plato.addEventListener('pointermove', (e) => {
    if (arrastrando) { pon(posX(e), false); return; }
    if (e.pointerType === 'mouse' && fino.matches) { demoHecha = true; tocado = true; pon(posX(e), false); }
  });
  plato.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !arrastrando) pon(50); });
  plato.addEventListener('pointerdown', (e) => {
    arrastrando = true; demoHecha = true; tocado = true;
    plato.setPointerCapture(e.pointerId);
    pon(posX(e), e.pointerType === 'mouse');
  });
  const suelta = () => { if (!arrastrando) return; arrastrando = false; plato.classList.remove('arrastra'); };
  plato.addEventListener('pointerup', suelta);
  plato.addEventListener('pointercancel', suelta);
  plato.addEventListener('dragstart', (e) => e.preventDefault());
  regla.addEventListener('keydown', (e) => {
    tocado = true;
    if (e.key === 'ArrowLeft') { pon(x - 5); e.preventDefault(); }
    if (e.key === 'ArrowRight') { pon(x + 5); e.preventDefault(); }
  });
  let sx = null;
  caj.addEventListener('pointerdown', (e) => { sx = e.clientX; });
  caj.addEventListener('pointerup', (e) => {
    if (sx == null) return; const dx = e.clientX - sx; sx = null;
    if (Math.abs(dx) > 50) elige((actual + (dx < 0 ? 1 : LAMINAS.length - 1)) % LAMINAS.length);
  });
})();
