/* Брояч на посещенията: Cloudflare Web Analytics, без бисквитки. Статистиката е в Cloudflare, Web analytics.
   Не се зарежда, ако посетителят е отказал в бележката за бисквитките. Така и собственикът може да изключи своите посещения.
   spa: false, защото екраните в офиса сменят адреса след # и иначе всеки щеше да се брои като нова страница. */
(() => {
  let ok = null;
  try { ok = localStorage.getItem('vi-consent'); } catch (e) { /* storage blocked */ }
  if (ok === 'no') return;
  const s = document.createElement('script');
  s.type = 'module';
  s.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  s.dataset.cfBeacon = '{"token": "b2dc3e1b9a574555adfc090624c1271a", "spa": false}';
  document.body.appendChild(s);
})();
