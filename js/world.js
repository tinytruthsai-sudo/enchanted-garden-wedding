/* The garden world: a 2000 x 1200 unit illustrated landscape that the opening
   grows inside, and that becomes the navigable wedding garden.

   Rendering architecture (v2):
   - The world is split into stacked SVG layers inside one "camera" element, so
     static art never repaints because something small animates elsewhere.
   - Looping light effects (blossom shimmer, lantern flicker, flower glow) animate
     the opacity of a whole layer, which the browser composites on the GPU.
   - The camera moves with a CSS transform on the camera element instead of
     re-laying out the SVG every frame.
   - Foliage and blossoms are shared symbols, so the tree is ~1,500 elements
     instead of ~50,000. */
(function () {
  const { svg, rng } = window.EG;
  const WW = 2000, WH = 1200, GX = 1000, GY = 905; // world size, tree/seed planting point

  const LAYERS = ["sky", "skyalive", "back", "backfx", "growth", "tree", "blossomsA", "blossomsB", "flowers", "fglow", "lanterns", "lglow", "fore", "markers"];

  /* ---------------- shared defs ---------------- */
  function defs(root) {
    const d = svg("defs", null, root);
    d.innerHTML = `
      <linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#03070f"/><stop offset=".45" stop-color="#081528"/>
        <stop offset=".72" stop-color="#0d2536"/><stop offset="1" stop-color="#113237"/>
      </linearGradient>
      <linearGradient id="gSkyAlive" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#050b1c"/><stop offset=".5" stop-color="#0f1f3d"/>
        <stop offset=".78" stop-color="#2a2f55"/><stop offset="1" stop-color="#3a3a5e"/>
      </linearGradient>
      <radialGradient id="gMoon" cx=".5" cy=".5" r=".5">
        <stop offset="0" stop-color="#f5f2e8"/><stop offset=".75" stop-color="#dfe4ec"/><stop offset="1" stop-color="#b9c3d1"/>
      </radialGradient>
      <radialGradient id="gHalo"><stop offset="0" stop-color="#dfe8f5" stop-opacity=".35"/><stop offset=".4" stop-color="#9fb4d0" stop-opacity=".12"/><stop offset="1" stop-color="#9fb4d0" stop-opacity="0"/></radialGradient>
      <radialGradient id="gMist"><stop offset="0" stop-color="#c9d8e6" stop-opacity=".22"/><stop offset="1" stop-color="#c9d8e6" stop-opacity="0"/></radialGradient>
      <linearGradient id="gGround" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#0d2219"/><stop offset=".35" stop-color="#0a1b14"/><stop offset="1" stop-color="#050d0a"/>
      </linearGradient>
      <linearGradient id="gWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0d2a3a"/><stop offset="1" stop-color="#061520"/></linearGradient>
      <linearGradient id="gFall" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#9ff3ea" stop-opacity=".15"/><stop offset=".5" stop-color="#b9fff4" stop-opacity=".55"/><stop offset="1" stop-color="#e9fffb" stop-opacity=".8"/>
      </linearGradient>
      <radialGradient id="gGlowGold"><stop offset="0" stop-color="#ffe3a3" stop-opacity=".95"/><stop offset=".3" stop-color="#f3c86d" stop-opacity=".45"/><stop offset="1" stop-color="#f3c86d" stop-opacity="0"/></radialGradient>
      <radialGradient id="gGlowAqua"><stop offset="0" stop-color="#c9fff6" stop-opacity=".95"/><stop offset=".3" stop-color="#5fe3d0" stop-opacity=".45"/><stop offset="1" stop-color="#5fe3d0" stop-opacity="0"/></radialGradient>
      <radialGradient id="gGlowRose"><stop offset="0" stop-color="#ffe1ea" stop-opacity=".95"/><stop offset=".3" stop-color="#e3a1b4" stop-opacity=".45"/><stop offset="1" stop-color="#e3a1b4" stop-opacity="0"/></radialGradient>
      <radialGradient id="gGlowLav"><stop offset="0" stop-color="#f1e6ff" stop-opacity=".95"/><stop offset=".3" stop-color="#b7a2e0" stop-opacity=".45"/><stop offset="1" stop-color="#b7a2e0" stop-opacity="0"/></radialGradient>
      <radialGradient id="gGlowIvory"><stop offset="0" stop-color="#fffdf3" stop-opacity="1"/><stop offset=".3" stop-color="#f6ecd2" stop-opacity=".5"/><stop offset="1" stop-color="#f6ecd2" stop-opacity="0"/></radialGradient>
      <radialGradient id="gTreeAura"><stop offset="0" stop-color="#ffe7b0" stop-opacity=".38"/><stop offset=".45" stop-color="#9fe8dc" stop-opacity=".12"/><stop offset="1" stop-color="#9fe8dc" stop-opacity="0"/></radialGradient>
      <radialGradient id="gEarth"><stop offset="0" stop-color="#fff6cf"/><stop offset=".35" stop-color="#ffd36e" stop-opacity=".8"/><stop offset=".7" stop-color="#57e0c8" stop-opacity=".25"/><stop offset="1" stop-color="#57e0c8" stop-opacity="0"/></radialGradient>
      <radialGradient id="gSeed" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fffbe6"/><stop offset=".45" stop-color="#ffd978"/><stop offset="1" stop-color="#c98a2b"/></radialGradient>
      <linearGradient id="gStone" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#1b2a2a"/><stop offset=".45" stop-color="#3a4a4a"/><stop offset="1" stop-color="#141f20"/></linearGradient>
      <linearGradient id="gBark" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#130e0b"/><stop offset=".3" stop-color="#2e241d"/><stop offset=".62" stop-color="#3d3127"/><stop offset=".85" stop-color="#4f4639"/><stop offset="1" stop-color="#1a1410"/></linearGradient>
      <linearGradient id="gGlass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fc4d6" stop-opacity=".18"/><stop offset="1" stop-color="#9fc4d6" stop-opacity=".05"/></linearGradient>
      <radialGradient id="gWarmRoom"><stop offset="0" stop-color="#ffd99a" stop-opacity=".75"/><stop offset="1" stop-color="#ffb35c" stop-opacity="0"/></radialGradient>
      <linearGradient id="gShaft" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe9ff" stop-opacity=".16"/><stop offset="1" stop-color="#dfe9ff" stop-opacity="0"/></linearGradient>
      <path id="leaf" d="M0 0 C5 -6 13 -6 18 0 C13 6 5 6 0 0Z"/>
      <path id="fern" d="M0 0 C 30 -60 90 -120 170 -150 C 110 -100 60 -50 0 0Z"/>
      <g id="bls"><ellipse cy="-6" rx="3.6" ry="6"/><ellipse cy="-6" rx="3.6" ry="6" transform="rotate(72)"/><ellipse cy="-6" rx="3.6" ry="6" transform="rotate(144)"/><ellipse cy="-6" rx="3.6" ry="6" transform="rotate(216)"/><ellipse cy="-6" rx="3.6" ry="6" transform="rotate(288)"/><circle r="2.4" fill="#ffe39a"/></g>
    `;
    // foliage cluster symbols: each bunch is drawn as one merged path per colour, so a
    // cluster costs 3 paint operations instead of 12
    const R = rng(808);
    const LEAF = [[0, 0], [5, -6], [13, -6], [18, 0], [13, 6], [5, 6], [0, 0]];
    const leafD = (tx, ty, deg, sc) => {
      const c = Math.cos((deg * Math.PI) / 180) * sc, si = Math.sin((deg * Math.PI) / 180) * sc;
      const P = LEAF.map(([x, y]) => `${(tx + x * c - y * si).toFixed(1)} ${(ty + x * si + y * c).toFixed(1)}`);
      return `M${P[0]} C${P[1]} ${P[2]} ${P[3]} C${P[4]} ${P[5]} ${P[6]}Z`;
    };
    const sets = [["#0a2419", "#123a2a", "#1a3d3f"], ["#0c2a20", "#16402d", "#1d4b3b"], ["#0b261c", "#14382b", "#20504a"]];
    sets.forEach((cols, k) => {
      const g = svg("g", { id: `lc${k}` }, d);
      const parts = cols.map(() => "");
      for (let i = 0; i < 10; i++) {
        const a = R() * Math.PI * 2, r = Math.sqrt(R()) * 20, ci = (R() * cols.length) | 0;
        parts[ci] += leafD(Math.cos(a) * r, Math.sin(a) * r * 0.8, R() * 360, 0.7 + R() * 0.7);
      }
      parts.forEach((pd, ci) => { if (pd) svg("path", { d: pd, fill: cols[ci] }, g); });
      let hi = "";
      for (let i = 0; i < 2; i++) hi += leafD(4 + R() * 12, -10 - R() * 8, R() * 360, 0.8);
      svg("path", { d: hi, fill: "#9fc2c9", "fill-opacity": 0.3 }, g);
    });
    let sil = "";
    for (let i = 0; i < 9; i++) { const a = R() * Math.PI * 2, r = Math.sqrt(R()) * 22; sil += leafD(Math.cos(a) * r, Math.sin(a) * r * 0.8, R() * 360, 0.8 + R() * 0.6); }
    svg("path", { id: "lcs", d: sil }, d);
  }

  /* ---------------- tree generator: tapered filled branches that grow from their base ---------------- */
  function bez(p0, p1, p2, t) { const u = 1 - t; return [u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]; }
  function bezD(p0, p1, p2, t) { return [2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]), 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1])]; }
  function taper(p0, p1, p2, w0, w1, off, frac) {
    const L = [], Rr = [];
    for (let i = 0; i <= 6; i++) {
      const t = i / 6, p = bez(p0, p1, p2, t), dv = bezD(p0, p1, p2, t);
      const len = Math.hypot(dv[0], dv[1]) || 1, nx = -dv[1] / len, ny = dv[0] / len;
      const w = (w0 + (w1 - w0) * t) / 2, c = (off || 0) * w, hw = w * (frac || 1);
      L.push(`${(p[0] + nx * (c + hw)).toFixed(1)} ${(p[1] + ny * (c + hw)).toFixed(1)}`);
      Rr.push(`${(p[0] + nx * (c - hw)).toFixed(1)} ${(p[1] + ny * (c - hw)).toFixed(1)}`);
    }
    return `M${L.join(" L")} L${Rr.reverse().join(" L")}Z`;
  }

  function buildTree(o) {
    const R = rng(o.seed);
    const s = o.scale || 1, x0 = o.x, y0 = o.y;
    const g = svg("g", { class: o.cls || "" }, o.layer);
    const branchesG = svg("g", { class: "branches" }, g);
    const tips = [], forks = [], blossomSpots = [];
    const trunkTop = y0 - 235 * s;
    const bark = o.silhouette ? o.color : "#2c231c";

    // trunk: flared roots and a rounded crown, so it never shows a flat top while growing
    const tw = 40 * s, bw = 95 * s;
    const trunk = svg("g", { class: "trunk", style: `transform-origin:${x0}px ${y0}px` }, branchesG);
    svg("path", {
      fill: o.silhouette ? o.color : "url(#gBark)",
      d: `M${x0 - bw} ${y0 + 4} C${x0 - bw * 0.55} ${y0 - 8} ${x0 - tw * 1.25} ${y0 - 55 * s} ${x0 - tw * 1.02} ${y0 - 120 * s}
          C${x0 - tw * 0.85} ${y0 - 175 * s} ${x0 - tw * 1.05} ${trunkTop + 50 * s} ${x0 - tw * 0.9} ${trunkTop + 10 * s}
          Q${x0} ${trunkTop - 26 * s} ${x0 + tw * 0.9} ${trunkTop + 10 * s}
          C${x0 + tw * 1.08} ${trunkTop + 50 * s} ${x0 + tw * 0.86} ${y0 - 175 * s} ${x0 + tw * 1.02} ${y0 - 120 * s}
          C${x0 + tw * 1.28} ${y0 - 55 * s} ${x0 + bw * 0.55} ${y0 - 8} ${x0 + bw} ${y0 + 4} Z`
    }, trunk);
    if (!o.silhouette) {
      for (let i = 0; i < 6; i++) {
        const bx = x0 - tw * 0.7 + i * tw * 0.28, sway = (R() - 0.5) * 14 * s;
        svg("path", { d: `M${(bx + (bx - x0) * 0.6).toFixed(1)} ${y0 - 4} C${(bx + sway).toFixed(1)} ${(y0 - 80 * s).toFixed(1)} ${(bx - sway).toFixed(1)} ${(y0 - 170 * s).toFixed(1)} ${(bx * 0.96 + x0 * 0.04).toFixed(1)} ${(trunkTop + 14).toFixed(1)}`, fill: "none", stroke: "#0e0a08", "stroke-width": ((1.6 + R() * 1.4) * s).toFixed(1), "stroke-linecap": "round", opacity: 0.55 }, trunk);
      }
      svg("path", { d: `M${x0 + tw * 0.6} ${trunkTop + 16} C${x0 + tw * 0.95} ${y0 - 180 * s} ${x0 + tw * 0.82} ${y0 - 90 * s} ${x0 + bw * 0.62} ${y0}`, fill: "none", stroke: "#9fb4bf", "stroke-width": 2.4 * s, "stroke-linecap": "round", opacity: 0.28 }, trunk);
      svg("ellipse", { cx: x0 - tw * 0.3, cy: y0 - 140 * s, rx: 7 * s, ry: 11 * s, fill: "#140f0c", stroke: "#4a3d31", "stroke-width": 1.4 }, trunk);
    }

    const limbs = o.limbs || [-158, -128, -102, -78, -52, -22];
    limbs.forEach((deg, i) => {
      const side = Math.abs(deg + 90) > 55 ? 1.12 : 1;
      grow(branchesG, [x0 + (i - (limbs.length - 1) / 2) * 9 * s, trunkTop + 12 * s], (deg * Math.PI) / 180, (140 + R() * 35) * s * side, 30 * s, 0, null);
    });

    // Branches nest inside their parents: only the first three generations carry a growth
    // transition, and each one scales its whole sub-tree out from its own fork. ~60 animated
    // groups instead of ~1,500 keeps the growth smooth.
    function grow(parent, p0, a, len, w, depth, sub) {
      const maxD = o.depth || 5;
      const bend = (R() - 0.5) * 0.5 + (depth > 1 ? (Math.cos(a) > 0 ? 0.1 : -0.1) : 0);
      const p2 = [p0[0] + Math.cos(a) * len, p0[1] + Math.sin(a) * len];
      const p1 = [(p0[0] + p2[0]) / 2 + Math.cos(a + Math.PI / 2) * len * bend * 0.5, (p0[1] + p2[1]) / 2 + Math.sin(a + Math.PI / 2) * len * bend * 0.5];
      const wEnd = depth >= maxD ? w * 0.35 : w * 0.64;
      let host = parent;
      if (depth <= 2) {
        const delay = [0, 0.55, 1.15][depth] + R() * 0.3, dur = [1.5, 1.4, 1.9][depth];
        host = svg("g", { class: "br", style: `--d:${delay.toFixed(2)}s;--t:${dur}s;transform-origin:${p0[0].toFixed(1)}px ${p0[1].toFixed(1)}px` }, parent);
        if (depth === 2) sub = { fol: null, host, delay };
      }
      svg("path", { d: taper(p0, p1, p2, w, wEnd), fill: bark }, host);
      svg("circle", { cx: p0[0].toFixed(1), cy: p0[1].toFixed(1), r: (w / 2).toFixed(1), fill: bark }, host);
      if (!o.silhouette && depth < 4) svg("path", { d: taper(p0, p1, p2, w, wEnd, -0.55, 0.22), fill: "#a9bcc6", "fill-opacity": 0.2 }, host);
      if (depth === 1 || depth === 2) forks.push({ x: p2[0], y: p2[1], depth });
      const leafAt = (x, y, mid) => {
        const owner = sub || { host, delay: 0.5 };
        if (!owner.fol) owner.fol = svg("g", { class: "lf", style: `--d:${(owner.delay + 1.3 + R() * 0.4).toFixed(2)}s` }, owner.host);
        const ox = x + (R() - 0.5) * 10, oy = y + (R() - 0.5) * 8;
        const sc = (mid ? 0.8 : 1.05) * (0.85 + R() * 0.45) * s;
        const u = svg("use", { href: o.silhouette ? "#lcs" : `#lc${(R() * 3) | 0}`, transform: `translate(${ox.toFixed(1)} ${oy.toFixed(1)}) rotate(${(R() * 360) | 0}) scale(${sc.toFixed(2)})` }, owner.fol);
        if (o.silhouette) u.setAttribute("fill", o.color);
        tips.push({ x: ox, y: oy });
        if (!mid && R() < 0.55) blossomSpots.push({ x: ox + (R() - 0.5) * 22, y: oy + (R() - 0.5) * 16 });
      };
      if (depth >= 3) { const m = bez(p0, p1, p2, 0.55); leafAt(m[0], m[1], true); }
      if (depth >= maxD || len < 12 * s) { leafAt(p2[0], p2[1], false); return; }
      const n = depth === 0 ? 3 : R() < 0.12 ? 3 : 2;
      for (let i = 0; i < n; i++) {
        let na = a + (i - (n - 1) / 2) * (0.4 + R() * 0.3) + (R() - 0.5) * 0.22;
        na += depth > 2 ? (Math.cos(na) > 0 ? 0.07 : -0.07) : 0;
        grow(host, p2, na, len * (0.7 + R() * 0.12), wEnd, depth + 1, sub);
      }
      // keep each sub-tree's foliage above its own branches
      if (depth === 2 && sub && sub.fol) host.appendChild(sub.fol);
    }

    return { g, tips, forks, trunkTop, blossomSpots };
  }

  function blossoms(spots, layers, R) {
    const glows = [["gGlowRose", "#f6c6d3"], ["gGlowIvory", "#fff4dc"], ["gGlowAqua", "#c8fff5"], ["gGlowLav", "#ddd0f5"], ["gGlowGold", "#fff0c4"]];
    // six waves per layer light up in turn (a handful of transitions, not hundreds)
    const waves = layers.map((l) => Array.from({ length: 6 }, (_, k) => svg("g", { class: "bl", style: `--d:${(k * 0.28 + (l === layers[1] ? 0.14 : 0)).toFixed(2)}s` }, l)));
    spots.forEach((p, i) => {
      const [gid, col] = glows[(R() * glows.length) | 0];
      const host = waves[i % 2][Math.min(5, Math.floor((Math.abs(p.x - GX) / 520) * 6))];
      svg("circle", { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: (12 + R() * 7).toFixed(1), fill: `url(#${gid})` }, host);
      svg("use", { href: "#bls", fill: col, transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(R() * 72) | 0}) scale(${(0.6 + R() * 0.35).toFixed(2)})` }, host);
    });
  }

  /* ---------------- flowers ---------------- */
  const FLOWER_TYPES = ["lily", "bell", "rose", "orb", "lily", "rose"];
  const GLOW_FOR = { lily: "gGlowIvory", bell: "gGlowLav", rose: "gGlowRose", orb: "gGlowAqua" };
  function flower(L, x, y, s, type, delay, R) {
    const g = svg("g", { class: "fl", transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})`, style: `--d:${delay.toFixed(2)}s` }, L.flowers);
    const sp = svg("g", { class: "sprout" }, g);
    const h = 40 + R() * 45, lean = (R() - 0.5) * 18;
    svg("path", { d: `M0 0 Q${(lean * 0.3).toFixed(1)} ${(-h * 0.5).toFixed(1)} ${lean.toFixed(1)} ${(-h).toFixed(1)}`, stroke: "#2f6b4a", "stroke-width": 2.2, fill: "none", "stroke-linecap": "round" }, sp);
    svg("use", { href: "#leaf", fill: "#2a6a45", transform: `translate(${(lean * 0.15).toFixed(1)} ${(-h * 0.3).toFixed(1)}) rotate(${(-30 - R() * 30) | 0}) scale(1.4)` }, sp);
    svg("use", { href: "#leaf", fill: "#1f5639", transform: `translate(${(lean * 0.25).toFixed(1)} ${(-h * 0.45).toFixed(1)}) rotate(${(190 + R() * 30) | 0}) scale(1.2)` }, sp);
    const head = svg("g", { class: "head" }, svg("g", { transform: `translate(${lean.toFixed(1)} ${(-h).toFixed(1)})` }, sp));
    if (type === "lily") {
      for (let k = 0; k < 6; k++) svg("ellipse", { cx: 0, cy: -9, rx: 4.2, ry: 10, fill: k % 2 ? "#f7efdc" : "#fffaf0", transform: `rotate(${k * 60})` }, head);
      svg("circle", { r: 3.2, fill: "#e8b85a" }, head);
    } else if (type === "bell") {
      for (let k = -1; k <= 1; k++) svg("path", { d: `M${k * 9} ${-4 + Math.abs(k) * 6} c-6 2 -7 12 -5 15 c3 -2 7 -2 10 0 c2 -3 1 -13 -5 -15z`, fill: "#c3b0e8" }, head);
    } else if (type === "rose") {
      svg("circle", { r: 10, fill: "#b9707f" }, head); svg("circle", { r: 7, fill: "#d496a3" }, head);
      svg("path", { d: "M-5 0 a5 5 0 1 1 7 4 a3 3 0 1 1 -2 -6", fill: "none", stroke: "#8e4a5a", "stroke-width": 1.4 }, head);
    } else {
      [[0, 0, 5], [-8, 6, 3.6], [7, 7, 3.2]].forEach(([cx, cy, r]) => svg("circle", { cx, cy, r, fill: "#aef7ea" }, head));
    }
    // the glow lives in its own composited layer so it can breathe without repainting the flowers
    svg("circle", { class: "fgl", cx: (x + lean * s).toFixed(1), cy: (y - h * s).toFixed(1), r: (26 * s).toFixed(1), fill: `url(#${GLOW_FOR[type]})`, style: `--d:${(delay + 0.9).toFixed(2)}s` }, L.fglow);
  }

  /* ---------------- lanterns: body in one layer, glow in the flicker layer ---------------- */
  function lantern(L, x, y, s, delay, hanging, cls) {
    const g = svg("g", { class: `lantern ${cls || ""}`, transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})`, style: `--d:${delay.toFixed(2)}s` }, L.lanterns);
    let bx = 0, by = 0;
    if (hanging) svg("line", { x1: 0, y1: -hanging, x2: 0, y2: -14, stroke: "#8c7a55", "stroke-width": 1 }, g);
    else { svg("path", { d: "M0 0 L0 -60 Q0 -72 10 -72", stroke: "#1d1a16", "stroke-width": 4, fill: "none" }, g); bx = 10; by = -58; }
    const body = svg("g", { transform: `translate(${bx} ${by})` }, g);
    svg("path", { d: "M-7 -10 L7 -10 L9 10 L-9 10Z", fill: "#3a2a16", stroke: "#c9a45c", "stroke-width": 1.3 }, body);
    svg("rect", { class: "lcore", x: -5, y: -7, width: 10, height: 15, rx: 2, fill: "#5a4220" }, body);
    svg("path", { d: "M-9 -10 L0 -18 L9 -10Z", fill: "#c9a45c" }, body);
    svg("path", { d: "M-9 10 L0 15 L9 10Z", fill: "#a88542" }, body);
    svg("circle", { class: `lglow ${cls || ""}`, cx: (x + bx * s).toFixed(1), cy: (y + by * s).toFixed(1), r: (46 * s).toFixed(1), fill: "url(#gGlowGold)", style: `--d:${delay.toFixed(2)}s` }, L.lglow);
  }

  /* ---------------- markers (wedding destinations) ---------------- */
  const MARKER_POS = {
    dholki: [440, 820], mayun: [700, 955], mehndi: [1670, 815], nikah: [470, 1010],
    baraat: [1000, 1000], walima: [255, 735], farewell: [1390, 975]
  };
  function markers(parent) {
    window.WEDDING.events.forEach((ev) => {
      const [x, y] = MARKER_POS[ev.id];
      const big = ev.id === "baraat";
      const m = svg("g", { class: `marker${big ? " grand" : ""}`, transform: `translate(${x} ${y})`, tabindex: 0, role: "button", "data-event": ev.id, "aria-label": `Open the ${ev.name} invitation: ${ev.place}` }, parent);
      svg("circle", { r: big ? 80 : 60, fill: "transparent" }, m);
      svg("circle", { class: "mring", r: big ? 26 : 20, fill: "none", stroke: ev.palette[2], "stroke-width": 1.5 }, m);
      svg("circle", { r: big ? 30 : 22, fill: "url(#gGlowGold)", opacity: 0.6 }, m);
      svg("circle", { class: "mcore", r: big ? 10 : 7.5, fill: ev.palette[1], stroke: "#fff6dc", "stroke-width": 1.5 }, m);
      const orn = svg("g", { transform: `translate(0 ${big ? -42 : -34})` }, m);
      for (let k = 0; k < 4; k++) svg("ellipse", { cx: 0, cy: -5, rx: 2.4, ry: 5, fill: "#e8cf96", transform: `rotate(${k * 90})` }, orn);
      const lab = svg("g", { class: "mlabel", transform: `translate(0 ${big ? 52 : 44})` }, m);
      svg("rect", { x: -98, y: -20, width: 196, height: 52, rx: 26, fill: "#081210", "fill-opacity": 0.8, stroke: "#d9b779", "stroke-opacity": 0.55 }, lab);
      svg("text", { y: 0, class: "mname" }, lab).textContent = `${String(ev.order).padStart(2, "0")} · ${ev.name}`;
      svg("text", { y: 22, class: "mplace" }, lab).textContent = ev.place;
    });
    const tm = svg("g", { class: "marker tree-marker", transform: `translate(${GX} ${GY - 140})`, tabindex: 0, role: "button", "data-target": "tree-of-time", "aria-label": "See the Tree of Time countdown" }, parent);
    svg("circle", { r: 50, fill: "transparent" }, tm);
    for (let r = 10; r <= 26; r += 8) svg("circle", { class: "tring", r, fill: "none", stroke: "#e8cf96", "stroke-width": 1.2, "stroke-opacity": 0.8 }, tm);
    svg("circle", { r: 4, fill: "#fff3c4" }, tm);
    svg("text", { y: 48, class: "mname small" }, tm).textContent = "The Tree of Time";
  }

  /* ---------------- build the whole world ---------------- */
  function build(cameraEl) {
    const R = rng(1704);
    const L = {};
    LAYERS.forEach((n) => {
      L[n] = svg("svg", { class: `layer layer-${n}`, viewBox: `0 0 ${WW} ${WH}`, width: WW, height: WH, focusable: "false" }, cameraEl);
      if (n !== "markers" && n !== "growth") L[n].setAttribute("aria-hidden", "true");
    });
    defs(L.sky);
    const back = L.back, fx = L.backfx, sky = L.sky;

    // sky
    svg("rect", { x: 0, y: 0, width: WW, height: WH, fill: "url(#gSky)" }, sky);
    svg("rect", { x: 0, y: 0, width: WW, height: WH, fill: "url(#gSkyAlive)" }, L.skyalive);
    const stars = svg("g", null, sky), tw = svg("g", { class: "stars" }, fx);
    for (let i = 0; i < 160; i++) {
      const twinkle = R() < 0.3;
      const c = svg("circle", { cx: (R() * WW).toFixed(0), cy: (R() * 620).toFixed(0), r: (0.6 + R() * 1.6).toFixed(1), fill: "#e6efff", opacity: (0.3 + R() * 0.7).toFixed(2) }, twinkle ? tw : stars);
      if (twinkle) { c.setAttribute("class", "tw"); c.style.animationDelay = `${(R() * 6).toFixed(1)}s`; }
    }
    svg("circle", { cx: 1520, cy: 210, r: 260, fill: "url(#gHalo)" }, sky);
    svg("circle", { cx: 1520, cy: 210, r: 58, fill: "url(#gMoon)" }, sky);
    svg("circle", { cx: 1538, cy: 198, r: 9, fill: "#cfd6e0", opacity: 0.6 }, sky);
    svg("circle", { cx: 1505, cy: 228, r: 6, fill: "#cfd6e0", opacity: 0.5 }, sky);

    // distant hills / forest
    svg("path", { fill: "#0b1b2b", d: "M0 700 C200 600 380 640 560 610 C760 575 900 650 1080 620 C1260 590 1420 560 1600 600 C1780 640 1900 600 2000 620 L2000 1200 L0 1200Z" }, back);
    let farD = "";
    for (let x = -20; x < WW + 40; x += 26) { const h = 60 + R() * 110 + (Math.abs(x - 1000) < 300 ? -30 : 0); farD += `M${x - 22} 790 L${x} ${(790 - h).toFixed(0)} L${x + 22} 790Z`; }
    svg("path", { d: farD, fill: "#0c2229" }, back);
    svg("path", { fill: "#0b201f", d: "M0 820 C250 770 420 800 640 790 C820 782 900 820 1000 815 C1150 808 1300 770 1520 785 C1720 800 1880 780 2000 790 L2000 1200 L0 1200Z" }, back);
    svg("ellipse", { class: "mist m1", cx: 600, cy: 790, rx: 700, ry: 70, fill: "url(#gMist)" }, fx);
    svg("ellipse", { class: "mist m2", cx: 1500, cy: 800, rx: 650, ry: 60, fill: "url(#gMist)" }, fx);
    const shafts = svg("g", { class: "shafts" }, fx);
    [[1300, 120], [1180, 90], [1420, 70]].forEach(([x, w], i) => { const p = svg("path", { d: `M${x} 0 L${x + w} 0 L${x - 380 + w * 2} 980 L${x - 520} 980Z`, fill: "url(#gShaft)" }, shafts); p.style.animationDelay = `${i * 2.3}s`; });

    // ancient guardian silhouette
    buildTree({ layer: back, x: 620, y: 860, seed: 77, scale: 1.0, silhouette: true, color: "#08151a", depth: 4, cls: "guardian" });

    // waterfall cliff + falls
    svg("path", { fill: "#0a1619", d: "M60 900 L80 520 C110 470 150 430 200 420 L300 418 C340 430 370 470 380 520 L400 900Z" }, back);
    svg("path", { fill: "#0f2024", d: "M120 900 L130 560 C150 520 180 500 210 498 L215 900Z M300 900 L298 500 C330 510 350 540 355 580 L370 900Z" }, back);
    const fall = svg("g", { class: "waterfall" }, fx);
    svg("rect", { class: "fall", x: 214, y: 430, width: 84, height: 420, fill: "url(#gFall)" }, fall);
    const streaks = svg("g", { class: "streaks" }, fall);
    for (let i = 0; i < 9; i++) { const l = svg("line", { x1: 220 + i * 9, y1: 430, x2: 220 + i * 9, y2: 850, stroke: "#e6fffb", "stroke-width": 1.2 + (i % 3) * 0.6, "stroke-opacity": 0.5, "stroke-dasharray": `${18 + (i * 7) % 30} ${24 + (i * 11) % 40}` }, streaks); l.style.animationDuration = `${(1.2 + (i % 4) * 0.25).toFixed(2)}s`; }
    svg("ellipse", { class: "foam", cx: 256, cy: 858, rx: 90, ry: 18, fill: "url(#gGlowAqua)" }, fall);
    let vineD = "";
    for (let i = 0; i < 6; i++) { const vx = 90 + i * 55, vl = 120 + R() * 180; vineD += `M${vx} 430 C${vx + 10} ${(430 + vl * 0.4).toFixed(0)} ${vx - 12} ${(430 + vl * 0.7).toFixed(0)} ${vx + 4} ${(430 + vl).toFixed(0)} `; }
    svg("path", { d: vineD, stroke: "#1d4a35", "stroke-width": 2, fill: "none" }, back);

    // glass conservatory + pavilion (their warm light is in the effects layer)
    svg("ellipse", { class: "warm", cx: 1690, cy: 760, rx: 220, ry: 150, fill: "url(#gWarmRoom)" }, fx);
    svg("ellipse", { class: "warm", cx: 1370, cy: 790, rx: 120, ry: 80, fill: "url(#gWarmRoom)" }, fx);
    svg("path", { d: "M1560 880 L1560 760 Q1560 640 1690 610 Q1820 640 1820 760 L1820 880Z", fill: "url(#gGlass)", stroke: "#cfdae6", "stroke-opacity": 0.5, "stroke-width": 2 }, back);
    let conD = "";
    for (let i = 1; i < 6; i++) conD += `M${(1560 + i * 43.3).toFixed(1)} 880 L${(1560 + i * 43.3).toFixed(1)} ${(700 - Math.sin((i / 6) * Math.PI) * 70).toFixed(0)} `;
    svg("path", { d: conD + "M1560 760 Q1690 730 1820 760 M1560 820 Q1690 800 1820 820", stroke: "#cfdae6", "stroke-opacity": 0.32, fill: "none" }, back);
    svg("path", { d: "M1660 615 Q1690 560 1720 615", stroke: "#cfdae6", "stroke-opacity": 0.55, fill: "none", "stroke-width": 2 }, back);
    svg("circle", { cx: 1690, cy: 556, r: 5, fill: "#e8cf96" }, back);
    svg("path", { d: "M1310 860 L1310 780 M1350 860 L1350 780 M1390 860 L1390 780 M1430 860 L1430 780", stroke: "#a9a596", "stroke-opacity": 0.5, "stroke-width": 4 }, back);
    svg("path", { d: "M1298 782 L1442 782 L1442 770 L1298 770Z M1305 770 Q1370 690 1435 770Z", fill: "#a9a08a", "fill-opacity": 0.42 }, back);
    svg("path", { d: "M1370 712 L1370 690", stroke: "#e8cf96", "stroke-width": 2 }, back);

    // ground, stream, pond
    svg("path", { fill: "url(#gGround)", d: "M0 880 C300 868 640 890 1000 885 C1360 880 1700 866 2000 878 L2000 1200 L0 1200Z" }, back);
    svg("path", { d: "M200 870 C260 900 300 930 330 960 C360 990 380 1010 420 1020", stroke: "#0f3141", "stroke-width": 26, fill: "none", "stroke-linecap": "round" }, back);
    svg("path", { class: "glint", d: "M210 874 C260 900 300 930 330 960 C360 990 380 1010 420 1020", stroke: "#9ff3ea", "stroke-opacity": 0.35, "stroke-width": 2, fill: "none", "stroke-dasharray": "10 26" }, fx);
    svg("ellipse", { cx: 560, cy: 1060, rx: 330, ry: 74, fill: "url(#gWater)", stroke: "#2a4c56", "stroke-width": 3 }, back);
    svg("ellipse", { class: "moonrefl", cx: 640, cy: 1052, rx: 46, ry: 10, fill: "#dfe8f5", opacity: 0.35 }, fx);
    const ripples = svg("g", { class: "ripples" }, fx);
    for (let i = 0; i < 4; i++) { const e = svg("ellipse", { cx: 560 + (i - 1.5) * 120, cy: 1060 + (i % 2) * 18 - 8, rx: 60, ry: 6, fill: "none", stroke: "#9fdbe0", "stroke-opacity": 0.25 }, ripples); e.style.animationDelay = `${i * 0.9}s`; }
    [[400, 1070, 1], [470, 1092, 0.8], [700, 1080, 0.9], [760, 1046, 0.7], [520, 1030, 0.65], [630, 1098, 0.85]].forEach(([x, y, s], i) => {
      const lp = svg("g", { transform: `translate(${x} ${y}) scale(${s})` }, back);
      svg("path", { d: "M0 0 L26 -4 A26 10 0 1 1 22 6Z", fill: "#1d4d36", stroke: "#2d6a4b" }, lp);
      if (i % 2 === 0) {
        const lily = svg("g", { class: "lily", transform: `translate(${x - 4 * s} ${y - 6 * s}) scale(${s})` }, fx);
        svg("circle", { r: 22, fill: "url(#gGlowRose)" }, lily);
        for (let k = 0; k < 7; k++) svg("ellipse", { cx: 0, cy: -6, rx: 3.4, ry: 8, fill: k % 2 ? "#f3d6df" : "#fff3f6", transform: `rotate(${-90 + k * 30})` }, lily);
        svg("circle", { r: 2.6, fill: "#f0c35d" }, lily);
      }
    });
    // floral bridge
    svg("path", { d: "M270 945 Q330 880 400 940", stroke: "#3b3128", "stroke-width": 10, fill: "none" }, back);
    svg("path", { d: "M270 935 Q330 870 400 930", stroke: "#a58a5c", "stroke-width": 2, fill: "none" }, back);
    for (let i = 0; i < 9; i++) { const t = i / 8; svg("circle", { cx: (270 + t * 130).toFixed(1), cy: (931 - Math.sin(t * Math.PI) * 52).toFixed(1), r: 5 + (i % 2) * 2, fill: i % 3 ? "#d89aab" : "#f4ead6" }, back); }
    // horizon shrubs
    for (let i = 0; i < 46; i++) {
      const x = R() * WW; if (Math.abs(x - 1000) < 140) continue;
      const y = 880 + R() * 18, r = 18 + R() * 30;
      svg("ellipse", { cx: x.toFixed(0), cy: y.toFixed(0), rx: r.toFixed(0), ry: (r * 0.7).toFixed(0), fill: R() < 0.5 ? "#0c2419" : "#0f2c1f" }, back);
    }
    // stepping-stone path
    svg("path", { d: `M${GX - 26} ${GY + 6} C${GX - 60} 980 ${GX - 150} 1080 ${GX - 170} 1200 L${GX + 190} 1200 C${GX + 150} 1080 ${GX + 60} 980 ${GX + 26} ${GY + 6}Z`, fill: "#0e1d17" }, back);
    for (let i = 0; i < 30; i++) {
      const t = i / 29, y = GY + 12 + t * t * 292, w = 34 + t * 300, cx = GX + Math.sin(t * 2.2) * 14 * t, n = 1 + Math.floor(t * 2.6);
      for (let k = 0; k < n; k++) {
        const sx = cx + (k - (n - 1) / 2) * (w / n) * 0.92 + (R() - 0.5) * 10 * (0.3 + t);
        const rx = (w / n) * (0.3 + R() * 0.12), ry = (3 + t * 9) * (0.8 + R() * 0.4);
        const st = svg("g", { transform: `translate(${sx.toFixed(1)} ${y.toFixed(1)}) rotate(${((R() - 0.5) * 8).toFixed(1)})` }, back);
        svg("ellipse", { rx: rx.toFixed(1), ry: ry.toFixed(1), fill: ["#1f2a28", "#252f2c", "#1b2522"][(R() * 3) | 0] }, st);
        svg("ellipse", { cy: (-ry * 0.25).toFixed(1), rx: (rx * 0.82).toFixed(1), ry: (ry * 0.55).toFixed(1), fill: "#3a4a45", "fill-opacity": 0.45 }, st);
        if (R() < 0.5) svg("path", { d: `M${(-rx * 0.9).toFixed(1)} ${(ry * 0.2).toFixed(1)} q${(rx * 0.3).toFixed(1)} ${(-ry * 0.9).toFixed(1)} ${(rx * 0.7).toFixed(1)} ${(-ry * 0.3).toFixed(1)}`, stroke: "#2f6b48", "stroke-width": (1 + t * 2.5).toFixed(1), fill: "none", "stroke-opacity": 0.8 }, st);
      }
    }
    svg("ellipse", { class: "pathglow", cx: GX, cy: 1080, rx: 200, ry: 120, fill: "url(#gGlowGold)" }, fx);
    // grass tufts, merged into two paths
    let grassA = "", grassB = "";
    for (let i = 0; i < 160; i++) {
      const x = R() * WW, y = 884 + Math.pow(R(), 1.6) * 316, s = 0.5 + ((y - 880) / 320) * 1.4;
      if (Math.abs(x - GX) < 40 + ((y - GY) / 295) * 200 && y > GY) continue;
      let d = "";
      for (let k = 0; k < 4; k++) d += `M${(x + (k - 1.5) * 3).toFixed(1)} ${y.toFixed(1)} q${((R() - 0.5) * 8 * s).toFixed(1)} ${(-10 * s).toFixed(1)} ${((R() - 0.5) * 12 * s).toFixed(1)} ${((-18 - R() * 14) * s).toFixed(1)} `;
      if (R() < 0.5) grassA += d; else grassB += d;
    }
    svg("path", { d: grassA, stroke: "#16382a", "stroke-width": 1.4, fill: "none" }, back);
    svg("path", { d: grassB, stroke: "#1d4733", "stroke-width": 1.4, fill: "none" }, back);

    // glowing roots + earth opening + pedestal + seed
    const G = L.growth;
    const roots = svg("g", { class: "roots" }, G);
    const RR = rng(91);
    for (let i = 0; i < 16; i++) {
      const front = i < 11;
      let a = front ? Math.PI * (0.05 + 0.9 * (i / 10)) : -(Math.PI * (0.1 + 0.8 * ((i - 11) / 4)));
      let x = GX, y = GY + 2, d = `M${x} ${y}`;
      const segs = front ? 9 + ((RR() * 5) | 0) : 5, step = front ? 36 + RR() * 20 : 22;
      for (let k = 0; k < segs; k++) {
        a += (RR() - 0.5) * 0.5;
        const nx = x + Math.cos(a) * step * 1.4, ny = y + Math.sin(a) * step * (front ? 0.55 : 0.18);
        d += ` Q${((x + nx) / 2 + (RR() - 0.5) * 14).toFixed(1)} ${((y + ny) / 2 + (RR() - 0.5) * 6).toFixed(1)} ${nx.toFixed(1)} ${ny.toFixed(1)}`;
        x = nx; y = ny;
      }
      const delay = (RR() * 0.6).toFixed(2);
      svg("path", { class: "root glow", d, pathLength: 1, style: `--d:${delay}s` }, roots);
      svg("path", { class: "root core", d, pathLength: 1, style: `--d:${delay}s`, stroke: i % 3 ? "#7ff0dc" : "#f5d78a" }, roots);
    }
    const earth = svg("g", { class: "earth" }, G);
    svg("ellipse", { cx: GX, cy: GY + 2, rx: 150, ry: 34, fill: "url(#gEarth)", class: "eglow" }, earth);
    svg("path", { class: "crack", d: `M${GX - 40} ${GY + 2} l14 -4 l10 6 l12 -5 l10 4 l14 -3 l12 4`, stroke: "#ffe3a0", "stroke-width": 2, fill: "none" }, earth);
    const ped = svg("g", { class: "pedestal" }, G);
    svg("ellipse", { cx: GX, cy: GY + 4, rx: 60, ry: 10, fill: "#050c0a", opacity: 0.7 }, ped);
    svg("path", { d: `M${GX - 44} ${GY + 2} L${GX - 32} ${GY - 14} L${GX - 22} ${GY - 18} L${GX - 18} ${GY - 92} L${GX - 30} ${GY - 100} L${GX - 34} ${GY - 112} L${GX + 34} ${GY - 112} L${GX + 30} ${GY - 100} L${GX + 18} ${GY - 92} L${GX + 22} ${GY - 18} L${GX + 32} ${GY - 14} L${GX + 44} ${GY + 2}Z`, fill: "url(#gStone)" }, ped);
    svg("path", { d: `M${GX - 34} ${GY - 112} Q${GX} ${GY - 120} ${GX + 34} ${GY - 112}`, fill: "none", stroke: "#8aa3a0", "stroke-opacity": 0.5, "stroke-width": 2 }, ped);
    svg("path", { d: `M${GX - 36} ${GY - 110} q8 10 18 6 q6 12 18 4 q10 6 18 -2 q8 6 16 -6`, fill: "#2c5b3f", opacity: 0.9 }, ped);
    svg("path", { d: `M${GX - 18} ${GY - 40} q6 -14 18 -14 q-4 12 -18 14z M${GX} ${GY - 54} L${GX} ${GY - 30}`, fill: "none", stroke: "#a7b9b3", "stroke-opacity": 0.35 }, ped);
    svg("path", { d: `M${GX - 22} ${GY - 20} q-10 -20 -2 -40 M${GX + 20} ${GY - 18} q12 -26 0 -50`, stroke: "#22533a", "stroke-width": 2, fill: "none" }, ped);
    const seed = svg("g", { class: "seed", id: "seed", role: "button", tabindex: 0, "aria-label": "Touch the seed to begin", transform: `translate(${GX} ${GY - 128})` }, G);
    svg("circle", { r: 70, fill: "transparent" }, seed);
    svg("circle", { class: "seed-halo", r: 46, fill: "url(#gGlowGold)" }, seed);
    svg("circle", { class: "seed-pulse", r: 16, fill: "none", stroke: "#ffe7a6", "stroke-width": 1.5 }, seed);
    svg("path", { class: "seed-core", d: "M0 -13 C9 -10 11 2 6 9 C3 13 -3 13 -6 9 C-11 2 -9 -10 0 -13Z", fill: "url(#gSeed)" }, seed);
    svg("path", { d: "M0 -11 C2 -5 2 4 0 10", stroke: "#a86f22", "stroke-width": 0.8, fill: "none", opacity: 0.7 }, seed);

    // the awakening tree
    svg("ellipse", { class: "aura", cx: GX, cy: 560, rx: 640, ry: 460, fill: "url(#gTreeAura)" }, L.tree);
    const tree = buildTree({ layer: L.tree, x: GX, y: GY, seed: 2027, scale: 1.04, depth: 5, cls: "tree" });
    blossoms(tree.blossomSpots, [L.blossomsA, L.blossomsB], rng(4242));

    // hanging lanterns from the lower boughs, spread across the canopy
    const fk = tree.forks.filter((f) => f.depth === 2 && f.y < 720 && Math.abs(f.x - GX) > 90).sort((a, b) => a.x - b.x);
    const stepK = Math.max(1, Math.floor(fk.length / 8));
    fk.filter((f, i) => i % stepK === 0).slice(0, 8).forEach((f, i) => lantern(L, f.x, f.y + 70 + (i % 3) * 20, 1.3, 0.3 + i * 0.25, 70 + (i % 3) * 20, "hang"));
    // path lanterns, lit from the tree outwards
    [0.12, 0.3, 0.5, 0.7, 0.92].forEach((t) => {
      const y = GY + 14 + t * t * 290, w = 30 + t * 300;
      [-1, 1].forEach((side) => lantern(L, GX + side * (w / 2 + 34 + t * 30) - (side < 0 ? 10 : 0), y + 6, 0.55 + t * 0.9, t * 1.2, 0));
    });

    // flowers ripple outwards from the planting point
    const FR = rng(5150), spots = [];
    for (let i = 0; i < 140 && spots.length < 78; i++) {
      const x = 60 + FR() * 1880, y = 890 + Math.pow(FR(), 1.4) * 300, t = (y - GY) / 295;
      if (Math.abs(x - GX) < 60 + t * 230) continue;
      if (((x - 560) / 360) ** 2 + ((y - 1060) / 95) ** 2 < 1) continue;
      if (x > 180 && x < 420 && y < 1000 && y > 860) continue;
      spots.push([x, y]);
    }
    spots.sort((a, b) => a[1] - b[1]).forEach(([x, y]) => {
      flower(L, x, y, 0.55 + ((y - 880) / 320) * 1.1, FLOWER_TYPES[(FR() * FLOWER_TYPES.length) | 0], Math.hypot(x - GX, (y - GY) * 2.2) / 520 + FR() * 0.4, FR);
    });
    [[GX - 120, GY + 22, 1], [GX - 96, GY + 30, 0.7], [GX + 140, GY + 34, 0.9]].forEach(([x, y, s], i) => {
      const m = svg("g", { class: "fl mush", transform: `translate(${x} ${y}) scale(${s})`, style: `--d:${0.6 + i * 0.3}s` }, L.flowers);
      const sp = svg("g", { class: "sprout" }, m);
      svg("rect", { x: -2.5, y: -14, width: 5, height: 14, rx: 2, fill: "#d9efe9" }, sp);
      svg("path", { d: "M-12 -13 Q0 -30 12 -13Z", fill: "#7fe8d6" }, sp);
      svg("circle", { class: "fgl", cx: x, cy: y - 14 * s, r: 26 * s, fill: "url(#gGlowAqua)", style: `--d:${1.4 + i * 0.3}s` }, L.fglow);
    });

    // foreground ferns
    [[0, 1210, 1, 0], [60, 1215, 0.8, -12], [2000, 1210, -1, 0], [1940, 1215, -0.85, 12]].forEach(([x, y, s, r]) => {
      for (let k = 0; k < 4; k++) svg("use", { href: "#fern", fill: k % 2 ? "#06110c" : "#081812", transform: `translate(${x} ${y}) scale(${s * (1.4 + k * 0.25)} ${1.4 + k * 0.25}) rotate(${r - 18 + k * 14})` }, L.fore);
    });

    markers(svg("g", { class: "markers" }, L.markers));
    return { tree, seed, layers: L };
  }

  /* ---------------- camera: a composited CSS transform ---------------- */
  class Camera {
    constructor(viewport, cam) {
      this.vp = viewport; this.cam = cam; this.s = { cx: GX, cy: 640, h: 900 };
      window.addEventListener("resize", () => this.apply());
    }
    size() { return [this.vp.clientWidth || window.innerWidth, this.vp.clientHeight || window.innerHeight]; }
    box(s) {
      const [vw, vh] = this.size(), a = vw / vh;
      let h = Math.min(s.h, WH), w = h * a;
      if (w > WW) { w = WW; h = w / a; }
      const cx = Math.max(w / 2, Math.min(WW - w / 2, s.cx)), cy = Math.max(h / 2, Math.min(WH - h / 2, s.cy));
      return { x: cx - w / 2, y: cy - h / 2, w, h, cx, cy };
    }
    apply() {
      const b = this.box(this.s), k = this.size()[0] / b.w;
      this.cam.style.transform = `translate3d(${(-b.x * k).toFixed(2)}px, ${(-b.y * k).toFixed(2)}px, 0) scale(${k.toFixed(5)})`;
    }
    set(s) { Object.assign(this.s, s); this.apply(); }
    to(s, ms, easing) {
      const from = Object.assign({}, this.s);
      this.cam.classList.add("moving");
      return window.EG.tween(ms, (p) => this.set({ cx: from.cx + (s.cx - from.cx) * p, cy: from.cy + (s.cy - from.cy) * p, h: from.h + (s.h - from.h) * p }), easing)
        .then(() => { this.cam.classList.remove("moving"); });
    }
    panBy(dxPx) {
      const b = this.box(this.s), c = this.box(Object.assign({}, this.s, { cx: this.s.cx - dxPx * (b.w / this.size()[0]) }));
      this.set({ cx: c.cx });
    }
  }

  window.EG.World = { build, Camera, GX, GY, WW, WH };
})();
