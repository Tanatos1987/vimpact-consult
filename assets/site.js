(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const EN = root.lang === 'en';
  const loc = EN ? 'en-GB' : 'bg-BG';
  const nf1 = new Intl.NumberFormat(loc, { maximumFractionDigits: 1 });
  const nf0 = new Intl.NumberFormat(loc, { maximumFractionDigits: 0 });
  const fmtH = (v) => (v >= 100 ? nf0 : nf1).format(v) + (EN ? ' h' : ' ч');
  const fmtE = (v) => nf0.format(v) + ' €';
  const T = EN ? {
    basis: (m, cut) => 'Based on ' + m + ' of manual work a month, of which automation removes about ' + cut + '%. This is an estimate. The exact figure comes from a process audit.',
    summary: (s) => s.type + ': ' + nf1.format(s.n) + ' times a month, ' + nf1.format(s.min) + ' min each, people: ' + s.p + '. Manual work about ' + fmtH(s.manualM) + ' a month. Estimated saving ' + fmtH(s.savedM) + ' a month and ' + fmtH(s.savedM * 12) + ' a year' + (s.rate ? ', about ' + fmtE(s.savedM * 12 * s.rate) + ' a year at ' + nf1.format(s.rate) + ' € an hour.' : '.'),
    calcLabel: 'Calculator',
    from: 'VImpact Consult website'
  } : {
    basis: (m, cut) => 'Изчислено при ' + m + ' ръчна работа месечно, от която автоматизацията премахва около ' + cut + ' %. Стойността е ориентировъчна. Точната се вижда след одит на процеса.',
    summary: (s) => s.type + ': ' + nf1.format(s.n) + ' пъти месечно по ' + nf1.format(s.min) + ' мин, служители: ' + s.p + '. Ръчна работа около ' + fmtH(s.manualM) + ' месечно. Ориентировъчно спестени ' + fmtH(s.savedM) + ' месечно и ' + fmtH(s.savedM * 12) + ' годишно' + (s.rate ? ', около ' + fmtE(s.savedM * 12 * s.rate) + ' годишно при ' + nf1.format(s.rate) + ' € на час.' : '.'),
    calcLabel: 'Калкулатор',
    from: 'Сайт VImpact Consult'
  };
  const FORM = EN ? 'consultation' : 'konsultacia';
  const ALIAS = EN ? {} : { a: 'spravki', c: 'odit', v: 'fakturi', i: 'ai', p: 'programi', m: 'prilozhenia', t: 'za-men' };
  /* an address such as #saf-t or #tanatos: one service, or a heading in it */
  const spotOf = (h) => {
    const el = h && document.getElementById(h);
    const p = el && el.closest('#dlg .tp, #dlg section[data-t]');
    const a = p && p.closest('.gp');
    return a ? { k: a.dataset.k, a, n: $$('.tp', a).indexOf(p), el } : null;
  };
  const norm = (h) => { h = (h || '').toLowerCase(); const s = spotOf(h); return s ? s.k : ALIAS[h] || h; };

  const intro = $('.intro');
  const seat = $('.seat');
  const dlg = $('#dlg');
  const zm = $('.zm');
  const scene = $('.scene');
  const reel = $('.i-reel');
  const form = $('#inq');
  const arts = $$('.gp', dlg);
  const keys = arts.map((a) => a.dataset.k);
  const baseTitle = document.title;
  let timers = [];
  let cur = null;
  let pushed = false;
  let lastFocus = null;
  let after = null;
  let t1 = 0;
  let t2 = 0;

  /* ---------- the 3D office (assets/office/office3d.js) draws the door and the room;
     this script keeps the screens, the form, the calculator and the text version ---------- */
  let O3 = root.classList.contains('o3');
  const TXT = EN ? '#text' : '#tekst';
  const office = (d) => document.dispatchEvent(new CustomEvent('vi:office', { detail: d }));
  const calcBox = $('.calc');
  const calcHome = calcBox && calcBox.parentNode;
  const calcNext = calcBox && calcBox.nextElementSibling;
  function calcTo(where) {
    if (!calcBox) return;
    if (where === 'office') $('#cbox').appendChild(calcBox);
    else if (where === 'text') $('.mob').appendChild(calcBox);
    else calcHome.insertBefore(calcBox, calcNext);
  }
  function calcShow(on) {
    root.classList.toggle('calc-on', on);
    const b = on ? $('#c-type') : $('[data-calc]');
    if (b) b.focus({ preventScroll: true });
  }
  function toText() {
    O3 = false;
    root.classList.remove('o3', 'calc-on');
    root.classList.add('txt');
    calcTo('text');
    stage('in');
    if (location.hash !== TXT) { try { history.pushState({}, '', TXT); } catch (e) { /* ignore */ } }
    window.scrollTo(0, 0);
  }
  function toOffice() {
    O3 = true;
    root.classList.remove('txt');
    root.classList.add('o3');
    calcTo('office');
    setUrl(null, false);
  }

  /* ---------- cookies: ask first, load Google Fonts and remember the visit only after "accept" ---------- */
  const CK = 'vi-consent';
  const ck = $('#ck');
  let consent = null;
  try { consent = localStorage.getItem(CK); } catch (e) { /* storage blocked */ }
  function loadFonts() {
    if ($('#gf')) return;
    const l = document.createElement('link');
    l.id = 'gf';
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700;800&display=swap';
    document.head.appendChild(l);
  }
  function setConsent(v) {
    consent = v;
    try { localStorage.setItem(CK, v); } catch (e) { /* storage blocked */ }
    if (ck) ck.hidden = true;
    if (v === 'yes') loadFonts();
    else { try { sessionStorage.removeItem('vi-in'); } catch (e) { /* ignore */ } }
  }
  if (consent === 'yes') loadFonts();
  else if (consent !== 'no' && ck) ck.hidden = false;
  if (ck) {
    $('.ck-yes', ck).addEventListener('click', () => setConsent('yes'));
    $('.ck-no', ck).addEventListener('click', () => setConsent('no'));
  }
  document.addEventListener('click', (e) => { if (e.target.closest('.ck-open')) askAgain(); });
  function askAgain() {
    if (!ck) return;
    ck.hidden = false;
    $('.ck-yes', ck).focus();
  }

  /* ---------- calculator ---------- */
  const cType = $('#c-type');
  const cN = $('#c-n');
  const cMin = $('#c-min');
  const cP = $('#c-p');
  const cRate = $('#c-rate');
  const res = $('.res');
  let calc = null;
  let touched = false;
  const num = (el, d) => {
    const v = parseFloat(String(el.value).replace(',', '.'));
    return isFinite(v) && v >= 0 ? v : d;
  };
  function defaults() {
    const o = cType.selectedOptions[0];
    cN.value = o.dataset.n;
    cMin.value = o.dataset.min;
  }
  function compute() {
    const o = cType.selectedOptions[0];
    const s = {
      id: o.value,
      type: o.textContent.trim(),
      n: num(cN, 0),
      min: num(cMin, 0),
      p: Math.max(1, Math.round(num(cP, 1))),
      rate: num(cRate, 0),
      cut: +o.dataset.cut
    };
    s.manualM = s.n * s.min * s.p / 60;
    s.manualW = s.manualM * 12 / 52;
    s.savedM = s.manualM * s.cut / 100;
    const per = { w: s.savedM * 12 / 52, m: s.savedM, h: s.savedM * 6, y: s.savedM * 12 };
    Object.keys(per).forEach((k) => {
      $('[data-r="' + k + '"]', res).textContent = fmtH(per[k]);
      $('[data-e="' + k + '"]', res).textContent = s.rate ? fmtE(per[k] * s.rate) : '';
    });
    res.classList.toggle('noeur', !s.rate);
    $('#c-basis').textContent = T.basis(fmtH(s.manualM), s.cut);
    calc = s;
  }
  function fillForm() {
    if (!calc || !form) return;
    const text = T.summary(calc);
    $('.calcsum', form).value = text;
    const box = $('.fromcalc');
    if (box) { box.hidden = false; $('.fc', box).textContent = text; }
    const cb = $('input[data-id="' + calc.id + '"]', form);
    if (cb) cb.checked = true;
    const sel = $('#q6', form);
    if (sel && !sel.value) {
      const h = calc.manualW;
      sel.selectedIndex = h < 5 ? 1 : h < 10 ? 2 : h < 20 ? 3 : h < 40 ? 4 : 5;
    }
  }
  if (cType) {
    defaults();
    compute();
    cType.addEventListener('change', () => { defaults(); compute(); touched = true; });
    [cN, cMin, cP, cRate].forEach((el) => el.addEventListener('input', () => { compute(); touched = true; }));
    $('.go').addEventListener('click', () => { compute(); touched = true; knock(); });
  }

  /* ---------- entering the office ---------- */
  function seatDown() {
    seat.classList.add('on');
    root.classList.add('seated');
  }
  function stage(s) {
    intro.dataset.s = s;
    if (s === 'sit') seatDown();
    if (s === 'in') {
      seatDown();
      intro.setAttribute('aria-hidden', 'true');
      if (reel) reel.pause();
      if (consent === 'yes') { try { sessionStorage.setItem('vi-in', '1'); } catch (e) { /* private mode */ } }
      if (after) { const k = after; after = null; go(k); }
    }
  }
  function enterNow(next) {
    timers.forEach(clearTimeout);
    timers = [];
    if (next && touched) fillForm();
    after = next || null;
    stage('in');
  }
  function knockSound() {
    try {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      const ac = new A();
      const t0 = ac.currentTime + 0.02;
      [0, 0.24, 0.48].forEach((d) => {
        const n = Math.floor(ac.sampleRate * 0.14);
        const buf = ac.createBuffer(1, n, ac.sampleRate);
        const ch = buf.getChannelData(0);
        for (let i = 0; i < n; i++) ch[i] = (Math.random() * 2 - 1) * Math.exp(-i / (ac.sampleRate * 0.014));
        const src = ac.createBufferSource();
        src.buffer = buf;
        const f = ac.createBiquadFilter();
        f.type = 'lowpass';
        f.frequency.value = 380;
        const g = ac.createGain();
        g.gain.value = 1.6;
        src.connect(f); f.connect(g); g.connect(ac.destination); src.start(t0 + d);
        const o = ac.createOscillator();
        const og = ac.createGain();
        o.frequency.value = 95;
        og.gain.setValueAtTime(0.5, t0 + d);
        og.gain.exponentialRampToValueAtTime(0.001, t0 + d + 0.12);
        o.connect(og); og.connect(ac.destination); o.start(t0 + d); o.stop(t0 + d + 0.13);
      });
      setTimeout(() => ac.close(), 1500);
    } catch (e) { /* no sound, no problem */ }
  }
  function knock() {
    if (O3) { calcShow(false); if (touched) fillForm(); office({ go: 4, knock: true, then: FORM }); return; }
    if (root.classList.contains('txt')) { if (touched) fillForm(); go(FORM); return; }
    if (intro.dataset.s !== 'door') return;
    if (touched) fillForm();
    knockSound();
    if (reduce.matches) { enterNow(FORM); return; }
    after = FORM;
    if (intro.scrollTop > 0) intro.scrollTo({ top: 0, behavior: 'smooth' });
    stage('knock');
    [[750, 'open'], [1750, 'walk'], [3050, 'sit'], [4300, 'in']].forEach(([ms, s]) => {
      timers.push(setTimeout(() => stage(s), ms));
    });
  }
  $('.knock').addEventListener('click', knock);
  $('.enter').addEventListener('click', () => enterNow(FORM));

  /* ---------- phone and tablet: the same desk with the glass folders ---------- */
  const mob = $('.mob');
  if (mob && scene) {
    const md = document.createElement('div');
    md.className = 'mdesk';
    const mz = document.createElement('div');
    mz.className = 'mzm';
    const im = document.createElement('img');
    im.loading = 'lazy';
    im.src = $('.zm>img', scene).getAttribute('src');
    im.alt = '';
    im.width = 1344;
    im.height = 756;
    mz.appendChild(im);
    $$('.gl, .hs', scene).forEach((g) => mz.appendChild(g.cloneNode(true)));
    md.appendChild(mz);
    $('h1', mob).after(md);
  }

  /* ---------- the screens ---------- */
  const title = (k) => (arts.find((a) => a.dataset.k === k) || {}).dataset.title;

  arts.forEach((a) => {
    const nav = $('.mn', a);
    keys.forEach((k) => {
      const l = document.createElement('a');
      const src = arts.find((x) => x.dataset.k === k);
      l.href = '#' + k;
      l.textContent = src.dataset.ch;
      l.style.setProperty('--glow', src.style.getPropertyValue('--glow'));
      if (k === a.dataset.k) l.setAttribute('aria-current', 'page');
      nav.appendChild(l);
    });
    const tabs = $('.tabs', a);
    const panels = $$('.tp', a);
    if (tabs && panels.length) {
      panels.forEach((p, i) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('role', 'tab');
        b.id = a.id + '-tab' + i;
        p.id = p.id || a.id + '-panel' + i;
        p.setAttribute('role', 'tabpanel');
        p.setAttribute('aria-labelledby', b.id);
        b.setAttribute('aria-controls', p.id);
        b.textContent = p.dataset.tab;
        b.addEventListener('click', () => pickTab(a, i));
        b.addEventListener('keydown', (e) => {
          if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
          const n = (i + (e.key === 'ArrowRight' ? 1 : panels.length - 1)) % panels.length;
          pickTab(a, n);
          $$('[role=tab]', tabs)[n].focus();
        });
        tabs.appendChild(b);
      });
      pickTab(a, 0);
    }
  });
  function pickTab(a, n) {
    $$('[role=tab]', a).forEach((b, i) => {
      b.setAttribute('aria-selected', i === n ? 'true' : 'false');
      b.tabIndex = i === n ? 0 : -1;
    });
    $$('.tp', a).forEach((p, i) => { p.hidden = i !== n; });
  }

  function spot(h) {
    const s = spotOf((h || '').toLowerCase());
    if (!s || cur !== s.k) return;
    if (s.n >= 0) pickTab(s.a, s.n);
    const to = () => {
      if (cur !== s.k) return;
      let y = -16; /* measured without the opening movement of the screen */
      for (let e = s.el; e && e !== dlg; e = e.offsetParent) y += e.offsetTop;
      dlg.scrollTop = y;
    };
    to();
    setTimeout(to, 350); /* once more, when the pictures above have their place */
    s.el.focus({ preventScroll: true });
  }

  /* the way back stays in sight when the screen is scrolled down */
  const far = document.createElement('a');
  far.className = 'back fback';
  far.href = '#desk';
  far.textContent = EN ? '← Back' : '← Обратно';
  dlg.appendChild(far);
  dlg.addEventListener('scroll', () => dlg.classList.toggle('deep', dlg.scrollTop > 90), { passive: true });

  dlg.setAttribute('role', 'dialog');
  dlg.setAttribute('aria-modal', 'true');

  function stopVideos() { $$('video', dlg).forEach((v) => v.pause()); }

  function reveal(k) {
    if (!cur) lastFocus = document.activeElement;
    arts.forEach((a) => {
      const on = a.dataset.k === k;
      a.classList.toggle('cur', on);
      a.classList.remove('sp');
      if (on) {
        void a.offsetWidth;
        if (!reduce.matches) a.classList.add('sp');
        pickTab(a, 0);
      }
    });
    dlg.classList.add('open');
    dlg.setAttribute('aria-labelledby', 'h-' + k);
    document.body.style.overflow = 'hidden';
    dlg.scrollTop = 0;
    cur = k;
    stopVideos();
    document.title = title(k) + ' · VImpact Consult';
    $('#h-' + k).focus({ preventScroll: true });
  }
  function open(k, origin) {
    clearTimeout(t1); clearTimeout(t2);
    if (cur === k) return;
    const sceneShown = scene && getComputedStyle(scene).display !== 'none';
    if (!cur && origin && sceneShown && !reduce.matches) {
      zm.style.transformOrigin = origin;
      zm.style.transform = 'scale(2.3)';
      t1 = setTimeout(() => {
        reveal(k);
        t2 = setTimeout(() => { zm.style.transform = ''; }, 400);
      }, 600);
      return;
    }
    zm.style.transform = '';
    reveal(k);
  }
  function close() {
    clearTimeout(t1); clearTimeout(t2);
    zm.style.transform = '';
    if (!cur) return;
    dlg.classList.remove('open');
    document.body.style.overflow = '';
    cur = null;
    stopVideos();
    document.title = baseTitle;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }
  function originOf(el) {
    const r = el.getBoundingClientRect();
    const z = zm.getBoundingClientRect();
    if (!z.width) return null;
    return ((r.left + r.width / 2 - z.left) / z.width * 100).toFixed(1) + '% ' +
      ((r.top + r.height / 2 - z.top) / z.height * 100).toFixed(1) + '%';
  }
  function setUrl(k, push) {
    const url = k ? '#' + k : location.pathname + location.search;
    try {
      if (push) history.pushState({ k }, '', url); else history.replaceState({ k }, '', url);
      return true;
    } catch (e) {
      return false;
    }
  }
  function go(k, el) {
    if (O3 && k === FORM && touched) fillForm();
    if (!cur) {
      pushed = setUrl(k, true);
      open(k, el && el.closest('.zm') ? originOf(el) : null);
      if (!pushed) { pushed = true; location.hash = k; }
    } else {
      if (!setUrl(k, false)) location.replace('#' + k);
      open(k);
    }
  }
  function playReel() {
    if (!reel || reduce.matches) return;
    if (reel.dataset.poster) { reel.poster = reel.dataset.poster; delete reel.dataset.poster; }
    const p = reel.play();
    if (p && p.catch) p.catch(() => { /* autoplay blocked, poster stays */ });
  }
  function goHome() {
    timers.forEach(clearTimeout);
    timers = [];
    after = null;
    clearTimeout(t1); clearTimeout(t2);
    zm.style.transform = '';
    if (cur) {
      dlg.classList.remove('open');
      document.body.style.overflow = '';
      cur = null;
      stopVideos();
      document.title = baseTitle;
    }
    pushed = false;
    setUrl(null, false);
    try { sessionStorage.removeItem('vi-in'); } catch (e) { /* ignore */ }
    if (O3) { office({ go: 0 }); return; }
    if (root.classList.contains('txt')) { window.scrollTo(0, 0); return; }
    intro.removeAttribute('aria-hidden');
    stage('door');
    intro.scrollTop = 0;
    window.scrollTo(0, 0);
    playReel();
    $('.knock').focus({ preventScroll: true });
  }
  function back() {
    if (pushed) { pushed = false; history.back(); return; }
    if (!setUrl(null, false)) location.replace('#desk');
    close();
  }

  document.addEventListener('click', (e) => {
    if (e.target.closest('[data-calc]')) { calcShow(true); return; }
    if (e.target.closest('[data-calc-x]')) { calcShow(false); return; }
    if (e.target.closest('.to3')) { toOffice(); return; }
    const sk = e.target.closest('a.skip,a[href="' + TXT + '"]');
    if (sk && O3) { e.preventDefault(); toText(); const f = $('.mob h1'); f.tabIndex = -1; f.focus({ preventScroll: true }); return; }
    const hm = e.target.closest('a.home');
    if (hm && !e.defaultPrevented && e.button === 0 && !e.metaKey && !e.ctrlKey && !e.shiftKey) {
      e.preventDefault();
      goHome();
      return;
    }
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const h = norm(a.getAttribute('href').slice(1));
    if (a.classList.contains('back')) { e.preventDefault(); back(); return; }
    if (keys.includes(h)) {
      e.preventDefault();
      if (intro.dataset.s !== 'in') enterNow(null);
      go(h, a);
      const raw = a.getAttribute('href').slice(1);
      if (spotOf(raw)) { setUrl(raw, false); spot(raw); }
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && cur) back();
  });
  function sync() {
    const k = norm(location.hash.slice(1));
    if (location.hash === TXT && O3) { toText(); return; }
    if (!location.hash && root.classList.contains('txt') && root.classList.contains('can3') && !cur) { toOffice(); return; }
    if (keys.includes(k)) { if (cur !== k) open(k); spot(location.hash.slice(1)); } else if (cur) { pushed = false; close(); }
  }
  window.addEventListener('popstate', sync);
  window.addEventListener('hashchange', sync);

  /* ---------- inquiry form ---------- */
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const st = $('.st', form);
      const btn = $('.send', form);
      const done = () => {
        st.className = 'st ok';
        st.textContent = st.dataset.ok;
        form.reset();
        const box = $('.fromcalc');
        if (box) box.hidden = true;
        $('.calcsum', form).value = '';
      };
      if ($('.hp', form).checked) { done(); return; }
      const rows = $$('.q', form).map((q) => {
        const boxes = $$('input[type=checkbox]', q);
        const v = boxes.length
          ? boxes.filter((b) => b.checked).map((b) => b.value).join(', ')
          : ($('input,select,textarea', q).value || '').trim();
        return [q.dataset.label, v];
      });
      const sum = $('.calcsum', form).value;
      if (sum) rows.push([T.calcLabel, sum]);
      const subject = st.dataset.subj + ': ' + rows[0][1];
      const key = form.dataset.key;
      if (!key) {
        const body = rows.map(([k, v]) => k + ': ' + (v || '-')).join('\n');
        st.className = 'st';
        st.textContent = st.dataset.mail;
        location.href = 'mailto:' + form.dataset.to + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
        return;
      }
      const data = { access_key: key, subject: subject, from_name: T.from, botcheck: false };
      if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(rows[1][1])) data.email = rows[1][1];
      rows.forEach(([k, v], i) => { data[(i < 10 ? (i + 1) + '. ' : '') + k] = v || '-'; });
      btn.disabled = true;
      st.className = 'st';
      st.textContent = st.dataset.wait;
      try {
        const r = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data)
        });
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.success) done(); else throw new Error('send failed');
      } catch (err) {
        st.className = 'st err';
        st.textContent = st.dataset.err;
      } finally {
        btn.disabled = false;
      }
    });
  }

  /* ---------- start ---------- */
  const startKey = norm(location.hash.slice(1));
  let seen = false;
  if (consent === 'yes') { try { seen = sessionStorage.getItem('vi-in') === '1'; } catch (e) { /* ignore */ } }
  function startPlain() {
    if (keys.includes(startKey)) {
      stage('in');
      if (cur !== startKey) open(startKey);
      spot(location.hash.slice(1));
    } else if (seen || location.hash === '#desk') {
      stage('in');
    } else {
      stage('door');
      playReel();
    }
  }
  window.viOffice = {
    open: (k) => go(k),
    text: toText,
    calc: calcShow,
    entered: () => { if (consent === 'yes') { try { sessionStorage.setItem('vi-in', '1'); } catch (e) { /* private mode */ } } },
    /* the device could not draw the office: the page goes on as before */
    fail: () => {
      const was = O3;
      O3 = false;
      root.classList.remove('o3', 'can3', 'calc-on');
      if (was) { calcTo('door'); startPlain(); }
    }
  };
  if (root.classList.contains('txt')) {
    calcTo('text');
    stage('in');
  } else if (O3) {
    calcTo('office');
    intro.dataset.s = 'in';
    seatDown();
    if (keys.includes(startKey) || seen || location.hash === '#desk') root.dataset.inside = '1';
    if (keys.includes(startKey)) { open(startKey); spot(location.hash.slice(1)); }
  } else startPlain();
})();
