(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const intro = $('.intro');
  const seat = $('.seat');
  const dlg = $('#dlg');
  const zm = $('.zm');
  const scene = $('.scene');
  const arts = $$('.gp', dlg);
  const keys = arts.map((a) => a.dataset.k);
  const baseTitle = document.title;
  let timers = [];
  let cur = null;
  let pushed = false;
  let lastFocus = null;
  let t1 = 0;
  let t2 = 0;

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
      try { sessionStorage.setItem('vi-in', '1'); } catch (e) { /* private mode */ }
    }
  }
  function enterNow() {
    timers.forEach(clearTimeout);
    timers = [];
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
    if (intro.dataset.s !== 'door') return;
    knockSound();
    if (reduce.matches) { enterNow(); return; }
    stage('knock');
    [[750, 'open'], [1750, 'walk'], [3050, 'sit'], [4300, 'in']].forEach(([ms, s]) => {
      timers.push(setTimeout(() => stage(s), ms));
    });
  }
  $('.knock').addEventListener('click', knock);
  $('.enter').addEventListener('click', enterNow);

  /* ---------- the screens ---------- */
  const title = (k) => (arts.find((a) => a.dataset.k === k) || {}).dataset.title;

  arts.forEach((a) => {
    const nav = $('.mn', a);
    keys.forEach((k) => {
      const l = document.createElement('a');
      const src = arts.find((x) => x.dataset.k === k);
      l.href = '#' + k;
      l.textContent = src.dataset.ch;
      l.setAttribute('aria-label', src.dataset.title);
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
        p.id = a.id + '-panel' + i;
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
    if (!cur) {
      pushed = setUrl(k, true);
      open(k, el && el.closest('.zm') ? originOf(el) : null);
      if (!pushed) { pushed = true; location.hash = k; }
    } else {
      if (!setUrl(k, false)) location.replace('#' + k);
      open(k);
    }
  }
  function back() {
    if (pushed) { pushed = false; history.back(); return; }
    if (!setUrl(null, false)) location.replace('#desk');
    close();
  }

  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const h = a.getAttribute('href').slice(1);
    if (a.classList.contains('back')) { e.preventDefault(); back(); return; }
    if (keys.includes(h)) {
      e.preventDefault();
      if (intro.dataset.s !== 'in') enterNow();
      go(h, a);
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && cur) back();
  });
  function sync() {
    const k = location.hash.slice(1).toLowerCase();
    if (keys.includes(k)) { if (cur !== k) open(k); } else if (cur) { pushed = false; close(); }
  }
  window.addEventListener('popstate', sync);
  window.addEventListener('hashchange', sync);

  /* ---------- start ---------- */
  const startKey = location.hash.slice(1).toLowerCase();
  let seen = false;
  try { seen = sessionStorage.getItem('vi-in') === '1'; } catch (e) { /* ignore */ }
  if (keys.includes(startKey)) {
    stage('in');
    open(startKey);
  } else if (seen || location.hash === '#desk') {
    stage('in');
  } else {
    stage('door');
  }
})();
