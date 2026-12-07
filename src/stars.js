// Ciel simple : noir avec des étincelles blanches en thème sombre, blanc avec des étincelles noires en thème clair.
class Stars {
  constructor(canvas) {
    this.c = canvas; this.g = canvas.getContext('2d'); this.on = false; this.dark = true; this.last = 0;
    this.resize();
    addEventListener('resize', () => this.resize());
  }
  setTheme(dark) { if (dark === this.dark) return; this.dark = dark; this.frame(performance.now()); }
  resize() {
    const r = this.c.getBoundingClientRect();
    this.w = r.width || innerWidth; this.h = r.height || innerHeight;
    this.k = Math.min(devicePixelRatio || 1, 2);
    this.c.width = Math.round(this.w * this.k); this.c.height = Math.round(this.h * this.k);
    let seed = 23;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    this.items = Array.from({ length: Math.round(this.w * this.h / 1500) }, () => {
      const big = rnd() < .07;
      return { x: rnd() * this.w, y: rnd() * this.h, r: (.35 + Math.pow(rnd(), 3) * 1) * (big ? 1.9 : 1), a: .3 + rnd() * .6, p: rnd() * 6.28, v: .5 + rnd() * 1.6, big };
    });
    this.frame(0);
  }
  frame(t) {
    const g = this.g, ink = this.dark ? '255,255,255' : '0,0,0';
    g.setTransform(this.k, 0, 0, this.k, 0, 0);
    g.fillStyle = this.dark ? '#000' : '#fff'; g.fillRect(0, 0, this.w, this.h);
    for (const s of this.items) {
      const a = s.a * (.55 + .45 * Math.sin(t / 1000 * s.v + s.p));
      if (s.big) {
        const glow = g.createRadialGradient(s.x, s.y, 0, s.x, s.y, s.r * 6);
        glow.addColorStop(0, `rgba(${ink},${a * .28})`); glow.addColorStop(1, `rgba(${ink},0)`);
        g.fillStyle = glow; g.fillRect(s.x - s.r * 6, s.y - s.r * 6, s.r * 12, s.r * 12);
        g.strokeStyle = `rgba(${ink},${a * .45})`; g.lineWidth = .6; g.beginPath();
        g.moveTo(s.x - s.r * 5, s.y); g.lineTo(s.x + s.r * 5, s.y); g.moveTo(s.x, s.y - s.r * 5); g.lineTo(s.x, s.y + s.r * 5); g.stroke();
      }
      g.fillStyle = `rgba(${ink},${a})`; g.beginPath(); g.arc(s.x, s.y, s.r, 0, 6.283); g.fill();
    }
  }
  start() {
    if (this.on) return;
    this.on = true;
    const loop = t => { if (!this.on) return; if (t - this.last > 50) { this.last = t; this.frame(t); } requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  stop() { this.on = false; }
}
