/* VImpact Consult, 3D office. The room was modelled and lit in Blender. For every place there is a surround picture;
   here it is projected back onto the real shape of the room, so the camera can walk between the places. */
let T; /* three.js, loaded only when the 3D office is shown */
const root = document.documentElement, O = document.querySelector('#o3'), EN = root.lang === 'en', at = n => new URL(n, import.meta.url).href;
const $ = s => O.querySelector(s), $$ = s => [...O.querySelectorAll(s)];
const site = (n, a) => window.viOffice && window.viOffice[n] && window.viOffice[n](a);
/* a screen, the calculator or the text version is open: the office waits */
const away = () => !root.classList.contains('o3') || document.querySelector('#dlg').classList.contains('open');
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t, ss = (a, b, v) => { v = clamp((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const v3 = (x, y, z) => new T.Vector3(x, y, z), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const LON = 230 * Math.PI / 180, LAT = 110 * Math.PI / 180;

/* ---------- places: p = where you stand, f = where you look, back = step back on tall screens ---------- */
const IC = { vrata: '<path d="M6 21V4h12v17M3 21h18M14.5 12.5h.01"/>', papki: '<path d="M3 7h6l2 2h10v10H3z"/>', ekran: '<path d="M3 5h18v11H3zM9 20h6M12 16v4"/>', ai: '<path d="M4 4h16v6H4zM4 14h16v6H4zM8 7h.01M8 17h.01M12 7h4M12 17h4"/>', sreshta: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10h2a2.5 2.5 0 0 1 0 5h-2M8 3v2M12 3v2"/>' };
const L = EN ? {
  places: ['Door', 'Folders', 'Screen', 'AI', 'Meeting'], tags: ['', 'Service folders', 'What I have built', 'Local AI', 'Consultation'],
  folders: [['Reports', 'Produced on a schedule, with data from several sources.', ['In the picture: time for a report before and now', 'In the picture: a monthly report, sample data', 'In the picture: sales, sample data'], 'reports'],
    ['Control and audit', 'Process and price audits, HACCP receiving checks, stocktaking.', ['In the picture: deliveries, sample data', 'In the picture: a price audit, sample data', 'In the picture: a trip log, sample data'], 'audit'],
    ['Invoices and SAF-T', 'The data is read from the invoice, checked and prepared for import and for SAF-T.', ['In the picture: an invoice, sample data', 'In the picture: the check, sample data', 'In the picture: the import, sample data'], 'invoices'],
    ['AI and automations', 'Local AI models, automations with n8n, Make and Zapier, digital assistants, chatbots and API integrations.', [], 'ai'],
    ['Programs and websites', "Windows programs, web pages, online shops and other solutions to each client's requirements.", ['In the picture: my program Invoiceflow', 'In the picture: my program Invoiceflow', 'In the picture: this website, vimpactconsult.bg'], 'windows'],
    ['iOS and Android apps', "Custom apps to each client's requirements.", ['In the picture: Real Spy Detector, CarWhy and Azqm', 'In the picture: CarWhy, car diagnostics', 'In the picture: Azqm, a food diary'], 'android'],
    ['Todor Nikolov', 'About me, CV, portfolio and contacts.', ['In the picture: Todor Nikolov', 'In the picture: what I do', 'In the picture: my contacts'], 'about']],
  slides: [['Monthly report', 'The data is collected and arranged automatically. 2.5 to 3 hours of manual work become under 3 minutes.'], ['Invoices read automatically', 'A Windows program takes the lines from the invoice and prepares them for saving.'], ['AI assistant for documents', 'It recognises the fields in a document and shows how sure it is about each one.'], ['Real Spy Detector', 'My Android app. It finds hidden cameras and trackers.'], ['CarWhy', 'My Android app. It reads your car data over Bluetooth and explains the faults.'], ['Azqm', 'My Android app. A food and activity diary.']],
  qa: [['Is there a mistake in the invoice?', 'The lines add up to 1,070.00 €, VAT is 214.00 €, total 1,284.00 €. The sums are right. This number has not been entered before.'], ['How much did we sell in June?', '48,200 € in sales with 31,640 € in costs. June is the best month of the year so far.'], ['Where do the documents go?', 'Nowhere. The model runs on a computer in the company and the files stay with you.']],
  close: 'Close', nextF: 'Next folder', toF: 'To the folders', next: 'Next', prev: 'Previous', of: 'of', all: 'The whole portfolio',
  aiH: 'AI and automations', aiP: 'Tap a service to see what it is and how I build it.', aiX: ['tanatos', 'Example: Tanatos AI', 'My own computer assistant: what it does and how I train it, with pictures.'], aiQ: 'Ask the AI on the screen', aiN: 'A sample conversation with invented data.', aiT: 'Local AI', aiS: 'Tap for a sample question',
  meH: 'Free <span style="white-space:nowrap">30-minute</span> consultation', meP: 'You tell me which work is done by hand. I tell you what can be automated.', meB: 'Fill in the enquiry', tel: '+359 896 436 950', who: 'Todor Mariyanov Nikolov, freelance professional, BULSTAT 181722876. The pictures are made with AI.', ck: 'Cookies',
  hint1: 'Tap a folder, or swipe to look around', hint2: 'Tap a folder', port: 'portfolio/', form: 'consultation'
} : {
  places: ['Врата', 'Папки', 'Екран', 'AI', 'Среща'], tags: ['', 'Папки с услуги', 'Какво съм направил', 'Локален AI', 'Консултация'],
  folders: [['Справки и отчети', 'Изготвят се по график, с данни от различни източници.', ['На снимката: времето за справка преди и сега', 'На снимката: месечна справка, примерни данни', 'На снимката: продажби, примерни данни'], 'spravki'],
    ['Контрол и одит', 'Одит на процесите и на цените, НАССР и входящ контрол, инвентаризация.', ['На снимката: доставки, примерни данни', 'На снимката: одит на цени, примерни данни', 'На снимката: пътен лист, примерни данни'], 'odit'],
    ['Фактури и SAF-T', 'Данните се извличат от фактурата, проверяват се и се подготвят за импорт и за SAF-T.', ['На снимката: фактура, примерни данни', 'На снимката: проверка, примерни данни', 'На снимката: импорт, примерни данни'], 'fakturi'],
    ['AI и автоматизации', 'Локални AI модели, автоматизации с n8n, Make и Zapier, дигитални асистенти, чат ботове и API интеграции.', [], 'ai'],
    ['Програми и сайтове', 'Програми за Windows, web страници, електронни магазини и други решения според изискванията на клиента.', ['На снимката: моята програма Invoiceflow', 'На снимката: моята програма Invoiceflow', 'На снимката: този сайт, vimpactconsult.bg'], 'programi'],
    ['Приложения за iOS и Android', 'Индивидуални приложения според изискванията на клиента.', ['На снимката: Real Spy Detector, CarWhy и Azqm', 'На снимката: CarWhy, диагностика на автомобила', 'На снимката: Azqm, дневник на храненето'], 'prilozhenia'],
    ['Тодор Николов', 'За мен, автобиография, портфолио и контакти.', ['На снимката: Тодор Николов', 'На снимката: с какво се занимавам', 'На снимката: моите контакти'], 'za-men']],
  slides: [['Месечна справка', 'Данните се събират и подреждат автоматично. Ръчната работа от 2,5–3 часа става под 3 минути.'], ['Автоматично четене на фактури', 'Програма за Windows извлича редовете от фактурата и ги подготвя за запис.'], ['AI асистент за документи', 'Разпознава полетата в документ и показва колко е сигурен за всяко от тях.'], ['Real Spy Detector', 'Мое приложение за Android. Намира скрити камери и следящи устройства.'], ['CarWhy', 'Мое приложение за Android. Чете данните на колата през Bluetooth и обяснява повредите.'], ['Azqm', 'Мое приложение за Android. Дневник на храненето и движението.']],
  qa: [['Има ли грешка във фактурата?', 'Сборът на редовете е 1 070,00 €, ДДС е 214,00 €, общо 1 284,00 €. Сметката излиза. Номерът не е въвеждан досега.'], ['Колко продадохме през юни?', '48 200 € приход при 31 640 € разход. Юни е най-силният месец от началото на годината.'], ['Къде отиват документите?', 'Никъде. Моделът работи на компютър във фирмата и файловете остават при вас.']],
  close: 'Затворете', nextF: 'Следваща папка', toF: 'Към папките', next: 'Следваща', prev: 'Предишна', of: 'от', all: 'Цялото портфолио',
  aiH: 'AI и автоматизации', aiP: 'Докоснете услуга, за да видите какво представлява и как я изграждам.', aiX: ['tanatos', 'Пример: Tanatos AI', 'Моят личен асистент за компютър: какво прави и как го обучавам, със снимки.'], aiQ: 'Попитайте AI на екрана', aiN: 'Примерен разговор с измислени данни.', aiT: 'Локален AI', aiS: 'Докоснете за примерен въпрос',
  meH: 'Безплатна консултация, 30 минути', meP: 'Разказвате коя работа се върши на ръка. Казвам ви какво може да се автоматизира.', meB: 'Попълнете запитване', tel: '0896 436 950', who: 'Тодор Мариянов Николов, свободна професия, БУЛСТАТ 181722876. Снимките са създадени с AI.', ck: 'Бисквитки',
  hint1: 'Докоснете папка или плъзнете, за да се огледате', hint2: 'Докоснете папка', port: 'portfolio/', form: 'konsultacia'
};
const P = [
  { k: 'vrata', n: L.places[0], p: [0, 1.55, 3.3], f: [0, -1], back: 0 },
  { k: 'papki', n: L.places[1], p: [0, 1.55, -1.75], f: [0, -1], back: .12, up: .03, tag: [0, 1.05, -4.1], pitch: -.13 },
  { k: 'ekran', n: L.places[2], p: [-.9, 1.5, -3.35], f: [-1, 0], back: 1.5, bw: .75, tag: [-4.05, 1.8, -3.35], pitch: .03 },
  { k: 'ai', n: L.places[3], p: [.45, 1.5, -2.7], f: [1, 0], back: .5, tag: [3.05, 1.6, -2.7], pitch: -.03 },
  { k: 'sreshta', n: L.places[4], p: [1.5, 1.5, -4.45], f: [.661, -.751], back: .3, tag: [3.35, 1.3, -5.5], pitch: -.13 }];
const setP = () => P.forEach(q => { q.P = v3(...q.p); q.F = v3(q.f[0], 0, q.f[1]).normalize(); q.R = v3(-q.F.z, 0, q.F.x); q.yaw = Math.atan2(-q.F.x, -q.F.z); q.pitch = q.pitch || 0; });
/* the last list: which picture belongs to each service, -1 = none */
const F = [['spr', '#e0705c', [0, 1, 2, -1]], ['odi', '#7fb0f0', [-1, 1, 0, 2, -1, -1, -1]], ['fak', '#86d6a0', [0, 1, -1]], ['ai', '#e9e4da', []], ['pro', '#eebf7a', [0, 2, -1]], ['pri', '#f09a70', [0, -1]], ['zam', '#f0e2c4', [2, 1, 0, -1, -1, -1]]].map(([k, c, m], i) => ({ k, c, m, n: L.folders[i][0], p: L.folders[i][1], cap: L.folders[i][2], h: L.folders[i][3] }));
/* the services of a screen are read from the page, so a text is written in one place only */
const svc = k => [...document.getElementById(k).querySelectorAll('.tp,section[data-t]')].map(e => [e.id, e.dataset.tab || e.dataset.t, e.dataset.d || (e.querySelector('.td') || {}).innerHTML || '']);
const SL = ['spr', 'fak', 'ai', 'rsd', 'car', 'azq'].map((k, i) => [k, ...L.slides[i]]), QA = L.qa;

/* ---------- loading ---------- */
const B = {}; let got = 0, all = 1, dead = false;
const bar = () => { $('#bar b').style.width = got / all * 100 + '%'; };
const dir = n => /^(p-|h-|door)/.test(n) ? 'img/' + n : n === 'logo.jpg' ? '../../img/logo.jpg' : (EN ? 'en/' : 'bg/') + n;
async function bmp(n) { const r = await fetch(at(dir(n))); if (!r.ok) throw Error(n + ' ' + r.status); return createImageBitmap(await r.blob()); }
const first = ['p-vrata-dark.jpg', ...P.map(q => 'p-' + q.k + '.jpg'), 'door.jpg', ...F.map(f => f.k + '0.jpg'), 's-spr.jpg'];
async function boot() {
  if (!root.classList.contains('o3')) await new Promise(r => { const m = new MutationObserver(() => { if (root.classList.contains('o3')) { m.disconnect(); r(); } }); m.observe(root, { attributes: true, attributeFilter: ['class'] }); }); /* text version: nothing is loaded until the office is asked for */
  if (document.readyState === 'loading') await new Promise(r => addEventListener('DOMContentLoaded', r, { once: true }));
  if (away() && location.hash) await new Promise(r => setTimeout(r, 1500)); /* somebody came straight to a screen: let it open first */
  all = first.length + 2; const up = x => { got++; bar(); return x; };
  const geo = fetch(at('office.json')).then(r => { if (!r.ok) throw Error('office.json ' + r.status); return r.json(); }).then(up), lib = import('./three.module.min.js').then(up);
  await Promise.all([lib, geo, ...first.map(async n => { B[n] = await bmp(n); up(); })]); T = await lib; setP(); start(await geo); O.classList.add('ready');
}
function start(G) {
  T.ColorManagement.enabled = false; const cv = $('#gl'), R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' }); R.outputColorSpace = T.LinearSRGBColorSpace; R.setClearColor('#110e0b');
  const AN = Math.min(8, R.capabilities.getMaxAnisotropy());
  const mk = (b, mip = true) => { const t = new T.Texture(b); t.flipY = false; t.colorSpace = T.NoColorSpace; t.generateMipmaps = mip; t.minFilter = mip ? T.LinearMipmapLinearFilter : T.LinearFilter; t.anisotropy = mip ? AN : 1; t.needsUpdate = true; R.initTexture(t); return t; };
  const quad = (w = 1, h = 1) => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute([-w / 2, h / 2, 0, w / 2, h / 2, 0, w / 2, -h / 2, 0, -w / 2, -h / 2, 0], 3)); g.setAttribute('uv', new T.Float32BufferAttribute([0, 0, 1, 0, 1, 1, 0, 1], 2)); g.setIndex([0, 3, 1, 1, 3, 2]); return g; };
  const VS = 'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', WS = 'varying vec3 vW;void main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
  const S = new T.Scene(), cam = new T.PerspectiveCamera(60, 1, .03, 80);

  /* ---------- the room ---------- */
  const raw = s => Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer, gp = new Int16Array(raw(G.p)), fp = new Float32Array(gp.length); for (let i = 0; i < gp.length; i++) fp[i] = gp[i] / G.scale;
  const geo = new T.BufferGeometry(); geo.setAttribute('position', new T.BufferAttribute(fp, 3)); geo.setIndex(new T.BufferAttribute(new Uint32Array(raw(G.i)), 1)); geo.computeBoundingSphere();
  /* how far each place can see, so that a wall is never painted with what stands in front of it */
  const dm = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { c: { value: v3(0, 0, 0) } }, vertexShader: WS, fragmentShader: 'varying vec3 vW;uniform vec3 c;void main(){float d=clamp(length(vW-c)/60.,0.,.9999)*255.;gl_FragColor=vec4(floor(d)/255.,fract(d),0.,1.);}' });
  const ds = new T.Scene(); ds.add(new T.Mesh(geo, dm));
  const cubes = () => P.forEach(q => { dm.uniforms.c.value.copy(q.P); q.cc.update(R, ds); });
  P.forEach(q => { const t = new T.WebGLCubeRenderTarget(512, { minFilter: T.NearestFilter, magFilter: T.NearestFilter, generateMipmaps: false }); q.cc = new T.CubeCamera(.02, 80, t); q.cc.position.copy(q.P); q.cube = t.texture; q.lo = mk(B['p-' + q.k + '.jpg']); q.tx = q.lo; });
  cubes(); cv.addEventListener('webglcontextrestored', () => setTimeout(cubes, 60));
  const dark = mk(B['p-vrata-dark.jpg']);
  const U = { tA: { value: P[0].tx }, tB: { value: P[0].tx }, tD: { value: dark }, tL: { value: P[0].lo }, cA: { value: P[0].cube }, cB: { value: P[0].cube }, pA: { value: P[0].P }, pB: { value: P[0].P }, fA: { value: P[0].F }, fB: { value: P[0].F }, k: { value: 0 }, dk: { value: 1 }, br: { value: 1 }, bl: { value: 0 } };
  const mRoom = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: U, vertexShader: WS, fragmentShader: `precision highp float;varying vec3 vW;uniform sampler2D tA,tB,tD,tL;uniform samplerCube cA,cB;uniform vec3 pA,pB,fA,fB;uniform float k,dk,br,bl;
    vec2 pu(vec3 d,vec3 f){return vec2(.5+atan(dot(d,vec3(-f.z,0.,f.x)),dot(d,f))/${LON.toFixed(6)},.5-asin(d.y/length(d))/${LAT.toFixed(6)});}
    float see(samplerCube c,vec3 d){vec2 q=textureCube(c,d).rg;float z=(q.r*255.+q.g)/255.*60.,l=length(d);return 1.-smoothstep(.03,.09,l-z-l*.012);}
    float inn(vec2 u){vec2 q=min(u,1.-u);return smoothstep(0.,.02,min(q.x,q.y));}
    void main(){vec3 d=vW-pA;vec2 u=pu(d,fA);vec3 c=texture2D(tA,u).rgb;if(dk>0.)c=mix(c,texture2D(tD,u).rgb,dk);
    if(k>0.){vec3 e=vW-pB;vec2 v=pu(e,fB);float a=(1.-k)*mix(.002,1.,see(cA,d)*inn(u)),b=k*mix(.002,1.,see(cB,e)*inn(v));c=mix(c,texture2D(tB,v).rgb,b/(a+b));}
    if(bl>0.){vec3 s=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*2.4,r=.006+.0016*float(i);s+=textureLod(tL,u+vec2(cos(a),sin(a)*2.)*r,3.).rgb;}c=mix(c,s/8.,bl);}
    gl_FragColor=vec4(c*br,1.);}` });
  const room = new T.Mesh(geo, mRoom); room.frustumCulled = false; S.add(room);

  /* ---------- the door ---------- */
  const DW = 1.108, DH = 2.446, leaf = new T.Group(); leaf.position.set(.554, .008, .06); S.add(leaf);
  const pic = t => new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { m: { value: t }, br: { value: 1 } }, vertexShader: VS, fragmentShader: 'varying vec2 vU;uniform sampler2D m;uniform float br;void main(){gl_FragColor=vec4(texture2D(m,vU).rgb*br,1.);}' });
  const mLeaf = pic(mk(B['door.jpg'])), face = new T.Mesh(quad(DW, DH), mLeaf); face.position.set(-DW / 2, DH / 2, .0245); leaf.add(face);
  const back = new T.Mesh(quad(DW, DH), new T.MeshBasicMaterial({ color: '#4a2f1e', side: T.DoubleSide })); back.position.set(-DW / 2, DH / 2, -.0245); leaf.add(back);
  const edge = new T.Mesh(quad(.05, DH), new T.MeshBasicMaterial({ color: '#5b3a25', side: T.DoubleSide })); edge.rotation.y = Math.PI / 2; edge.position.set(-DW, DH / 2, 0); leaf.add(edge);
  const met = new T.MeshLambertMaterial({ color: '#242322' }), lev = new T.Group(); lev.position.set(-DW + .065, 1.042, .024); leaf.add(lev); { const a = new T.Mesh(new T.CylinderGeometry(.027, .027, .014, 32), met), b = new T.Mesh(new T.CylinderGeometry(.01, .01, .05, 16), met), c = new T.Mesh(new T.CapsuleGeometry(.0095, .13, 6, 14), met); a.rotation.x = b.rotation.x = Math.PI / 2; b.position.z = .025; c.rotation.z = Math.PI / 2; c.position.set(.062, 0, .05); lev.add(a, b, c); }
  S.add(new T.AmbientLight('#fff', 1.3)); { const l = new T.DirectionalLight('#ffe7c8', 2.6); l.position.set(-.6, 3, 2.5); S.add(l); }
  const add = (fs, u, w, h) => new T.Mesh(quad(w, h), new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, side: T.DoubleSide, uniforms: u, vertexShader: VS, fragmentShader: fs }));
  /* light around the door answers every knock */
  const uG = { g: { value: 0 } }, glow = add('varying vec2 vU;uniform float g;void main(){vec2 p=(vU-.5)*vec2(2.2,3.4);p.y-=.46;vec2 q=abs(p)-vec2(.617,1.26);float d=abs(length(max(q,0.))+min(max(q.x,q.y),0.)),e=(exp(-d*22.)*.9+exp(-d*5.)*.28)*smoothstep(1.24,1.1,p.y)*smoothstep(1.1,.9,abs(p.x));gl_FragColor=vec4(vec3(1.,.82,.58)*e*g,1.);}', uG, 2.2, 3.4); glow.position.set(0, 1.7, .11); S.add(glow);
  /* a light runs along the floor line: this way */
  const uL = { t: { value: 0 }, g: { value: 1 } }, line = add('varying vec2 vU;uniform float t,g;void main(){float y=1.-vU.y,d=y-fract(t)*1.5+.2;float e=exp(-d*d*260.)*(1.-abs(vU.x-.5)*2.);gl_FragColor=vec4(vec3(1.,.8,.5)*e*g*.9,1.);}', uL, .1, 7.5); line.rotation.x = -Math.PI / 2; line.position.set(0, .006, .85); S.add(line);

  /* ---------- big screen ---------- */
  const sT = { spr: mk(B['s-spr.jpg']) }, uS = { a: { value: sT.spr }, b: { value: sT.spr }, k: { value: 0 }, on: { value: 0 }, dir: { value: 1 }, br: { value: 1 } }; let sl = 0, slK = 1;
  const scr = new T.Mesh(quad(3.6, 2.025), new T.ShaderMaterial({ uniforms: uS, vertexShader: VS, fragmentShader: 'varying vec2 vU;uniform sampler2D a,b;uniform float k,on,dir,br;void main(){float x=vU.x+dir*k;vec3 p=texture2D(a,vec2(vU.x+dir*k*.35,vU.y)).rgb*(1.-k*.7),q=texture2D(b,vec2(dir>0.?vU.x-1.+k:vU.x+1.-k,vU.y)).rgb;float w=dir>0.?step(1.-k,vU.x):step(vU.x,k);vec3 c=k<=0.?texture2D(a,vU).rgb:mix(p,q,w);gl_FragColor=vec4(mix(vec3(.012),c,on)*br,1.);}' })); scr.rotation.y = Math.PI / 2; scr.position.set(-4.0925, .78 + 1.0125, -3.35); S.add(scr);
  async function slide(n, d = 1) { n = (n + SL.length) % SL.length; const k = SL[n][0]; sl = n; panel(); if (!sT[k]) sT[k] = mk(await bmp('s-' + k + '.jpg')); if (sl !== n) return; if (slK < 1) uS.a.value = uS.b.value; uS.b.value = sT[k]; uS.dir.value = d; slK = calm ? 1 : 0; if (calm) uS.a.value = sT[k]; }

  /* ---------- servers: lights and the glass that answers ---------- */
  { const n = G.led.length, p = new Float32Array(n * 3), c = new Float32Array(n * 3), r = new Float32Array(n), K = { g: [.3, 1, .5], a: [1, .6, .2], w: [.8, .9, 1] }; G.led.forEach((l, i) => { p.set(l.slice(0, 3), i * 3); c.set(K[l[3]], i * 3); r[i] = Math.random(); }); const g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('color', new T.BufferAttribute(c, 3)); g.setAttribute('r', new T.BufferAttribute(r, 1));
    S.add(new T.Points(g, new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: T.AdditiveBlending, uniforms: { t: uL.t, h: { value: 800 }, g: uL.g }, vertexShader: 'attribute vec3 color;attribute float r;uniform float t,h;varying vec3 c;void main(){float q=fract(sin(floor(t*(9.+r*22.)+r*50.)*12.99+r*78.2)*43758.5);c=color*step(.55,q);vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=h*.05/-m.z;}', fragmentShader: 'varying vec3 c;uniform float g;void main(){float d=length(gl_PointCoord-.5)*2.;gl_FragColor=vec4(c*(exp(-d*d*9.)*.9+exp(-d*3.)*.14-.01)*g,1.);}' }))); S.userData.led = S.children[S.children.length - 1]; }
  const ac = document.createElement('canvas'); ac.width = 1280; ac.height = 800; const at = new T.CanvasTexture(ac); at.flipY = false; at.colorSpace = T.NoColorSpace; at.anisotropy = AN; const mAsk = new T.MeshBasicMaterial({ map: at, transparent: true, opacity: 0, depthWrite: false, side: T.DoubleSide }), ask = new T.Mesh(quad(1.6, 1), mAsk); ask.rotation.y = -Math.PI / 2; ask.position.set(2.98, 1.58, -2.7); S.add(ask);
  let qa = -1, qt = 0, qn = -1;
  function paint(n, chars) { const x = ac.getContext('2d'); x.clearRect(0, 0, 1280, 800); x.beginPath(); x.roundRect(10, 10, 1260, 780, 44); x.fillStyle = 'rgba(13,15,18,.86)'; x.fill(); x.lineWidth = 4; x.strokeStyle = 'rgba(214,230,255,.55)'; x.stroke(); x.textBaseline = 'top';
    const wrap = (s, X, Y, w, f, col, lh) => { x.font = f; x.fillStyle = col; let l = ''; for (const W of s.split(' ')) { if (x.measureText(l + W).width > w) { x.fillText(l, X, Y); Y += lh; l = ''; } l += W + ' '; } x.fillText(l, X, Y); return Y + lh; };
    if (n < 0) { wrap(L.aiT, 80, 250, 1100, '800 120px Manrope,sans-serif', '#f8f1e5', 130); wrap(L.aiS, 80, 410, 1100, '500 62px Manrope,sans-serif', '#d8ccb9', 74); } else { const y = wrap(QA[n][0], 80, 80, 1120, '700 60px Manrope,sans-serif', '#f0b94f', 74) + 34; wrap(QA[n][1].slice(0, chars) + (chars < QA[n][1].length ? ' ▍' : ''), 80, y, 1120, '500 62px Manrope,sans-serif', '#f8f1e5', 84); } at.needsUpdate = true; }

  /* ---------- glass folders on the smart table ---------- */
  const SD = 'float sd(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}';
  const pane = (map, tint, glass) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { m: { value: map }, h: { value: map ? 1 : 0 }, t: { value: new T.Color(tint) }, asp: { value: .711 }, o: { value: 1 }, g: { value: glass }, br: { value: 1 }, l: { value: 0 }, hv: { value: 0 } }, vertexShader: VS,
    fragmentShader: `varying vec2 vU;uniform sampler2D m;uniform vec3 t;uniform float h,asp,o,g,br,l,hv;${SD}void main(){vec2 p=(vU-.5)*vec2(1.,asp);float d=sd(p,vec2(.5,.5*asp),g>.5?.045:.014),w=fwidth(d),a=1.-smoothstep(-w,w*.3,d);bool f=gl_FrontFacing;vec3 c=h>.5&&f?texture2D(m,vU).rgb:mix(vec3(.055,.05,.045),t,.16+.1*vU.y);if(g>.5){float e=smoothstep(-.02,-.002,d);c=mix(c,t,e*(.55+.35*hv));float s=vU.x+vU.y*.55-l;c+=(.10+.06*hv)*smoothstep(.2,0.,abs(s-.55))+.05*smoothstep(.05,0.,abs(s-.86));}else c*=.97+.03*smoothstep(0.,.05,-d);gl_FragColor=vec4(c*br,a*o*(h>.5&&f?1.:.84));}` });
  const mSh = () => new T.ShaderMaterial({ transparent: true, depthWrite: false, depthTest: false, uniforms: { o: { value: 0 } }, vertexShader: VS, fragmentShader: `varying vec2 vU;uniform float o;${SD}void main(){vec2 p=(vU-.5)*vec2(1.5,1.211);float d=sd(p,vec2(.5,.3555),.05);gl_FragColor=vec4(0.,0.,0.,o*smoothstep(.22,-.08,d));}` });
  const Q = quad();
  F.forEach((f, n) => { const t = mk(B[f.k + '0.jpg']), g = f.g = new T.Group(); f.sh = new T.Mesh(quad(1.5, 1.211), mSh()); f.sh.position.set(.02, -.05, -.05); f.bk = new T.Mesh(Q, pane(null, f.c, 1)); f.pg = [0, 1, 2].map(() => new T.Mesh(Q, pane(null, '#ffffff', 0))); f.pv = new T.Group(); f.cv = new T.Mesh(Q, pane(t, f.c, 1)); f.cv.position.x = .5; f.pv.position.x = -.5; f.pv.add(f.cv); g.add(f.sh, f.bk, ...f.pg, f.pv); f.cv.userData.n = n; S.add(g);
    f.rf = new T.Mesh(Q, new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.DoubleSide, uniforms: { m: { value: t }, o: { value: .3 } }, vertexShader: VS, fragmentShader: 'varying vec2 vU;uniform sampler2D m;uniform float o;void main(){gl_FragColor=vec4(texture2D(m,vU).rgb,o*smoothstep(.35,1.,vU.y));}' })); f.rf.renderOrder = 5; S.add(f.rf);
    [f.bk, f.cv, ...f.pg].forEach(m => { m.scale.y = .711; }); Object.assign(f, { e: 0, o: 0, eT: 0, oT: 0, hv: 0, pgv: [0, 1, 2], act: 0, ph: n * 1.7, pos: v3(0, 0, 0), rot: new T.Quaternion(), W: .5 }); });
  async function pages(f) { if (f.got) return; f.got = 1; await Promise.all([1, 2, 3].map(async i => { const t = mk(await bmp(f.k + i + '.jpg')), u = f.pg[i - 1].material.uniforms; u.m.value = t; u.h.value = 1; })); }
  function place() { /* two rows on a wide screen, two columns on a phone */
    const rows = tall ? [[0, 1], [2, 3], [4, 5], [6]] : [[0, 1, 2], [3, 4, 5, 6]], L = rows.length, m = new T.Matrix4(), eye = v3(0, 1.6, -.6);
    rows.forEach((r, j) => { const lvl = L - 1 - j; r.forEach((n, i) => { const f = F[n], w = tall ? .6 : .56, x = (i - (r.length - 1) / 2) * (tall ? .64 : .625), bow = Math.abs(x) * .16; f.W = w; f.low = lvl === 0; f.pos.set(x, .80 + w * .3555 + lvl * (w * .711 + .055), -3.86 - lvl * (tall ? .06 : .2) + bow); m.lookAt(eye, f.pos, v3(0, 1, 0)); f.rot.setFromRotationMatrix(m); f.rot.slerp(new T.Quaternion(), .35); }); }); }

  /* ---------- state ---------- */
  let Wd = 0, Hd = 0, tall = false, at0 = 0, leg = null, legs = [], cur = -1, yaw = 0, pit = 0, yV = 0, mx = 0, my = 0, mxT = 0, myT = 0, hover = -1, sndOn = true, au = null, dim = 0, low = .6, shf = 0, dk = 1, open = 0, openT = 0, lvT = 0, lv = 0, inside = false, looked = false, qual = 1, slow = 0, cnt = 0, was = 0, fixed = false, fv = 1; const hits = [];
  const here = () => P[at0];
  function thud(w) { const t = au.currentTime + w, o = au.createOscillator(), g = au.createGain(); o.frequency.setValueAtTime(190, t); o.frequency.exponentialRampToValueAtTime(82, t + .07); g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.7, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + .13); o.connect(g).connect(au.destination); o.start(t); o.stop(t + .15); const n = au.createBufferSource(), b = au.createBuffer(1, 2200, au.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.exp(-i / 260); n.buffer = b; const l = au.createBiquadFilter(); l.type = 'lowpass'; l.frequency.value = 1500; const q = au.createGain(); q.gain.value = .32; n.connect(l).connect(q).connect(au.destination); n.start(t); }
  function knock() { const now = performance.now(); [0, 190, 380].forEach(d => hits.push(now + d)); try { navigator.vibrate && navigator.vibrate([24, 166, 24, 166, 30]); } catch (e) { /* none */ } if (sndOn) try { au = au || new AudioContext(); au.resume(); [0, .19, .38].forEach(thud); } catch (e) { /* none */ } }
  const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms)); let busy = false;
  const goal = () => leg ? (legs.length ? legs[legs.length - 1] : leg.b) : at0, way = (a, n) => a === n ? [] : a === 0 && n > 1 ? [1, n] : n === 0 && a > 1 ? [1, 0] : [n];
  async function go(n, kn) { if (busy) return; if (leg) { legs = way(leg.b, n); ui(); return; } shut(true); if (n === at0 && !leg) { yaw = pit = 0; return; } busy = true; const from = at0;
    if (from === 0) { site('entered'); ui(true); if (kn) { knock(); await wait(520); } dkT = 0; await wait(kn ? 420 : 120); lvT = 1; await wait(240); openT = 1; await wait(520); lvT = 0; }
    legs = way(from, n); next(); busy = false; }
  let dkT = 1, pass = 0, then = null, thenAt = 0;
  function next() { const n = legs.shift(); if (n === undefined) { leg = null; if (at0 === 0) { openT = 0; dkT = 1; } inside = at0 > 0; if (then && at0 === thenAt) { const k = then; then = null; location.hash === '#' + k || setTimeout(() => site('open', k), 250); } ui(); near(); return; } const a = here(), b = P[n], d = a.P.distanceTo(b.P); const ms = calm ? 1 : clamp(900 + d * 380, 1500, 2800) * (legs.length ? .7 : pass ? .84 : 1); leg = { a: at0, b: n, t0: performance.now(), ms, y0: yaw, p0: pit, m0: pass * ms / d, m1: 0 }; if (legs.length && !calm) { pass = .0014; leg.m1 = pass * ms / d; } else pass = 0; U.tB.value = b.tx; U.cB.value = b.cube; U.pB.value = b.P; U.fB.value = b.F; ui(); }
  function arrive(n) { at0 = n; const q = here(); U.tA.value = q.tx; U.cA.value = q.cube; U.pA.value = q.P; U.fA.value = q.F; U.tL.value = q.lo; U.k.value = 0; yaw = pit = 0; next(); }
  /* sharp pictures come after the first ones: the place where you are, then the others */
  let dh = 0;
  async function near() { const sm = (navigator.deviceMemory || 8) <= 2 || (navigator.connection && navigator.connection.saveData); if (!dh && !sm && at0 === 0) { dh = 1; try { U.tD.value = mk(await bmp('h-vrata-dark.jpg'), false); } catch (e) { /* stays as it is */ } } for (const q of tall ? [here(), P[Math.min(4, at0 + 1)]] : [here(), ...P]) if (!q.hi && !leg && !sm) { q.hi = 1; try { const bm = await bmp('h-' + q.k + '.jpg'); while (leg || busy) await new Promise(r => setTimeout(r, 200)); const t = mk(bm, false); q.tx = t; if (!leg && here() === q) U.tA.value = t; } catch (e) { /* stays as it is */ } } }
  function show(n) { if (at0 !== 1 || leg) return; if (F[n].k === 'ai') { go(3); return; } if (cur >= 0 && cur !== n) { F[cur].oT = 0; F[cur].eT = 0; } cur = n; const f = F[n]; pages(f); f.act = 0; f.eT = f.oT = 1; hover = -1; ui(); }
  function shut(quiet) { if (cur < 0) return; F[cur].oT = F[cur].eT = 0; cur = -1; if (!quiet) ui(); }

  /* ---------- texts ---------- */
  $('.nav').innerHTML = P.map((q, i) => `<button type="button" data-n="${i}"><svg viewBox="0 0 24 24" aria-hidden="true">${IC[q.k]}</svg>${q.n}</button>`).join('');
  $('#tags').innerHTML = P.map((q, i) => i ? `<button type="button" class="tag" data-n="${i}">${L.tags[i]}</button>` : '').join('');
  const B1 = (d, t, x = '') => `<button type="button" ${d}${x}>${t}</button>`, row = s => `<div class="row">${s}</div>`, lead = (h, t) => `<a class="cta" href="${h}">${t}</a>`, list = s => s.map(([h, n, t], i) => `<a class="sv" href="#${h}" data-i="${i}"><b>${n}</b><span>${t}</span></a>`).join('');
  /* the picture in the folder follows the chosen service */
  function turn(i) { const f = at0 === 1 && F[cur]; if (!f || !(f.m[i] >= 0) || f.m[i] === f.act) return; f.act = f.m[i]; $('#pan .cap').textContent = f.cap[f.act]; }
  function askq(i) { qa = i; qt = performance.now(); qn = -1; $$('#pan [data-q]').forEach((x, k) => x.setAttribute('aria-pressed', k === qa)); }
  function panel() { const e = $('#pan'); let h = '';
    if (at0 === 1 && cur >= 0) { const f = F[cur]; h = `<p class="note cap">${f.cap[f.act]}</p><h2>${f.n}</h2><p class="ld">${f.p}</p><div class="svc">${list(svc(f.h))}</div>${row(B1(`data-f="${(cur + 1) % F.length}"`, L.nextF) + B1('data-c', L.close))}`; }
    if (at0 === 2) h = `<h2>${SL[sl][1]}</h2><p>${SL[sl][2]}</p>${row(B1('data-s="-1"', L.prev) + B1('data-s="1"', L.next) + `<span class="note">${sl + 1} ${L.of} ${SL.length}</span>`)}${row(lead(L.port, L.all))}`;
    if (at0 === 3) { const s = svc(F[3].h); s.splice(2, 0, L.aiX); h = `<h2>${L.aiH}</h2><p class="ld">${L.aiP}</p><div class="svc">${list(s)}<h3>${L.aiQ}</h3>${row(QA.map((q, i) => B1(`data-q="${i}"`, q[0], ` aria-pressed="${i === qa}"`)).join(''))}<p class="note">${L.aiN}</p></div>${row(B1('data-go="1"', L.toF))}`; }
    if (at0 === 4) h = `<h2>${L.meH}</h2><p>${L.meP}</p>${row(lead('#' + L.form, L.meB))}<p><a href="tel:+359896436950">${L.tel}</a><br><a href="mailto:vimpactconsultbg@protonmail.com">vimpactconsultbg@protonmail.com</a></p><p class="note">${L.who} <button type="button" class="lk ck-open">${L.ck}</button></p>`;
    if (h) { const v = $('#pan .svc'), y = v && e.dataset.at === at0 + '.' + cur ? v.scrollTop : 0; e.innerHTML = h; e.dataset.at = at0 + '.' + cur; e.classList.toggle('li', !!$('#pan .svc')); if (y) $('#pan .svc').scrollTop = y; } }
  const hasPan = () => !leg && (at0 > 1 || (at0 === 1 && cur >= 0));
  function ui(moving) { const m = moving || leg; if (!m) panel(); $('#pan').classList.toggle('on', !m && hasPan()); $('#door').classList.toggle('on', !m && at0 === 0); const h = !m && at0 === 1 && cur < 0; $('#hint').classList.toggle('on', h); if (h) $('#hint').textContent = looked ? L.hint2 : L.hint1; $$('.nav button').forEach((b, i) => b.setAttribute('aria-current', i === goal())); $('.shade').style.opacity = !m && (hasPan() || (tall && h)) ? 1 : 0; $('.shade').classList.toggle('lowr', h); }

  /* ---------- input ---------- */
  const ray = new T.Raycaster(), pt = new T.Vector2(); let dn = null;
  const pick = e => { pt.set(e.clientX / Wd * 2 - 1, 1 - e.clientY / Hd * 2); ray.setFromCamera(pt, cam); if (at0 === 0) return ray.intersectObject(face).length ? 'door' : null; if (at0 === 1 && cur < 0) { const h = ray.intersectObjects(F.map(f => f.cv)); if (h.length) return h[0].object.userData.n; } if (at0 === 1 && cur >= 0 && ray.intersectObjects([F[cur].bk, F[cur].cv, ...F[cur].pg]).length) return 'page'; if (at0 === 3 && ray.intersectObject(ask).length) return 'ask'; if (at0 === 2 && ray.intersectObject(scr).length) return 'scr'; return null; };
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); dn = { x: e.clientX, y: e.clientY, yw: yaw, pt: pit, mv: 0, lx: e.clientX }; yV = 0; });
  cv.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') { mxT = e.clientX / Wd * 2 - 1; myT = e.clientY / Hd * 2 - 1; } if (dn) { const s = (tall ? 1.15 : .9) * 2 * Math.tan(cam.fov * Math.PI / 360) / Hd; dn.mv = Math.max(dn.mv, Math.hypot(e.clientX - dn.x, e.clientY - dn.y)); if (!leg && cur < 0 && dn.mv > 6) { yaw = clamp(dn.yw + (e.clientX - dn.x) * s, -1.05, 1.05); pit = clamp(dn.pt + (e.clientY - dn.y) * s, -.3, .28); yV = (e.clientX - dn.lx) * s; dn.lx = e.clientX; if (!looked && dn.mv > 60) looked = true; } } else if (!leg) { const p = pick(e); hover = typeof p === 'number' ? p : -1; cv.classList.toggle('hit', p !== null); } });
  const up = e => { const d = dn; dn = null; if (!d || d.mv > 9 || e.type === 'pointercancel' || leg || busy) { if (d && looked && at0 === 1 && cur < 0) ui(); return; } yV = 0; const p = pick(e); if (p === 'page') { tapped = performance.now(); return; } if (cur >= 0) { shut(); return; } if (p === 'ask') { askq((qa + 1) % QA.length); return; } if (p === 'door') go(1, true); else if (typeof p === 'number') show(p); else if (p === 'scr') slide(sl + 1); };
  let tapped = 0; cv.addEventListener('click', () => { if (!tapped || performance.now() - tapped > 900 || cur < 0) return; tapped = 0; const f = F[cur], s = $$('#pan .sv')[f.m.indexOf(f.act)]; if (s) s.click(); else site('open', f.h); });
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  $('#kn').onclick = () => go(1, true); $('#in').onclick = () => go(1); $('.nav').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.n); }; $('#tags').onclick = e => { const b = e.target.closest('button'); if (b) go(+b.dataset.n); };
  $('#pan').onclick = e => { const s = e.target.closest('.sv'); if (s) turn(+s.dataset.i); const b = e.target.closest('button'); if (!b) return; const d = b.dataset; if ('c' in d) shut(); else if (d.go) go(+d.go); else if (d.f) show(+d.f); else if (d.s) slide(sl + +d.s, +d.s); else if (d.q) askq(+d.q); };
  ['pointerover', 'focusin'].forEach(n => $('#pan').addEventListener(n, e => { const s = e.target.closest('.sv'); if (s && (n === 'focusin' ? s.matches(':focus-visible') : e.pointerType === 'mouse')) turn(+s.dataset.i); }));
  $('#tx').onclick = () => site('text');
  $('#snd').onclick = () => { sndOn = !sndOn; $('#snd').setAttribute('aria-pressed', sndOn); $('#snd .w').style.display = sndOn ? '' : 'none'; };
  const busyEl = e => e.target.closest && e.target.closest('input,select,textarea,.calc');
  addEventListener('keydown', e => { if (away() || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'Escape') { if (root.classList.contains('calc-on')) site('calc', false); else shut(); return; } if (busyEl(e)) return; if (e.key === 'ArrowRight') go(Math.min(4, goal() + 1)); if (e.key === 'ArrowLeft') go(Math.max(0, goal() - 1)); });
  let wh = 0, wt = 0; addEventListener('wheel', e => { if (away() || busyEl(e) || e.ctrlKey) return; const n = performance.now(); if (n - wt > 260) wh = 0; wt = n; wh += e.deltaY; if (Math.abs(wh) > 90 && !leg && !busy) { const d = Math.sign(wh); wh = 0; if (cur >= 0) { shut(); return; } const t = at0 + d; if (t >= 0 && t < 5) go(t); } }, { passive: true });
  /* the rest of the site asks the office to go somewhere */
  const jump = n => { openT = open = n ? 1 : 0; dkT = dk = n ? 0 : 1; legs = []; leg = null; shut(true); arrive(n); };
  document.addEventListener('vi:office', e => { const d = e.detail; if (d.then) { then = d.then; thenAt = d.go; if (at0 === d.go && !leg && !busy) { next(); return; } } if (d.jump) { if (at0 === 0 && !leg && !busy) jump(d.go); } else go(d.go, d.knock); });

  /* ---------- frame ---------- */
  function size() { const w = innerWidth, h = innerHeight; if (w === Wd && h === Hd) return; Wd = w; Hd = h; tall = w / h < 1.1; const d = Math.min(devicePixelRatio || 1, tall ? 2 : 1.75) * qual; R.setPixelRatio(d); R.setSize(w, h, false); S.userData.led.material.uniforms.h.value = h * d; place(); ui(); }
  let fr = 0; const vp = v3(0, 0, 0), vq = new T.Quaternion(), q2 = new T.Quaternion(), e3 = new T.Euler(), fw = v3(0, 0, 0), tp = v3(0, 0, 0); let last = performance.now(), T0 = last;
  const rest = (q, o) => o.copy(q.P).addScaledVector(q.F, -(tall ? q.back : (q.bw || 0) * (Wd / Hd < 1.5 ? 1.8 : 1)));
  function frame(now) { requestAnimationFrame(frame); if (away()) { last = now; return; } const raw = now - last; last = now; size(); const dt = Math.min(.05, raw / 1000), sm = r => calm ? 1 : 1 - Math.exp(-dt * r), t = (now - T0) / 1000;
    if (raw < 200) { cnt++; slow += raw; if (cnt === 50) { const av = slow / 50; cnt = slow = 0; if (!fixed) { if (was && av > was * .9) { qual = Math.min(1, qual / .8); fixed = true; Wd = 0; } else if (av > 21 && qual > .55) { was = av; qual *= .8; Wd = 0; } else was = 0; } } }
    mx += (mxT - mx) * sm(4); my += (myT - my) * sm(4); if (!dn && !leg) { yaw = clamp(yaw + yV, -1.05, 1.05); yV *= Math.exp(-dt * 5); }
    dk += (dkT - dk) * sm(4.5); if (dk < .004 && !dkT) dk = 0; open += (openT - open) * sm(openT ? 2.6 : 2.2); lv += (lvT - lv) * sm(12);
    /* camera */
    const A = here(); let PT = q => tall && q.up !== undefined ? q.up : q.pitch, y = A.yaw + yaw - mx * .04, p = PT(A) + pit - my * .025; rest(A, cam.position);
    if (leg) { const k = clamp((now - leg.t0) / leg.ms), e0 = k * k * k * (k * (k * 6 - 15) + 10), e = leg.m0 || leg.m1 ? k * k * (3 - 2 * k) + leg.m0 * k * (1 - k) * (1 - k) - leg.m1 * k * k * (1 - k) : e0, q = P[leg.b]; U.k.value = ss(.12, .88, e); rest(q, vp); cam.position.lerp(vp, e); let d = q.yaw - (A.yaw + leg.y0); d = Math.atan2(Math.sin(d), Math.cos(d)); y = A.yaw + leg.y0 + d * e0 - mx * .04; p = lerp(PT(A) + leg.p0, PT(q), e) - my * .025; if (k >= 1) { arrive(leg.b); y = here().yaw - mx * .04; p = PT(here()) - my * .025; } }
    cam.rotation.set(p, y, 0, 'YXZ');
    /* room left for the text */
    const on = hasPan(), ph = tall && on ? $('#pan').offsetHeight + 96 : 96; low += ((tall ? clamp(1 - (on ? ph : 40) / Hd, .4, .95) : 1) - low) * (fr++ < 3 ? 1 : sm(5)); shf += ((!tall && on ? .15 : 0) - shf) * sm(5);
    const asp = Wd / (Hd * low), tv = Math.min(tall ? .68 : .6, .9 / asp); cam.aspect = asp; cam.fov = 2 * Math.atan(tv) * 180 / Math.PI; cam.setViewOffset(Wd, Hd * low, Wd * shf, 0, Wd, Hd); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    /* door */
    let kick = 0, pulse = 0; for (let i = hits.length - 1; i >= 0; i--) { const a = (now - hits[i]) / 1000; if (a > .7) hits.splice(i, 1); else if (a > 0) { kick += Math.exp(-a * 22) * Math.sin(a * 95); pulse += Math.exp(-a * 8); } }
    leaf.rotation.y = -open * 1.68 - kick * .006; lev.rotation.z = -lv * .7; mLeaf.uniforms.br.value = (1 - .25 * open) * (1 + pulse * .1); uG.g.value = pulse * 1.1 + (at0 === 0 && !open ? .12 + .08 * Math.sin(t * 2) : 0);
    U.dk.value = at0 === 0 ? dk : 0; uL.t.value = t * .22; uL.g.value = 1; 
    dim += ((cur >= 0 ? 1 : 0) - dim) * sm(5); U.br.value = 1 - .58 * dim; U.bl.value = dim < .003 ? 0 : dim * .9;
    /* screen */
    uS.on.value += ((dk < .5 ? 1 : .0) - uS.on.value) * sm(4); uS.br.value = U.br.value; if (slK < 1) { slK = Math.min(1, slK + dt / .8); const k = slK * slK * (3 - 2 * slK); uS.k.value = k; if (slK >= 1) { uS.a.value = uS.b.value; uS.k.value = 0; } }
    const aiOn = at0 === 3 && !leg; mAsk.opacity += ((aiOn ? 1 : 0) - mAsk.opacity) * sm(5); ask.visible = mAsk.opacity > .01; ask.scale.setScalar(tall ? clamp(2 * tv * asp * 3 * .9 / 1.6, 1, 1.7) : 1.3); if (aiOn) { const c = qa < 0 ? 0 : Math.min(QA[qa][1].length, Math.floor((now - qt) / 22)); if (qn !== qa * 1000 + c) { qn = qa * 1000 + c; paint(qa, calm && qa >= 0 ? 999 : c); } }
    /* folders */
    const vh = 2 * tv, vw = vh * asp, hd = 62 / (Hd * low), Sz = tall ? Math.min(vw * .78, vh * (1 - hd) * 1.02) : Math.min(vw * .36, vh * .78), cy = tall ? -vh * hd * .45 : vh * .03, lit = 1 - .8 * dk * (at0 === 0 ? 1 : 0), sv = leg ? leg.b === 1 || (at0 === 1 && now - leg.t0 < leg.ms * .4) || (at0 < 2 && leg.b < 2) : at0 < 2; fv += ((sv ? 1 : 0) - fv) * sm(sv ? 3 : 6);
    F.forEach((f, n) => { const eT = f.eT < f.e && f.o > .3 ? f.e : f.eT, oT = f.oT > f.o && f.e < .55 ? f.o : f.oT; f.e += (eT - f.e) * sm(4.6); f.o += (oT - f.o) * sm(4.6); f.hv += ((hover === n ? 1 : 0) - f.hv) * sm(9); const e = f.e, bow = Math.sin(Math.PI * clamp(e)), g = f.g, near = e > .02, vf = ss(n * .05, .6 + n * .05, fv); g.visible = vf > .01;
      vp.set(tall ? vw * .04 : 0, cy + bow * .03, -1).applyMatrix4(cam.matrixWorld); q2.setFromEuler(e3.set(my * .05 - .02, mx * .09 + .1 - bow * .5, -.012, 'XYZ')); vq.copy(cam.quaternion).multiply(q2); g.position.copy(f.pos); const bob = Math.sin(t * .8 + f.ph) * .004 * (1 - e) * (calm ? 0 : 1) + f.hv * .03 * (1 - e); g.position.y += bob - (1 - vf) * .16; g.position.addScaledVector(tp.copy(vp).sub(f.pos), e); g.quaternion.copy(f.rot).slerp(vq, e); g.scale.setScalar(lerp(f.W, Sz, e) * (1 + .04 * f.hv * (1 - e)) * (.7 + .3 * vf));
      const base = 10 + n + (near ? 50 : 0), br = lerp(1 - .75 * dim, 1, clamp(e * 1.6)) * lit, lg = mx * .35 + Math.sin(t * .35 + f.ph) * .07 + bow * .9; f.sh.visible = near; f.sh.material.uniforms.o.value = .55 * e; f.sh.renderOrder = base; f.bk.position.z = -.012; f.bk.renderOrder = base + .1; f.bk.visible = near; f.pv.rotation.y = -f.o * 2.93; f.cv.renderOrder = base + (f.o > .5 ? .2 : .9); f.cv.material.uniforms.o.value = f.o > .5 ? lerp(1, .8, (f.o - .5) * 2) : .97 * vf; [f.bk, f.cv, ...f.pg].forEach(m => { m.material.depthTest = !near; }); [f.bk, f.cv].forEach(m => { const u = m.material.uniforms; u.br.value = br; u.l.value = lg; u.hv.value = Math.max(f.hv, bow); });
      f.pg.forEach((m, i) => { const tg = (i - f.act + 3) % 3, r0 = f.pgv[i]; f.pgv[i] += (tg - r0) * sm(6.5); const r = f.pgv[i], fl = tg - r > .15 && tg === 2 ? Math.sin(Math.PI * clamp((2 - r) / 2)) : 0, o = f.o; m.visible = o > .002; m.scale.set(.95, .711 * .95, 1); m.position.set(o * (.02 + r * .055 + fl * .55), o * (r * .045 + fl * .1), .002 - r * .004 + fl * .12); m.rotation.set(0, -fl * .5, o * (-.035 * r + .008 - fl * .12)); m.material.uniforms.br.value = lerp(1, 1 - .17 * r, o); m.renderOrder = base + .6 - r * .1; });
      f.rf.visible = f.low && e < .9 && vf > .01; if (f.rf.visible) { f.rf.position.set(f.pos.x, 2 * .786 - f.pos.y - bob, f.pos.z); f.rf.quaternion.copy(f.rot); f.rf.quaternion.x *= -1; f.rf.quaternion.z *= -1; f.rf.scale.set(f.W, -f.W * .711, 1); f.rf.material.uniforms.o.value = .34 * vf * (1 - e) * lit * (1 - .8 * dim); } });
    R.render(S, cam);
    /* labels on the things in the room */
    $$('.tag').forEach(b => { const i = +b.dataset.n, q = P[i]; let v = !leg && !busy && at0 > 0 && i !== at0 && cur < 0; if (v) { tp.set(...q.tag).project(cam); let X = (tp.x + 1) / 2 * Wd; const Y = (1 - tp.y) / 2 * Hd, w = b.offsetWidth / 2, lim = tall ? Hd - (on ? $('#pan').offsetHeight : 0) - 130 : Hd - 130, rx = !tall && on ? Wd * .62 : Wd; v = tp.z < 1 && Math.abs(tp.x) < (!tall ? 1.15 : Math.abs(yaw) > .3 ? 1.7 : .8) && X - w < rx - 6 && Y > 74 && Y < lim; if (v) X = clamp(X, w + 8, rx - w - 8); if (v) b.style.transform = `translate(${Math.round(X - w)}px,${Math.round(Y - 22)}px)`; } const s = v ? 1 : 0; if (b.style.opacity != s) { b.style.opacity = s; b.style.visibility = v ? 'visible' : 'hidden'; } });
  }
  paint(-1, 0); document.fonts.load('800 100px Manrope', 'АБ').catch(() => {}).finally(() => { paint(-1, 0); qn = -1; requestAnimationFrame(frame); if (root.dataset.inside) jump(1); setTimeout(() => { O.classList.add('open'); ui(); near(); }, 150); });
  window.__o = { xy: n => { const p = (n === 'ask' ? ask : n < 0 ? F[cur].pg[F[cur].act] : F[n].cv).getWorldPosition(v3(0, 0, 0)).project(cam); return [(p.x + 1) / 2 * Wd, (1 - p.y) / 2 * Hd]; }, go, show, shut, slide, jump, look: (a, b = 0) => { yaw = a; pit = b; }, st: () => ({ at: P[at0].k, moving: !!leg || busy, cur, sl, yaw, dpr: R.getPixelRatio(), tris: R.info.render.triangles, calls: R.info.render.calls }), legAt: k => { if (leg) { leg.ms = 1e9; leg.t0 = performance.now() - k * 1e9; } } };
}
boot().catch(e => { console.warn('3D', e); site('fail'); });
