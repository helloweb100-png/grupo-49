/* =========================================================
   Grupo 49 Window Films — script.js
   Vanilla JS · sin dependencias. La página se ve completa aunque falle.
   ========================================================= */

// ÚNICA constante del número de WhatsApp (formato internacional sin +). Si queda vacía, se ocultan botón, enlaces y envío.
const WHATSAPP_NUMBER = "527772595019";

(function () {
  'use strict';

  const BASE_MSG = 'Hola, vi su página de Grupo 49 Window Films y quiero cotizar.';
  const root = document.documentElement;
  const body = document.body;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const safe = (fn) => { try { return fn(); } catch (e) { /* una pieza que falla no rompe las demás */ } };

  root.classList.add('js-ok');
  if (!reduced) root.classList.add('sticky-ok');
  const sticky = () => root.classList.contains('sticky-ok');

  /* ---------- WhatsApp ---------- */
  const waUrl = (msg) => 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(msg);
  function setWA(el, msg) {
    el.setAttribute('href', waUrl(msg));
    el.setAttribute('target', '_blank');
    el.setAttribute('rel', 'noopener noreferrer');
  }
  function initWA() {
    if (!WHATSAPP_NUMBER) { root.classList.add('sin-wa'); return; }
    $$('[data-wa]').forEach((a) => {
      let msg = a.getAttribute('data-wa');
      if (!msg && a.dataset.servicio) msg = 'Hola, vi su página de Grupo 49 Window Films y quiero cotizar: ' + a.dataset.servicio + '.';
      setWA(a, msg || BASE_MSG);
    });
    const fl = $('#waFloat');
    if (fl) {
      setTimeout(() => fl.classList.add('show'), 6000);
      setTimeout(() => fl.classList.remove('show'), 13000);
    }
  }

  /* ---------- Cargador ---------- */
  function initLoader() {
    const L = $('#loader');
    const num = $('#ldNum');
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      if (L) L.classList.add('out');
      body.classList.remove('cargando');
      body.classList.add('listo');
      setTimeout(() => { if (L) L.style.display = 'none'; }, 720);
      setTimeout(geoReveal, 300);
    };
    setTimeout(finish, 2000);
    if (!L || !num || reduced) { finish(); return; }
    const t0 = performance.now(), D = 1500;
    (function tick(t) {
      const p = clamp((t - t0) / D, 0, 1);
      num.textContent = String(Math.round(p * 100)).padStart(3, '0');
      if (p < 1) requestAnimationFrame(tick); else finish();
    })(t0);
  }

  /* ---------- Revelado con IntersectionObserver + respaldo por geometría ---------- */
  const rvEls = $$('.rv');
  let io = null;
  function show(el) { el.classList.add('in'); if (io) io.unobserve(el); }
  function geoReveal() {
    const vh = window.innerHeight;
    rvEls.forEach((el) => {
      if (el.classList.contains('in')) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.98 && r.bottom > 0 && r.right > 0 && r.left < window.innerWidth) show(el);
    });
  }
  function initReveal() {
    if (reduced) { rvEls.forEach(show); return; }
    if ('IntersectionObserver' in window) {
      io = new IntersectionObserver((entries) => {
        entries.forEach((e) => { if (e.isIntersecting) show(e.target); });
      }, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
      rvEls.forEach((el) => io.observe(el));
    } else {
      rvEls.forEach(show);
    }
    setTimeout(geoReveal, 2000);
  }

  /* ---------- Rejilla de ventanas del skyline ---------- */
  function initSky() {
    const NS = 'http://www.w3.org/2000/svg';
    $$('svg[data-sky]').forEach((svg) => {
      const g = $('.wins', svg);
      if (!g) return;
      $$('rect.b', svg).forEach((b) => {
        const x = +b.getAttribute('x'), y = +b.getAttribute('y'), w = +b.getAttribute('width'), h = +b.getAttribute('height');
        const cols = Math.max(2, Math.floor(w / 14));
        const rows = Math.floor((h - 18) / 18);
        const stepX = (w - 12) / cols;
        for (let r = 0; r < rows; r++) {
          for (let c = 0; c < cols; c++) {
            if (Math.random() > 0.5) continue;
            const q = document.createElementNS(NS, 'rect');
            q.setAttribute('x', (x + 7 + c * stepX).toFixed(1));
            q.setAttribute('y', (y + 10 + r * 18).toFixed(1));
            q.setAttribute('width', 5);
            q.setAttribute('height', 8);
            q.setAttribute('rx', 1);
            if (Math.random() < 0.35) q.setAttribute('class', 'wd');
            q.style.animationDelay = (-Math.random() * 4).toFixed(2) + 's';
            q.style.animationDuration = (2.4 + Math.random() * 3).toFixed(2) + 's';
            g.appendChild(q);
          }
        }
      });
    });
  }

  /* ---------- Menú móvil ---------- */
  function initMenu() {
    const burger = $('#burger'), menu = $('#menu'), hdr = $('#hdr');
    if (!burger || !menu) return;
    let open = false;
    function set(v) {
      open = v;
      burger.setAttribute('aria-expanded', String(v));
      burger.setAttribute('aria-label', v ? 'Cerrar menú' : 'Abrir menú');
      hdr.classList.toggle('menu-open', v);
      body.style.overflow = v ? 'hidden' : '';
      if (v) { menu.hidden = false; requestAnimationFrame(() => requestAnimationFrame(() => menu.classList.add('open'))); }
      else { menu.classList.remove('open'); setTimeout(() => { if (!open) menu.hidden = true; }, 360); }
    }
    burger.addEventListener('click', () => set(!open));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && open) { set(false); burger.focus(); } });
    window.addEventListener('resize', () => { if (open && window.innerWidth >= 1024) set(false); });
  }

  /* ---------- Riel de secciones ---------- */
  const spyItems = [];
  function initRail() {
    const rail = $('#rail');
    if (!rail) return;
    const defs = [['inicio', 'Inicio'], ['poder', 'Superpoderes'], ['servicios', 'Servicios'], ['simulador', 'Simulador'], ['proceso', 'Proceso'], ['trabajos', 'Trabajos'], ['mas-alla', 'Casa y negocio'], ['detallado', 'Detallado'], ['visita', 'Ubicación'], ['contacto', 'Contacto']];
    defs.forEach(([id, label]) => {
      const sec = document.getElementById(id);
      if (!sec) return;
      const a = document.createElement('a');
      a.href = '#' + id;
      a.setAttribute('aria-label', label);
      const s = document.createElement('span');
      s.textContent = label.toUpperCase();
      a.appendChild(s);
      rail.appendChild(a);
      spyItems.push({ sec, a });
    });
  }
  function updSpy() {
    if (!spyItems.length) return;
    let cur = spyItems[0];
    spyItems.forEach((it) => { if (it.sec.getBoundingClientRect().top <= window.innerHeight * 0.4) cur = it; });
    spyItems.forEach((it) => it.a.classList.toggle('on', it === cur));
  }

  /* ---------- Partículas ---------- */
  function Particles(canvas, opts) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;
    const host = opts.host || canvas.parentElement;
    let w = 0, h = 0, dpr = 1, pts = [], raf = 0, running = false, visible = true;
    const mouse = { x: -999, y: -999 };
    function resize() {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = r.width; h = r.height;
      canvas.width = Math.max(1, w * dpr); canvas.height = Math.max(1, h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = window.innerWidth < 640 ? opts.countMobile : opts.count;
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.18, vy: -(0.1 + Math.random() * 0.32),
        r: 0.8 + Math.random() * 1.6, c: Math.random() < 0.7 ? '77,179,245' : '255,255,255'
      }));
    }
    function draw(move) {
      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        if (move) {
          p.x += p.vx; p.y += p.vy;
          if (p.y < -5) { p.y = h + 5; p.x = Math.random() * w; }
          if (p.x < -5) p.x = w + 5; if (p.x > w + 5) p.x = -5;
        }
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.fillStyle = 'rgba(' + p.c + ',.65)'; ctx.fill();
        if (opts.link) {
          const dx = p.x - mouse.x, dy = p.y - mouse.y, d = Math.hypot(dx, dy);
          if (d < 150) {
            ctx.strokeStyle = 'rgba(77,179,245,' + (0.4 * (1 - d / 150)).toFixed(3) + ')';
            ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
          }
          for (let j = i + 1; j < pts.length; j++) {
            const q = pts[j], d2 = Math.hypot(p.x - q.x, p.y - q.y);
            if (d2 < 80) {
              ctx.strokeStyle = 'rgba(77,179,245,' + (0.16 * (1 - d2 / 80)).toFixed(3) + ')';
              ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
            }
          }
        }
      }
    }
    function loop() { if (!running) return; draw(true); raf = requestAnimationFrame(loop); }
    function start() { if (reduced || running || !visible || document.hidden) return; running = true; raf = requestAnimationFrame(loop); }
    function stop() { running = false; cancelAnimationFrame(raf); }
    resize(); draw(false);
    window.addEventListener('resize', () => { resize(); draw(false); });
    if (opts.link && host) {
      host.addEventListener('pointermove', (e) => { const r = canvas.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; });
      host.addEventListener('pointerleave', () => { mouse.x = mouse.y = -999; });
    }
    if ('IntersectionObserver' in window) {
      new IntersectionObserver((en) => { visible = en[0].isIntersecting; visible ? start() : stop(); }).observe(host || canvas);
    } else start();
    document.addEventListener('visibilitychange', () => { document.hidden ? stop() : start(); });
    start();
    return { start, stop };
  }

  /* ---------- Hero: panel de tinte, inclinación ---------- */
  function initTint() {
    const tint = $('#tint'), knob = $('#knob'), val = $('#tonoVal'), fill = $('#rbarFill'), card = $('#tintCard'), hero = $('#inicio');
    if (!tint) return;
    const PERIOD = 7000;
    let cut = 0.5, dragging = false, manual = false, resumeAt = 0, start = performance.now(), visible = true;
    function set(c) {
      cut = clamp(c, 0, 1);
      tint.style.setProperty('--cut', (cut * 100).toFixed(2) + '%');
      val.textContent = Math.round(70 - 65 * cut) + '%';
      fill.style.width = (cut * 100).toFixed(1) + '%';
    }
    function fromX(x) { const r = tint.getBoundingClientRect(); set((x - r.left) / r.width); }
    function osc(now) { return 0.08 + 0.84 * (0.5 - 0.5 * Math.cos(2 * Math.PI * ((now - start) % PERIOD) / PERIOD)); }
    function release() {
      dragging = false; manual = true; resumeAt = performance.now() + 3000;
    }
    tint.addEventListener('pointerdown', (e) => { dragging = true; manual = true; try { tint.setPointerCapture(e.pointerId); } catch (_) {} fromX(e.clientX); });
    tint.addEventListener('pointermove', (e) => { if (dragging) fromX(e.clientX); });
    tint.addEventListener('pointerup', release);
    tint.addEventListener('pointercancel', release);
    knob.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        e.preventDefault(); manual = true; set(cut + (e.key === 'ArrowRight' ? 0.05 : -0.05)); resumeAt = performance.now() + 3000;
      }
    });
    if (reduced) { set(0.5); } else {
      (function loop(now) {
        if (visible && !document.hidden && !dragging) {
          if (manual && now > resumeAt) {
            const u = clamp((cut - 0.08) / 0.84, 0, 1);
            const theta = Math.acos(1 - 2 * u);
            start = now - (theta / (2 * Math.PI)) * PERIOD;
            manual = false;
          }
          if (!manual) set(osc(now));
        }
        requestAnimationFrame(loop);
      })(performance.now());
      if ('IntersectionObserver' in window) new IntersectionObserver((en) => { visible = en[0].isIntersecting; }).observe(tint);
    }
    set(0.5);

    if (finePointer && card && !reduced) {
      const panel = $('.hero-panel');
      panel.addEventListener('pointermove', (e) => {
        const r = panel.getBoundingClientRect();
        const x = ((e.clientX - r.left) / r.width - 0.5) * 2, y = ((e.clientY - r.top) / r.height - 0.5) * 2;
        card.style.setProperty('--ry', (x * 6).toFixed(2) + 'deg');
        card.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
      });
      panel.addEventListener('pointerleave', () => { card.style.setProperty('--ry', '0deg'); card.style.setProperty('--rx', '0deg'); });
    }
    const cv = $('#heroCanvas');
    if (cv) Particles(cv, { count: 60, countMobile: 28, link: true, host: hero });
  }

  /* ---------- Marquesinas ---------- */
  let lastY = window.scrollY, vel = 0;
  const mqs = $$('.mq').map((m) => ({ el: m, tr: $('.track', m) }));
  function updMarquee() {
    const y = window.scrollY, dy = y - lastY; lastY = y;
    vel = vel * 0.86 + dy * 0.14;
    if (Math.abs(vel) < 0.02) vel = 0;
    const sk = clamp(vel * 0.35, -6, 6);
    const rate = 1 + Math.min(Math.abs(vel) * 0.18, 4);
    mqs.forEach((m) => {
      m.el.style.setProperty('--sk', sk.toFixed(2) + 'deg');
      if (m.tr && m.tr.getAnimations) { const a = m.tr.getAnimations()[0]; if (a && a.updatePlaybackRate) a.updatePlaybackRate(rate); }
    });
    return vel !== 0;
  }

  /* ---------- S3 historia anclada ---------- */
  function updStory() {
    if (!sticky()) return;
    const sec = $('#poder'), scene = $('#scene');
    if (!sec) return;
    const r = sec.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight), 0, 1);
    const beat = p < 0.34 ? 1 : p < 0.67 ? 2 : 3;
    if (sec.dataset.beat != beat) {
      sec.dataset.beat = beat;
      scene.setAttribute('data-beat', beat);
      $$('.beat', sec).forEach((b) => b.classList.toggle('is-on', +b.dataset.b === beat));
      $('#storyNum').textContent = '0' + beat + ' / 03';
    }
    $('#storyBar').style.transform = 'scaleX(' + p.toFixed(3) + ')';
  }

  /* ---------- S6 proceso ---------- */
  const proc = { sec: null, track: null, fill: null, dist: 0, horiz: false };
  function sizeProc() {
    if (!proc.sec) return;
    proc.horiz = sticky() && window.innerWidth >= 1024;
    if (proc.horiz) {
      proc.track.style.transform = '';
      proc.dist = Math.max(0, proc.track.scrollWidth - window.innerWidth + 20);
      proc.sec.style.height = (window.innerHeight + proc.dist) + 'px';
    } else {
      proc.sec.style.height = ''; proc.track.style.transform = '';
    }
  }
  function updProc() {
    if (!proc.sec) return;
    const r = proc.sec.getBoundingClientRect();
    if (proc.horiz) {
      const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight), 0, 1);
      proc.track.style.transform = 'translate3d(' + (-p * proc.dist).toFixed(1) + 'px,0,0)';
      proc.fill.style.transform = 'scaleX(' + p.toFixed(3) + ')';
      if (r.top < window.innerHeight) $$('.step', proc.track).forEach(show);
    } else {
      const tr = proc.track.getBoundingClientRect();
      proc.track.style.setProperty('--prog', clamp((window.innerHeight * 0.65 - tr.top) / tr.height, 0, 1).toFixed(3));
    }
  }
  function initProc() {
    proc.sec = $('#proceso'); proc.track = $('#procTrack'); proc.fill = $('#procFill');
    sizeProc();
    window.addEventListener('resize', () => { sizeProc(); schedule(); });
    window.addEventListener('load', () => { sizeProc(); schedule(); });
  }

  /* ---------- S7 imagen que se abre ---------- */
  function updZoom() {
    if (!sticky()) return;
    const z = $('#zoom'), fig = $('#zoomFig'), title = $('#zoomTitle'), hint = $('#zoomHint');
    if (!z) return;
    const r = z.getBoundingClientRect();
    const p = clamp(-r.top / Math.max(1, r.height - window.innerHeight), 0, 1);
    const q = clamp(p / 0.72, 0, 1);
    const e = 1 - Math.pow(1 - q, 3);
    const s0 = window.innerWidth < 640 ? 0.62 : 0.38;
    const s = s0 + (1 - s0) * e;
    fig.style.transform = 'scale(' + s.toFixed(4) + ')';
    fig.style.borderRadius = ((36 * (1 - e)) / s).toFixed(1) + 'px';
    const t = clamp((p - 0.4) / 0.3, 0, 1);
    title.style.opacity = t.toFixed(3);
    title.style.transform = 'translateY(' + ((1 - t) * 20).toFixed(1) + 'px)';
    hint.style.opacity = (1 - clamp(p / 0.15, 0, 1)).toFixed(3);
  }

  /* ---------- Parallax ---------- */
  function updParallax() {
    const y = window.scrollY, vh = window.innerHeight;
    const big = $('#big49');
    if (big && y < vh * 1.5) big.style.setProperty('--py', (y * 0.18).toFixed(1) + 'px');
    const dp = $('#detPhoto');
    if (dp) {
      const r = dp.getBoundingClientRect();
      if (r.bottom > -100 && r.top < vh + 100) {
        const p = clamp((r.top + r.height / 2 - vh / 2) / (vh / 2 + r.height / 2), -1, 1);
        dp.style.setProperty('--par', (p * -0.08 * r.height).toFixed(1) + 'px');
      }
    }
    const f = $('.foot');
    if (f) {
      const r = f.getBoundingClientRect();
      if (r.top < vh * 1.5) f.querySelector('.foot-49').style.setProperty('--fy', clamp((vh - r.top) * -0.06, -70, 0).toFixed(1) + 'px');
    }
  }

  /* ---------- Un solo manejador de scroll ---------- */
  let ticking = false;
  const hdr = $('#hdr'), prog = $('#progress');
  function frame() {
    ticking = false;
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (prog) prog.style.transform = 'scaleX(' + (max > 0 ? clamp(y / max, 0, 1) : 0).toFixed(4) + ')';
    if (hdr) hdr.classList.toggle('scrolled', y > 80);
    safe(updSpy); safe(updStory); safe(updProc); safe(updZoom); safe(updParallax); safe(geoReveal);
    if (safe(updMarquee) || vel !== 0) schedule();
  }
  function schedule() { if (!ticking) { ticking = true; requestAnimationFrame(frame); } }

  /* ---------- Tarjetas del bento: brillo y 3D ---------- */
  function initCards() {
    if (!finePointer) return;
    $$('.cin').forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        c.style.setProperty('--mx', x + 'px'); c.style.setProperty('--my', y + 'px');
        if (!reduced) {
          c.style.setProperty('--ry', (((x / r.width) - 0.5) * 10).toFixed(2) + 'deg');
          c.style.setProperty('--rx', (((y / r.height) - 0.5) * -10).toFixed(2) + 'deg');
        }
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); });
    });
  }

  /* ---------- Botones magnéticos ---------- */
  function initMagnetic() {
    if (!finePointer || reduced) return;
    $$('.magnetic').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.18, dy = (e.clientY - (r.top + r.height / 2)) * 0.28;
        b.style.translate = dx.toFixed(1) + 'px ' + dy.toFixed(1) + 'px';
      });
      b.addEventListener('pointerleave', () => { b.style.translate = ''; });
    });
  }

  /* ---------- Simulador de privacidad ---------- */
  function initSim() {
    const car = $('#car'), range = $('#simRange'), out = $('#simVal'), cta = $('#simCta'), stage = $('#simStage');
    if (!car || !range) return;
    const tones = [
      { v: 50, t: 0.18, s: 1, n: 'Claro 50 %' }, { v: 35, t: 0.42, s: 0.55, n: 'Medio 35 %' },
      { v: 20, t: 0.70, s: 0.15, n: 'Oscuro 20 %' }, { v: 5, t: 0.94, s: 0, n: 'Ultra 5 %' }
    ];
    const btns = $$('.tone');
    let touched = false;
    function setTone(i) {
      const o = tones[i];
      car.style.setProperty('--tint', o.t); car.style.setProperty('--sil', o.s);
      out.textContent = o.v + ' %'; range.value = i;
      btns.forEach((b) => { const on = +b.dataset.t === i; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
      if (cta && WHATSAPP_NUMBER) setWA(cta, 'Hola, vi su página de Grupo 49 Window Films y quiero este tono en mi auto: ' + o.n + '.');
    }
    range.addEventListener('input', () => { touched = true; setTone(+range.value); });
    btns.forEach((b) => b.addEventListener('click', () => { touched = true; setTone(+b.dataset.t); }));
    setTone(0);
    if (reduced || !('IntersectionObserver' in window)) return;
    const o = new IntersectionObserver((en) => {
      if (!en[0].isIntersecting) return;
      o.disconnect();
      let i = 0;
      const t = setInterval(() => { if (touched || i >= 3) { clearInterval(t); return; } i++; setTone(i); }, 750);
    }, { threshold: 0.4 });
    o.observe(stage);
  }

  /* ---------- Galería: lightbox ---------- */
  function initLightbox() {
    const lb = $('#lb'), img = $('#lbImg'), cap = $('#lbCap');
    const tiles = $$('.tile');
    if (!lb || !tiles.length) return;
    const items = tiles.map((t) => { const im = $('img', t); return { src: im.getAttribute('src'), alt: im.alt }; });
    let idx = 0, opener = null;
    function showAt(i) {
      idx = (i + items.length) % items.length;
      img.src = items[idx].src; img.alt = items[idx].alt;
      cap.textContent = (idx + 1) + ' / ' + items.length + ' · ' + items[idx].alt.toUpperCase();
    }
    tiles.forEach((t, i) => t.addEventListener('click', () => {
      opener = t; showAt(i);
      if (lb.showModal) lb.showModal(); else lb.setAttribute('open', '');
    }));
    $('#lbX').addEventListener('click', () => lb.close());
    $('#lbP').addEventListener('click', () => showAt(idx - 1));
    $('#lbN').addEventListener('click', () => showAt(idx + 1));
    lb.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') showAt(idx - 1);
      if (e.key === 'ArrowRight') showAt(idx + 1);
    });
    lb.addEventListener('click', (e) => { if (e.target === lb) lb.close(); });
    lb.addEventListener('close', () => { if (opener) opener.focus(); });
    let sx = null;
    lb.addEventListener('pointerdown', (e) => { sx = e.clientX; });
    lb.addEventListener('pointerup', (e) => {
      if (sx === null) return;
      const dx = e.clientX - sx; sx = null;
      if (Math.abs(dx) > 50) showAt(idx + (dx < 0 ? 1 : -1));
    });
  }

  /* ---------- Abierto / cerrado ---------- */
  function initOpen() {
    const el = $('#openBadge');
    if (!el) return;
    function calc() {
      let day = '', hour = 0;
      try {
        const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Mexico_City', weekday: 'short', hour: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
        parts.forEach((p) => { if (p.type === 'weekday') day = p.value; if (p.type === 'hour') hour = parseInt(p.value, 10) % 24; });
      } catch (_) { const d = new Date(); day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d.getDay()]; hour = d.getHours(); }
      const open = day !== 'Sun' && hour >= 9 && hour < 19;
      el.dataset.state = open ? 'open' : 'closed';
      el.textContent = open ? 'ABIERTO AHORA' : 'CERRADO AHORA';
    }
    calc(); setInterval(calc, 60000);
  }

  /* ---------- Formulario → WhatsApp ---------- */
  function initForm() {
    const form = $('#form');
    if (!form) return;
    const nombre = $('#fNombre'), serv = $('#fServ'), auto = $('#fAuto'), msg = $('#fMsg');
    const eN = $('#eNombre'), eS = $('#eServ'), note = $('#formNote');
    function bad(input, el, text) { el.textContent = text; input.classList.add('bad'); input.setAttribute('aria-invalid', 'true'); }
    function ok(input, el) { el.textContent = ''; input.classList.remove('bad'); input.removeAttribute('aria-invalid'); }
    [nombre, serv].forEach((i) => i.addEventListener('input', () => ok(i, i === nombre ? eN : eS)));
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let first = null;
      if (nombre.value.trim().length < 2) { bad(nombre, eN, 'Escribe tu nombre para saber con quién hablamos.'); first = first || nombre; } else ok(nombre, eN);
      if (!serv.value) { bad(serv, eS, 'Elige qué quieres proteger.'); first = first || serv; } else ok(serv, eS);
      if (first) { first.focus(); note.textContent = ''; return; }
      if (!WHATSAPP_NUMBER) { note.textContent = 'El envío por WhatsApp no está disponible por ahora.'; return; }
      let t = 'Hola, soy ' + nombre.value.trim() + '. Vi su página de Grupo 49 Window Films y quiero cotizar: ' + serv.value + '.';
      if (auto.value.trim()) t += ' Es para: ' + auto.value.trim() + '.';
      if (msg.value.trim()) t += ' ' + msg.value.trim();
      note.textContent = 'Abriendo WhatsApp…';
      const w = window.open(waUrl(t), '_blank', 'noopener');
      if (!w) window.location.href = waUrl(t);
    });
  }

  /* ---------- Arranque ---------- */
  safe(initWA);
  safe(initSky);
  safe(initReveal);
  safe(initRail);
  safe(initMenu);
  safe(initTint);
  safe(initCards);
  safe(initMagnetic);
  safe(initSim);
  safe(initLightbox);
  safe(initOpen);
  safe(initForm);
  safe(initProc);
  safe(() => { const cv = $('#conCanvas'); if (cv) Particles(cv, { count: 34, countMobile: 16, link: false, host: $('#contacto') }); });
  safe(initLoader);

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', () => { schedule(); setTimeout(geoReveal, 100); });
  window.addEventListener('load', () => { schedule(); geoReveal(); });
  schedule();
})();
