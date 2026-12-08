// Carte réelle (OpenStreetMap via OpenFreeMap) avec vue globe.
const carte = (() => {
  let map = null, markers = [], isDark = false, kind = 'classic', tripStop = false;
  // On ne peut pas dézoomer plus que « la planète entière » : elle occupe presque toute la largeur.
  const minZ = () => Math.max(.6, Math.log2(.46 * Math.min(innerWidth, 440) / 81.5));
  const style = () => 'https://tiles.openfreemap.org/styles/' + (isDark || kind === 'dark' ? 'dark' : 'liberty');
  const before = () => map.getStyle().layers.find(l => l.type === 'symbol')?.id;
  // Couches ajoutées par-dessus le plan de base selon le style choisi.
  function decorate() {
    try {
      if (kind === 'sat' && !map.getSource('sat')) {
        map.addSource('sat', { type: 'raster', tileSize: 256, maxzoom: 13, attribution: 'Sentinel-2 © EOX', tiles: ['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-3857_2020/default/g/{z}/{y}/{x}.jpg'] });
        map.addLayer({ id: 'sat', type: 'raster', source: 'sat', paint: { 'raster-opacity': .92, 'raster-saturation': -.1 } }, before());
      }
      if (kind === 'relief' && !map.getSource('dem')) {
        map.addSource('dem', { type: 'raster-dem', tileSize: 256, maxzoom: 14, encoding: 'terrarium', tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'] });
        map.addLayer({ id: 'hill', type: 'hillshade', source: 'dem', paint: { 'hillshade-exaggeration': .55, 'hillshade-shadow-color': isDark ? '#000000' : '#3b3326', 'hillshade-highlight-color': isDark ? '#5a6068' : '#ffffff' } }, before());
      }
    } catch (e) { console.warn(e); }
  }

  function category(kind) {
    if (/restaurant|fast_food|food_court/.test(kind)) return 'resto';
    if (/cafe|ice_cream/.test(kind)) return 'cafe';
    if (/supermarket|convenience|grocery/.test(kind)) return 'market';
    if (/museum|cinema|theatre|attraction|gallery|sports|fitness|swimming|bowling|zoo|stadium|castle|\bbar\b|pub|nightclub/.test(kind)) return 'activity';
    if (/park|garden|viewpoint|picnic/.test(kind)) return 'nature';
    if (/shop|store|bakery|butcher|clothes|books|florist|hairdresser|pharmacy|mall/.test(kind)) return 'shop';
    return null;
  }
  function metres(a, b) {
    const r = Math.PI / 180, x = (b.lng - a.lng) * r * Math.cos((a.lat + b.lat) * r / 2), y = (b.lat - a.lat) * r;
    return Math.round(Math.hypot(x, y) * 6371000);
  }
  const AREA = { country: 4.5, state: 6.5, county: 8.5, city: 11, district: 13, locality: 13 };
  const fetchJson = async url => {
    const ctl = new AbortController(), timer = setTimeout(() => ctl.abort(), 10000);
    try { const r = await fetch(url, { signal: ctl.signal }); if (!r.ok) throw new Error('HTTP ' + r.status); return await r.json(); } finally { clearTimeout(timer); }
  };
  const photon = async path => (await fetchJson('https://photon.komoot.io/' + path)).features;

  return {
    metres,
    start(dark, onTap, onError, onMove, onZoomEnd, look) {
      try {
        isDark = dark; kind = look || 'classic';
        map = new maplibregl.Map({ container: 'map', style: style(), center: [2.35, 48.85], zoom: 11, minZoom: minZ(), maxZoom: 19, attributionControl: false });
        map.on('style.load', () => { map.setProjection({ type: 'globe' }); decorate(); });
        map.on('zoomend', () => onZoomEnd?.(map.getZoom()));
        addEventListener('resize', () => map?.setMinZoom(minZ()));
        map.on('move', () => { const c = map.getCenter(); onMove?.(c, map.getZoom()); });
        let loaded = false;
        map.once('load', () => { loaded = true; });
        setTimeout(() => { if (!loaded) map.setStyle(style()); }, 12000);
        setTimeout(() => { if (!loaded) onError(); }, 30000);
        map.on('click', e => {
          const p = { lat: e.lngLat.lat, lng: e.lngLat.lng };
          // De loin, un toucher rapproche ; de près, il propose les lieux autour.
          if (map.getZoom() < 13) map.flyTo({ center: [p.lng, p.lat], zoom: map.getZoom() + 3.5, padding: { bottom: 0 } });
          else onTap(p);
        });
      } catch { map = null; onError(); }
    },
    theme(dark, look) { if (map && (dark !== isDark || (look || 'classic') !== kind)) { isDark = dark; kind = look || 'classic'; map.setStyle(style()); } },
    zoomLevel: () => map?.getZoom() ?? 0,
    // Voyage animé : relie les lieux dans l'ordre, la caméra suit. onStop(i) est appelé à chaque étape.
    async trip(list, onStop) {
      if (!map || list.length < 2) return;
      tripStop = false;
      const coords = [[list[0].lng, list[0].lat]];
      const data = () => ({ type: 'Feature', geometry: { type: 'LineString', coordinates: coords } });
      if (!map.getSource('trip')) {
        map.addSource('trip', { type: 'geojson', data: data() });
        map.addLayer({ id: 'trip-glow', type: 'line', source: 'trip', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#ffffff', 'line-width': 9, 'line-opacity': .25, 'line-blur': 4 } });
        map.addLayer({ id: 'trip-line', type: 'line', source: 'trip', layout: { 'line-cap': 'round', 'line-join': 'round' }, paint: { 'line-color': '#0a84ff', 'line-width': 4 } });
      } else map.getSource('trip').setData(data());
      const sleep = ms => new Promise(ok => setTimeout(ok, ms));
      map.jumpTo({ center: coords[0], zoom: Math.max(map.getZoom(), 12), padding: { bottom: 0 } });
      onStop?.(0); await sleep(900);
      for (let i = 1; i < list.length && !tripStop; i++) {
        const a = list[i - 1], b = list[i], d = metres(a, b), ms = Math.min(4200, Math.max(1800, d / 4));
        const zoom = d < 800 ? 15 : d < 5000 ? 13.5 : d < 50000 ? 11 : d < 500000 ? 7 : 4;
        map.flyTo({ center: [b.lng, b.lat], zoom, duration: ms, essential: true, padding: { bottom: 0 } });
        const t0 = performance.now();
        await new Promise(ok => {
          const step = now => {
            const k = Math.min(1, (now - t0) / ms), e = k * k * (3 - 2 * k);
            coords.length = i; coords.push([a.lng + (b.lng - a.lng) * e, a.lat + (b.lat - a.lat) * e]);
            map.getSource('trip')?.setData(data());
            if (k < 1 && !tripStop) requestAnimationFrame(step); else ok();
          };
          requestAnimationFrame(step);
        });
        if (tripStop) break;
        onStop?.(i); await sleep(1100);
      }
      return !tripStop;
    },
    stopTrip() { tripStop = true; },
    clearTrip() {
      tripStop = true;
      if (!map) return;
      for (const id of ['trip-line', 'trip-glow']) if (map.getLayer(id)) map.removeLayer(id);
      if (map.getSource('trip')) map.removeSource('trip');
    },
    center() { const c = map?.getCenter(); return c ? { lat: c.lat, lng: c.lng } : { lat: 48.85, lng: 2.35 }; },
    globe: () => map?.flyTo({ zoom: minZ() + .05, pitch: 0, bearing: 0, padding: { bottom: 0 }, duration: 3000 }),
    zoom: d => (d > 0 ? map?.zoomIn() : map?.zoomOut()),
    fit(list) {
      if (!map || !list.length) return;
      if (list.length === 1) { map.flyTo({ center: [list[0].lng, list[0].lat], zoom: 14, padding: { bottom: 0 } }); return; }
      const lngs = list.map(p => p.lng), lats = list.map(p => p.lat);
      map.fitBounds([[Math.min(...lngs), Math.min(...lats)], [Math.max(...lngs), Math.max(...lats)]], { padding: { top: 140, bottom: 120, left: 60, right: 60 }, maxZoom: 15, duration: 1600 });
    },
    goTo: (p, zoom = 16) => map?.flyTo({ center: [p.lng, p.lat], zoom, padding: { bottom: 0 } }),
    // Cadre le point au-dessus du panneau et attend que les commerces soient chargés.
    async focus(p) {
      if (!map) return;
      const settled = new Promise(ok => { map.once('idle', ok); setTimeout(ok, 4000); });
      map.easeTo({ center: [p.lng, p.lat], zoom: Math.max(map.getZoom(), 16), padding: { bottom: innerHeight * 0.4 }, duration: 700 });
      await settled;
    },
    pois() {
      if (!map || !map.getSource('openmaptiles')) return [];
      const seen = new Map();
      for (const f of map.querySourceFeatures('openmaptiles', { sourceLayer: 'poi' })) {
        const q = f.properties, c = category(`${q.subclass} ${q.class}`), [lng, lat] = f.geometry.coordinates;
        if (c && q.name) seen.set(q.name + lat.toFixed(4), { name: q.name, category: c, lat, lng, address: '' });
      }
      return [...seen.values()];
    },
    async address(p) {
      try {
        const q = (await photon(`reverse?lat=${p.lat}&lon=${p.lng}`))[0].properties;
        return [[q.housenumber, q.street || q.name].filter(Boolean).join(' '), [q.postcode, q.city].filter(Boolean).join(' ')].filter(Boolean).join(', ');
      } catch { return ''; }
    },
    async search(text, lang = 'fr') {
      const c = this.center();
      let found = null;
      try {
        found = (await photon(`api/?limit=10&lat=${c.lat}&lon=${c.lng}&lang=${lang === 'fr' ? 'fr' : 'en'}&q=${encodeURIComponent(text)}`)).map(f => {
          const q = f.properties, [lng, lat] = f.geometry.coordinates, name = q.name || [q.housenumber, q.street].filter(Boolean).join(' ');
          const zoom = AREA[q.type], area = zoom !== undefined, address = !area && (q.type === 'street' || ['place', 'highway', 'building'].includes(q.osm_key));
          return { name, category: category(`${q.osm_value} ${q.osm_key}`) || 'other', lat, lng, kind: area ? 'area' : address ? 'address' : 'poi', zoom: zoom || 17,
            address: (area ? [q.state, q.country] : [q.street, q.city, q.country]).filter(x => x && x !== name).join(', ') };
        }).filter(p => p.name);
      } catch (e) { console.warn('Photon', e); }
      if (found?.length) return found;
      // Secours : Nominatim (OpenStreetMap), si Photon ne répond pas ou ne trouve rien.
      const r = await fetchJson(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=8&addressdetails=0&accept-language=${lang === 'fr' ? 'fr' : 'en'}&q=${encodeURIComponent(text)}`);
      const NOM = { country: 4.5, state: 6.5, region: 6.5, county: 8.5, city: 11, town: 11, village: 11, municipality: 11, suburb: 13, district: 13, quarter: 13, neighbourhood: 13 };
      return r.map(x => {
        const parts = String(x.display_name || '').split(', '), zoom = NOM[x.addresstype] ?? NOM[x.type], area = zoom !== undefined;
        return { name: x.name || parts[0], category: category(`${x.type} ${x.class}`) || 'other', lat: +x.lat, lng: +x.lon, kind: area ? 'area' : ['highway', 'building'].includes(x.class) || x.addresstype === 'road' ? 'address' : 'poi',
          zoom: zoom || 17, address: parts.slice(1, 4).join(', ') };
      }).filter(p => p.name && Number.isFinite(p.lat));
    },
    markers(list) {
      if (!map) return;
      markers.forEach(m => m.remove());
      markers = list.map(({ element, lat, lng }) => new maplibregl.Marker({ element }).setLngLat([lng, lat]).addTo(map));
    },
  };
})();
