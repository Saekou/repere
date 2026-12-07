// Carte réelle (OpenStreetMap via OpenFreeMap) avec vue globe.
const carte = (() => {
  let map = null, markers = [], isDark = false;
  // On ne peut pas dézoomer plus que « la planète entière » : elle occupe presque toute la largeur.
  const minZ = () => Math.max(.6, Math.log2(.46 * Math.min(innerWidth, 440) / 81.5));
  const style = () => 'https://tiles.openfreemap.org/styles/' + (isDark ? 'dark' : 'liberty');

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
  const photon = async path => (await (await fetch('https://photon.komoot.io/' + path)).json()).features;

  return {
    metres,
    start(dark, onTap, onError, onMove) {
      try {
        isDark = dark;
        map = new maplibregl.Map({ container: 'map', style: style(), center: [2.35, 48.85], zoom: 11, minZoom: minZ(), maxZoom: 19, attributionControl: false });
        map.on('style.load', () => map.setProjection({ type: 'globe' }));
        addEventListener('resize', () => map?.setMinZoom(minZ()));
        map.on('move', () => { const c = map.getCenter(); onMove?.(c, map.getZoom()); });
        let loaded = false;
        map.once('load', () => { loaded = true; });
        setTimeout(() => { if (!loaded) onError(); }, 10000);
        map.on('click', e => {
          const p = { lat: e.lngLat.lat, lng: e.lngLat.lng };
          // De loin, un toucher rapproche ; de près, il propose les lieux autour.
          if (map.getZoom() < 13) map.flyTo({ center: [p.lng, p.lat], zoom: map.getZoom() + 3.5, padding: { bottom: 0 } });
          else onTap(p);
        });
      } catch { map = null; onError(); }
    },
    theme(dark) { if (map && dark !== isDark) { isDark = dark; map.setStyle(style()); } },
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
      const found = await photon(`api/?limit=10&lat=${c.lat}&lon=${c.lng}&lang=${lang === 'fr' ? 'fr' : 'en'}&q=${encodeURIComponent(text)}`);
      return found.map(f => {
        const q = f.properties, [lng, lat] = f.geometry.coordinates, name = q.name || [q.housenumber, q.street].filter(Boolean).join(' ');
        const zoom = AREA[q.type], area = zoom !== undefined, address = !area && (q.type === 'street' || ['place', 'highway', 'building'].includes(q.osm_key));
        return { name, category: category(`${q.osm_value} ${q.osm_key}`) || 'other', lat, lng, kind: area ? 'area' : address ? 'address' : 'poi', zoom: zoom || 17,
          address: (area ? [q.state, q.country] : [q.street, q.city, q.country]).filter(x => x && x !== name).join(', ') };
      }).filter(p => p.name);
    },
    markers(list) {
      if (!map) return;
      markers.forEach(m => m.remove());
      markers = list.map(({ element, lat, lng }) => new maplibregl.Marker({ element }).setLngLat([lng, lat]).addTo(map));
    },
  };
})();
