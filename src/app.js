const ICON = {
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', map: '<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2ZM9 4v14M15 6v14"/>', list: '<path d="M6 3h12v18l-6-4-6 4Z"/>',
  gear: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', close: '<path d="M6 6l12 12M18 6 6 18"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', locate: '<path d="m21 3-7.5 18-2.5-8-8-2.5Z"/>', star: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8Z"/>',
  resto: '<path d="M7 3v18M4.5 3v5a2.5 2.5 0 0 0 5 0V3M17 21V3c-2.5 1.5-3.5 5-3 10h3"/>', cafe: '<path d="M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6ZM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3"/>', shop: '<path d="M5 8h14l-1 13H6ZM9 10V6a3 3 0 0 1 6 0v4"/>',
  market: '<path d="M3 4h2l2.5 11h10L20 7H6"/><circle cx="9" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>', activity: '<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4ZM14 7v10"/>', nature: '<path d="m12 3 6 8h-3l4 6H5l4-6H6ZM12 17v4"/>', other: '<path d="M12 21s-7-6-7-11.5a7 7 0 0 1 14 0C19 15 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
  heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 9c0 6-8 11-8 11Z"/>', check: '<path d="m5 12 5 5 9-10"/>', lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>', camera: '<path d="M4 8h3l1.5-2h7L17 8h3v11H4Z"/><circle cx="12" cy="13" r="3.5"/>', left: '<path d="m15 5-7 7 7 7"/>',
};
const COLOR = { resto: '#ff9500', cafe: '#a2845e', shop: '#ffb800', market: '#34aadc', activity: '#af52de', nature: '#34c759', other: '#ff3b30' };
const PAGES = ['search', 'mine', 'profile', 'settings', 'user', 'edit'];

const $ = s => document.querySelector(s);
const read = (k, d) => { try { return JSON.parse(localStorage.getItem('repere-' + k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem('repere-' + k, JSON.stringify(v)); } catch { /* préférence non gardée */ } };

let viewing = null, me = null, places = [], wishes = [], tab = 'places', tagPick = null, screen = ['home'], mode = 'profiles', query = '', filter = null, found = [], asked = 0, signup = false, shownScreen = 'home';
let lang = read('lang', 'fr'), theme = read('theme', 'dark'), searched = read('searched', []);

const t = k => T[k][Object.keys(LANG).indexOf(lang)];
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
  let timer = 0, n = 0;
  input.onfocus = () => box.classList.add('focus');
  input.onblur = () => box.classList.remove('focus');
  box.addEventListener('pointerdown', e => {
    const r = box.getBoundingClientRect(), d = el('span', { className: 'ripple' });
    d.style.left = `${e.clientX - r.left - 120}px`; d.style.top = `${e.clientY - r.top - 120}px`;
    box.append(d); setTimeout(() => d.remove(), 950);
  });
  input.oninput = () => {
    clear.hidden = !input.value; clearTimeout(timer);
    const q = input.value.trim();
    if (q.length < 2) { list.replaceChildren(); return; }
    timer = setTimeout(async () => {
      const id = ++n; let found = [];
      try { found = await carte.search(q, lang); } catch { /* hors ligne */ }
      if (id !== n) return;
      list.replaceChildren(...(found.length ? found.slice(0, 6).map(p => el('button', { className: 'frow', onmousedown: e => e.preventDefault(), onclick: () => { input.value = ''; clear.hidden = true; list.replaceChildren(); input.blur(); openFound(p, true); } },
        dot(p.category), el('div', {}, el('b', { textContent: p.name }), el('span', { textContent: p.address })))) : [el('div', { className: 'empty', textContent: t('none') })]));
      [...list.children].forEach((r, k) => r.animate?.([{ opacity: 0, transform: 'translateY(-12px) scale(.94)' }, { opacity: 1, transform: 'none' }], { duration: 520, delay: k * 55, easing: 'cubic-bezier(.3,1.6,.5,1)', fill: 'backwards' }));
    }, 300);
  };
  const bubbles = Array.from({ length: 8 }, (_, k) => {
    const b = el('span', { className: 'bub' }), s = 8 + (k * 7) % 26;
    b.style.cssText = `--s:${s}px;left:${6 + k * 12}%;animation-duration:${9 + (k * 3) % 7}s;animation-delay:${-k * 1.7}s`;
    return b;
  });
  box.replaceChildren(...bubbles, el('div', { className: 'fbar' }, icon('search'), input, clear), list);
}
function cascade(items) {
  [...items].slice(0, 12).forEach((e, i) => e.animate?.([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: i * 40, easing: 'ease-out', fill: 'backwards' }));
}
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
    places = me ? await backend.placesOf(me.id) : [];
    wishes = [];
    if (me) { try { wishes = await backend.wishesOf(me.id); } catch (e) { console.warn(e); wishes = read('cache', {}).wishes || []; } }
  } catch (e) {
    const c = read('cache', null);
    if (navigator.onLine || !c?.me) throw e;
    ({ me, places, wishes } = { me: c.me, places: c.places || [], wishes: c.wishes || [] });
  }
}
// Copie locale : l'app reste utilisable sans réseau, et le widget Android est mis à jour.
let lastSnap = '';
setInterval(() => {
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
  return [wishes.length ? group(...wishes.map(w => row(w, [t(w.category), w.address].filter(Boolean).join(' · '), () => go('detail', { ...w, wish: true })))) : empty('noWishes')];
}
// Profil : photo + chiffres, nom, bio, puis lieux filtrables.
function placesBlock(list, own) {
  const used = Object.keys(COLOR).filter(c => list.some(p => p.category === c));
  let pick = null, tg = null;
  const alltags = [...new Set(list.flatMap(p => p.tags || []))].slice(0, 30);
  const holder = el('div');
  const chips = el('div', { className: 's-grid' }), tagRow = el('div', { className: 'tgrow' });
  const draw = () => {
    tagRow.replaceChildren(...alltags.map(x => el('button', { className: 'tg' + (tg === x ? ' on' : ''), textContent: '#' + x, onclick: () => { tg = tg === x ? null : x; draw(); } })));
    chips.replaceChildren(...used.map(c => el('button', { className: 's-cat' + (pick === c ? ' on' : pick ? ' off' : ''), onclick: () => { pick = pick === c ? null : c; draw(); } }, dot(c), t(c))));
    const shown = list.filter(p => (!pick || p.category === pick) && (!tg || (p.tags || []).includes(tg)));
    holder.replaceChildren(shown.length ? group(...shown.map(p => {
      const lock = me && p.user_id === me.id && !p.is_public ? ' · ' + t('private') : '';
      return row(p, [t(p.category), p.rating ? '★ ' + p.rating : ''].filter(Boolean).join(' · ') + lock, () => go('detail', p));
    })) : el('div', { className: 'empty', textContent: own ? t('emptyHint') : '' }));
  };
  draw();
  return [...(used.length > 1 ? [chips] : []), ...(alltags.length ? [tagRow] : []), holder];
}
function profileCard(u, list, own, noStats) {
  const stat = (n, label) => el('div', {}, el('b', { textContent: n }), el('span', { textContent: label }));
  return [
    el('div', { className: 'phead' }, avatar(u, true), noStats ? el('div', { className: 'pstats' }) : el('div', { className: 'pstats' }, stat(list.length, t('placesTab')), stat(list.filter(p => p.rating >= 4).length, t('top')), stat(new Set(list.map(p => p.category)).size, t('cats')))),
    el('div', { className: 'pname', textContent: u.name }), el('div', { className: 'sub', textContent: '@' + u.handle }),
    ...(u.bio ? [el('p', { className: 'pbio', textContent: u.bio })] : []),
    ...(own ? [button('editProfile', 'btn pedit', () => go('edit'))] : []),
  ];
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
    $('#content').replaceChildren(...profileCard(u, list, false), ...seeMap, el('div', { className: 'gap' }), ...(list.length ? placesBlock(list, false) : [el('div', { className: 'empty', textContent: t('noPublic') })]));
  },
  mine() {
    title(t('mine'));
    if (!me) return gate();
    const side = lang === 'ar' ? -1 : 1, thumb = el('i', { className: 's-thumb' });
    thumb.style.transform = tab === 'wishes' ? `translateX(${side * 100}%)` : '';
    const body = el('div');
    const fill = () => { body.replaceChildren(...(tab === 'wishes' ? wishList() : placesBlock(places, true))); cascade(body.querySelectorAll('.row')); };
    const bs = [['places', t('mine')], ['wishes', t('wishTab')]].map(([k, label]) => el('button', { className: tab === k ? 'on' : '', textContent: label, onclick: () => {
      if (k === tab) return; tab = k;
      thumb.style.transform = k === 'wishes' ? `translateX(${side * 100}%)` : '';
      bs.forEach((b, i) => b.classList.toggle('on', i === (k === 'wishes' ? 1 : 0)));
      body.animate?.([{ opacity: 0, transform: `translateX(${24 * (k === 'wishes' ? 1 : -1)}px)` }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.22,1,.36,1)' });
      fill();
    } }));
    $('#content').replaceChildren(el('div', { className: 's-seg', style: 'margin-bottom:14px' }, thumb, ...bs), body);
    fill();
  },
  profile() {
    if (!me) { title(t('profile')); return gate(); }
    title(t('profile'), el('button', { id: 'burger', ariaLabel: 'Menu', onclick: () => { $('#menu').hidden = !$('#menu').hidden; } }, icon('menu')));
    $('#content').replaceChildren(...profileCard(me, places, true), el('div', { className: 'gap' }), ...placesBlock(places, true));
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
      group(...(list.length ? list.map(p => row(p, `${t(p.category)} · ${p.d} m`, () => go('detail', { ...p, d: undefined, address: point.address }))) : [empty(point.loading ? 'loading' : 'none')])));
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
      el('p', { textContent: p.note || '', style: 'margin-top:12px' }), media,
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
    const d = { name: p.name || '', address: p.address || '', category: p.category || null, rating: p.rating || 0, note: p.note || '', is_public: Boolean(p.is_public), tags: [...(p.tags || [])] };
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
        return el('div', { className: 'step' }, el('h2', { textContent: t('stepWhere') }), el('p', { className: 'hint', textContent: t('stepWhereHint') }), name, address);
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
        const danger = p.id ? [button('remove', 'link danger', async () => { if (await attempt(async () => { await backend.deletePlace(p); places = await backend.placesOf(me.id); })) go('mine'); })] : [];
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
    next.onclick = async () => {
      if (step < N - 1) { show(step + 1, 1); return; }
      if (busy) return;
      busy = true; sync();
      const item = { ...(p.id ? { id: p.id } : {}), lat: p.lat, lng: p.lng, name: d.name.trim(), address: d.address.trim(), category: d.category, rating: d.rating, note: d.note.trim(),
        is_public: d.is_public, media_path: p.media_path || null, media_type: p.media_type || null, tags: d.tags, hadTags: Array.isArray(p.tags) };
      let saved = null;
      await attempt(async () => {
        const upload = file && !file.type.startsWith('video') ? await shrink(file, 1600) : file;
        saved = await backend.savePlace(item, upload, me.id);
        places = await backend.placesOf(me.id);
        if (p.fromWish) { try { await backend.deleteWish(p.fromWish); wishes = wishes.filter(w => w.id !== p.fromWish); } catch (e) { console.warn(e); } }
      });
      busy = false; sync();
      if (!saved) return;
      area.replaceChildren(el('div', { className: 'done' }, (() => { const s = el('span'); s.innerHTML = '<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="28"/><path d="m19 33 9 9 18-20"/></svg>'; return s.firstChild; })(), t('saved')));
      next.disabled = true; prev.style.display = 'none';
      setTimeout(() => { filter = null; go('detail', saved); }, 1200);
    };
    $('#content').replaceChildren(prog, area, el('div', { className: 'foot' }, prev, next));
    show(0, 1);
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
    $('#content').replaceChildren(...privacy, el('h3', { textContent: t('theme') }), group(...['auto', 'light', 'dark'].map(k => option(t(k), theme === k, () => { theme = k; write('theme', k); render(); }))),
      el('h3', { textContent: t('language') }), group(...Object.entries(LANG).map(([k, v]) => option(v, lang === k, () => { lang = k; write('lang', k); render(); }))),
      ...(me ? [remove] : []), el('p', { className: 'credit', textContent: 'Cartes © OpenStreetMap, OpenFreeMap, OpenMapTiles' }));
  },
};

function drawPins() {
  const source = viewing ? viewing.places : (me ? places : []);
  const list = source.filter(p => !filter || p.category === filter).map(p => {
    const element = el('button', { className: 'marker', ariaLabel: p.name, onclick: e => { e.stopPropagation(); go('detail', p); } }, icon(p.category));
    element.style.background = COLOR[p.category];
    return { element, lat: p.lat, lng: p.lng };
  });
  if (!viewing && me) wishes.filter(w => !filter || w.category === filter).forEach(w => {
    const element = el('button', { className: 'marker wish', ariaLabel: w.name, onclick: e => { e.stopPropagation(); go('detail', { ...w, wish: true }); } }, icon('heart'));
    element.style.setProperty('--c', COLOR[w.category]);
    list.push({ element, lat: w.lat, lng: w.lng });
  });
  const target = ['nearby', 'detail', 'form'].includes(screen[0]) ? screen[1] : null;
  if (target && !source.some(p => p.id === target.id)) list.push({ element: el('div', { className: 'here' }), lat: target.lat, lng: target.lng });
  carte.markers(list);
  const chip = $('#viewing');
  if (viewing && !PAGES.includes(screen[0])) {
    chip.replaceChildren(el('div', { className: 'chip' }, `${t('mapOf')} ${viewing.user.name}`, el('button', { ariaLabel: t('remove'), onclick: () => { viewing = null; render(); } }, icon('close'))));
  } else chip.replaceChildren();
}
function drawNav() {
  const tab = { home: 'map', settings: 'profile', edit: 'profile', user: 'search' }[screen[0]] || screen[0];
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
  carte.theme(isDark()); sky.setTheme(isDark());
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
  const here = { ...point, address: t('loading'), loading: true };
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
  if (far) sky.start(); else sky.stop();
});
netState();
render();
(async () => {
  const t0 = Date.now();
  splashShow('', true);
  if (location.search.includes('code=')) await returned(location.href);
  await attempt(refreshAccount);
  render();
  if (!me && !read('guest', false) && $('#auth').hidden) showAuth();
  await wait(Math.max(0, 2200 - (Date.now() - t0)));
  chain = chain.then(splashHide);
})();
if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});
