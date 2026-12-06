// Ciel étoilé : étoiles de tailles et de couleurs variées avec halos, voie lactée, nébuleuses, étoiles filantes.
class Stars {
  constructor(canvas) {
    this.c = canvas; this.g = canvas.getContext('2d'); this.on = false; this.off = { x: 0, y: 0 }; this.last = 0; this.meteor = null;
    this.resize();
    addEventListener('resize', () => this.resize());
  }
  resize() {
    const r = this.c.getBoundingClientRect();
    this.w = r.width || innerWidth; this.h = r.height || innerHeight;
    this.k = Math.min(devicePixelRatio || 1, 2);
    this.c.width = Math.round(this.w * this.k); this.c.height = Math.round(this.h * this.k);
    this.build(); this.frame(0);
  }
  build() {
    let seed = 11;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const gw = Math.round(this.w * 1.3), gh = Math.round(this.h * 1.3);
    this.gw = gw; this.gh = gh;
    const bg = document.createElement('canvas'); bg.width = gw * this.k; bg.height = gh * this.k;
    const x = bg.getContext('2d'); x.scale(this.k, this.k);
    const sky = x.createLinearGradient(0, 0, 0, gh);
    sky.addColorStop(0, '#03040c'); sky.addColorStop(.5, '#060a1c'); sky.addColorStop(1, '#02030a');
    x.fillStyle = sky; x.fillRect(0, 0, gw, gh);
    // Nébuleuses : grands dégradés colorés très doux.
    for (const [px, py, size, col, a] of [[.25, .3, .55, '110,80,255', .22], [.8, .2, .45, '40,140,255', .16], [.7, .75, .6, '220,70,170', .12], [.2, .85, .5, '30,190,170', .1], [.5, .5, .7, '80,90,220', .1]]) {
      const r = size * Math.max(gw, gh) * .6, g = x.createRadialGradient(px * gw, py * gh, 0, px * gw, py * gh, r);
      g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.5, `rgba(${col},${a * .35})`); g.addColorStop(1, `rgba(${col},0)`);
      x.fillStyle = g; x.fillRect(0, 0, gw, gh);
    }
    // Voie lactée : bande diffuse et poussière d'étoiles.
    x.save(); x.translate(gw / 2, gh / 2); x.rotate(-.55);
    const band = x.createLinearGradient(0, -gh * .22, 0, gh * .22);
    band.addColorStop(0, 'rgba(170,190,255,0)'); band.addColorStop(.5, 'rgba(200,210,255,.13)'); band.addColorStop(1, 'rgba(170,190,255,0)');
    x.fillStyle = band; x.fillRect(-gw, -gh * .22, gw * 2, gh * .44);
    for (let i = 0; i < 1600; i++) {
      x.fillStyle = `rgba(${200 + rnd() * 55 | 0},${210 + rnd() * 45 | 0},255,${.08 + rnd() * .35})`;
      x.fillRect((rnd() - .5) * gw * 2.2, ((rnd() + rnd() + rnd()) / 3 - .5) * gh * .5, .7, .7);
    }
    x.restore();
    // Étoiles : beaucoup de petites, peu de grosses, de bleu à orange.
    const palette = [['170,193,255', .2], ['255,255,255', .45], ['255,241,201', .2], ['255,201,138', .1], ['255,158,128', .05]];
    const color = () => { let r = rnd(), s = 0; for (const [c, p] of palette) { s += p; if (r <= s) return c; } return '255,255,255'; };
    this.tw = [];
    for (let i = 0; i < 950; i++) {
      const m = Math.pow(rnd(), 4.6), s = .4 + m * 1.7, a = .35 + .65 * m, c = color(), px = rnd() * gw, py = rnd() * gh;
      if (i % 9 === 0 && this.tw.length < 70) this.tw.push({ x: px, y: py, s, a, c, p: rnd() * 6.28, v: .6 + rnd() * 1.8 });
      else this.star(x, px, py, s, a, c);
    }
    this.bg = bg;
  }
  star(x, px, py, s, a, c) {
    if (s > .9) {
      const g = x.createRadialGradient(px, py, 0, px, py, s * 5);
      g.addColorStop(0, `rgba(${c},${a * .3})`); g.addColorStop(1, `rgba(${c},0)`);
      x.fillStyle = g; x.fillRect(px - s * 5, py - s * 5, s * 10, s * 10);
    }
    if (s > 2.05) {
      x.strokeStyle = `rgba(${c},${a * .35})`; x.lineWidth = .6; x.beginPath();
      x.moveTo(px - s * 4.5, py); x.lineTo(px + s * 4.5, py); x.moveTo(px, py - s * 4.5); x.lineTo(px, py + s * 4.5); x.stroke();
    }
    x.fillStyle = `rgba(${c},${a})`; x.beginPath(); x.arc(px, py, s * .6, 0, 6.283); x.fill();
  }
  frame(t) {
    const g = this.g;
    g.setTransform(this.k, 0, 0, this.k, 0, 0); g.clearRect(0, 0, this.w, this.h);
    const dx = (this.w - this.gw) / 2 + this.off.x, dy = (this.h - this.gh) / 2 + this.off.y;
    g.drawImage(this.bg, dx, dy, this.gw, this.gh);
    for (const s of this.tw) { const f = .55 + .45 * Math.sin(t / 1000 * s.v + s.p); this.star(g, s.x + dx, s.y + dy, s.s * (.9 + .2 * f), s.a * f, s.c); }
    if (!this.meteor && t && Math.random() < .004) this.meteor = { x: Math.random() * this.w, y: Math.random() * this.h * .4, life: 0 };
    const m = this.meteor;
    if (m) {
      m.life += 1; const len = 70, px = m.x + m.life * 9, py = m.y + m.life * 4.5, fade = 1 - m.life / 28;
      const l = g.createLinearGradient(px, py, px - len, py - len / 2);
      l.addColorStop(0, `rgba(255,255,255,${fade})`); l.addColorStop(1, 'rgba(255,255,255,0)');
      g.strokeStyle = l; g.lineWidth = 1.4; g.beginPath(); g.moveTo(px, py); g.lineTo(px - len, py - len / 2); g.stroke();
      if (m.life > 28) this.meteor = null;
    }
  }
  shift(lng, lat) {
    const ex = (this.gw - this.w) / 2, ey = (this.gh - this.h) / 2, clamp = (v, m) => Math.max(-m, Math.min(m, v));
    this.off.x = clamp(-lng * .25, ex); this.off.y = clamp(lat * .25, ey);
  }
  start() {
    if (this.on) return;
    this.on = true;
    const loop = t => { if (!this.on) return; if (t - this.last > 33) { this.last = t; this.frame(t); } requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  stop() { this.on = false; }
}
