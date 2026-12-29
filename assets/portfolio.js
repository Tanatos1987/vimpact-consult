/* Портфолио: бутоните показват проектите по вид. Без JavaScript се вижда целият списък. */
(() => {
  const bar = document.querySelector('.fl');
  const btns = [...bar.querySelectorAll('button')];
  const items = [...document.querySelectorAll('#ls li')];
  bar.hidden = false;
  btns.forEach((x) => x.addEventListener('click', () => {
    const f = x.dataset.f;
    btns.forEach((y) => y.setAttribute('aria-pressed', y === x));
    items.forEach((i) => { i.hidden = !!f && !i.dataset.k.split(' ').includes(f); });
  }));
})();
