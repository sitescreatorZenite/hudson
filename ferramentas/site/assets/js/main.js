/* Minha Barbearia · Hudson Melo — main script
   1) renders editable content (window.CONTENT, generated from content.json)
   2) UI: nav, menu, WhatsApp links, hours status, lightbox, cursor, motion toggle
   3) cinematic motion: Lenis + GSAP ScrollTrigger (hero push-in, pinned story, parallax) */
(() => {
  'use strict';

  const C = window.CONTENT || {};
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const root = document.documentElement;
  const reduced = root.classList.contains('motion-reduced');
  const isDesktop = () => matchMedia('(min-width: 900px)').matches;
  window.MB = window.MB || { toolsProgress: 0, reduced };

  /* ------------------------------------------------------------------ */
  /* WhatsApp                                                            */
  /* ------------------------------------------------------------------ */
  const contato = C.contato || {};
  const WA = contato.whatsapp || '5571984334772';
  const waLink = (msg) => `https://wa.me/${WA}?text=${encodeURIComponent(msg || contato.mensagemPadrao || 'Olá! Gostaria de agendar um horário.')}`;
  const waIcon = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm0 23.7c-2 0-3.9-.5-5.6-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.7 10.7 0 1 1 16 26.7Z"/></svg>';

  $$('[data-wa]').forEach((a) => { if (!a.dataset.msg) a.href = waLink(); });
  $$('[data-wa-label]').forEach((a) => { if (contato.whatsappExibicao) a.textContent = contato.whatsappExibicao; });
  if (contato.instagram) $$('[data-ig]').forEach((a) => { a.href = contato.instagram; });
  if (contato.instagramUsuario) $$('[data-ig-user]').forEach((s) => { s.textContent = contato.instagramUsuario; });
  if (contato.facebook) { const li = $('[data-fb]'); li.hidden = false; li.querySelector('a').href = contato.facebook; }
  $$('[data-year]').forEach((s) => { s.textContent = new Date().getFullYear(); });

  /* ------------------------------------------------------------------ */
  /* Render editable sections                                            */
  /* ------------------------------------------------------------------ */
  const render = (name, html) => { const el = $(`[data-render="${name}"]`); if (el) el.insertAdjacentHTML('beforeend', html); return el; };

  // Services
  render('servicos', (C.servicos || []).map((s, i) => `
    <article class="svc">
      ${s.imagem ? `<div class="svc__media"><img src="${esc(s.imagem)}" alt="" loading="lazy" decoding="async"></div>` : ''}
      <span class="svc__num" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>
      <h3 class="svc__title">${esc(s.titulo)}</h3>
      <p class="svc__desc">${esc(s.descricao)}</p>
      <a class="svc__cta" href="${waLink(s.mensagem)}" data-msg target="_blank" rel="noopener" aria-label="Consultar ${esc(s.titulo)} pelo WhatsApp">${waIcon}Consultar pelo WhatsApp</a>
    </article>`).join(''));

  // Gallery
  const galeria = (C.galeria || []).filter((g) => g.arquivo);
  const speeds = [1, .6, 1.3, .3, .8, 1.1, .6, 1.2];
  render('galeria', galeria.map((g, i) => `
    <figure class="gal" data-speed="${speeds[i % speeds.length]}">
      <img src="${esc(g.arquivo)}" alt="${esc(g.alt)}" loading="lazy" decoding="async">
      ${g.legenda ? `<figcaption>${esc(g.legenda)}</figcaption>` : ''}
      <button type="button" data-open="${i}" aria-label="Ampliar foto: ${esc(g.alt)}"></button>
    </figure>`).join(''));
  if (!galeria.length) $('#galeria').hidden = true;

  // Hours
  const H = C.horarios || { fuso: 'America/Bahia', dias: [] };
  const ordem = [1, 2, 3, 4, 5, 6, 0]; // show Monday first
  render('horarios', '<tbody>' + ordem.map((d) => {
    const h = H.dias[d]; if (!h) return '';
    return `<tr data-day="${d}"><td>${esc(h.dia)}</td><td>${h.abre && h.fecha ? `${esc(h.abre)} – ${esc(h.fecha)}` : 'Fechado'}</td></tr>`;
  }).join('') + '</tbody>');

  const toMin = (t) => { const [h, m] = String(t).split(':').map(Number); return h * 60 + m; };
  const updateStatus = () => {
    const box = $('[data-status]'); if (!box || !H.dias.length) return;
    let parts;
    try { parts = new Intl.DateTimeFormat('en-US', { timeZone: H.fuso || 'America/Bahia', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()); }
    catch (e) { parts = null; }
    const get = (t) => parts && parts.find((p) => p.type === t)?.value;
    const day = parts ? ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday')) : new Date().getDay();
    const mins = parts ? (+get('hour') % 24) * 60 + +get('minute') : new Date().getHours() * 60 + new Date().getMinutes();
    $$('tr[data-day]').forEach((tr) => tr.classList.toggle('is-today', +tr.dataset.day === day));
    const hoje = H.dias[day];
    let txt, open = false;
    if (hoje && hoje.abre && mins >= toMin(hoje.abre) && mins < toMin(hoje.fecha)) { open = true; txt = `Aberto agora · até ${hoje.fecha}`; }
    else if (hoje && hoje.abre && mins < toMin(hoje.abre)) { txt = `Fechado · abre hoje às ${hoje.abre}`; }
    else {
      for (let k = 1; k <= 7; k++) {
        const d = (day + k) % 7, h = H.dias[d];
        if (h && h.abre) { txt = `Fechado · abre ${k === 1 ? 'amanhã' : h.dia.toLowerCase()} às ${h.abre}`; break; }
      }
    }
    box.classList.toggle('is-open', open); box.classList.toggle('is-closed', !open);
    box.querySelector('span').textContent = txt || 'Consulte pelo WhatsApp';
  };
  updateStatus(); setInterval(updateStatus, 60000);

  // Location (provisional until the owner confirms — see content.json)
  const L = C.localizacao || {};
  const cidade = `${L.cidade || C.marca?.cidade || 'Salvador'} – ${L.uf || C.marca?.uf || 'BA'}`;
  if (L.confirmado) {
    const end = [L.endereco, L.bairro].filter(Boolean).join(', ');
    const rota = `https://www.google.com/maps/dir/?api=1&destination=${L.lat},${L.lng}`;
    render('local', `
      <h3 class="h4">Endereço</h3>
      <p class="place__city">${esc(cidade)}</p>
      <p class="place__addr">${esc(end)}${L.cep ? `<br>CEP ${esc(L.cep)}` : ''}</p>
      ${L.mostrarMapa ? `<div class="place__map" data-map><div><p>O mapa é carregado do Google Maps somente se você pedir.</p><button class="btn btn--ghost btn--sm" type="button" data-load-map>Mostrar mapa</button></div></div>` : ''}
      <a class="btn btn--gold" href="${rota}" target="_blank" rel="noopener">Traçar rota</a>`);
    const btn = $('[data-load-map]');
    if (btn) btn.addEventListener('click', () => {
      $('[data-map]').innerHTML = `<iframe title="Mapa da Minha Barbearia" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${L.lat},${L.lng}&z=16&output=embed"></iframe>`;
    });
  } else {
    render('local', `
      <h3 class="h4">Onde estamos</h3>
      <p class="place__city">${esc(cidade)}</p>
      <p class="place__note">Peça a localização pelo WhatsApp e receba o endereço e a melhor rota até a barbearia.</p>
      <a class="btn btn--gold" href="${waLink('Olá! Poderia me enviar a localização da barbearia?')}" data-msg target="_blank" rel="noopener">Pedir localização</a>`);
  }

  // Perks & payments
  render('comodidades', (C.comodidades || []).map((t) => `<li>${esc(t)}</li>`).join(''));
  render('pagamentos', (C.pagamentos || []).map((t) => `<li>${esc(t)}</li>`).join(''));

  // Testimonials: only genuine ones from content.json
  const dep = (C.depoimentos || []).filter((d) => d && d.texto && d.autor);
  if (dep.length) {
    $('#depoimentos').hidden = false;
    render('depoimentos', dep.map((d) => `<blockquote class="review"><p>“${esc(d.texto)}”</p><cite>${esc(d.autor)}${d.fonte ? ` · ${esc(d.fonte)}` : ''}</cite></blockquote>`).join(''));
  }

  // Hero: real photo when provided
  if (C.hero && C.hero.foto) {
    const ph = $('.hero__photo');
    ph.hidden = false; ph.querySelector('img').src = C.hero.foto;
    ph.style.transformOrigin = `${C.hero.focoX || '50%'} ${C.hero.focoY || '55%'}`;
    $('.hero__scene').hidden = true;
  }
  if (C.retrato && C.retrato.foto) { const im = $('.story__portrait img'); im.src = C.retrato.foto; if (C.retrato.alt) im.alt = C.retrato.alt; }

  // Video band: real video if provided, else real photo with slow motion
  const V = C.video || {};
  const vid = $('.band__video'), still = $('.band__still');
  if (V.arquivo) {
    vid.hidden = false; still.hidden = true; if (V.poster) vid.poster = V.poster;
    new IntersectionObserver((ents) => ents.forEach((e) => {
      if (e.isIntersecting) { if (!vid.src) { vid.src = V.arquivo; vid.preload = 'auto'; } vid.play().catch(() => {}); }
      else vid.pause();
    }), { rootMargin: '200px' }).observe(vid);
  } else {
    still.src = V.poster || (galeria[0] && galeria[0].arquivo) || '';
  }

  /* ------------------------------------------------------------------ */
  /* UI                                                                  */
  /* ------------------------------------------------------------------ */
  const nav = $('.nav'), burger = $('.nav__burger'), menu = $('#menu');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
    menu.hidden = !open; document.body.style.overflow = open ? 'hidden' : '';
    if (window.MB.lenis) open ? window.MB.lenis.stop() : window.MB.lenis.start();
  };
  burger.addEventListener('click', () => setMenu(menu.hidden));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !menu.hidden) setMenu(false); });

  let lastY = 0;
  const onScroll = (y) => {
    nav.classList.toggle('is-scrolled', y > 40);
    nav.classList.toggle('is-hidden', y > lastY && y > 400 && menu.hidden);
    lastY = y;
  };
  addEventListener('scroll', () => onScroll(scrollY), { passive: true });

  // In-page anchors (smooth with Lenis when available)
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    const id = a.getAttribute('href'); if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault(); if (!menu.hidden) setMenu(false);
    if (window.MB.lenis) window.MB.lenis.scrollTo(t, { offset: 0, duration: 1.6 });
    else t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
  }));

  // Motion toggle (we do not read the OS setting — the owner's choice is on the page)
  const mt = $('.motion-toggle');
  mt.setAttribute('aria-pressed', String(reduced));
  mt.textContent = reduced ? 'Ativar animações' : 'Reduzir animações';
  mt.addEventListener('click', () => {
    try { localStorage.setItem('mb_movimento', reduced ? 'normal' : 'reduzido'); } catch (e) {}
    location.reload();
  });

  // Lightbox
  const lb = $('.lightbox'), lbImg = $('.lightbox img'), lbCap = $('.lightbox figcaption');
  let cur = 0;
  const show = (i) => { cur = (i + galeria.length) % galeria.length; const g = galeria[cur]; lbImg.src = g.arquivo; lbImg.alt = g.alt || ''; lbCap.textContent = g.legenda || ''; };
  const openLb = (i) => { show(i); if (lb.showModal) lb.showModal(); else lb.setAttribute('open', ''); window.MB.lenis && window.MB.lenis.stop(); };
  const closeLb = () => { lb.close ? lb.close() : lb.removeAttribute('open'); };
  lb.addEventListener('close', () => window.MB.lenis && window.MB.lenis.start());
  $$('[data-open]').forEach((b) => b.addEventListener('click', () => openLb(+b.dataset.open)));
  $('.lightbox__close').addEventListener('click', closeLb);
  $('.lightbox__prev').addEventListener('click', () => show(cur - 1));
  $('.lightbox__next').addEventListener('click', () => show(cur + 1));
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
  lb.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') show(cur - 1); if (e.key === 'ArrowRight') show(cur + 1); });
  let sx = null;
  lb.addEventListener('pointerdown', (e) => { sx = e.clientX; });
  lb.addEventListener('pointerup', (e) => { if (sx !== null && Math.abs(e.clientX - sx) > 50) show(cur + (e.clientX < sx ? 1 : -1)); sx = null; });

  // Gallery cursor (fine pointers only)
  const cursor = $('.cursor');
  if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
    let x = 0, y = 0, cx = 0, cy = 0, raf = 0;
    const loop = () => { cx += (x - cx) * .2; cy += (y - cy) * .2; cursor.style.translate = `${cx}px ${cy}px`; raf = requestAnimationFrame(loop); };
    $$('.gal').forEach((g) => {
      g.addEventListener('pointerenter', () => { cursor.classList.add('is-on'); if (!raf) loop(); });
      g.addEventListener('pointerleave', () => { cursor.classList.remove('is-on'); });
    });
    addEventListener('pointermove', (e) => { x = e.clientX; y = e.clientY; }, { passive: true });
  }

  /* ------------------------------------------------------------------ */
  /* Tools captions (shared with tools3d.js)                             */
  /* ------------------------------------------------------------------ */
  const TOOLS = [
    ['Barber pole', 'O símbolo clássico da barbearia, que anuncia na porta: aqui o cuidado é tradição.'],
    ['Máquina de corte', 'A base dos degradês e das laterais bem marcadas, conduzida com mão firme.'],
    ['Tesoura', 'Para tirar volume, desenhar o topo e respeitar o caimento de cada fio.'],
    ['Navalha', 'O traço fino do acabamento: contornos limpos e linhas bem definidas.'],
    ['Pente', 'O guia de cada passada. Sem pressa, mecha por mecha.'],
    ['Pomada', 'A finalização que mantém o estilo do jeito que você saiu da cadeira.'],
  ];
  const tList = $$('.tools__list li'), tNum = $('.tools__num'), tName = $('.tools__name'), tDesc = $('.tools__desc'), tBar = $('.tools__progress i');
  let tIdx = 0;
  const setTool = (i, p) => {
    if (tBar && p !== undefined) tBar.style.transform = `scaleX(${p})`;
    if (i === tIdx) return; tIdx = i;
    tList.forEach((li, k) => li.classList.toggle('is-active', k === i));
    tNum.textContent = `${String(i + 1).padStart(2, '0')} / 06`;
    tName.textContent = TOOLS[i][0]; tDesc.textContent = TOOLS[i][1];
    if (window.gsap && !reduced) gsap.fromTo([tName, tDesc], { y: 18, opacity: 0 }, { y: 0, opacity: 1, duration: .6, stagger: .06, ease: 'power3.out', overwrite: true });
  };
  window.MB.setTool = setTool;
  window.MB.toolCount = TOOLS.length;
  // If the 3D module never starts (CDN blocked, very old browser), show the static composition.
  setTimeout(() => {
    if (window.MB.tools3dReady) return;
    const s = $('.tools'); s.classList.add('no-webgl'); $('.tools__fallback').hidden = false; $('.tools__canvas').style.display = 'none';
  }, 9000);

  /* ------------------------------------------------------------------ */
  /* Loader                                                              */
  /* ------------------------------------------------------------------ */
  const loader = $('.loader');
  let intro = () => {};
  const done = () => { if (loader.classList.contains('is-done')) return; loader.classList.add('is-done'); intro(); };
  const t0 = performance.now();
  Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise((r) => setTimeout(r, 2200))])
    .then(() => setTimeout(done, Math.max(0, 1100 - (performance.now() - t0))));
  if (reduced) done();

  /* ------------------------------------------------------------------ */
  /* Hero gold dust (2D canvas)                                          */
  /* ------------------------------------------------------------------ */
  const dust = $('.hero__dust');
  (() => {
    if (!dust) return;
    const ctx = dust.getContext('2d');
    let w, h, dpr, parts = [], run = true, vis = true;
    const resize = () => {
      dpr = Math.min(devicePixelRatio || 1, 2); w = dust.clientWidth; h = dust.clientHeight;
      dust.width = w * dpr; dust.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(Math.min(110, (w * h) / 14000));
      parts = Array.from({ length: n }, () => ({ x: Math.random() * w, y: Math.random() * h, r: Math.random() * 1.6 + .3, vx: (Math.random() - .5) * .12, vy: -(Math.random() * .25 + .05), a: Math.random(), f: Math.random() * .02 + .004 }));
    };
    const draw = () => {
      if (!run) return;
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.x += p.vx; p.y += p.vy; p.a += p.f;
        if (p.y < -10) { p.y = h + 10; p.x = Math.random() * w; }
        const al = (Math.sin(p.a) * .5 + .5) * .75;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.fillStyle = `rgba(231,206,150,${al})`; ctx.shadowColor = 'rgba(198,161,91,.9)'; ctx.shadowBlur = p.r * 6; ctx.fill();
      }
      if (vis && !reduced) requestAnimationFrame(draw);
    };
    resize(); addEventListener('resize', resize);
    new IntersectionObserver(([e]) => { const was = vis; vis = e.isIntersecting; if (vis && !was) draw(); }).observe(dust);
    draw();
  })();

  /* ------------------------------------------------------------------ */
  /* Cinematic motion (GSAP + ScrollTrigger + Lenis)                     */
  /* ------------------------------------------------------------------ */
  if (!window.gsap || !window.ScrollTrigger) { window.MB.noGsap = true; return; }
  gsap.registerPlugin(ScrollTrigger);

  if (reduced) {
    // Static but complete: just keep the tools section interactive by click.
    tList.forEach((li, k) => { li.style.cursor = 'pointer'; li.addEventListener('click', () => { window.MB.toolsProgress = k / (TOOLS.length - 1); setTool(k, window.MB.toolsProgress); }); });
    return;
  }

  // Lenis smooth scroll
  if (window.Lenis) {
    const lenis = new Lenis({ lerp: .09, wheelMultiplier: 1, smoothWheel: true });
    window.MB.lenis = lenis;
    lenis.on('scroll', (e) => { ScrollTrigger.update(); onScroll(e.scroll); });
    gsap.ticker.add((t) => lenis.raf(t * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  /* ---- Hero intro (after loader) ---- */
  const title = $$('.hero__title .line > span');
  gsap.set(title, { yPercent: 115 });
  gsap.set(['.hero__label', '.hero__sub', '.hero__ctas', '.hero__scroll'], { opacity: 0, y: 24 });
  gsap.set('.hero__scene, .hero__photo', { scale: 1.18 });
  gsap.set('.door__inner, .door__glow', { opacity: 0 });
  intro = () => {
    const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });
    tl.to('.hero__scene, .hero__photo', { scale: 1, duration: 2.6, ease: 'power2.out' }, 0)          // 1. wide architectural composition
      .to('.door__inner, .door__glow', { opacity: 1, duration: 1.8, ease: 'power2.inOut' }, .2)
      .to('.hero__label', { opacity: 1, y: 0, duration: 1 }, .5)                                    // 2. brand name
      .to(title, { yPercent: 0, duration: 1.4, stagger: .12 }, .7)                                   // 3. headline
      .to(['.hero__sub', '.hero__ctas'], { opacity: 1, y: 0, duration: 1, stagger: .12 }, 1.3)
      .to('.hero__scroll', { opacity: 1, y: 0, duration: 1 }, 1.8);
  };
  if (loader.classList.contains('is-done')) intro();

  /* ---- Hero push-in toward the entrance (scroll) ---- */
  const stage = $('.hero__stage');
  const flash = document.createElement('div'); flash.className = 'hero__flash'; stage.appendChild(flash);
  const black = document.createElement('div'); black.className = 'hero__flash'; black.style.background = '#080808'; stage.appendChild(black);
  const usePhoto = !$('.hero__photo').hidden;
  const pushT = gsap.timeline({
    scrollTrigger: { trigger: '.hero', start: 'top top', end: () => '+=' + innerHeight * 1.3, pin: true, scrub: 1, anticipatePin: 1 },
  });
  pushT
    .to('.hero__content', { y: -120, opacity: 0, ease: 'power2.in', duration: .35 }, 0)
    .to('.hero__scroll', { opacity: 0, duration: .1 }, 0)
    .to(usePhoto ? '.hero__photo' : '.hero__scene', { scale: usePhoto ? 2.4 : 5.2, ease: 'power2.in', duration: 1 }, 0);
  if (!usePhoto) {
    pushT
      .to('.pole--l', { xPercent: -900, ease: 'power2.in', duration: .8 }, 0)
      .to('.pole--r', { xPercent: 900, ease: 'power2.in', duration: .8 }, 0)
      .to('.door__glow', { scale: 1.8, opacity: 1, duration: 1 }, 0)
      .to('.layer--vignette', { opacity: .3, duration: 1 }, 0);
  }
  pushT
    .to('.hero__dust', { scale: 1.6, opacity: .4, duration: 1 }, 0)
    .to(flash, { opacity: .9, ease: 'power1.in', duration: .35 }, .5)
    .to(black, { opacity: 1, ease: 'power1.inOut', duration: .2 }, .82);

  /* ---- Tools: pinned scroll drives the 3D carousel ---- */
  const N = TOOLS.length;
  ScrollTrigger.create({
    trigger: '.tools', start: 'top top', end: () => '+=' + innerHeight * (isDesktop() ? 3.6 : 3), pin: '.tools__pin', scrub: true, anticipatePin: 1,
    onUpdate: (self) => { window.MB.toolsProgress = self.progress; setTool(Math.min(N - 1, Math.round(self.progress * (N - 1))), self.progress); },
  });
  gsap.from('.tools__head > *', { y: 40, opacity: 0, duration: 1.1, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.tools', start: 'top 70%' } });
  tList.forEach((li, k) => { li.style.cursor = 'pointer'; li.addEventListener('click', () => {
    const st = ScrollTrigger.getAll().find((s) => s.pin === $('.tools__pin'));
    if (!st) return; const y = st.start + (st.end - st.start) * (k / (N - 1)) + 2;
    window.MB.lenis ? window.MB.lenis.scrollTo(y, { duration: 1.4 }) : scrollTo({ top: y, behavior: 'smooth' });
  }); });

  /* ---- Story: 32 years ---- */
  const mm = gsap.matchMedia();
  mm.add('(min-width: 900px)', () => {
    gsap.set('.story__portrait', { clipPath: 'inset(38% 34% 38% 34%)' });
    gsap.set('.story__portrait img', { scale: 1.35 });
    gsap.set('.story__text .rv, .story__text .eyebrow', { y: 50, opacity: 0 });
    gsap.set('.goldline', { scaleX: 0 });
    const tl = gsap.timeline({ scrollTrigger: { trigger: '.story', start: 'top top', end: () => '+=' + innerHeight * 1.6, pin: '.story__pin', scrub: 1, anticipatePin: 1 } });
    tl.to('.story__32', { backgroundSize: '100% 100%', ease: 'none', duration: 1 }, 0)
      .to('.story__32', { yPercent: -8, duration: 1, ease: 'none' }, 0)
      .to('.story__portrait', { clipPath: 'inset(0% 0% 0% 0%)', ease: 'power2.inOut', duration: .55 }, .05)
      .to('.story__portrait img', { scale: 1, ease: 'power2.out', duration: .8 }, .05)
      .to('.story__text .eyebrow', { y: 0, opacity: 1, duration: .15 }, .25)
      .to('.story__text .rv', { y: 0, opacity: 1, duration: .2, stagger: .09 }, .3)
      .to('.goldline', { scaleX: 1, duration: .25, ease: 'power2.inOut' }, .42);
  });
  mm.add('(max-width: 899px)', () => {
    gsap.to('.story__32', { backgroundSize: '100% 100%', ease: 'none', scrollTrigger: { trigger: '.story', start: 'top 80%', end: 'center center', scrub: true } });
    gsap.fromTo('.story__portrait', { clipPath: 'inset(20% 20% 20% 20%)' }, { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: '.story__portrait', start: 'top 95%', end: 'top 35%', scrub: true } });
    gsap.utils.toArray('.story__text .rv, .story__text .eyebrow, .goldline').forEach((el) =>
      gsap.from(el, { y: 40, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 90%' } }));
  });

  /* ---- Section heads ---- */
  gsap.utils.toArray('.section-head').forEach((h) =>
    gsap.from(h.children, { y: 50, opacity: 0, duration: 1.1, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 82%' } }));

  /* ---- Services: staggered reveal + gentle drift ---- */
  gsap.utils.toArray('.svc').forEach((card, i) => {
    gsap.from(card, { y: 90, opacity: 0, duration: 1.3, ease: 'power4.out', delay: (i % 2) * .12, scrollTrigger: { trigger: card, start: 'top 88%' } });
    const img = card.querySelector('.svc__media img');
    if (img) gsap.fromTo(img, { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ---- Gallery: layered parallax (0.3x / 0.6x / 1.0–1.3x) ---- */
  gsap.utils.toArray('.gal').forEach((g) => {
    const s = parseFloat(g.dataset.speed) || 1;
    gsap.from(g, { opacity: 0, y: 70, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: g, start: 'top 92%' } });
    if (isDesktop()) gsap.fromTo(g, { y: (1 - s) * -120 }, { y: (1 - s) * 120, ease: 'none', immediateRender: false, scrollTrigger: { trigger: g, start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo(g.querySelector('img'), { yPercent: -14 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: g, start: 'top bottom', end: 'bottom top', scrub: true } });
  });

  /* ---- Video band ---- */
  gsap.fromTo('.band__media', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.band', start: 'top bottom', end: 'bottom top', scrub: true } });
  gsap.from('.band__title > *', { yPercent: 60, opacity: 0, duration: 1.4, stagger: .14, ease: 'power4.out', scrollTrigger: { trigger: '.band', start: 'top 65%' } });
  gsap.from('.band__sub', { opacity: 0, y: 20, duration: 1.2, delay: .4, scrollTrigger: { trigger: '.band', start: 'top 65%' } });

  /* ---- Visit cards + final ---- */
  gsap.from('.visit__grid > *', { y: 60, opacity: 0, duration: 1.1, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: '.visit__grid', start: 'top 85%' } });
  gsap.from('.final__crest', { rotate: -90, scale: .6, opacity: 0, duration: 1.6, ease: 'power4.out', scrollTrigger: { trigger: '.final', start: 'top 75%' } });
  gsap.from('.final > :not(.final__crest)', { y: 40, opacity: 0, duration: 1.1, stagger: .1, delay: .2, ease: 'power3.out', scrollTrigger: { trigger: '.final', start: 'top 70%' } });

  addEventListener('load', () => ScrollTrigger.refresh());
})();
