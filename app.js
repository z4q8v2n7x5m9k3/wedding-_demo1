/* Shikhar & Mokshi — wedding invitation. Flow follows the Figma prototype; motion layer added on top. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const body = document.body;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const wait = ms => new Promise(r => setTimeout(r, ms));

  // ---------- config ----------
  const WEDDING = new Date('2027-03-01T21:30:00+05:30'); // Hasthmilap · 1 Mar 2027 · 09:30 PM IST
  const MAP_URL = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent('Bhavanta Resort, Navsari, Gujarat 394350');
  const NAV_TO = { '53-102': 'ladke', '79-20': 'ladki', '3-201': 'side' }; // Figma frame -> screen/page
  const COUNTDOWN = [['53-161', '53-166', '53-167', '53-168'], ['79-37', '79-42', '79-43', '79-44']];
  const GOLDS = ['#d3a352', '#f0c77a', '#865b13', '#fff1c1', '#b8862f', '#ab2626'];

  // ---------- wiring the prototype left implicit ----------
  const wire = (k, attr, val) => $$(`[data-k="${k}"]`).forEach(el => el.setAttribute(attr, val));
  wire('3-35', 'data-go', 'ladke'); wire('3-38', 'data-go', 'ladki');     // desktop side buttons
  wire('3-223', 'data-go', 'ladke'); wire('3-227', 'data-go', 'ladki');   // mobile side buttons
  wire('79-147', 'data-nav', '3-201');                                    // monogram -> back (as on Ladke page)
  wire('53-458', 'data-href', MAP_URL); wire('79-180', 'data-href', MAP_URL);
  $$('[data-href="MAP"]').forEach(el => el.setAttribute('data-href', MAP_URL));
  $$('[data-go] > .n:first-child, [data-href] > .n:first-child').forEach(el => el.classList.add('btn-shine'));
  const addCls = (keys, c) => keys.forEach(k => $$(`[data-k="${k}"]`).forEach(e => e.classList.add(c)));
  addCls(['3-35', '3-38', '3-223', '3-227', '53-458', '79-180', '53-209', '79-144'], 'pbtn');
  addCls(['53-157', '53-158', '53-159', '53-160', '79-33', '79-34', '79-35', '79-36'], 'cd-box');
  addCls(COUNTDOWN.flat(), 'cd-num');
  addCls(['53-162', '53-163', '53-164', '53-165', '79-38', '79-39', '79-40', '79-41'], 'cd-lbl');
  $$('[data-k="3-21"],[data-k="3-200"]').forEach(el => el.classList.add('breath'));     // "tap to open"
  $$('[data-k="3-232"]').forEach(el => el.classList.add('env-sway'));                   // envelope sways left-right
  $$('[data-k="53-155"],[data-k="79-31"],[data-k="3-53"]').forEach(el => el.classList.add('flare')); // countdown sparkles

  // ---------- responsive scaling ----------
  const isMobile = () => matchMedia('(max-width: 760px), (max-aspect-ratio: 1/1)').matches;
  let S = 1;
  function layout() {
    const m = isMobile();
    body.classList.toggle('is-m', m);
    body.classList.toggle('is-d', !m);
    const vw = document.documentElement.clientWidth, vh = innerHeight;
    $$('.screen .stage').forEach(st => {
      const w = +st.dataset.w, h = +st.dataset.h, s = Math.min(vw / w, vh / h);
      st.style.transform = `translate(${(vw - w * s) / 2}px,${(vh - h * s) / 2}px) scale(${s})`;
    });
    const col = m ? Math.min(vw, 620) : Math.min(Math.max(vw * 0.4, 460), 600);
    S = col / 499;
    document.documentElement.style.setProperty('--s', S);
    const x = (vw - 499 * S) / 2;
    $$('.page').forEach(p => {
      const st = $('.stage', p);
      st.style.transform = `translateX(${x}px) scale(${S})`;
      p.style.height = (+st.dataset.h * S) + 'px';
      $('.navstage', p).style.transform = `translateX(${x}px) scale(${S})`;
      p.style.setProperty('--navx', x + 'px'); p.style.setProperty('--navw', 499 * S + 'px');
    });
    $$('.scratch').forEach(sizeScratch);
    // the live map sits outside the scaled stage (Google Maps mis-renders inside CSS transforms)
    $$('.page').forEach(p => {
      const f = p._map; if (!f) return;
      const card = $('[data-x="map"]', p), y = designTop(card);
      Object.assign(f.style, { left: x + (44 + 4) * S + 'px', top: (y + 4) * S + 'px', width: 403 * S + 'px', height: (262 - 8 - 38) * S + 'px' });
    });
    spy();
  }
  $$('.page').forEach(p => {
    const fr = $('.mapcard iframe', p); if (!fr) return;
    fr.classList.add('mapframe'); p.appendChild(fr); p._map = fr;
  });
  addEventListener('resize', layout);

  // design-space position of a node inside its stage (unaffected by animations)
  function designTop(el) {
    let y = 0, n = el;
    while (n && !n.classList.contains('stage')) {
      const m = new DOMMatrixReadOnly(n.style.transform || 'none');
      y += (parseFloat(n.style.top) || 0) + m.f;
      n = n.parentElement;
    }
    return y;
  }

  // ---------- text fit: text is set a little larger than in Figma; shrink any line that would spill out ----------
  function fitText(root) {
    $$('.tl', root).forEach(tl => {
      if (tl._fit) return;
      const node = tl.parentElement, W = node.offsetWidth;
      const spans = $$(':scope > span', tl);
      if (!W || !spans.length) return;
      const cw = spans.reduce((a, s) => a + s.offsetWidth, 0);
      if (!cw) return;
      tl._fit = true;
      if (cw <= W * 1.005) return;
      const a = getComputedStyle(tl).textAlign;
      const ox = a === 'center' ? '50%' : (a === 'right' || a === 'end') ? 2 * W + 'px' : W + 'px';
      tl.style.transformOrigin = ox + ' 60%';
      tl.style.transform = `scale(${(W / cw).toFixed(4)})`;
    });
  }

  // ---------- screens & pages ----------
  function order(stage) {
    [...stage.children].filter(c => c.classList.contains('n'))
      .sort((a, b) => designTop(a) - designTop(b))
      .forEach((c, i) => c.style.setProperty('--i', i));
  }
  $$('.screen .stage').forEach(order);

  function show(id) {
    $$('.screen').forEach(s => {
      const on = s.id === id;
      if (s.classList.contains('active') && !on) { s.classList.add('leaving'); setTimeout(() => s.classList.remove('leaving'), 1000); }
      s.classList.toggle('active', on);
      if (on) s.classList.remove('opening', 'leaving');
    });
    $$('.page').forEach(p => p.classList.remove('active'));
    if (id === 'envelope') { clearTimeout(envTimer); envTimer = setTimeout(openEnvelope, 1900); }
    body.classList.add('on-intro');
    body.classList.remove('on-page');
    layout();
  }

  function openPage(pid) {
    const page = $(`.page[data-page="${pid}"]`);
    $$('.page').forEach(p => p.classList.toggle('active', p === page));
    body.classList.remove('on-intro');
    body.classList.add('on-page');
    scrollTo(0, 0);
    layout();
    preparePage(page);
    fitText(page);
    page.classList.remove('entering'); void page.offsetWidth; page.classList.add('entering');
    if (!page._petals) { page._petals = true; setTimeout(petals, 700); }
    $$('.screen.active').forEach(s => { s.classList.add('leaving'); s.classList.remove('active'); setTimeout(() => s.classList.remove('leaving'), 1000); });
    history.pushState({ pid }, '', '#' + pid);
    spy();
  }
  addEventListener('popstate', () => show('side'));

  // hero (first screen) animates on entry; everything else reveals on scroll
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); io.unobserve(e.target);
    if (e.target.dataset.x === 'end') celebrate();
    if (e.target.dataset.x === 'map') loadMap(e.target.closest('.page'));
  }), { rootMargin: '0px 0px -10% 0px', threshold: 0.08 }) : null;
  function loadMap(page) {
    const f = page && page._map; if (!f || f.src) return;
    layout(); f.src = f.dataset.src;
    f.addEventListener('load', () => f.classList.add('in'), { once: true });
    setTimeout(() => f.classList.add('in'), 2500);
  }
  function preparePage(page) {
    if (page._prepared) return; page._prepared = true;
    const st = $('.stage', page);
    const kids = [...st.children].filter(c => c.classList.contains('n')).map(c => [c, designTop(c)]).sort((a, b) => a[1] - b[1]);
    let i = 0;
    kids.forEach(([c, y]) => {
      if (y < 1250 && !c.classList.contains('rv')) { c.classList.add('hero'); c.style.setProperty('--i', i++); return; }
      c.classList.add('rv');
      const sub = [...c.children].filter(x => x.classList.contains('n'));
      if (sub.length > 1 && c.offsetHeight > 180 && !c.classList.contains('inst')) {
        c.classList.add('stag');
        sub.map(x => [x, designTop(x)]).sort((a, b) => a[1] - b[1]).forEach(([x], j) => x.style.setProperty('--j', j));
      }
      if (io && !reduce) io.observe(c); else { c.classList.add('in'); if (c.dataset.x === 'map') setTimeout(() => loadMap(page), 50); }
    });
    // nav sections for scroll-spy
    page._spy = $$('.navstage [data-scroll]', page).map(item => {
      const t = $(`.stage [data-k="${item.dataset.scroll}"]`, page);
      return { item, y: t ? (designTop(t) < 700 ? 0 : designTop(t)) : 0 };
    }).sort((a, b) => a.y - b.y);
  }

  // ---------- smooth scrolling (own easing so it behaves the same everywhere) ----------
  let scrollAnim = 0;
  function smoothTo(y) {
    const start = scrollY, d = y - start, dur = Math.min(1400, 500 + Math.abs(d) * 0.12), t0 = performance.now();
    const id = ++scrollAnim;
    const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const step = now => {
      if (id !== scrollAnim) return;
      const t = Math.min(1, (now - t0) / dur);
      scrollTo(0, start + d * ease(t));
      if (t < 1) requestAnimationFrame(step);
    };
    if (reduce) scrollTo(0, y); else requestAnimationFrame(step);
  }
  ['wheel', 'touchstart', 'keydown'].forEach(ev => addEventListener(ev, () => { scrollAnim++; }, { passive: true }));
  function scrollToNode(k) {
    const page = $('.page.active'); if (!page) return;
    const el = $(`.stage [data-k="${k}"]`, page); if (!el) return;
    const dy = designTop(el);
    const y = dy < 700 ? 0 : page.offsetTop + dy * S - 70 * S;
    smoothTo(Math.max(0, Math.min(y, document.documentElement.scrollHeight - innerHeight)));
  }

  // ---------- nav scroll-spy ----------
  function spy() {
    const page = $('.page.active'); if (!page || !page._spy) return;
    const pos = (scrollY + innerHeight * 0.38) / S;
    let cur = page._spy[0];
    page._spy.forEach(s => { if (s.y - 40 <= pos) cur = s; });
    if (scrollY + innerHeight >= document.documentElement.scrollHeight - 4) cur = page._spy.reduce((a, b) => (a.y > b.y ? a : b));
    page._spy.forEach(s => s.item.classList.toggle('act', s === cur));
    const pill = $('.navpill', page), it = cur.item;
    const l = parseFloat(it.style.left) || 0, w = parseFloat(it.style.width) || 40;
    pill.style.left = (l + w / 2 - 34) + 'px'; pill.classList.add('on');
  }
  addEventListener('scroll', () => requestAnimationFrame(spy), { passive: true });

  // ---------- clicks ----------
  document.addEventListener('click', e => {
    if (body.classList.contains('is-loading')) return;
    const t = e.target;
    const el = t.closest('[data-go],[data-href],[data-scroll],[data-nav],[data-swap]');
    if (el && el.dataset.go) return openPage(el.dataset.go);
    if (el && el.dataset.href) { e.preventDefault(); return void open(el.dataset.href, '_blank', 'noopener'); }
    if (el && el.dataset.scroll) return scrollToNode(el.dataset.scroll);
    if (el && el.dataset.nav) {
      const to = NAV_TO[el.dataset.nav];
      if (to === 'side') { history.pushState(null, '', location.pathname); return show('side'); }
      if (to) return openPage(to);
    }
    if (el && el.dataset.swap && !el.closest('.scratch')) return swap(el.closest('.inst'), el.dataset.swap);
    const scr = t.closest('.screen');
    if (scr && scr.id === 'intro') return show(isMobile() ? 'envelope' : 'side');
    if (scr && scr.id === 'envelope') return openEnvelope();
  });
  // the red envelope opens by itself (a tap just skips the wait)
  let envTimer = 0;
  function openEnvelope() {
    const scr = $('#envelope');
    clearTimeout(envTimer);
    if (!scr.classList.contains('active') || scr.classList.contains('opening')) return;
    scr.classList.add('opening');
    setTimeout(() => show('side'), 750);
  }
  function flash() { const f = $('.flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }

  // ---------- component variants ----------
  const variants = inst => $$(':scope > .variant', inst);
  function setVariant(inst, from, to) {
    variants(inst).forEach(v => v.classList.remove('was'));
    if (from) { from.classList.remove('on'); from.classList.add('was'); setTimeout(() => from.classList.remove('was'), 700); }
    to.classList.add('on');
    fitText(to);
  }
  function swap(inst, targetK) {
    if (!inst || inst._busy) return;
    const from = $(':scope > .variant.on', inst);
    const to = $(`:scope > .variant[data-k="${targetK}"]`, inst);
    if (!to || to === from) return;
    inst._busy = true; setTimeout(() => { inst._busy = false; }, 650);
    const vs = variants(inst), dir = vs.indexOf(to) > vs.indexOf(from) ? 1 : -1;

    if (from && $('.gate', from)) { // wardrobe: open the gate, walk through
      const g = $('.gate', from);
      g.classList.add('opening'); openDoors(g);
      inst._busy = true;
      return void setTimeout(() => {
        anim(from, [{ opacity: 1, scale: '1' }, { opacity: 0, scale: '1.08' }], 450);
        setVariant(inst, from, to);
        anim(to, [{ opacity: 0, scale: '.9', filter: 'blur(4px)' }, { opacity: 1, scale: '1', filter: 'blur(0)' }], 850);
        setTimeout(() => { g.classList.remove('opening'); closeDoors(g); inst._busy = false; }, 800);
      }, 1350);
    }
    if (inst.classList.contains('pbook')) return flipBook(inst, from, to);
    if ($('.gate', to)) { // back to the closed gate
      setVariant(inst, from, to);
      return anim(to, [{ opacity: 0 }, { opacity: 1 }], 500);
    }
    // dress codes: slide in the direction of travel
    setVariant(inst, from, to);
    anim(to, [{ opacity: 0, translate: `${60 * dir}px 0`, rotate: `y ${-14 * dir}deg` }, { opacity: 1, translate: '0 0', rotate: 'y 0deg' }], 650);
    if (from) anim(from, [{ opacity: 1, translate: '0 0' }, { opacity: 0, translate: `${-60 * dir}px 0` }], 500);
  }
  function anim(el, kf, dur) { if (reduce || !el.animate) return; el.animate(kf, { duration: dur, easing: 'cubic-bezier(.2,.8,.2,1)' }); }

  // wardrobe gate: two door panels swing open in 3D
  $$('[data-k="3-242"]').forEach(g => {
    g.classList.add('gate');
    const light = document.createElement('div'); light.className = 'gate-light'; g.prepend(light);
  });
  $$('[data-k="3-243"],[data-k="3-244"]').forEach(d => { d.classList.add('door-panel'); d.dataset.t0 = d.style.transform || ''; });
  $$('[data-k="3-246"],[data-k="3-247"]').forEach(d => d.classList.add('door-knob'));
  function openDoors(g) {
    $$('.door-panel', g).forEach(d => {
      const right = d.dataset.k === '3-244';
      d.style.transformOrigin = right ? `${d.offsetWidth}px 0` : '0 0';
      d.style.transform = `${d.dataset.t0} rotateY(${right ? 108 : -108}deg)`;
    });
    $$('.door-knob', g).forEach(d => { d.style.opacity = 0; });
  }
  function closeDoors(g) {
    $$('.door-panel', g).forEach(d => { d.style.transition = 'none'; d.style.transform = d.dataset.t0; void d.offsetWidth; d.style.transition = ''; });
    $$('.door-knob', g).forEach(d => { d.style.opacity = ''; });
  }
  // "next" arrows nudge; swipe left/right on dress-code cards
  $$('.inst').forEach(inst => {
    if (!$(':scope > .variant[data-k="3-241"]', inst)) return;
    variants(inst).forEach(v => {
      const arrows = $$('[data-swap]', v).filter(a => a !== v).sort((a, b) => (parseFloat(a.style.left) || 0) - (parseFloat(b.style.left) || 0));
      if (arrows.length === 2) { v._prev = arrows[0]; v._next = arrows[1]; arrows[1].classList.add('arrow-hint'); }
      else if (arrows.length === 1 && v.dataset.k !== '3-241') v._prev = arrows[0];
    });
    swipe(inst, dir => { const v = $(':scope > .variant.on', inst); const a = dir > 0 ? v._next : v._prev; if (a) swap(inst, a.dataset.swap); });
  });
  function swipe(el, cb) {
    let x0 = null, y0 = 0;
    el.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
    el.addEventListener('touchend', e => {
      if (x0 == null) return;
      const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) cb(dx < 0 ? 1 : -1);
    });
  }

  // photo book: pages flip onto the cover
  $$('.inst').forEach(inst => { if ($(':scope > .variant[data-k="3-285"]', inst)) inst.classList.add('pbook'); });
  function flipBook(inst, from, to) {
    const top = v => { const k = $$(':scope > .n', v); return k.length > 1 ? k[k.length - 1] : null; };
    const pin = top(to), pout = from && top(from);
    if (pin) {
      setVariant(inst, from, to);
      anim(pin, [{ rotate: 'y -120deg', opacity: .3, filter: 'brightness(.7)' }, { rotate: 'y 0deg', opacity: 1, filter: 'brightness(1)' }], 750);
    } else if (pout) {
      anim(pout, [{ rotate: 'y 0deg', opacity: 1 }, { rotate: 'y -120deg', opacity: 0 }], 650);
      setTimeout(() => setVariant(inst, from, to), 600);
    } else setVariant(inst, from, to);
  }

  // ---------- scratch to reveal ----------
  $$('.inst').forEach(inst => {
    const front = $(':scope > .variant[data-k="3-236"]', inst), back = $(':scope > .variant[data-k="3-238"]', inst);
    if (!front) return;
    inst.classList.add('scratch');
    front.classList.remove('on'); back.classList.add('on');
    const c = document.createElement('canvas');
    c.className = 'scratch-canvas';
    c.setAttribute('role', 'button');
    c.setAttribute('aria-label', 'Scratch to reveal the wedding date');
    inst.appendChild(c);
    inst._scratch = { c, back, done: false, moved: 0 };
    let drawing = false, last = null;
    const pt = e => { const r = c.getBoundingClientRect(); return [(e.clientX - r.left) * c.width / r.width, (e.clientY - r.top) * c.height / r.height]; };
    c.addEventListener('pointerdown', e => { drawing = true; last = pt(e); inst._scratch.moved = 0; c.setPointerCapture(e.pointerId); scratchAt(inst, last, last); });
    c.addEventListener('pointermove', e => {
      if (!drawing) return; const p = pt(e);
      inst._scratch.moved += Math.hypot(p[0] - last[0], p[1] - last[1]); scratchAt(inst, last, p); last = p;
      if (inst._scratch.moved > 40 && cleared(inst) > 0.5) { drawing = false; reveal(inst); }
    });
    const end = () => { if (!drawing) return; drawing = false; if (inst._scratch.moved < 6 || cleared(inst) > 0.4) reveal(inst); };
    c.addEventListener('pointerup', end); c.addEventListener('pointercancel', end);
  });
  function sizeScratch(inst) {
    const X = inst._scratch; if (!X || X.done) return;
    const r = inst.getBoundingClientRect(); if (!r.width) return;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    X.c.width = Math.round(r.width * dpr); X.c.height = Math.round(r.height * dpr);
    const g = X.c.getContext('2d'), W = X.c.width, H = X.c.height, k = W / 294;
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H);
    const grd = g.createLinearGradient(0, 0, W, H); grd.addColorStop(0, '#b52d2d'); grd.addColorStop(1, '#9c2020');
    g.fillStyle = grd; g.beginPath(); g.roundRect ? g.roundRect(0, 0, W, H, 12 * k) : g.rect(0, 0, W, H); g.fill();
    g.fillStyle = '#e9dc76'; g.font = `800 ${26 * k}px "Abhaya Libre", serif`;
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('Scratch To Reveal', W / 2, H / 2 + k);
  }
  function scratchAt(inst, a, b) {
    const g = inst._scratch.c.getContext('2d'), k = inst._scratch.c.width / 294;
    g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = 34 * k;
    g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo(b[0] + .1, b[1]); g.stroke();
  }
  function cleared(inst) {
    const c = inst._scratch.c, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data;
    let n = 0, t = 0; for (let i = 3; i < d.length; i += 64) { t++; if (d[i] < 40) n++; }
    return n / t;
  }
  function reveal(inst) {
    const X = inst._scratch; if (X.done) return;
    X.done = true; X.c.classList.add('gone'); X.back.classList.add('pop');
    const w = inst.offsetWidth, h = inst.offsetHeight;
    for (let i = 0; i < 18; i++) {
      const s = document.createElement('i'); s.className = 'spark';
      s.style.background = GOLDS[i % GOLDS.length]; s.style.left = w / 2 + 'px'; s.style.top = h / 2 + 'px';
      inst.appendChild(s);
      const a = Math.random() * Math.PI * 2, r = 40 + Math.random() * 70;
      s.animate([{ transform: 'translate(-50%,-50%) scale(1)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * r - 5}px,${Math.sin(a) * r * .7 - 5}px) rotate(${Math.random() * 540}deg) scale(.4)`, opacity: 0 }],
        { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'forwards' }).onfinish = () => s.remove();
    }
  }

  // ---------- live countdown ----------
  let lastV = [];
  function tick() {
    const d = Math.max(0, WEDDING - Date.now()) / 1000;
    const v = [Math.floor(d / 86400), Math.floor(d % 86400 / 3600), Math.floor(d % 3600 / 60), Math.floor(d % 60)];
    COUNTDOWN.forEach(keys => keys.forEach((k, i) => $$(`[data-k="${k}"] .tl span`).forEach(sp => {
      const txt = String(v[i]).padStart(2, '0');
      if (sp.textContent !== txt) {
        sp.textContent = txt;
        if (lastV.length) { sp.classList.remove('digit-tick'); void sp.offsetWidth; sp.classList.add('digit-tick'); }
      }
    })));
    lastV = v;
  }
  $$('.digit-tick').forEach(x => x.classList.remove('digit-tick'));
  COUNTDOWN.flat().forEach(k => $$(`[data-k="${k}"] .tl span`).forEach(sp => { sp.style.display = 'inline-block'; }));
  tick(); setInterval(tick, 1000);

  // ---------- flower petals drifting down on the first visit ----------
  const PETAL = [['#f6a6b8', '#e0607e'], ['#ffd3dd', '#f08aa4'], ['#ffcf6b', '#f29b1d'], ['#ffe3a3', '#e9b043'], ['#f7b2c4', '#c94369']];
  function petals() {
    if (reduce) return;
    const box = document.createElement('div'); box.className = 'petals'; document.body.appendChild(box);
    const W = innerWidth, n = W < 700 ? 26 : 40;
    for (let i = 0; i < n; i++) {
      const p = document.createElement('i'), c = PETAL[i % PETAL.length], sz = 9 + Math.random() * 10;
      p.style.cssText = `left:${Math.random() * W}px;width:${sz}px;height:${sz * (0.8 + Math.random() * 0.5)}px;` +
        `background:radial-gradient(circle at 30% 30%,${c[0]},${c[1]});--d:${6 + Math.random() * 4}s;--dl:${Math.random() * 3.2}s;` +
        `--sx:${(Math.random() * 50 + 20) * (Math.random() < .5 ? -1 : 1)}px;--r0:${Math.random() * 360}deg`;
      box.appendChild(p);
    }
    setTimeout(() => box.remove(), 14000);
  }

  // ---------- ending celebration ----------
  function celebrate() {
    if (reduce) return;
    const box = document.createElement('div'); box.className = 'confetti'; document.body.appendChild(box);
    const W = innerWidth, H = innerHeight;
    for (let i = 0; i < 55; i++) {
      const p = document.createElement('i');
      p.style.left = Math.random() * W + 'px'; p.style.background = GOLDS[i % GOLDS.length];
      p.style.width = 6 + Math.random() * 6 + 'px'; p.style.height = 9 + Math.random() * 9 + 'px';
      box.appendChild(p);
      const dx = (Math.random() - .5) * 160;
      p.animate([{ transform: 'translate(0,0) rotate(0)', opacity: 1 },
        { transform: `translate(${dx}px,${H + 40}px) rotate(${Math.random() * 900 - 450}deg)`, opacity: .9 }],
        { duration: 2600 + Math.random() * 2400, delay: Math.random() * 900, easing: 'cubic-bezier(.25,.5,.5,1)', fill: 'forwards' });
    }
    setTimeout(() => box.remove(), 6500);
  }

  // ---------- start: always play the opening (also on refresh) ----------
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  const flashEl = document.createElement('div'); flashEl.className = 'flash'; body.appendChild(flashEl);
  // envelope seal glow
  layout();
  const preload = [...new Set($$('.screen .bg').map(b => (b.style.backgroundImage.match(/url\("?([^")]+)"?\)/) || [])[1]).filter(Boolean))]
    .map(src => new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = src; }));
  Promise.race([Promise.all([...preload, document.fonts ? document.fonts.ready : 0]), wait(3500)]).then(async () => {
    $$('.scratch').forEach(sizeScratch);
    body.classList.remove('is-loading');
    show('intro');
    fitText(document);
  });
})();
