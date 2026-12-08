const ICON = {
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', map: '<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2ZM9 4v14M15 6v14"/>', list: '<path d="M6 3h12v18l-6-4-6 4Z"/>',
  gear: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', close: '<path d="M6 6l12 12M18 6 6 18"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', locate: '<path d="m21 3-7.5 18-2.5-8-8-2.5Z"/>', star: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8Z"/>',
  resto: '<path d="M7 3v18M4.5 3v5a2.5 2.5 0 0 0 5 0V3M17 21V3c-2.5 1.5-3.5 5-3 10h3"/>', cafe: '<path d="M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6ZM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3"/>', shop: '<path d="M5 8h14l-1 13H6ZM9 10V6a3 3 0 0 1 6 0v4"/>',
  market: '<path d="M3 4h2l2.5 11h10L20 7H6"/><circle cx="9" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>', activity: '<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4ZM14 7v10"/>', nature: '<path d="m12 3 6 8h-3l4 6H5l4-6H6ZM12 17v4"/>', other: '<path d="M12 21s-7-6-7-11.5a7 7 0 0 1 14 0C19 15 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  up: '<path d="m6 15 6-6 6 6"/>', down: '<path d="m6 9 6 6 6-6"/>', trash: '<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>', undo: '<path d="M9 7 4 12l5 5M4 12h11a5 5 0 0 1 0 10h-2"/>', share: '<path d="M12 3v13M7 8l5-5 5 5M5 14v6h14v-6"/>', translate: '<path d="M4 5h9M8 3v2M6 5c1 4 4 7 7 8M12 5c-1 4-4 7-8 8M14 20l4-9 4 9M15.5 17h5"/>', filter: '<path d="M4 6h16M7 12h10M10 18h4"/>', chev: '<path d="m9 5 7 7-7 7"/>', heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11Z"/>', check: '<path d="m5 12 5 5 9-10"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', camera: '<path d="M4 8h3l1.5-2h7L17 8h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/>', left: '<path d="m15 5-7 7 7 7"/>',
};
const COLOR = { resto: '#ff9500', cafe: '#a2845e', shop: '#ffb800', market: '#34aadc', activity: '#af52de', nature: '#34c759', other: '#ff3b30' };
const PAGES = ['search', 'mine', 'profile', 'settings', 'user', 'edit', 'around', 'trip', 'trash', 'recap'];
const ACCENTS = { blue: ['#007aff', '#0a84ff'], violet: ['#7c4dff', '#9d7bff'], pink: ['#e0245e', '#ff4d85'], orange: ['#f06a00', '#ff8a1f'], green: ['#1c9c4f', '#30d158'], teal: ['#00969a', '#2dd4cf'] };
const SIZES = { s: .92, m: 1, l: 1.12, xl: 1.26 };

const $ = s => document.querySelector(s);
const read = (k, d) => { try { return JSON.parse(localStorage.getItem('repere-' + k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem('repere-' + k, JSON.stringify(v)); } catch { /* préférence non gardée */ } };

let viewing = null, me = null, places = [], wishes = [], tab = 'places', tagPick = null, screen = ['home'], mode = 'profiles', query = '', filter = null, found = [], asked = 0, signup = false, shownScreen = 'home';
let trash = [], myPos = null, lastBucket = -1, lastTab = null;
let accent = read('accent', 'blue'), mapStyle = read('mapStyle', 'classic'), textSize = read('textSize', 'm'), recapOn = read('recapOn', false), remindOn = read('remindOn', false);
let calm = read('calm', false);
let lang = read('lang', 'fr'), theme = read('theme', 'dark'), searched = read('searched', []);

// « Animations réduites » : toutes les animations deviennent instantanées.
const nativeAnimate = Element.prototype.animate;
Element.prototype.animate = function (keys, opts) { if (calm) opts = typeof opts === 'object' ? { ...opts, duration: 1, delay: 0 } : 1; return nativeAnimate.call(this, keys, opts); };
function getPos() {
  return new Promise((ok, ko) => {
    if (myPos && Date.now() - myPos.t < 60000) { ok(myPos); return; }
    if (!navigator.geolocation) { ko(new Error('gps')); return; }
    quiet();
    navigator.geolocation.getCurrentPosition(p => { myPos = { lat: p.coords.latitude, lng: p.coords.longitude, t: Date.now() }; ok(myPos); }, ko, { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 });
  });
}
const t = k => T[k][Object.keys(LANG).indexOf(lang)] ?? T[k][1];
function el(tag, props = {}, ...kids) { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; }
function icon(n) { const s = el('span'); s.innerHTML = `<svg class="i" viewBox="0 0 24 24">${ICON[n]}</svg>`; return s.firstChild; }
function dot(c) { const d = el('span', { className: 'dot' }, icon(c)); d.style.background = COLOR[c]; return d; }
const group = (...rows) => el('div', { className: 'group' }, ...rows);
const empty = key => el('div', { className: 'empty', textContent: t(key) });
const button = (key, cls, onclick) => el('button', { className: cls, textContent: t(key), onclick });
const row = (p, sub, fn) => el('button', { className: 'row', onclick: fn }, dot(p.category), el('div', {}, el('div', { textContent: p.name }), el('div', { className: 'sub', textContent: sub })));
const link = (iconName, label, fn) => el('button', { className: 'row', onclick: fn }, icon(iconName), el('div', { textContent: label }), el('span', { className: 'sub', textContent: '›' }));
const placeSub = p => [p.rating ? p.rating + '/5' : '', p.address].filter(Boolean).join(' · ');
const placeRows = list => group(...(list.length ? list.map(p => row(p, placeSub(p), () => go('detail', p))) : [empty('empty')]));
const isDark = () => theme === 'dark' || (theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);

function toast(key, keep, raw) {
  const d = $('#demo'); d.textContent = raw || t(key); clearTimeout(toast.timer);
  if (!keep) toast.timer = setTimeout(() => { d.textContent = ''; }, raw ? 7000 : 3500);
}
// Exécute une action serveur ; en cas d'échec, affiche la raison technique.
async function attempt(action) {
  try { await action(); return true; } catch (e) {
    console.error(e);
    if (!navigator.onLine) { toast('needOnline'); return false; }
    toast('failed', false, `${t('failed')} : ${e?.message || e?.error_description || e?.code || ''}`.slice(0, 160));
    return false;
  }
}
const wait = ms => new Promise(ok => setTimeout(ok, ms));
let quietUntil = 0;
const quiet = () => { quietUntil = Date.now() + 90000; };
const hue = text => [...text].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 360, 7);
const rgba = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };
function countUp(node, n) {
  const t0 = performance.now();
  const step = now => { const k = Math.min(1, (now - t0) / 800); node.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

// Ouvre un résultat de recherche : un pays ou une ville cadre la carte, une adresse affiche les lieux autour.
function openFound(p, fromFinder) {
  if (p.kind === 'area') { go('home'); carte.goTo(p, p.zoom); } else if (p.kind === 'address' || fromFinder) explore({ lat: p.lat, lng: p.lng });
  else go('detail', p);
}
function buildFinder() {
  const box = $('#finder'), list = el('div', { className: 'flist' });
  const input = el('input', { placeholder: t('finder'), autocapitalize: 'none', autocomplete: 'off', enterKeyHint: 'search' });
  const clear = el('button', { className: 'x', ariaLabel: 'Effacer', hidden: true, onclick: () => { input.value = ''; list.replaceChildren(); clear.hidden = true; input.focus(); } }, icon('close'));
  const SPRING = 'cubic-bezier(.3,1.7,.5,1)';
  let timer = 0, n = 0;
  input.onfocus = () => { box.classList.add('focus'); box.querySelector('.fbar .i')?.animate?.([{ transform: 'scale(1) rotate(0)' }, { transform: 'scale(1.35) rotate(-14deg)', offset: .4 }, { transform: 'scale(1) rotate(0)' }], { duration: 600, easing: SPRING }); };
  input.onblur = () => box.classList.remove('focus');
  // Petit rebond quand on touche la barre.
  box.addEventListener('pointerdown', () => box.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(.95)', offset: .35 }, { transform: 'scale(1.025)', offset: .7 }, { transform: 'scale(1)' }], { duration: 520, easing: 'ease-out' }));
  const show = (rows, bad) => {
    list.replaceChildren(...rows);
    if (!rows.length) return;
    list.animate?.([{ opacity: 0, transform: 'scaleY(.6) translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 480, easing: SPRING });
    [...list.children].forEach((r, k) => r.animate?.([{ opacity: 0, transform: 'translateY(-18px) scale(.9)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: 60 + k * 60, easing: SPRING, fill: 'backwards' }));
  };
  input.oninput = () => {
    const was = clear.hidden; clear.hidden = !input.value; clearTimeout(timer);
    if (was && !clear.hidden) clear.animate?.([{ transform: 'scale(0)' }, { transform: 'scale(1.25)', offset: .6 }, { transform: 'scale(1)' }], { duration: 420, easing: 'ease-out' });
    const q = input.value.trim();
    if (q.length < 2) { list.replaceChildren(); return; }
    timer = setTimeout(async () => {
      const id = ++n; let found = [], failed = false;
      try { found = await carte.search(q, lang); } catch (e) { console.warn(e); failed = true; }
      if (id !== n) return;
      show(found.length ? found.slice(0, 6).map(p => el('button', { className: 'frow', onmousedown: e => e.preventDefault(), onclick: () => { input.value = ''; clear.hidden = true; list.replaceChildren(); input.blur(); openFound(p, true); } },
        dot(p.category), el('div', {}, el('b', { textContent: p.name }), el('span', { textContent: p.address })))) : [el('div', { className: 'empty', textContent: t(failed ? 'searchFail' : 'none') })]);
    }, 280);
  };
  box.replaceChildren(el('div', { className: 'fbar' }, icon('search'), input, clear), list);
}
function cascade(items) {
  [...items].slice(0, 14).forEach((e, i) => e.animate?.([{ opacity: 0, transform: 'translateY(26px) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 560, delay: i * 55, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'backwards' }));
}
// Chargement : des blocs qui brillent, sans texte.
const skeleton = (n = 4) => el('div', { className: 'skels' }, ...Array.from({ length: n }, () => el('div', { className: 'skel' }, el('i'), el('div', {}, el('b'), el('s')))));
function avatar(u, xl) {
  const url = u.preview || backend.avatarUrl(u);
  const a = el('span', { className: 'ava' + (xl ? ' xl' : ''), textContent: url ? '' : (u.name?.[0] || '?').toUpperCase() });
  if (url) a.style.backgroundImage = `url("${url}")`;
  return a;
}
const title = (text, ...extra) => $('#head').replaceChildren(el('div', { className: 'title' }, el('b', { textContent: text })), ...extra);
const heading = (text, sub, to = 'home') => $('#head').replaceChildren(el('div', { className: 'title' }, el('b', { textContent: text }), el('span', { textContent: sub || '' })),
  el('button', { className: 'circle', ariaLabel: 'Fermer', onclick: () => go(to) }, icon('close')));
const back = to => el('button', { className: 'circle', ariaLabel: 'Retour', textContent: '‹', onclick: () => go(to) });

// Image réduite (et recadrée en carré si demandé), sans métadonnées, avant envoi.
async function shrink(file, max, square) {
  let img, w, h;
  try { img = await createImageBitmap(file); w = img.width; h = img.height; } catch {
    img = await new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ko(new Error('Image illisible')); i.src = URL.createObjectURL(file); });
    w = img.naturalWidth; h = img.naturalHeight;
  }
  const side = square ? Math.min(w, h) : 0, sx = square ? (w - side) / 2 : 0, sy = square ? (h - side) / 2 : 0, sw = square ? side : w, sh = square ? side : h;
  const k = Math.min(1, max / Math.max(sw, sh));
  const c = el('canvas', { width: Math.round(sw * k), height: Math.round(sh * k) });
  c.getContext('2d').drawImage(img, sx, sy, sw, sh, 0, 0, c.width, c.height);
  return new Promise((ok, ko) => c.toBlob(b => (b ? ok(b) : ko(new Error('Image illisible'))), 'image/jpeg', 0.85));
}

async function refreshAccount() {
  try {
    me = await backend.me();
    if (!me) { places = []; wishes = []; trash = []; return; }
    const quietly = (fn, fallback) => fn().catch(e => { console.warn(e); return fallback; });
    [places, trash, wishes] = await Promise.all([
      backend.placesOf(me.id),
      quietly(() => backend.trashOf(me.id), []),
      quietly(() => backend.wishesOf(me.id), read('cache', {}).wishes || []),
    ]);
    const old = trash.filter(p => Date.now() - new Date(p.deleted_at) > 30 * 864e5);
    old.forEach(p => backend.purge(p).catch(e => console.warn(e)));
    trash = trash.filter(p => !old.includes(p));
  } catch (e) {
    const c = read('cache', null);
    if (navigator.onLine || !c?.me) throw e;
    ({ me, places, wishes } = { me: c.me, places: c.places || [], wishes: c.wishes || [] });
  }
}
// Copie locale : l'app reste utilisable sans réseau, et le widget Android est mis à jour.
let lastSnap = '';
setInterval(() => {
  Reminders.sync(remindOn && Boolean(me), wishes, t('remindBody'));
  const snap = JSON.stringify(me ? { me, places, wishes } : null);
  if (snap === lastSnap) return;
  lastSnap = snap;
  try { if (me) localStorage.setItem('repere-cache', snap); else localStorage.removeItem('repere-cache'); } catch { /* plein */ }
  try {
    window.Capacitor?.Plugins?.Widget?.refresh({ json: JSON.stringify(me ? { name: me.name, places: places.length, wishes: wishes.length, next: wishes.slice(0, 3).map(w => w.name) } : {}) });
  } catch { /* pas de widget */ }
}, 2500);
function netState() {
  $('#app').classList.toggle('offline', !navigator.onLine);
  $('#offbar').textContent = t('offlineBar');
}
addEventListener('online', () => { netState(); if (me) refreshAccount().then(render).catch(() => {}); });
addEventListener('offline', netState);
async function enter() {
  await attempt(refreshAccount);
  if (!me) return;
  await intro('', () => { $('#auth').hidden = true; go('home'); }, 2100);
}
async function logout() { await attempt(() => backend.signOut()); me = null; places = []; wishes = []; try { localStorage.removeItem('repere-cache'); } catch { /* rien */ } viewing = null; go('home'); showAuth(); }

// ----- Écran de chargement : animation 2D du logo ; la carte apparaît à travers l'étoile qui grandit -----
const S = $('#splash');
let chain = Promise.resolve();
function splashPlay() {
  S.classList.remove('play'); void S.offsetWidth; S.classList.add('play');
  $('#sp-hole-g').style.transform = 'translate(0px,0px) scale(0)';
  S.querySelector('.sp-star').style.visibility = '';
}
function splashShow(msg, instant) {
  const was = S.classList.contains('on');
  S.classList.add('on');
  if (was && S.classList.contains('play')) return Promise.resolve();
  splashPlay();
  return Promise.resolve();
}
async function splashHide() {
  if (!S.classList.contains('on')) return;
  const logo = $('#sp-logo');
  S.style.borderRadius = '0 0 50% 50% / 0 0 70px 70px';
  const jump = logo.animate?.([{ transform: 'translateY(0) scale(1,1)' }, { transform: 'translateY(10px) scale(1.14,.84)', offset: .2 }, { transform: 'translateY(-60vh) scale(.92,1.18)' }], { duration: 750, easing: 'cubic-bezier(.5,0,.8,.6)', fill: 'forwards' });
  const lift = S.animate?.([{ transform: 'translateY(0)' }, { transform: 'translateY(-106%)' }], { duration: 900, delay: 120, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
  await (lift ? lift.finished.catch(() => {}) : wait(0));
  [jump, lift].forEach(x => x?.cancel());
  S.style.borderRadius = '';
  S.classList.remove('on', 'play');
}
// Affiche le loader, prépare l'application derrière, puis la révèle (les appels s'enchaînent sans se mélanger).
function intro(msg, prepare, min = 1400) {
  chain = chain.then(async () => {
    const t0 = Date.now();
    await splashShow(msg);
    try { await prepare?.(); } catch (e) { console.error(e); }
    await wait(Math.max(0, min - (Date.now() - t0)));
    await splashHide();
  });
  return chain;
}

async function showAuth(message) {
  const box = $('#auth');
  const email = el('input', { className: 'field', type: 'email', placeholder: t('email'), autocomplete: 'email' });
  const pass = el('input', { className: 'field', type: 'password', placeholder: t('password'), autocomplete: signup ? 'new-password' : 'current-password' });
  const handle = el('input', { className: 'field', placeholder: t('username'), maxLength: 20, autocapitalize: 'none' });
  const info = el('p', { textContent: message ? t(message) : '' });
  const guest = button('guest', 'link', () => { write('guest', true); intro('', () => { box.hidden = true; go('search'); }, 2000); });
  const logo = [el('img', { className: 'logo', src: './logo.png', alt: 'Findys', style: 'width:84px;height:84px;border-radius:20px;background:#fff;object-fit:cover' }), el('h1', { textContent: 'Findys' }), el('p', { textContent: 'find yourself', style: 'margin-top:-4px;opacity:.6' }), el('p', { textContent: t('welcome') })];
  box.dir = lang === 'ar' ? 'rtl' : 'ltr';
  box.hidden = false;
  if (!backend.ready) return box.replaceChildren(...logo, el('p', { textContent: t('notReady') }), guest);

  const social = el('div', { style: 'display:contents' });
  const submit = button(signup ? 'signup' : 'login', 'btn main', async () => {
    const address = email.value.trim(), h = handle.value.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(address) || pass.value.length < 8) { info.textContent = t('invalid'); return; }
    if (signup && !/^[a-z0-9_]{3,20}$/.test(h)) { info.textContent = t('taken'); return; }
    submit.disabled = true;
    try {
      if (!signup) await backend.signIn(address, pass.value);
      else if (!(await backend.signUp(address, pass.value, h))) { info.textContent = t('checkMail'); return; }
      await enter();
    } catch (e) {
      info.textContent = e.message === 'handle' ? t('taken') : e.message || t('failed');
    } finally { submit.disabled = false; }
  });
  const forgot = button('forgot', 'link', async () => {
    if (!email.value.includes('@')) { info.textContent = t('invalid'); return; }
    if (await attempt(() => backend.reset(email.value.trim()))) info.textContent = t('checkMail');
  });
  box.replaceChildren(...logo, social, email, pass, ...(signup ? [handle] : []), info, submit,
    button(signup ? 'login' : 'signup', 'link', () => { signup = !signup; showAuth(); }), ...(signup ? [] : [forgot]), guest);
  const names = { apple: 'Apple', google: 'Google', twitch: 'Twitch' };
  social.replaceChildren(...(await backend.providers()).map(p =>
    el('button', { className: 'btn social', textContent: `${t('with')} ${names[p]}`, onclick: () => { quiet(); attempt(() => backend.oauth(p)); } })));
}
function showNewPassword() {
  const box = $('#auth'), pass = el('input', { className: 'field', type: 'password', placeholder: t('password'), autocomplete: 'new-password' });
  box.hidden = false;
  box.replaceChildren(el('h1', { textContent: t('newPassword') }), pass, button('save', 'btn main', async () => {
    if (pass.value.length >= 8 && await attempt(() => backend.setPassword(pass.value))) await enter(); else if (pass.value.length < 8) toast('invalid');
  }));
}

function gate() {
  $('#content').replaceChildren(empty(backend.ready ? 'gate' : 'notReady'), button('login', 'btn main', () => showAuth()),
    el('div', { style: 'margin-top:12px' }, group(link('gear', t('settings'), () => go('settings')))));
}

function categories() {
  return el('div', { className: 's-grid' }, ...Object.keys(COLOR).map(c => el('button', { className: 's-cat' + (filter === c ? ' on' : filter ? ' off' : ''), onclick: () => { filter = filter === c ? null : c; render(); } }, dot(c), t(c))));
}
const userRow = (u, end) => el('div', { className: 'row' }, el('button', { style: 'display:flex;gap:12px;align-items:center;flex:1;text-align:start;min-width:0', onclick: () => openUser(u) },
  avatar(u), el('span', {}, el('div', { textContent: u.name }), el('div', { className: 'sub', textContent: '@' + u.handle }))), ...(end ? [end] : []));
function openUser(u) {
  searched = [u.id, ...searched.filter(id => id !== u.id)].slice(0, 8); write('searched', searched);
  go('user', u);
}

async function results() {
  const box = $('#results'), id = ++asked, q = query.trim();
  if (!box) return;
  const current = () => id === asked && box.isConnected;
  if (mode === 'places') {
    let list = [];
    if (q.length > 2) { if (!(await attempt(async () => { list = await carte.search(q, lang); })) || !current()) return; }
    else if (filter) list = carte.pois().sort((a, b) => carte.metres(carte.center(), a) - carte.metres(carte.center(), b));
    list = list.filter(p => !filter || p.category === filter).slice(0, 30);
    box.replaceChildren(categories(), ...(list.length ? [group(...list.map(p => row(p, p.address || t(p.category), () => openFound(p, false))))] : q ? [empty('none')] : []));
    cascade(box.querySelectorAll('.row'));
    return;
  }
  if (!backend.ready) { box.replaceChildren(); return; }
  let list = [], old = [];
  if (!(await attempt(async () => { list = q ? await backend.findProfiles(q) : []; old = q ? [] : await backend.profilesById(searched); })) || !current()) return;
  const out = [];
  old.sort((a, b) => searched.indexOf(a.id) - searched.indexOf(b.id));
  if (old.length) {
    out.push(el('div', { className: 's-head' }, el('h4', { textContent: t('history') }),
      button('clear', 'link', () => { searched = []; write('searched', searched); results(); })),
    group(...old.map(u => userRow(u, el('button', { className: 'circle', ariaLabel: t('remove'), onclick: () => { searched = searched.filter(x => x !== u.id); write('searched', searched); results(); } }, icon('close'))))));
  }
  if (list.length) out.push(group(...list.map(u => userRow(u))));
  else if (q) out.push(empty('none'));
  box.replaceChildren(...out);
  cascade(box.querySelectorAll('.row'));
}

function wishList() {
  return [wishes.length ? el('div', { className: 'plist' }, ...wishes.map(w => pcard({ ...w, wish: true }, () => go('detail', { ...w, wish: true }), w.address))) : empty('noWishes')];
}
// Profil : photo + chiffres, nom, bio, puis lieux filtrables.
function pcard(p, fn, extra) {
  const meta = [t(p.category), p.rating ? '★ ' + p.rating : '', p.draft ? t('draft') : '', me && p.user_id === me.id && !p.is_public && !p.wish && !p.draft ? t('private') : '', p.d ? geo.format(p.d) : '', extra].filter(Boolean).join(' · ');
  const tile = el('span', { className: 'ptile' }, icon(p.wish ? 'heart' : p.category));
  const c = el('button', { className: 'place', onclick: fn }, tile,
    el('div', { className: 'pmain' }, el('b', { textContent: p.name }), el('span', { className: 'pmeta', textContent: meta }),
      ...(p.tags?.length ? [el('div', { className: 'ptags' }, ...p.tags.slice(0, 3).map(x => el('i', { textContent: '#' + x })))] : [])), icon('chev'));
  c.style.setProperty('--c', COLOR[p.category]);
  return c;
}
function placesBlock(list, own) {
  const used = Object.keys(COLOR).filter(c => list.some(p => p.category === c));
  let pick = null, tg = null, minR = 0, maxKm = 0, open = false;
  const alltags = [...new Set(list.flatMap(p => p.tags || []))].slice(0, 30);
  const holder = el('div', { className: 'plist' }), panel = el('div', { className: 'fpanel' }), head = el('div', { className: 'lhead' });
  const chips = el('div', { className: 's-grid' }), tagRow = el('div', { className: 'tgrow' }), rateRow = el('div', { className: 'tgrow' }), kmRow = el('div', { className: 'tgrow' });
  const count = () => [pick, tg, minR, maxKm].filter(Boolean).length;
  const chip = (label, on, fn) => el('button', { className: 'tg' + (on ? ' on' : ''), textContent: label, onclick: fn });
  const filtered = list.length > 3 || used.length > 1;
  const drawPanel = () => {
    tagRow.replaceChildren(...alltags.map(x => chip('#' + x, tg === x, () => { tg = tg === x ? null : x; drawAll(); })));
    rateRow.replaceChildren(el('span', { className: 'fl', textContent: t('minRating') }), ...[3, 4, 5].map(n => chip('★ ' + n + '+', minR === n, () => { minR = minR === n ? 0 : n; drawAll(); })));
    kmRow.replaceChildren(el('span', { className: 'fl', textContent: t('distance') }), ...[1, 5, 20].map(n => chip('< ' + n + ' km', maxKm === n, async () => {
      if (maxKm === n) { maxKm = 0; drawAll(); return; }
      try { await getPos(); maxKm = n; } catch { toast('nogps'); }
      drawAll();
    })));
    chips.replaceChildren(...used.map(c => el('button', { className: 's-cat' + (pick === c ? ' on' : pick ? ' off' : ''), onclick: () => { pick = pick === c ? null : c; drawAll(); } }, dot(c), t(c))));
    panel.replaceChildren(...(used.length > 1 ? [chips] : []), ...(alltags.length ? [tagRow] : []), rateRow, kmRow,
      ...(count() ? [el('button', { className: 'link', textContent: t('reset'), onclick: () => { pick = tg = null; minR = maxKm = 0; drawAll(); } })] : []));
  };
  const drawHead = () => {
    head.replaceChildren(el('b', { textContent: String(shownCount) }), el('span', { textContent: ' ' + t('placesTab').toLowerCase() }), el('i', { className: 'sp' }),
      ...(filtered ? [el('button', { className: 'fbtn' + (open || count() ? ' on' : ''), onclick: () => { open = !open; panel.classList.toggle('open', open); drawHead(); } }, icon('filter'), t('filters'), ...(count() ? [el('em', { textContent: String(count()) })] : []))] : []));
  };
  let shownCount = list.length;
  function drawAll() {
    drawPanel();
    let shown = list.filter(p => (!pick || p.category === pick) && (!tg || (p.tags || []).includes(tg)) && (p.rating || 0) >= minR);
    if (maxKm && myPos) shown = shown.map(p => ({ ...p, d: geo.metres(myPos, p) })).filter(p => p.d <= maxKm * 1000).sort((a, b) => a.d - b.d);
    shownCount = shown.length; drawHead();
    holder.replaceChildren(...(shown.length ? shown.map(p => pcard(p, () => go('detail', p))) : [el('div', { className: 'empty', textContent: count() ? t('none') : own ? t('emptyHint') : '' })]));
    cascade(holder.children);
  }
  drawAll();
  return [head, panel, holder];
}
function badgeRow(list, wl) {
  const done = badgesOf(list, wl);
  return done.length ? [el('div', { className: 'lhead' }, el('b', { textContent: t('badges') })), el('div', { className: 'badges' }, ...done.map(b => el('div', { className: 'badge2' }, el('span', { className: 'bi' }, icon(b.icon)), el('span', { textContent: t(b.key) }))))] : [];
}
function profileCard(u, list, own, noStats) {
  const stat = (n, label) => el('div', { className: 'hs' }, el('b', { textContent: n }), el('span', { textContent: label }));
  const out = [el('div', { className: 'hero' },
    el('div', { className: 'ringav' }, avatar(u, true)),
    el('div', { className: 'pname', textContent: u.name }),
    el('div', { className: 'phandle', textContent: '@' + u.handle }),
    ...(u.bio ? [el('p', { className: 'pbio', textContent: u.bio })] : []),
    ...(noStats ? [] : [el('div', { className: 'hstats' }, stat(list.length, t('placesTab')), stat(list.filter(p => p.rating >= 4).length, t('top')), stat(new Set(list.map(p => p.category)).size, t('cats')))]),
    ...(own ? [el('div', { className: 'hbtns' }, button('editProfile', 'btn main', () => go('edit')), el('button', { className: 'btn sq', ariaLabel: t('settings'), onclick: () => go('settings') }, icon('gear')))] : []))];
  return out;
}
// Un sélecteur de fichier : l'application ne doit pas croire qu'on la quitte.
const picker = (input, onpick) => { input.className = 'vh'; input.onclick = quiet; input.onchange = e => onpick(e.target.files[0]); return input; };

const VIEWS = {
  home() {},
  search() {
    title(t('search'));
    const placeholder = () => t(mode === 'profiles' ? 'findProfile' : 'search');
    const clear = el('button', { className: 'x', ariaLabel: t('clear'), hidden: !query, onclick: () => { input.value = ''; query = ''; clear.hidden = true; results(); input.focus(); } }, icon('close'));
    const input = el('input', { value: query, placeholder: placeholder(), autocapitalize: 'none', enterKeyHint: 'search', oninput: e => { query = e.target.value; clear.hidden = !query; clearTimeout(input.timer); input.timer = setTimeout(results, 350); } });
    const side = lang === 'ar' ? -1 : 1, thumb = el('i', { className: 's-thumb' });
    thumb.style.transform = mode === 'places' ? `translateX(${side * 100}%)` : '';
    const buttons = [['profiles', 'profiles'], ['places', 'placesTab']].map(([k, label]) => el('button', { className: mode === k ? 'on' : '', textContent: t(label), onclick: () => switchTab(k) }));
    function switchTab(k) {
      if (k === mode) return;
      const dir = k === 'places' ? 1 : -1;
      mode = k; query = ''; filter = null; input.value = ''; clear.hidden = true; input.placeholder = placeholder();
      thumb.style.transform = k === 'places' ? `translateX(${side * 100}%)` : '';
      buttons.forEach((b, i) => b.classList.toggle('on', i === (k === 'places' ? 1 : 0)));
      const box = $('#results'), ease = 'cubic-bezier(.22,1,.36,1)';
      const swap = () => { box.replaceChildren(); results(); box.animate?.([{ opacity: 0, transform: `translateX(${24 * dir}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: ease }); };
      const out = box.animate?.([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-24 * dir}px)` }], { duration: 160, easing: 'ease-in', fill: 'forwards' });
      if (out) out.finished.then(() => { out.cancel(); swap(); }).catch(swap); else swap();
    }
    $('#content').replaceChildren(el('div', { className: 's-wrap' }, el('label', { className: 's-field' }, icon('search'), input, clear), el('div', { className: 's-seg' }, thumb, ...buttons), el('div', { id: 'results', className: 's-results' })));
    results();
  },
  async user(u) {
    title('@' + u.handle, back('search'));
    const hidden = u.is_private && !(me && me.id === u.id);
    $('#content').replaceChildren(...profileCard(u, [], false, hidden));
    if (hidden) {
      $('#content').append(el('div', { className: 'private' }, el('span', { className: 'lockring' }, icon('lock')), el('b', { textContent: t('privAcc') }), el('span', { textContent: t('privHint') })));
      return;
    }
    let list = [];
    if (!(await attempt(async () => { list = await backend.placesOf(u.id); })) || screen[1] !== u) return;
    const seeMap = list.length ? [button('seeMap', 'btn main seemap', () => { viewing = { user: u, places: list }; go('home'); carte.fit(list); })] : [];
    $('#content').replaceChildren(...profileCard(u, list, false), ...seeMap, ...badgeRow(list, []), el('div', { className: 'gap' }), ...(list.length ? placesBlock(list, false) : [el('div', { className: 'empty', textContent: t('noPublic') })]));
  },
  mine() {
    title(t('mine'));
    if (!me) return gate();
    const side = lang === 'ar' ? -1 : 1, thumb = el('i', { className: 's-thumb' });
    thumb.style.transform = tab === 'wishes' ? `translateX(${side * 100}%)` : '';
    const body = el('div');
    const fill = () => { body.replaceChildren(...(tab === 'wishes' ? wishList() : placesBlock(places, true))); if (tab === 'wishes') cascade(body.querySelectorAll('.place')); };
    const bs = [['places', t('mine')], ['wishes', t('wishTab')]].map(([k, label]) => el('button', { className: tab === k ? 'on' : '', textContent: label, onclick: () => {
      if (k === tab) return; tab = k;
      thumb.style.transform = k === 'wishes' ? `translateX(${side * 100}%)` : '';
      bs.forEach((b, i) => b.classList.toggle('on', i === (k === 'wishes' ? 1 : 0)));
      body.animate?.([{ opacity: 0, transform: `translateX(${24 * (k === 'wishes' ? 1 : -1)}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
      fill();
    } }));
    const tile = (i, label, sub, fn) => el('button', { className: 'qtile', onclick: fn }, el('span', { className: 'qi' }, icon(i)), el('b', { textContent: label }), el('span', { textContent: sub }));
    $('#content').replaceChildren(el('div', { className: 'qtiles' }, tile('locate', t('around'), `${places.filter(p => !p.draft).length + wishes.length}`, () => go('around')), tile('map', t('trip'), `${places.filter(p => !p.draft).length}`, () => go('trip', { from: 'mine' }))),
      el('div', { className: 's-seg', style: 'margin:16px 0 12px' }, thumb, ...bs), body);
    cascade($('#content').querySelectorAll('.qtile'));
    fill();
  },
  profile() {
    if (!me) { title(t('profile')); return gate(); }
    title(t('profile'), el('button', { id: 'burger', ariaLabel: 'Menu', onclick: () => { $('#menu').hidden = !$('#menu').hidden; } }, icon('menu')));
    const real = places.filter(p => !p.draft), latest = real.slice(0, 3);
    $('#content').replaceChildren(...profileCard(me, real, true),
      ...(recapOn ? [el('button', { className: 'recapcard', onclick: () => go('recap') }, icon('star'), el('div', {}, el('b', { textContent: `${t('recap')} ${new Date().getFullYear()}` }), el('span', { textContent: t('share') })), icon('chev'))] : []),
      ...badgeRow(real, wishes),
      ...(latest.length ? [el('div', { className: 'lhead' }, el('b', { textContent: t('mine') }), el('i', { className: 'sp' }), el('button', { className: 'link', textContent: `${t('placesTab')} (${real.length})`, onclick: () => go('mine') })),
        el('div', { className: 'plist' }, ...latest.map(p => pcard(p, () => go('detail', p))))] : [el('div', { className: 'empty', textContent: t('emptyHint') })]));
    cascade($('#content').querySelectorAll('.hero > *, .recapcard, .badge2, .place'));
  },
  edit() {
    title(t('editProfile'), back('profile'));
    let picture = null;
    const holder = el('div', {}, avatar(me, true)), error = el('p', { style: 'color:#ff3b30' });
    const file = picker(el('input', { type: 'file', accept: 'image/*' }), async f => {
      if (f && await attempt(async () => { picture = await shrink(f, 512, true); })) holder.replaceChildren(avatar({ ...me, preview: URL.createObjectURL(picture) }, true));
    });
    const name = el('input', { className: 'field', value: me.name, maxLength: 30 }), handle = el('input', { className: 'field', value: me.handle, maxLength: 20, autocapitalize: 'none' });
    const bio = el('textarea', { className: 'field', rows: 3, maxLength: 150, value: me.bio });
    const lockSwitch = el('input', { type: 'checkbox', className: 'sw', checked: Boolean(me.is_private) });
    const save = button('save', 'btn main', async () => {
      const h = handle.value.trim().toLowerCase();
      if (!/^[a-z0-9_]{3,20}$/.test(h)) { error.textContent = t('taken'); return; }
      if (!name.value.trim()) { name.focus(); return; }
      save.disabled = true; error.textContent = '';
      try {
        await backend.saveProfile({ ...me, name: name.value.trim(), handle: h, bio: bio.value.trim(), ...(lockSwitch.checked !== Boolean(me.is_private) ? { is_private: lockSwitch.checked } : {}) }, picture);
        await refreshAccount(); go('profile');
      } catch (e) { console.error(e); error.textContent = e.message === 'handle' ? t('taken') : `${t('failed')} : ${e.message || e.code || ''}`; } finally { save.disabled = false; }
    });
    $('#content').replaceChildren(el('label', { className: 'avedit' }, holder, el('span', { className: 'badge' }, icon('camera')), file),
      el('label', {}, t('name'), name), el('label', {}, t('username'), handle), el('label', {}, t('bio'), bio), error, el('div', { style: 'margin-top:14px' }, save));
  },
  nearby(point) {
    heading(t('nearby'), point.address);
    const list = carte.pois().filter(p => !filter || p.category === filter).map(p => ({ ...p, d: carte.metres(point, p) })).filter(p => p.d <= 500).sort((a, b) => a.d - b.d).slice(0, 25);
    $('#content').replaceChildren(categories(),
      el('div', { style: 'margin:10px 0' }, button('manual', 'btn main', () => go(me ? 'form' : 'profile', { name: '', category: null, lat: point.lat, lng: point.lng, address: point.address }))),
      group(...(list.length ? list.map(p => row(p, `${t(p.category)} · ${p.d} m`, () => go('detail', { ...p, d: undefined, address: point.address }))) : [point.loading ? skeleton(4) : empty('none')])));
  },
  async detail(p) {
    heading(p.name, p.address);
    const own = Boolean(me && !p.wish && p.user_id === me.id), media = el('div');
    const mine = p.wish ? p : wishes.find(w => w.name === p.name && Math.abs(w.lat - p.lat) < 1e-4 && Math.abs(w.lng - p.lng) < 1e-4);
    const heart = own ? [] : [el('button', { className: 'btn wishbtn' + (mine ? ' on' : ''), onclick: async () => {
      if (!me) { go('profile'); return; }
      if (await attempt(async () => {
        if (mine) { await backend.deleteWish(mine.id); wishes = wishes.filter(w => w.id !== mine.id); } else wishes = [await backend.addWish(p, me.id), ...wishes];
      })) { if (p.wish) { go('mine'); return; } render(); }
    } }, icon('heart'), t(mine ? 'wishOn' : 'wishAdd'))];
    $('#content').replaceChildren(group(row(p, [t(p.category), p.rating ? '★'.repeat(p.rating) : ''].filter(Boolean).join(' · '), () => carte.focus(p))),
      ...(p.tags?.length ? [el('div', { className: 'tgrow', style: 'margin-top:10px' }, ...p.tags.map(x => el('span', { className: 'tg', textContent: '#' + x })))] : []),
      ...(p.draft ? [el('div', { className: 'tgrow' }, el('span', { className: 'tg on', textContent: t('draft') }))] : []),
      el('p', { textContent: p.note || '', style: 'margin-top:12px' }, ...(p.note && !own && !p.wish && p.user_id ? [el('br'), (() => {
        let shown = false;
        const b = el('button', { className: 'link', style: 'padding:6px 0' }, icon('translate'), ' ' + t('translate'));
        const note = () => b.parentElement;
        b.onclick = async () => {
          const box = note();
          if (shown) { box.firstChild.textContent = p.note; b.lastChild.textContent = ' ' + t('translate'); shown = false; return; }
          try { box.firstChild.textContent = await translate(p.note, lang); shown = true; b.lastChild.textContent = ' ' + t('original'); } catch { toast('transFail'); }
        };
        return b;
      })()] : [])), media,
      el('a', { className: 'btn', style: 'margin-top:12px;text-decoration:none', target: '_blank', rel: 'noopener', textContent: t('route'), href: `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}` }),
      ...(heart.length ? [el('div', { style: 'margin-top:8px' }, ...heart)] : []),
      el('div', { style: 'margin-top:8px' }, button(own ? 'edit' : p.wish ? 'wasThere' : 'add', 'btn main', () => go(me ? 'form' : 'profile', own ? p : { name: p.name, category: p.category, lat: p.lat, lng: p.lng, address: p.address, fromWish: mine?.id }))),
      ...(me && p.user_id && !own && !p.wish ? [button('report', 'btn red', async () => { if (await attempt(() => backend.report(p))) toast('reported'); })] : []));
    cascade($('#content').children);
    if (!p.media_path) return;
    let url = '';
    if (await attempt(async () => { url = await backend.mediaUrl(p); })) media.replaceChildren(el(p.media_type === 'video' ? 'video' : 'img', { className: 'media', src: url, controls: true, playsInline: true, alt: p.name }));
  },
  // Ajout d'un lieu en 4 étapes.
  form(p) {
    heading(p.id ? t('edit') : t('newPlace'), p.name || p.address);
    const d = { name: p.name || '', address: p.address || '', category: p.category || null, rating: p.rating || 0, note: p.note || '', is_public: Boolean(p.is_public), tags: [...(p.tags || [])], draft: Boolean(p.draft) };
    let file = null, step = 0, busy = false;
    const N = 5;
    const prog = el('div', { className: 'prog' }, ...Array.from({ length: N }, () => el('i')));
    const area = el('div', { className: 'steps' });
    const prev = el('button', { className: 'btn ghost', ariaLabel: 'Retour' }, icon('left')), next = el('button', { className: 'btn main' });
    const sync = () => {
      next.disabled = busy || (step === 0 && !d.name.trim()) || (step === 1 && !d.category);
      next.textContent = t(busy ? 'saving' : step === N - 1 ? 'save' : 'next');
      prev.style.display = step ? '' : 'none';
      [...prog.children].forEach((b, i) => b.classList.toggle('on', i <= step));
    };
    const steps = [
      () => {
        const name = el('input', { className: 'field', value: d.name, maxLength: 80, placeholder: t('name'), autocomplete: 'off', oninput: e => { d.name = e.target.value; sync(); } });
        const address = el('input', { className: 'field', value: d.address, maxLength: 200, placeholder: t('address'), oninput: e => { d.address = e.target.value; } });
        const keep = button('saveDraft', 'link', async () => {
          if (!d.name.trim()) { name.focus(); return; }
          busy = true; sync();
          let ok = null;
          await attempt(async () => { ok = await backend.savePlace({ ...(p.id ? { id: p.id } : {}), lat: p.lat, lng: p.lng, name: d.name.trim(), address: d.address.trim(), category: d.category || 'other', rating: d.rating, note: d.note.trim(), is_public: false, media_path: p.media_path || null, media_type: p.media_type || null, tags: d.tags, draft: true, hadTags: Array.isArray(p.tags), hadDraft: true }, null, me.id); places = await backend.placesOf(me.id); });
          busy = false; sync();
          if (ok) { toast('draftSaved'); go('mine'); }
        });
        return el('div', { className: 'step' }, el('h2', { textContent: t('stepWhere') }), el('p', { className: 'hint', textContent: t('stepWhereHint') }), name, address, el('div', { style: 'margin-top:10px' }, keep));
      },
      () => {
        const tiles = Object.keys(COLOR).map(c => {
          const b = el('button', { className: 'ctile' + (d.category === c ? ' on' : ''), onclick: () => {
            d.category = c; tiles.forEach(x => x.classList.toggle('on', x === b)); sync();
            b.animate?.([{ transform: 'scale(.9)' }, { transform: 'scale(1.06)' }], { duration: 350, easing: 'cubic-bezier(.3,1.7,.5,1)' });
            setTimeout(() => { if (step === 1) show(2, 1); }, 380);
          } }, dot(c), t(c));
          b.style.setProperty('--c', COLOR[c]);
          return b;
        });
        return el('div', { className: 'step' }, el('h2', { textContent: t('stepType') }), el('p', { className: 'hint', textContent: t('stepTypeHint') }), el('div', { className: 'catgrid' }, ...tiles));
      },
      () => {
        const label = el('div', { className: 'rate' }), stars = el('div', { className: 'bigstars' });
        const draw = pop => {
          stars.replaceChildren(...[1, 2, 3, 4, 5].map(n => el('button', { className: n <= d.rating ? 'f' : '', ariaLabel: n + '/5', onclick: () => { d.rating = d.rating === n ? 0 : n; draw(true); } }, icon('star'))));
          label.textContent = d.rating ? t('r' + d.rating) : '';
          if (pop) label.animate?.([{ opacity: 0, transform: 'translateY(6px)' }, { opacity: 1, transform: 'none' }], { duration: 250 });
        };
        draw();
        const note = el('textarea', { className: 'field', rows: 2, maxLength: 1000, placeholder: t('note'), value: d.note, oninput: e => { d.note = e.target.value; } });
        return el('div', { className: 'step' }, el('h2', { textContent: t('stepRate') }), el('p', { className: 'hint', textContent: t('stepRateHint') }), stars, label, note);
      },
      () => {
        const sel = el('div', { className: 'tgrow' }), sug = el('div', { className: 'tgrow' });
        const draw = () => {
          sel.replaceChildren(...d.tags.map(x => el('button', { className: 'tg on', textContent: '#' + x + ' ✕', onclick: () => { d.tags = d.tags.filter(y => y !== x); draw(); } })));
          sug.replaceChildren(...t('tagList').split('|').filter(x => !d.tags.includes(x)).map(x => el('button', { className: 'tg', textContent: '#' + x, onclick: () => add(x) })));
        };
        const add = v => {
          v = v.trim().toLowerCase().replace(/^#/, '').slice(0, 20);
          if (!v || d.tags.includes(v) || d.tags.length >= 8) return;
          d.tags.push(v); draw();
        };
        const input = el('input', { className: 'field', placeholder: t('tagAdd'), maxLength: 20, enterKeyHint: 'done', onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); add(input.value); input.value = ''; } } });
        const plus = el('button', { className: 'btn ghost tgplus', ariaLabel: t('tagAdd'), onclick: () => { add(input.value); input.value = ''; } }, icon('plus'));
        draw();
        return el('div', { className: 'step' }, el('h2', { textContent: t('stepTags') }), el('p', { className: 'hint', textContent: t('stepTagsHint') }), el('div', { className: 'tgin' }, input, plus), sel, sug);
      },
      () => {
        const drop = el('label', { className: 'drop' });
        const fill = () => {
          if (!file) { drop.replaceChildren(icon('camera'), el('span', { textContent: t('mediaPick') }), input); return; }
          const url = URL.createObjectURL(file);
          drop.replaceChildren(el(file.type.startsWith('video') ? 'video' : 'img', file.type.startsWith('video') ? { src: url, muted: true, autoplay: true, loop: true, playsInline: true } : { src: url, alt: '' }), input);
          drop.animate?.([{ transform: 'scale(.94)', opacity: .5 }, { transform: 'none', opacity: 1 }], { duration: 400, easing: 'cubic-bezier(.3,1.5,.5,1)' });
        };
        const input = picker(el('input', { type: 'file', accept: 'image/*,video/*' }), f => {
          if (!f) return;
          if (f.type.startsWith('video') && f.size > 50 * 1024 * 1024) { toast('tooBig'); return; }
          file = f; fill();
        });
        fill();
        const sw = el('input', { type: 'checkbox', className: 'sw', checked: d.is_public, onchange: e => { d.is_public = e.target.checked; } });
        const danger = p.id ? [button('remove', 'link danger', async () => { if (await attempt(async () => { await backend.trash(p); places = await backend.placesOf(me.id); trash = await backend.trashOf(me.id); })) { toast('trashed'); go('mine'); } })] : [];
        return el('div', { className: 'step' }, el('h2', { textContent: t('stepMedia') }), el('p', { className: 'hint', textContent: t('stepMediaHint') }), drop,
          el('label', { className: 'switchrow' }, el('div', {}, el('b', { textContent: t('public') }), el('span', { className: 'sub', textContent: t('publicHint') })), sw), ...danger);
      },
    ];
    function show(n, dir) {
      const old = area.firstElementChild, fresh = steps[n]();
      step = n; area.append(fresh); sync();
      fresh.animate?.([{ opacity: 0, transform: `translateX(${44 * dir}px)` }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.22,1,.36,1)' });
      if (old) { const out = old.animate?.([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: `translateX(${-44 * dir}px)` }], { duration: 240, fill: 'forwards' }); if (out) out.onfinish = () => old.remove(); else old.remove(); }
    }
    wizBack = () => { if (!step || busy) return false; show(step - 1, -1); return true; };
    prev.onclick = wizBack;
    const near = q => places.find(x => !x.draft && x.id !== p.id && (geo.metres(x, q) < 40 || (geo.metres(x, q) < 150 && x.name.trim().toLowerCase() === d.name.trim().toLowerCase())));
    async function commit(dup) {
      busy = true; sync();
      const base = { ...(p.id ? { id: p.id } : {}), lat: p.lat, lng: p.lng, name: d.name.trim(), address: d.address.trim(), category: d.category, rating: d.rating, note: d.note.trim(),
        is_public: d.is_public, media_path: p.media_path || null, media_type: p.media_type || null, tags: d.tags, hadTags: Array.isArray(p.tags), draft: false, hadDraft: p.draft !== undefined };
      const item = dup ? { ...base, id: dup.id, lat: dup.lat, lng: dup.lng, name: dup.name, address: dup.address || base.address, rating: base.rating || dup.rating,
        note: [dup.note, base.note].filter((x, i, all) => x && all.indexOf(x) === i).join('\n'), is_public: dup.is_public || base.is_public,
        media_path: dup.media_path, media_type: dup.media_type, tags: [...new Set([...(dup.tags || []), ...base.tags])].slice(0, 8), hadTags: true, hadDraft: dup.draft !== undefined } : base;
      let saved = null;
      await attempt(async () => {
        const upload = file && !file.type.startsWith('video') ? await shrink(file, 1600) : file;
        saved = await backend.savePlace(item, upload, me.id);
        places = await backend.placesOf(me.id);
        if (p.fromWish) { try { await backend.deleteWish(p.fromWish); wishes = wishes.filter(w => w.id !== p.fromWish); } catch (e) { console.warn(e); } }
      });
      busy = false; sync();
      if (!saved) { if (dup) show(step, 1); return; }
      area.replaceChildren(el('div', { className: 'done' }, (() => { const s = el('span'); s.innerHTML = '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28"/><path d="m19 33 9 9 18-20"/></svg>'; return s.firstChild; })(), t('saved')));
      next.disabled = true; prev.style.display = 'none';
      setTimeout(() => { filter = null; go('detail', saved); }, 1200);
    }
    next.onclick = async () => {
      if (step < N - 1) { show(step + 1, 1); return; }
      if (busy) return;
      const dup = p.id ? null : near({ lat: p.lat, lng: p.lng });
      if (!dup) { commit(null); return; }
      area.replaceChildren(el('div', { className: 'step dup' }, el('h2', { textContent: t('dupTitle') }), el('p', { className: 'hint', textContent: t('dupText').replace('{0}', dup.name) }),
        button('merge', 'btn main', () => commit(dup)), el('div', { style: 'margin-top:8px' }, button('anyway', 'btn', () => commit(null))), el('div', { style: 'margin-top:8px' }, button('back', 'link', () => show(step, -1)))));
      next.disabled = true; prev.style.display = 'none';
    };
    $('#content').replaceChildren(prog, area, el('div', { className: 'foot' }, prev, next));
    show(0, 1);
  },
  async around() {
    title(t('around'), back('mine'));
    $('#content').replaceChildren(skeleton(5));
    let pos = null;
    try { pos = await getPos(); } catch { if (screen[0] === 'around') $('#content').replaceChildren(empty('nogps')); return; }
    if (screen[0] !== 'around') return;
    const all = [...places.filter(p => !p.draft), ...wishes.map(w => ({ ...w, wish: true }))].map(p => ({ ...p, d: geo.metres(pos, p) })).sort((a, b) => a.d - b.d);
    $('#content').replaceChildren(el('p', { className: 'hint', textContent: t('aroundHint') }),
      all.length ? el('div', { className: 'plist' }, ...all.map(p => pcard(p, () => go('detail', p)))) : empty('aroundNone'));
    cascade($('#content').querySelectorAll('.place'));
  },
  trip(arg) {
    const from = arg?.from || 'mine';
    title(t('trip'), back(from));
    const own = places.filter(p => !p.draft);
    // Ordre global : ordre enregistré, sinon date de visite ou d'ajout.
    const stamp = p => new Date(p.visited_at || p.created_at).getTime();
    let order = [...own].sort((a, b) => (a.trip_order ?? 1e9) - (b.trip_order ?? 1e9) || stamp(a) - stamp(b)).map(p => ({ ...p }));
    const zones = [];
    for (const p of order) { const z = zones.find(x => geo.metres(x.head, p) < 30000); if (z) z.list.push(p); else zones.push({ head: p, list: [p] }); }
    let zi = 0;
    const body = el('div'), zoneRow = el('div', { className: 'tgrow' });
    const label = z => (z.head.address || '').split(',').pop().trim() || z.head.name;
    const draw = () => {
      zoneRow.replaceChildren(...zones.map((z, i) => el('button', { className: 'tg' + (i === zi ? ' on' : ''), textContent: `${label(z)} (${z.list.length})`, onclick: () => { zi = i; draw(); } })));
      const z = zones[zi];
      if (!z) { body.replaceChildren(empty('tripNeed')); return; }
      const list = z.list;
      const move = (i, d) => {
        const j = i + d; if (j < 0 || j >= list.length) return;
        const a = order.indexOf(list[i]), b = order.indexOf(list[j]);
        [order[a], order[b]] = [order[b], order[a]]; [list[i], list[j]] = [list[j], list[i]]; draw();
      };
      body.replaceChildren(group(...list.map((p, i) => el('div', { className: 'row trow' }, dot(p.category),
        el('div', { className: 'tname' }, el('div', { textContent: `${i + 1}. ${p.name}` }), el('input', { type: 'date', className: 'tdate', value: (p.visited_at || '').slice(0, 10), ariaLabel: t('tripDate'), onchange: e => { p.visited_at = e.target.value || null; } })),
        el('button', { className: 'circle', ariaLabel: '↑', disabled: i === 0, onclick: () => move(i, -1) }, icon('up')),
        el('button', { className: 'circle', ariaLabel: '↓', disabled: i === list.length - 1, onclick: () => move(i, 1) }, icon('down'))))));
    };
    const play = button('tripPlay', 'btn main', () => { const z = zones[zi]; if (!z || z.list.length < 2) { toast('tripNeed'); return; } playTrip(z.list); });
    const save = button('save', 'btn', async () => {
      if (await attempt(async () => { await backend.saveOrder(order); await refreshAccount(); })) toast('done');
    });
    $('#content').replaceChildren(el('p', { className: 'hint', textContent: t('tripHint') }), zoneRow, el('div', { style: 'margin:10px 0' }, play), body, el('div', { style: 'margin-top:12px' }, save));
    draw();
  },
  trash() {
    title(t('trash'), back('settings'));
    const rows = trash.map(p => {
      const left = Math.max(0, 30 - Math.floor((Date.now() - new Date(p.deleted_at)) / 864e5));
      return el('div', { className: 'row trow' }, dot(p.category), el('div', { className: 'tname' }, el('div', { textContent: p.name }), el('div', { className: 'sub', textContent: `${left} ${t('daysLeft')}` })),
        el('button', { className: 'circle', ariaLabel: t('restore'), onclick: async () => { if (await attempt(async () => { await backend.restore(p); await refreshAccount(); })) render(); } }, icon('undo')),
        el('button', { className: 'circle', ariaLabel: t('purge'), onclick: async () => { if (await attempt(async () => { await backend.purge(p); await refreshAccount(); })) render(); } }, icon('trash')));
    });
    $('#content').replaceChildren(el('p', { className: 'hint', textContent: t('trashHint') }), rows.length ? group(...rows) : empty('trashEmpty'));
  },
  recap() {
    const year = new Date().getFullYear();
    title(`${t('recap')} ${year}`, back('profile'));
    const r = recapOf(places, year);
    if (!r.count) { $('#content').replaceChildren(empty('recapEmpty')); return; }
    const card = (n, label) => el('div', { className: 'card' }, el('b', { textContent: n }), el('span', { textContent: label }));
    const labels = { places: t('recapPlaces'), zones: t('recapCountries'), fav: t('recapFav'), favName: r.fav ? t(r.fav) : '', best: t('recapBest'), bestName: r.best?.name || '' };
    const share = el('button', { className: 'btn main', onclick: async () => {
      const blob = await recapImage(r, labels, isDark()), file = new File([blob], `findys-${year}.png`, { type: 'image/png' });
      try {
        if (navigator.canShare?.({ files: [file] })) await navigator.share({ files: [file], title: `Findys ${year}` });
        else { const a = el('a', { href: URL.createObjectURL(blob), download: file.name }); document.body.append(a); a.click(); a.remove(); }
      } catch (e) { if (e?.name !== 'AbortError') toast('failed'); }
    } }, icon('share'), ' ' + t('share'));
    $('#content').replaceChildren(el('div', { className: 'cards' }, card(r.count, labels.places), card(r.zones, labels.zones),
      el('div', { className: 'card wide' }, el('span', { textContent: labels.fav }), el('b', { textContent: labels.favName })),
      ...(r.best ? [el('div', { className: 'card wide' }, el('span', { textContent: labels.best }), el('b', { textContent: `${r.best.name} ${'★'.repeat(r.best.rating)}` }))] : [])), el('div', { style: 'margin-top:14px' }, share));
    cascade($('#content').querySelectorAll('.card'));
  },
  settings() {
    title(t('settings'), back('profile'));
    const option = (label, on, fn) => el('button', { className: 'row', onclick: fn }, el('div', { textContent: label }), el('span', { className: 'check', textContent: on ? '✓' : '' }));
    let armed = false;
    const remove = button('deleteAccount', 'btn red', async () => {
      if (!armed) { armed = true; remove.textContent = t('confirm'); return; }
      if (await attempt(() => backend.deleteAccount(me, places))) { me = null; places = []; wishes = []; try { localStorage.removeItem('repere-cache'); } catch { /* rien */ } go('home'); showAuth(); }
    });
    const lockSwitch = el('input', { type: 'checkbox', className: 'sw', checked: Boolean(me?.is_private), onchange: async e => {
      const wanted = e.target.checked;
      if (await attempt(async () => { await backend.saveProfile({ ...me, is_private: wanted }); await refreshAccount(); })) toast('done'); else e.target.checked = !wanted;
    } });
    const privacy = me ? [el('h3', { textContent: t('privSwitch') }), group(el('label', { className: 'row' }, el('div', {}, el('div', { textContent: t('privSwitch') }), el('div', { className: 'sub', textContent: t('privSwitchHint') })), lockSwitch))] : [];
    const toggle = (label, hint, key, on, after) => el('label', { className: 'row' }, el('div', {}, el('div', { textContent: label }), el('div', { className: 'sub', textContent: hint })),
      el('input', { type: 'checkbox', className: 'sw', checked: on, onchange: async e => { const v = e.target.checked; if (after && (await after(v)) === false) { e.target.checked = !v; return; } write(key, v); render(); } }));
    const swatches = el('div', { className: 'swatches' }, ...Object.entries(ACCENTS).map(([k, [light, darkc]]) => el('button', { className: 'sws' + (accent === k ? ' on' : ''), ariaLabel: k, style: `background:${isDark() ? darkc : light}`, onclick: () => { accent = k; write('accent', k); render(); } })));
    const styleNames = { classic: 'stClassic', relief: 'stRelief', dark: 'stDark', sat: 'stSat' };
    const extra = [el('h3', { textContent: t('accent') }), swatches,
      el('h3', { textContent: t('mapStyle') }), group(...Object.entries(styleNames).map(([k, key]) => option(t(key), mapStyle === k, () => { mapStyle = k; write('mapStyle', k); render(); }))),
      el('h3', { textContent: t('features') }), group(
        toggle(t('recapOn'), t('recapHint'), 'recapOn', recapOn, v => { recapOn = v; }),
        toggle(t('remindOn'), t('remindHint'), 'remindOn', remindOn, async v => { if (v && me && !(await Reminders.enable())) { toast('notifDenied'); return false; } remindOn = v; if (!v) Reminders.disable(); else Reminders.update(wishes, t('remindBody')); })),
      el('h3', { textContent: t('access') }), group(...Object.keys(SIZES).map(k => option(`${t('textSize')} · ${t('size' + k.toUpperCase())}`, textSize === k, () => { textSize = k; write('textSize', k); render(); })),
        toggle(t('calm'), t('calmHint'), 'calm', calm, v => { calm = v; })),
      ...(me ? [el('h3', { textContent: t('trip') }), group(link('map', t('tripEdit'), () => go('trip', { from: 'settings' })), link('trash', `${t('trash')}${trash.length ? ' (' + trash.length + ')' : ''}`, () => go('trash')))] : [])];
    $('#content').replaceChildren(...privacy, ...extra, el('h3', { textContent: t('theme') }), group(...['auto', 'light', 'dark'].map(k => option(t(k), theme === k, () => { theme = k; write('theme', k); render(); }))),
      el('h3', { textContent: t('language') }), group(...Object.entries(LANG).map(([k, v]) => option(v, lang === k, () => { lang = k; write('lang', k); render(); }))),
      ...(me ? [remove] : []), el('p', { className: 'credit', textContent: 'Cartes © OpenStreetMap, OpenFreeMap, OpenMapTiles' }));
  },
};

function drawPins() {
  const source = viewing ? viewing.places : (me ? places : []);
  const items = source.filter(p => !filter || p.category === filter).map(p => ({ lat: p.lat, lng: p.lng, p, wish: false }));
  if (!viewing && me) wishes.filter(w => !filter || w.category === filter).forEach(w => items.push({ lat: w.lat, lng: w.lng, p: { ...w, wish: true }, wish: true }));
  const z = carte.zoomLevel(), cell = z < 15 ? 45 / Math.pow(2, z) : 0;
  lastBucket = Math.round(z * 2);
  const groups = new Map();
  items.forEach(it => { const k = cell ? `${Math.floor(it.lng / cell)}:${Math.floor(it.lat / cell)}` : Math.random(); (groups.get(k) || groups.set(k, []).get(k)).push(it); });
  const list = [];
  for (const g of groups.values()) {
    if (g.length > 1) {
      const lat = g.reduce((a, x) => a + x.lat, 0) / g.length, lng = g.reduce((a, x) => a + x.lng, 0) / g.length;
      const element = el('button', { className: 'cluster', ariaLabel: String(g.length), onclick: e => { e.stopPropagation(); carte.fit(g.map(x => ({ lat: x.lat, lng: x.lng }))); } }, el('span', { textContent: String(g.length) }));
      list.push({ element, lat, lng });
      continue;
    }
    const { p, wish } = g[0];
    const element = el('button', { className: 'marker' + (wish ? ' wish' : '') + (p.draft ? ' draft' : ''), ariaLabel: p.name, onclick: e => { e.stopPropagation(); go('detail', p); } }, icon(wish ? 'heart' : p.category));
    if (wish) element.style.setProperty('--c', COLOR[p.category]); else element.style.background = COLOR[p.category];
    list.push({ element, lat: p.lat, lng: p.lng });
  }
  const target = ['nearby', 'detail', 'form'].includes(screen[0]) ? screen[1] : null;
  if (target && !items.some(x => x.p.id === target.id)) list.push({ element: el('div', { className: 'here' }), lat: target.lat, lng: target.lng });
  carte.markers(list);
  const chip = $('#viewing');
  if (viewing && !PAGES.includes(screen[0])) {
    chip.replaceChildren(el('div', { className: 'chip' }, `${t('mapOf')} ${viewing.user.name}`, el('button', { ariaLabel: t('remove'), onclick: () => { viewing = null; render(); } }, icon('close'))));
  } else if (!chip.querySelector('.stop')) chip.replaceChildren();
}
// Voyage animé : la carte se met en plein écran, le trait relie les lieux dans l'ordre.
async function playTrip(list) {
  go('home');
  const chip = $('#viewing');
  const stop = el('div', { className: 'chip stop' }, el('span', { id: 'tripname' }), el('button', { ariaLabel: t('stopTrip'), onclick: () => { carte.stopTrip(); } }, icon('close')));
  chip.replaceChildren(stop);
  $('#finder').style.display = 'none';
  const done = await carte.trip(list, i => { const n = $('#tripname'); if (n) n.textContent = `${i + 1}/${list.length} · ${list[i].name}`; });
  if (done) carte.fit(list);
  await wait(done ? 5000 : 0);
  chip.replaceChildren(); $('#finder').style.display = ''; carte.clearTrip();
}
function drawNav() {
  const tab = { home: 'map', settings: 'profile', edit: 'profile', user: 'search', around: 'mine', trip: 'mine', trash: 'profile', recap: 'profile' }[screen[0]] || screen[0];
  $('#nav').replaceChildren(...[['map', 'map', 'home'], ['search', 'search', 'search'], ['mine', 'list', 'mine'], ['profile', 'user', 'profile']].map(([key, i, to]) =>
    el('button', { className: tab === key ? 'on' : '', onclick: () => go(to) }, el('span', { className: 'ic' }, icon(i)), t(key))));
  $('#menu').replaceChildren(group(link('user', t('editProfile'), () => go('edit')), link('gear', t('settings'), () => go('settings')), link('close', t('logout'), logout)));
}
const SOFT = ['search', 'mine', 'profile'];
function transition(name) {
  if (name === 'home') return;
  const from = SOFT.includes(name) ? { transform: 'translateY(46px) scale(.97)', opacity: 0, filter: 'blur(8px)' }
    : ['settings', 'user', 'edit'].includes(name) ? { transform: 'translateX(40px)', opacity: 0 } : { transform: 'translateY(100%)' };
  $('#sheet').animate?.([from, { transform: 'none', opacity: 1, filter: 'blur(0)' }], { duration: 500, easing: 'cubic-bezier(.22,1,.36,1)' });
}
function render() {
  const [name, data] = screen, sheet = $('#sheet');
  document.documentElement.dataset.theme = isDark() ? 'dark' : 'light';
  document.documentElement.lang = lang;
  for (const id of ['#sheet', '#nav', '#menu']) $(id).dir = lang === 'ar' ? 'rtl' : 'ltr';
  carte.theme(isDark(), mapStyle); sky.setTheme(isDark());
  const root = document.documentElement, col = ACCENTS[accent] || ACCENTS.blue;
  root.style.setProperty('--blue', isDark() ? col[1] : col[0]);
  root.classList.toggle('calm', calm);
  for (const id of ['#content', '#head', '#menu']) $(id).style.zoom = SIZES[textSize] || 1;
  $('#finder input').placeholder = t('finder');
  $('#finder').style.display = PAGES.includes(name) ? 'none' : '';
  sheet.hidden = name === 'home';
  sheet.classList.toggle('page', PAGES.includes(name));
  $('#menu').hidden = true;
  $('#tools').style.display = name === 'home' ? '' : 'none';
  const same = name === shownScreen, top = $('#content').scrollTop;
  wizBack = null;
  VIEWS[name](data);
  $('#content').scrollTop = same ? top : 0;
  drawNav(); drawPins();
  if (!same) { shownScreen = name; transition(name); if (PAGES.includes(name)) cascade($('#content').children); }
}
function go(name, data) {
  screen = [name, data];
  $('#sheet').classList.toggle('wiz', name === 'form');
  if (name === 'home') { filter = null; query = ''; }
  render();
  if ((name === 'detail' || name === 'form') && data) carte.focus(data);
}
async function explore(point) {
  $('#menu').hidden = true;
  const here = { ...point, address: '', loading: true };
  go('nearby', here);
  const [where] = await Promise.all([carte.address(point), carte.focus(point)]);
  if (screen[1] !== here) return;
  here.address = where; here.loading = false; render();
}

$('#tools').append(...[['globe', () => carte.globe(), 'Globe'], ['plus', () => carte.zoom(1), 'Zoom +'], ['minus', () => carte.zoom(-1), 'Zoom -'],
  ['locate', () => (quiet(), navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => carte.goTo({ lat: p.coords.latitude, lng: p.coords.longitude }), () => toast('nogps'), { enableHighAccuracy: true, timeout: 15000 }) : toast('nogps')), 'Position']]
  .map(([i, fn, label]) => el('button', { ariaLabel: label, onclick: fn }, icon(i))));
{
  const grab = $('#grab'), sheet = $('#sheet'); let from = null, dy = 0;
  grab.style.touchAction = 'none';
  grab.onpointerdown = e => { from = e.clientY; dy = 0; grab.setPointerCapture(e.pointerId); };
  grab.onpointermove = e => { if (from === null) return; dy = e.clientY - from; sheet.style.transform = `translateY(${Math.max(0, dy)}px)`; };
  grab.onpointerup = grab.onpointercancel = () => {
    if (from === null) return;
    from = null; sheet.style.transform = '';
    if (dy > 90) go('home'); else if (dy < -40) sheet.classList.add('tall'); else if (Math.abs(dy) < 6) sheet.classList.toggle('tall');
  };
}

let wizBack = null;
const nativeApp = window.Capacitor?.Plugins?.App;
nativeApp?.addListener('backButton', () => {
  if (!$('#menu').hidden) $('#menu').hidden = true; else if (wizBack?.()) return; else if (screen[0] !== 'home' && $('#auth').hidden) go('home'); else nativeApp.exitApp();
});
async function returned(url) {
  await attempt(async () => {
    const kind = await backend.finish(url);
    if (kind === 'reset') showNewPassword(); else if (kind) await enter();
  });
}
nativeApp?.addListener('appUrlOpen', ({ url }) => returned(url));

const sky = new Stars($('#stars'));
buildFinder();
carte.start(isDark(), explore, () => toast('offline', true), (c, zoom) => {
  const far = zoom < 6;
  $('#stars').style.visibility = far ? 'visible' : 'hidden';
  if (far && !calm) sky.start(); else sky.stop();
}, z => { if (Math.round(z * 2) !== lastBucket) drawPins(); }, mapStyle);
netState();
render();
(async () => {
  const t0 = Date.now();
  let booted = false;
  try { booted = sessionStorage.getItem('findys-booted') === '1'; sessionStorage.setItem('findys-booted', '1'); } catch { /* rien */ }
  if (booted) S.classList.remove('on', 'play'); else splashShow('', true);
  if (location.search.includes('code=')) await returned(location.href);
  await attempt(refreshAccount);
  render();
  if (!me && !read('guest', false) && $('#auth').hidden) showAuth();
  if (!booted) { await wait(Math.max(0, 2200 - (Date.now() - t0))); chain = chain.then(splashHide); }
})();
// Ancienne version : un service worker pouvait bloquer la carte ; on le supprime.
try {
  navigator.serviceWorker?.getRegistrations().then(rs => rs.forEach(r => r.unregister())).catch(() => {});
  window.caches?.delete('findys-tuiles-1').catch(() => {});
} catch { /* rien */ }
