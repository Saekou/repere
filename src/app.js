const ICON = {
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18-5-5-5-13 0-18"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>', map: '<path d="m3 6 6-2 6 2 6-2v14l-6 2-6-2-6 2ZM9 4v14M15 6v14"/>', list: '<path d="M6 3h12v18l-6-4-6 4Z"/>',
  gear: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>', search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>', close: '<path d="M6 6l12 12M18 6 6 18"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-5 4-7 8-7s8 2 8 7"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', minus: '<path d="M5 12h14"/>', locate: '<path d="m21 3-7.5 18-2.5-8-8-2.5Z"/>', star: '<path d="m12 3 2.7 5.6 6.1.8-4.5 4.2 1.1 6.1L12 16.8l-5.4 2.9 1.1-6.1-4.5-4.2 6.1-.8Z"/>',
  resto: '<path d="M7 3v18M4.5 3v5a2.5 2.5 0 0 0 5 0V3M17 21V3c-2.5 1.5-3.5 5-3 10h3"/>', cafe: '<path d="M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6ZM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v3M12 3v3"/>', shop: '<path d="M5 8h14l-1 13H6ZM9 10V6a3 3 0 0 1 6 0v4"/>',
  market: '<path d="M3 4h2l2.5 11h10L20 7H6"/><circle cx="9" cy="20" r="1.3"/><circle cx="17" cy="20" r="1.3"/>', activity: '<path d="M4 7h16v3a2 2 0 0 0 0 4v3H4v-3a2 2 0 0 0 0-4ZM14 7v10"/>', nature: '<path d="m12 3 6 8h-3l4 6H5l4-6H6ZM12 17v4"/>', other: '<path d="M12 21s-7-6-7-11.5a7 7 0 0 1 14 0C19 15 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/>',
};
const COLOR = { resto: '#ff9500', cafe: '#a2845e', shop: '#ffb800', market: '#34aadc', activity: '#af52de', nature: '#34c759', other: '#ff3b30' };
const PAGES = ['search', 'mine', 'profile', 'settings', 'user', 'edit'];

const $ = s => document.querySelector(s);
const read = (k, d) => { try { return JSON.parse(localStorage.getItem('repere-' + k)) ?? d; } catch { return d; } };
const write = (k, v) => { try { localStorage.setItem('repere-' + k, JSON.stringify(v)); } catch { /* préférence non gardée */ } };

let me = null, places = [], screen = ['home'], mode = 'profiles', query = '', filter = null, found = [], asked = 0, signup = false, shownScreen = 'home';
let lang = read('lang', 'fr'), theme = read('theme', 'auto'), searched = read('searched', []);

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

function toast(key, keep) {
  const d = $('#demo'); d.textContent = t(key); clearTimeout(toast.timer);
  if (!keep) toast.timer = setTimeout(() => { d.textContent = ''; }, 3500);
}
// Exécute une action serveur et signale l'échec.
async function attempt(action) { try { await action(); return true; } catch (e) { console.error(e); toast('failed'); return false; } }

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

// Image réduite et sans métadonnées avant envoi.
async function shrink(file, max) {
  const img = await createImageBitmap(file), k = Math.min(1, max / Math.max(img.width, img.height));
  const c = el('canvas', { width: Math.round(img.width * k), height: Math.round(img.height * k) });
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
  return new Promise((ok, ko) => c.toBlob(b => (b ? ok(b) : ko(new Error('image'))), 'image/jpeg', 0.8));
}

async function refreshAccount() {
  me = await backend.me();
  places = me ? await backend.placesOf(me.id) : [];
}
async function enter() {
  await attempt(refreshAccount);
  if (me) { $('#auth').hidden = true; go('home'); }
}
async function logout() { await attempt(() => backend.signOut()); me = null; places = []; go('home'); showAuth(); }

async function showAuth(message) {
  const box = $('#auth');
  const email = el('input', { className: 'field', type: 'email', placeholder: t('email'), autocomplete: 'email' });
  const pass = el('input', { className: 'field', type: 'password', placeholder: t('password'), autocomplete: signup ? 'new-password' : 'current-password' });
  const handle = el('input', { className: 'field', placeholder: t('username'), maxLength: 20, autocapitalize: 'none' });
  const info = el('p', { textContent: message ? t(message) : '' });
  const guest = button('guest', 'link', () => { box.hidden = true; write('guest', true); go('search'); });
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
    el('button', { className: 'btn social', textContent: `${t('with')} ${names[p]}`, onclick: () => attempt(() => backend.oauth(p)) })));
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
  return el('div', { className: 'cats' }, ...Object.keys(COLOR).map(c => el('button', { className: 'cat' + (filter && filter !== c ? ' off' : ''), onclick: () => { filter = filter === c ? null : c; render(); } }, dot(c), t(c))));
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
    if (q.length > 2) { if (!(await attempt(async () => { list = await carte.search(q); })) || !current()) return; }
    else if (filter) list = carte.pois().sort((a, b) => carte.metres(carte.center(), a) - carte.metres(carte.center(), b));
    list = list.filter(p => !filter || p.category === filter).slice(0, 30);
    box.replaceChildren(categories(), group(...(list.length ? list.map(p => row(p, p.address || t(p.category), () => { go(me ? 'form' : 'detail', p); })) : [empty('none')])));
    return;
  }
  if (!backend.ready) { box.replaceChildren(empty('notReady')); return; }
  let list = [], old = [];
  if (!(await attempt(async () => { list = await backend.findProfiles(q); old = q ? [] : await backend.profilesById(searched); })) || !current()) return;
  const out = [];
  old.sort((a, b) => searched.indexOf(a.id) - searched.indexOf(b.id));
  if (old.length) {
    out.push(el('div', { style: 'display:flex;justify-content:space-between;align-items:end' }, el('h3', { textContent: t('history') }),
      button('clear', 'link', () => { searched = []; write('searched', searched); results(); })),
    group(...old.map(u => userRow(u, el('button', { className: 'circle', ariaLabel: t('remove'), onclick: () => { searched = searched.filter(x => x !== u.id); write('searched', searched); results(); } }, icon('close'))))));
  }
  if (!q) out.push(el('h3', { textContent: t('suggest') }));
  out.push(el('div', { style: q ? 'margin-top:14px' : '' }, group(...(list.length ? list.map(u => userRow(u)) : [empty('none')]))));
  box.replaceChildren(...out);
  cascade(box.querySelectorAll('.row'));
}

const stat = (n, label) => el('div', { className: 'cell' }, el('b', { textContent: n }), el('span', { className: 'sub', textContent: label }));
const profileHeader = (u, list) => [
  el('div', { className: 'profile' }, avatar(u, true), el('b', { textContent: u.name }), el('div', { className: 'sub', textContent: '@' + u.handle }), el('p', { textContent: u.bio || '' })),
  el('div', { className: 'stats' }, stat(list.length, t('placesTab')), stat(list.filter(p => p.rating >= 4).length, '★ 4+'), stat(new Set(list.map(p => p.category)).size, t('category'))),
];

const VIEWS = {
  home() {},
  search() {
    title(t('search'));
    const input = el('input', { value: query, placeholder: t(mode === 'profiles' ? 'findProfile' : 'search'), autocapitalize: 'none',
      oninput: e => { query = e.target.value; clearTimeout(input.timer); input.timer = setTimeout(results, 350); } });
    const tabs = [['profiles', 'profiles'], ['places', 'placesTab']].map(([k, label]) => el('button', { className: mode === k ? 'on' : '', textContent: t(label), onclick: () => { mode = k; query = ''; filter = null; render(); } }));
    $('#content').replaceChildren(el('div', { className: 'big' }, icon('search'), input), el('div', { className: 'tabs', style: 'margin-top:12px' }, ...tabs), el('div', { id: 'results' }, empty('loading')));
    results();
  },
  async user(u) {
    title('@' + u.handle, back('search'));
    $('#content').replaceChildren(...profileHeader(u, []), empty('loading'));
    let list = [];
    if (!(await attempt(async () => { list = await backend.placesOf(u.id); })) || screen[1] !== u) return;
    $('#content').replaceChildren(...profileHeader(u, list), placeRows(list));
  },
  mine() { title(t('mine')); if (!me) return gate(); $('#content').replaceChildren(placeRows(places)); },
  profile() {
    if (!me) { title(t('profile')); return gate(); }
    const burger = el('button', { id: 'burger', ariaLabel: 'Menu', onclick: () => { $('#menu').hidden = !$('#menu').hidden; } }, icon('menu'));
    title(t('profile'), burger);
    $('#content').replaceChildren(...profileHeader(me, places), el('div', { style: 'margin-bottom:12px' }, button('editProfile', 'btn', () => go('edit'))), placeRows(places));
  },
  edit() {
    title(t('editProfile'), back('profile'));
    let picture = null;
    const preview = el('div', {}, avatar(me, true)), error = el('p', { style: 'color:#ff3b30' });
    const file = el('input', { type: 'file', accept: 'image/*', hidden: true, onchange: async e => {
      const f = e.target.files[0];
      if (f && await attempt(async () => { picture = await shrink(f, 512); })) preview.replaceChildren(avatar({ ...me, preview: URL.createObjectURL(picture) }, true));
    } });
    const name = el('input', { className: 'field', value: me.name, maxLength: 30 }), handle = el('input', { className: 'field', value: me.handle, maxLength: 20, autocapitalize: 'none' });
    const bio = el('textarea', { className: 'field', rows: 3, maxLength: 150, value: me.bio });
    const save = button('save', 'btn main', async () => {
      const h = handle.value.trim().toLowerCase();
      if (!/^[a-z0-9_]{3,20}$/.test(h)) { error.textContent = t('taken'); return; }
      if (!name.value.trim()) { name.focus(); return; }
      save.disabled = true;
      try {
        await backend.saveProfile({ ...me, name: name.value.trim(), handle: h, bio: bio.value.trim() }, picture);
        await refreshAccount(); go('profile');
      } catch (e) { error.textContent = t(e.message === 'handle' ? 'taken' : 'failed'); } finally { save.disabled = false; }
    });
    $('#content').replaceChildren(preview, el('label', { style: 'display:block;text-align:center;cursor:pointer;font-size:15px;color:var(--blue)' }, t('photo'), file),
      el('label', {}, t('name'), name), el('label', {}, t('username'), handle), el('label', {}, t('bio'), bio), error, save);
  },
  nearby(point) {
    heading(t('nearby'), point.address);
    const list = carte.pois().filter(p => !filter || p.category === filter).map(p => ({ ...p, d: carte.metres(point, p) })).filter(p => p.d <= 500).sort((a, b) => a.d - b.d).slice(0, 25);
    $('#content').replaceChildren(categories(),
      el('div', { style: 'margin:10px 0' }, button('manual', 'btn main', () => go(me ? 'form' : 'profile', { name: '', category: filter || 'other', lat: point.lat, lng: point.lng, address: point.address }))),
      group(...(list.length ? list.map(p => row(p, `${t(p.category)} · ${p.d} m`, () => go(me ? 'form' : 'detail', { ...p, d: undefined, address: point.address }))) : [empty(point.loading ? 'loading' : 'none')])));
  },
  async detail(p) {
    heading(p.name, p.address);
    const own = Boolean(me && p.user_id === me.id), media = el('div');
    $('#content').replaceChildren(group(row(p, [t(p.category), p.rating ? '★'.repeat(p.rating) : ''].filter(Boolean).join(' · '), () => carte.focus(p))),
      el('p', { textContent: p.note || '', style: 'margin-top:12px' }), media,
      el('a', { className: 'btn', style: 'margin-top:12px;text-decoration:none', target: '_blank', rel: 'noopener', textContent: t('route'), href: `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}` }),
      el('div', { style: 'margin-top:8px' }, button(own ? 'edit' : 'add', 'btn main', () => go(me ? 'form' : 'profile', own ? p : { name: p.name, category: p.category, lat: p.lat, lng: p.lng, address: p.address }))),
      ...(me && p.user_id && !own ? [button('report', 'btn red', async () => { if (await attempt(() => backend.report(p))) toast('reported'); })] : []));
    if (!p.media_path) return;
    let url = '';
    if (await attempt(async () => { url = await backend.mediaUrl(p); })) media.replaceChildren(el(p.media_type === 'video' ? 'video' : 'img', { className: 'media', src: url, controls: true, playsInline: true, alt: p.name }));
  },
  form(p) {
    heading(p.name || t('manual'), p.address);
    let rating = p.rating || 0, chosen = null;
    const name = el('input', { className: 'field', value: p.name || '', maxLength: 80 }), address = el('input', { className: 'field', value: p.address || '', maxLength: 200 });
    const note = el('textarea', { className: 'field', rows: 3, maxLength: 1000, value: p.note || '' });
    const category = el('select', { className: 'field' }, ...Object.keys(COLOR).map(c => el('option', { value: c, textContent: t(c) }))); category.value = p.category;
    const open = el('input', { type: 'checkbox', checked: Boolean(p.is_public) });
    const stars = el('div', { className: 'stars' });
    const draw = () => stars.replaceChildren(...[1, 2, 3, 4, 5].map(n => el('button', { className: n <= rating ? 'f' : '', ariaLabel: n + '/5', onclick: () => { rating = n; draw(); } }, icon('star'))));
    draw();
    const picked = el('span', { className: 'field pick', textContent: t('pick') });
    const file = el('input', { type: 'file', accept: 'image/*,video/*', hidden: true, onchange: e => { chosen = e.target.files[0] || null; picked.textContent = chosen ? chosen.name : t('pick'); } });
    const save = button('save', 'btn main', async () => {
      if (!name.value.trim()) { name.focus(); return; }
      if (chosen && chosen.type.startsWith('video') && chosen.size > 50 * 1024 * 1024) { toast('tooBig'); return; }
      save.disabled = true;
      const item = { ...(p.id ? { id: p.id } : {}), lat: p.lat, lng: p.lng, name: name.value.trim(), address: address.value.trim(), category: category.value, rating,
        note: note.value.trim(), is_public: open.checked, media_path: p.media_path || null, media_type: p.media_type || null };
      let saved = null;
      await attempt(async () => {
        const upload = chosen && !chosen.type.startsWith('video') ? await shrink(chosen, 1600) : chosen;
        saved = await backend.savePlace(item, upload, me.id);
        places = await backend.placesOf(me.id);
      });
      save.disabled = false;
      if (saved) { filter = null; go('detail', saved); }
    });
    $('#content').replaceChildren(el('label', {}, t('name'), name), el('label', {}, t('address'), address), el('label', {}, t('category'), category), el('label', {}, t('rating')), stars,
      el('label', {}, t('note'), note), el('label', {}, t('media'), picked, file), el('label', { style: 'display:flex;gap:10px;align-items:center' }, open, t('public')),
      el('div', { style: 'margin-top:14px' }, save),
      ...(p.id ? [button('remove', 'btn red', async () => { if (await attempt(async () => { await backend.deletePlace(p); places = await backend.placesOf(me.id); })) go('mine'); })] : []));
  },
  settings() {
    title(t('settings'), back('profile'));
    const option = (label, on, fn) => el('button', { className: 'row', onclick: fn }, el('div', { textContent: label }), el('span', { className: 'check', textContent: on ? '✓' : '' }));
    let armed = false;
    const remove = button('deleteAccount', 'btn red', async () => {
      if (!armed) { armed = true; remove.textContent = t('confirm'); return; }
      if (await attempt(() => backend.deleteAccount(me, places))) { me = null; places = []; go('home'); showAuth(); }
    });
    $('#content').replaceChildren(el('h3', { textContent: t('theme') }), group(...['auto', 'light', 'dark'].map(k => option(t(k), theme === k, () => { theme = k; write('theme', k); render(); }))),
      el('h3', { textContent: t('language') }), group(...Object.entries(LANG).map(([k, v]) => option(v, lang === k, () => { lang = k; write('lang', k); render(); }))),
      ...(me ? [remove] : []));
  },
};

function drawPins() {
  const list = me ? places.filter(p => !filter || p.category === filter).map(p => {
    const element = el('button', { className: 'marker', ariaLabel: p.name, onclick: e => { e.stopPropagation(); go('detail', p); } }, icon(p.category));
    element.style.background = COLOR[p.category];
    return { element, lat: p.lat, lng: p.lng };
  }) : [];
  const target = ['nearby', 'detail', 'form'].includes(screen[0]) ? screen[1] : null;
  if (target && !(me && places.some(p => p.id === target.id))) list.push({ element: el('div', { className: 'here' }), lat: target.lat, lng: target.lng });
  carte.markers(list);
}
function drawNav() {
  const tab = { home: 'map', settings: 'profile', edit: 'profile', user: 'search' }[screen[0]] || screen[0];
  $('#nav').replaceChildren(...[['map', 'map', 'home'], ['search', 'search', 'search'], ['mine', 'list', 'mine'], ['profile', 'user', 'profile']].map(([key, i, to]) =>
    el('button', { className: tab === key ? 'on' : '', onclick: () => go(to) }, icon(i), t(key))));
  $('#menu').replaceChildren(group(link('user', t('editProfile'), () => go('edit')), link('gear', t('settings'), () => go('settings')), link('close', t('logout'), logout)));
}
function transition(name) {
  if (name === 'home') return;
  const from = { search: 'translateY(60px) scale(.96)', mine: 'translateX(-100%)', profile: 'translateX(100%)', user: 'translateX(100%)', settings: 'translateX(100%)' }[name] || 'translateY(100%)';
  $('#sheet').animate?.([{ transform: from, opacity: 0.4 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.22,1,.36,1)' });
}
function render() {
  const [name, data] = screen, sheet = $('#sheet');
  document.documentElement.dataset.theme = isDark() ? 'dark' : 'light';
  document.documentElement.lang = lang;
  for (const id of ['#sheet', '#nav', '#menu']) $(id).dir = lang === 'ar' ? 'rtl' : 'ltr';
  carte.theme(isDark());
  sheet.hidden = name === 'home';
  sheet.classList.toggle('page', PAGES.includes(name));
  $('#menu').hidden = true;
  $('#tools').style.display = name === 'home' ? '' : 'none';
  const same = name === shownScreen, top = $('#content').scrollTop;
  VIEWS[name](data);
  $('#content').scrollTop = same ? top : 0;
  drawNav(); drawPins();
  if (!same) { shownScreen = name; transition(name); }
}
function go(name, data) {
  screen = [name, data];
  $('#sheet').classList.toggle('tall', name === 'form');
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
  ['locate', () => (navigator.geolocation ? navigator.geolocation.getCurrentPosition(p => carte.goTo({ lat: p.coords.latitude, lng: p.coords.longitude }), () => toast('nogps'), { enableHighAccuracy: true, timeout: 15000 }) : toast('nogps')), 'Position']]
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

const nativeApp = window.Capacitor?.Plugins?.App;
nativeApp?.addListener('backButton', () => {
  if (!$('#menu').hidden) $('#menu').hidden = true; else if (screen[0] !== 'home' && $('#auth').hidden) go('home'); else nativeApp.exitApp();
});
async function returned(url) {
  await attempt(async () => {
    const kind = await backend.finish(url);
    if (kind === 'reset') showNewPassword(); else if (kind) await enter();
  });
}
nativeApp?.addListener('appUrlOpen', ({ url }) => returned(url));

carte.start(isDark(), explore, () => toast('offline', true));
render();
(async () => {
  if (location.search.includes('code=')) await returned(location.href);
  await attempt(refreshAccount);
  render();
  if (!me && !read('guest', false) && $('#auth').hidden) showAuth();
})();
