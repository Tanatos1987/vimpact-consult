/* Трите документа: бутонът показва къде не съвпадат. */
(() => {
  const s = document.querySelector('.sheets'), b = [...document.querySelectorAll('.fl button')], w = [...document.querySelectorAll('.why p')];
  const on = (k) => { s.dataset.on = k; b.forEach((x) => x.setAttribute('aria-pressed', x.dataset.f === k)); w.forEach((x) => { x.hidden = x.dataset.w !== k; }); };
  b.forEach((x) => x.addEventListener('click', () => on(x.dataset.f)));
  on('kol');
})();
