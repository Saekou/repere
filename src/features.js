// Calculs et services sans interface : badges, bilan, traduction, distances.
const geo = {
  metres(a, b) {
    const r = Math.PI / 180, x = (b.lng - a.lng) * r * Math.cos((a.lat + b.lat) * r / 2), y = (b.lat - a.lat) * r;
    return Math.round(Math.hypot(x, y) * 6371000);
  },
  // Nombre de zones séparées d'au moins `km` kilomètres (regroupement simple).
  zones(list, km) {
    const heads = [];
    for (const p of list) if (!heads.some(h => geo.metres(h, p) < km * 1000)) heads.push(p);
    return heads.length;
  },
  format: m => (m < 1000 ? `${m} m` : `${(m / 1000).toFixed(m < 10000 ? 1 : 0)} km`),
};

const COUNT_BADGES = [
  ['bFirst', 'star', l => l.length >= 1],
  ['bTen', 'list', l => l.length >= 10],
  ['bCafe', 'cafe', l => l.filter(p => p.category === 'cafe').length >= 10],
  ['bResto', 'resto', l => l.filter(p => p.category === 'resto').length >= 10],
  ['bTop', 'heart', l => l.filter(p => p.rating >= 4).length >= 5],
  ['bPhoto', 'camera', l => l.filter(p => p.media_path).length >= 5],
  ['bTags', 'check', l => l.filter(p => p.tags?.length).length >= 5],
  ['bFive', 'map', l => geo.zones(l, 100) >= 5],
  ['bGlobe', 'globe', l => geo.zones(l, 1500) >= 3],
];
// Badges obtenus (« Rêveur » vient des envies, que seul le propriétaire connaît).
function badgesOf(list, wishes) {
  const done = COUNT_BADGES.filter(b => b[2](list)).map(b => ({ key: b[0], icon: b[1] }));
  if ((wishes || []).length >= 10) done.push({ key: 'bWish', icon: 'heart' });
  return done;
}

function recapOf(list, year) {
  const mine = list.filter(p => !p.draft && new Date(p.visited_at || p.created_at).getFullYear() === year);
  const byCat = {};
  mine.forEach(p => { byCat[p.category] = (byCat[p.category] || 0) + 1; });
  const fav = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  const best = [...mine].sort((a, b) => b.rating - a.rating)[0] || null;
  return { count: mine.length, zones: geo.zones(mine, 100), fav, best: best?.rating ? best : null, year };
}

// Image de partage (1080×1350) dessinée en direct.
function recapImage(r, labels, dark) {
  const c = document.createElement('canvas'); c.width = 1080; c.height = 1350;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 1080, 1350);
  grad.addColorStop(0, dark ? '#0b0d12' : '#f4f6fb'); grad.addColorStop(1, dark ? '#1c2230' : '#dfe6f5');
  g.fillStyle = grad; g.fillRect(0, 0, 1080, 1350);
  const ink = dark ? '#fff' : '#111', mute = dark ? '#9aa3b2' : '#5a6272';
  g.fillStyle = mute; g.font = '600 40px system-ui, sans-serif'; g.fillText('Findys', 80, 120);
  g.fillStyle = ink; g.font = '800 150px system-ui, sans-serif'; g.fillText(String(r.year), 80, 330);
  const stat = (n, label, y) => {
    g.fillStyle = dark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.06)'; g.beginPath(); g.roundRect(80, y, 920, 190, 40); g.fill();
    g.fillStyle = ink; g.font = '800 96px system-ui, sans-serif'; g.fillText(String(n), 130, y + 125);
    g.fillStyle = mute; g.font = '500 40px system-ui, sans-serif'; g.fillText(label, 130 + g.measureText(String(n)).width * 0 + 330, y + 115);
  };
  stat(r.count, labels.places, 420); stat(r.zones, labels.zones, 640);
  g.fillStyle = dark ? 'rgba(255,255,255,.08)' : 'rgba(0,0,0,.06)'; g.beginPath(); g.roundRect(80, 860, 920, 190, 40); g.fill();
  g.fillStyle = mute; g.font = '500 36px system-ui, sans-serif'; g.fillText(labels.fav, 130, 930);
  g.fillStyle = ink; g.font = '800 64px system-ui, sans-serif'; g.fillText(labels.favName || '–', 130, 1005);
  if (labels.bestName) {
    g.fillStyle = mute; g.font = '500 36px system-ui, sans-serif'; g.fillText(labels.best, 80, 1150);
    g.fillStyle = ink; g.font = '700 56px system-ui, sans-serif'; g.fillText(labels.bestName.slice(0, 28) + ' ' + '★'.repeat(r.best.rating), 80, 1220);
  }
  return new Promise(ok => c.toBlob(ok, 'image/png'));
}

// Traduction gratuite (MyMemory, sans clé). Les textes longs sont coupés à 480 caractères.
const memo = new Map();
async function translate(text, to) {
  const key = to + '|' + text;
  if (memo.has(key)) return memo.get(key);
  const q = text.slice(0, 480);
  const r = await (await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(q)}&langpair=Autodetect|${to}`)).json();
  const out = r?.responseData?.translatedText;
  if (!out || /INVALID|MYMEMORY WARNING/i.test(out)) throw new Error('translate');
  memo.set(key, out);
  return out;
}

// Rappels de proximité : surveille la position (même app fermée, via un service Android) et notifie près d'une envie.
const Reminders = (() => {
  const P = n => window.Capacitor?.Plugins?.[n];
  let watcher = null, starting = false, list = [], body = '';
  const seen = (() => { try { return JSON.parse(localStorage.getItem('repere-notified')) || {}; } catch { return {}; } })();
  const notify = async w => {
    seen[w.id] = Date.now();
    try { localStorage.setItem('repere-notified', JSON.stringify(seen)); } catch { /* plein */ }
    try {
      await P('LocalNotifications')?.schedule({ notifications: [{ id: Math.floor(Math.random() * 2e9), title: 'Findys', body: body + w.name, schedule: { at: new Date(Date.now() + 400) } }] });
    } catch (e) { console.warn(e); }
  };
  const onLocation = loc => {
    if (!loc) return;
    for (const w of list) if (geo.metres(loc, w) < 150 && Date.now() - (seen[w.id] || 0) > 6 * 3600e3) notify(w);
  };
  async function start() {
    const B = P('BackgroundGeolocation');
    if (!B && watcher === null && navigator.geolocation) {
      watcher = navigator.geolocation.watchPosition(p => onLocation({ lat: p.coords.latitude, lng: p.coords.longitude }), () => {}, { enableHighAccuracy: false, maximumAge: 30000 });
      watcher = { web: watcher };
      return;
    }
    if (!B || watcher !== null || starting) return;
    starting = true;
    try {
      watcher = await B.addWatcher({ backgroundTitle: 'Findys', backgroundMessage: 'Rappels de proximité actifs', requestPermissions: true, stale: false, distanceFilter: 40 }, (loc, err) => { if (!err) onLocation(loc); });
    } catch (e) { console.warn(e); } finally { starting = false; }
  }
  async function stop() {
    const B = P('BackgroundGeolocation');
    if (watcher === null) return;
    const id = watcher; watcher = null;
    if (id.web !== undefined) { navigator.geolocation.clearWatch(id.web); return; }
    try { await B?.removeWatcher({ id }); } catch { /* déjà arrêté */ }
  }
  return {
    async enable() {
      const N = P('LocalNotifications');
      if (!N) return true;
      try { return (await N.requestPermissions()).display === 'granted'; } catch { return false; }
    },
    update(wishes, text) { list = wishes; body = text; },
    disable() { stop(); },
    sync(on, wishes, text) { list = wishes; body = text; if (on) start(); else stop(); },
  };
})();
