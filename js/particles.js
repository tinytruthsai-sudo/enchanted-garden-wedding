/* Lightweight canvas particle fields: fireflies, drifting petals, sparks.
   Glows are pre-rendered sprites, so each frame is only drawImage calls. */
(function () {
  const { reduceMotion } = window.EG;
  const spriteCache = {};
  function sprite(col) {
    if (spriteCache[col]) return spriteCache[col];
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "#fffbe8"); g.addColorStop(0.08, col); g.addColorStop(0.25, col + "66"); g.addColorStop(1, col + "00");
    x.fillStyle = g; x.fillRect(0, 0, 64, 64);
    return (spriteCache[col] = c);
  }

  class ParticleField {
    constructor(canvas, opts) {
      this.c = canvas;
      this.ctx = canvas.getContext("2d");
      this.o = Object.assign({ type: "firefly", count: 12, colors: ["#fff3b0", "#b8fff0", "#ffe08a"] }, opts);
      this.items = [];
      this.target = this.o.count;
      this.running = false;
      this.resize = this.resize.bind(this);
      window.addEventListener("resize", this.resize);
      this.resize();
    }
    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = this.c.getBoundingClientRect();
      this.w = r.width || window.innerWidth; this.h = r.height || window.innerHeight;
      this.c.width = Math.round(this.w * dpr); this.c.height = Math.round(this.h * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    spawn(x, y, burst) {
      const col = this.o.colors[(Math.random() * this.o.colors.length) | 0];
      if (this.o.type === "petal") {
        return { x: x ?? Math.random() * this.w, y: y ?? -20 - Math.random() * this.h * 0.5, vx: (Math.random() - 0.5) * 0.4,
          vy: 0.35 + Math.random() * 0.55, r: 5 + Math.random() * 6, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.03,
          sway: Math.random() * 6.28, col, life: 1 };
      }
      const sp = burst ? 0.8 + Math.random() * 1.8 : 0.15 + Math.random() * 0.25;
      const a = Math.random() * 6.28;
      return { x: x ?? Math.random() * this.w, y: y ?? this.h * (0.25 + Math.random() * 0.7), vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
        r: burst ? 1.2 + Math.random() * 1.6 : 1.4 + Math.random() * 2, ph: Math.random() * 6.28, col,
        life: burst ? 1 : Infinity, burst: !!burst, fade: 0 };
    }
    setCount(n) { this.target = n; }
    burst(x, y, n) { for (let i = 0; i < n; i++) this.items.push(this.spawn(x, y, true)); this.start(); }
    start() { if (this.running) return; this.running = true; this.last = performance.now(); requestAnimationFrame((t) => this.loop(t)); }
    stop() { this.running = false; this.ctx.clearRect(0, 0, this.w, this.h); }
    loop(now) {
      if (!this.running) return;
      // frame-rate independent motion: one "step" = 1/60 s
      const k = Math.min(3, (now - this.last) / 16.67) * (reduceMotion ? 0.25 : 1);
      this.last = now;
      const { ctx } = this;
      ctx.clearRect(0, 0, this.w, this.h);
      let steady = 0;
      for (const p of this.items) if (!p.burst && p.life === Infinity) steady++;
      if (steady < this.target && Math.random() < 0.3) this.items.push(this.spawn());
      if (steady > this.target) { const i = this.items.findIndex((p) => !p.burst && p.life === Infinity); if (i > -1) this.items[i].life = 1; }
      for (const p of this.items) {
        if (this.o.type === "petal") {
          p.sway += 0.02 * k; p.x += (p.vx + Math.sin(p.sway) * 0.5) * k; p.y += p.vy * k; p.rot += p.vr * k;
          if (p.y > this.h + 20) Object.assign(p, this.spawn(undefined, -20));
          ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = 0.85;
          ctx.fillStyle = p.col; ctx.beginPath(); ctx.ellipse(0, 0, p.r, p.r * 0.55, 0, 0, Math.PI * 2); ctx.fill();
          ctx.globalAlpha = 0.25; ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.ellipse(-p.r * 0.2, -p.r * 0.1, p.r * 0.45, p.r * 0.2, 0, 0, 6.28); ctx.fill();
          ctx.restore();
          continue;
        }
        p.ph += 0.03 * k;
        if (!p.burst) { p.vx += (Math.random() - 0.5) * 0.03 * k; p.vy += (Math.random() - 0.5) * 0.03 * k; p.vx *= 0.99; p.vy *= 0.99; }
        else { p.vx *= Math.pow(0.96, k); p.vy *= Math.pow(0.96, k); p.vy -= 0.01 * k; }
        p.x += p.vx * k; p.y += p.vy * k;
        if (p.x < -10) p.x = this.w + 10; if (p.x > this.w + 10) p.x = -10;
        if (p.y < -10) p.y = this.h + 10; if (p.y > this.h + 10) p.y = -10;
        if (p.life !== Infinity) p.life -= (p.burst ? 0.012 : 0.01) * k;
        p.fade = Math.min(1, p.fade + 0.02 * k);
        const a = Math.max(0, (0.45 + 0.55 * Math.sin(p.ph)) * Math.min(1, p.life) * p.fade);
        if (a <= 0.01) continue;
        const s = p.r * 12;
        ctx.globalAlpha = a;
        ctx.drawImage(sprite(p.col), p.x - s / 2, p.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
      this.items = this.items.filter((p) => p.life > 0);
      requestAnimationFrame((t) => this.loop(t));
    }
  }
  window.EG.ParticleField = ParticleField;
})();
