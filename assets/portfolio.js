/* Портфолио: бутоните показват проектите по вид. На телефон отначало се виждат 8 проекта.
   Без JavaScript се вижда целият списък. */
(() => {
  const bar = document.querySelector('.fl');
  const list = document.getElementById('ls');
  const more = document.querySelector('.more');
  const btns = [...bar.querySelectorAll('button')];
  const items = [...list.children];
  let open = false;
  const cut = (on) => { list.classList.toggle('cut', on); more.hidden = !on; };
  bar.hidden = false;
  cut(true);
  btns.forEach((x) => x.addEventListener('click', () => {
    const f = x.dataset.f;
    btns.forEach((y) => y.setAttribute('aria-pressed', y === x));
    items.forEach((i) => { i.hidden = !!f && !i.dataset.k.split(' ').includes(f); });
    cut(!f && !open);
  }));
  more.addEventListener('click', () => {
    open = true;
    cut(false);
    items[8].tabIndex = -1;
    items[8].focus({ preventScroll: true });
  });
})();
