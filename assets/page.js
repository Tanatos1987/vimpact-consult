/* Шрифтът Manrope се зарежда само ако посетителят вече е приел това на началната страница. */
(() => {
  let ok = null;
  try { ok = localStorage.getItem('vi-consent'); } catch (e) { /* storage blocked */ }
  if (ok !== 'yes') return;
  const l = document.createElement('link');
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=Manrope:wght@400;600;700;800&display=swap';
  document.head.appendChild(l);
})();
