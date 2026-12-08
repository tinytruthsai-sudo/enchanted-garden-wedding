/* DESTINATION 05 — BARAAT: THE GRAND BLOSSOM COURT
   A Mughal-garden wedding court at night: a long water channel, a grand floral
   walkway of brass lanterns, a draped floral canopy and the couple's stage. */
(function () {
  const { svg, rng, wait } = window.EG;
  const CX = 800;

  function build(host) {
    const R = rng(1704);
    const root = svg("svg", { class: "scene-svg baraat", viewBox: "0 0 1600 1000", preserveAspectRatio: "xMidYMid slice", role: "img", "aria-label": "The Grand Blossom Court: a night wedding garden with a lit floral walkway, a water channel and a draped wedding stage" });
    host.appendChild(root);
    const d = svg("defs", null, root);
    d.innerHTML = `
      <linearGradient id="bSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c0208"/><stop offset=".45" stop-color="#22071a"/><stop offset=".62" stop-color="#3b0f24"/><stop offset="1" stop-color="#14040b"/></linearGradient>
      <linearGradient id="bGold" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#a87a32"/><stop offset=".35" stop-color="#f4dc9a"/><stop offset=".6" stop-color="#c79a4b"/><stop offset="1" stop-color="#f1d896"/></linearGradient>
      <linearGradient id="bDrape" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7a1530"/><stop offset=".6" stop-color="#5c0f24"/><stop offset="1" stop-color="#3a0716"/></linearGradient>
      <linearGradient id="bDrapeSide" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#3a0716"/><stop offset=".4" stop-color="#7d1834"/><stop offset=".7" stop-color="#5c0f24"/><stop offset="1" stop-color="#2c0511"/></linearGradient>
      <linearGradient id="bWalk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a3a33"/><stop offset="1" stop-color="#2a1d19"/></linearGradient>
      <linearGradient id="bWater" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a1a2e"/><stop offset="1" stop-color="#0e0a16"/></linearGradient>
      <linearGradient id="bSpot" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff1cc" stop-opacity=".5"/><stop offset="1" stop-color="#fff1cc" stop-opacity="0"/></linearGradient>
      <linearGradient id="bStage" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4ead6"/><stop offset="1" stop-color="#c9b48d"/></linearGradient>
      <radialGradient id="bGlow"><stop offset="0" stop-color="#ffe6ad" stop-opacity=".95"/><stop offset=".3" stop-color="#f2b860" stop-opacity=".4"/><stop offset="1" stop-color="#f2b860" stop-opacity="0"/></radialGradient>
      <radialGradient id="bRoseGlow"><stop offset="0" stop-color="#ffd3de" stop-opacity=".8"/><stop offset="1" stop-color="#c76b7e" stop-opacity="0"/></radialGradient>
      <radialGradient id="bStageGlow"><stop offset="0" stop-color="#ffe3b0" stop-opacity=".55"/><stop offset=".5" stop-color="#c76b7e" stop-opacity=".18"/><stop offset="1" stop-color="#c76b7e" stop-opacity="0"/></radialGradient>
      <g id="bRose"><circle r="7" fill="#8e1c3a"/><circle r="5" fill="#b83b5a"/><path d="M-3 0 a3 3 0 1 1 4 2.4" fill="none" stroke="#5c0f24" stroke-width="1"/></g>
      <g id="bRoseIvory"><circle r="6.5" fill="#efe2c8"/><circle r="4.4" fill="#fbf4e6"/><path d="M-2.6 0 a2.6 2.6 0 1 1 3.6 2" fill="none" stroke="#c9b48d" stroke-width=".9"/></g>
      <path id="bLeaf" d="M0 0 C4 -5 10 -5 14 0 C10 5 4 5 0 0Z"/>`;

    // sky, stars, crescent
    svg("rect", { width: 1600, height: 1000, fill: "url(#bSky)" }, root);
    const st = svg("g", { class: "b-stars" }, root);
    for (let i = 0; i < 110; i++) svg("circle", { cx: (R() * 1600).toFixed(0), cy: (R() * 430).toFixed(0), r: (0.5 + R() * 1.3).toFixed(1), fill: "#f5e9ff", opacity: (0.25 + R() * 0.6).toFixed(2), class: R() < 0.3 ? "tw" : "", style: `animation-delay:${(R() * 5).toFixed(1)}s` }, st);
    svg("path", { d: "M1260 120 a42 42 0 1 0 30 70 a34 34 0 1 1 -30 -70z", fill: "#f3e6c8", opacity: 0.85 }, root);

    // distant cypress avenues with fairy lights
    const cyp = svg("g", { class: "b-cypress" }, root);
    for (let i = 0; i < 26; i++) {
      const side = i < 13 ? -1 : 1, k = i % 13;
      const x = CX + side * (260 + k * 58), h = 150 + R() * 40 - k * 2, base = 585;
      svg("path", { d: `M${x} ${base} C${x - 16} ${base - h * 0.4} ${x - 8} ${base - h * 0.85} ${x} ${base - h} C${x + 8} ${base - h * 0.85} ${x + 16} ${base - h * 0.4} ${x} ${base}Z`, fill: k % 2 ? "#14261d" : "#102018" }, cyp);
      for (let j = 0; j < 5; j++) svg("circle", { class: "fairy", cx: x + (R() - 0.5) * 16, cy: base - R() * h * 0.9, r: 1.6, fill: "#ffe2a0", style: `animation-delay:${(R() * 3).toFixed(1)}s` }, cyp);
    }
    // garden wall
    svg("path", { d: "M0 590 L1600 590 L1600 610 L0 610Z", fill: "#2a1018" }, root);
    for (let x = 0; x < 1600; x += 40) svg("path", { d: `M${x} 590 q20 -14 40 0`, fill: "#3a1622" }, root);

    // great decorative trees left and right with draped string lights
    const trees = svg("g", { class: "b-trees" }, root);
    [[170, 1], [1430, -1]].forEach(([tx, dir]) => {
      svg("path", { d: `M${tx - 22} 760 C${tx - 14} 680 ${tx - 26} 560 ${tx - 8} 470 L${tx + 10} 470 C${tx + 24} 560 ${tx + 16} 680 ${tx + 26} 760Z`, fill: "#1e140f" }, trees);
      for (let i = 0; i < 70; i++) {
        const a = R() * Math.PI * 2, r = Math.sqrt(R()) * 210;
        svg("use", { href: "#bLeaf", fill: ["#173a2b", "#1d5c46", "#12301f", "#245f45"][(R() * 4) | 0], transform: `translate(${(tx + Math.cos(a) * r * 1.1).toFixed(0)} ${(400 + Math.sin(a) * r * 0.62).toFixed(0)}) rotate(${(R() * 360) | 0}) scale(${(2 + R() * 2).toFixed(1)})` }, trees);
      }
      // catenary string lights
      for (let s = 0; s < 5; s++) {
        const y0 = 300 + s * 45, x0 = tx - 200 + s * 10, x1 = tx + 200 - s * 10;
        const pd = `M${x0} ${y0} Q${tx} ${y0 + 70} ${x1} ${y0}`;
        svg("path", { d: pd, fill: "none", stroke: "#3b2a1a", "stroke-width": 1 }, trees);
        for (let j = 0; j <= 12; j++) {
          const t = j / 12, x = (1 - t) * (1 - t) * x0 + 2 * (1 - t) * t * tx + t * t * x1, y = (1 - t) * (1 - t) * y0 + 2 * (1 - t) * t * (y0 + 70) + t * t * y0;
          svg("circle", { class: "fairy", cx: x.toFixed(1), cy: y.toFixed(1), r: 2.2, fill: "#ffe7ad", style: `animation-delay:${(R() * 3).toFixed(1)}s` }, trees);
        }
      }
      // hanging floral strands
      for (let h = 0; h < 7; h++) {
        const hx = tx - 150 + h * 50, hl = 80 + R() * 90;
        for (let j = 0; j < hl / 12; j++) svg("use", { href: j % 3 ? "#bRose" : "#bRoseIvory", transform: `translate(${hx} ${450 + j * 12}) scale(.55)` }, trees);
      }
    });

    // guest seating in perspective (both sides)
    const seats = svg("g", { class: "b-seats" }, root);
    for (let row = 0; row < 5; row++) {
      const t = row / 4, y = 650 + t * 220, s = 0.55 + t * 0.6;
      for (let c = 0; c < 4; c++) [-1, 1].forEach((side) => {
        const x = CX + side * (330 + t * 260 + c * 70 * s);
        const g = svg("g", { transform: `translate(${x.toFixed(0)} ${y.toFixed(0)}) scale(${s.toFixed(2)})` }, seats);
        svg("path", { d: "M-16 0 L-16 -40 Q0 -50 16 -40 L16 0", fill: "#efe3cc", stroke: "#c79a4b", "stroke-width": 1.5 }, g);
        svg("rect", { x: -18, y: -6, width: 36, height: 8, rx: 2, fill: "#d8c4a0" }, g);
        svg("path", { d: "M-15 2 L-15 22 M15 2 L15 22", stroke: "#c79a4b", "stroke-width": 2 }, g);
        svg("path", { d: "M-10 -42 q10 -8 20 0", stroke: "#8e1c3a", "stroke-width": 3, fill: "none" }, g);
      });
    }

    // walkway + central water channel (Mughal char-bagh style)
    svg("path", { d: `M${CX - 120} 612 L${CX + 120} 612 L${CX + 520} 1000 L${CX - 520} 1000Z`, fill: "url(#bWalk)" }, root);
    for (let i = 0; i < 12; i++) { // inlaid stone bands
      const t = i / 11, y = 612 + t * t * 388, hw = 120 + t * t * 400;
      svg("path", { d: `M${CX - hw} ${y} L${CX + hw} ${y}`, stroke: "#6b5546", "stroke-opacity": 0.5, "stroke-width": 1 + t * 2 }, root);
    }
    svg("path", { d: `M${CX - 26} 612 L${CX + 26} 612 L${CX + 150} 1000 L${CX - 150} 1000Z`, fill: "url(#bWater)", stroke: "#c79a4b", "stroke-width": 2 }, root);
    const refl = svg("g", { class: "b-refl" }, root);
    for (let i = 0; i < 8; i++) {
      const x = CX + (i - 3.5) * 22;
      svg("path", { d: `M${x} 640 L${x + (i - 3.5) * 14} 1000`, stroke: i % 2 ? "#ffd99a" : "#f3a6b8", "stroke-width": 3, "stroke-opacity": 0.28, "stroke-dasharray": "14 22", style: `animation-delay:${(i * 0.2).toFixed(1)}s` }, refl);
    }
    // floating candles on the channel (light progressively)
    const diyas = svg("g", { class: "b-diyas" }, root);
    for (let i = 0; i < 9; i++) {
      const t = 1 - i / 8, y = 625 + t * t * 360, s = 0.4 + t * t * 1.1;
      [-1, 1].forEach((side) => {
        const g = svg("g", { class: "diya", transform: `translate(${(CX + side * (12 + t * t * 80)).toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})`, style: `--d:${(i * 0.28).toFixed(2)}s` }, diyas);
        svg("circle", { class: "dglow", r: 26, fill: "url(#bGlow)" }, g);
        svg("path", { d: "M-9 0 Q0 7 9 0Z", fill: "#c79a4b" }, g);
        svg("path", { class: "flame", d: "M0 -11 C3 -6 3 -2 0 0 C-3 -2 -3 -6 0 -11Z", fill: "#ffe6ad" }, g);
      });
    }

    // stage glow + spotlights
    svg("ellipse", { class: "b-stageglow", cx: CX, cy: 450, rx: 520, ry: 330, fill: "url(#bStageGlow)" }, root);
    const spots = svg("g", { class: "b-spots" }, root);
    [[-150, 1], [0, 0], [150, -1]].forEach(([dx, tilt], i) => svg("path", { d: `M${CX + dx - 14} 120 L${CX + dx + 14} 120 L${CX + dx * 0.4 + 120 - tilt * 30} 600 L${CX + dx * 0.4 - 120 - tilt * 30} 600Z`, fill: "url(#bSpot)", style: `--d:${i * 0.25}s` }, spots));

    // stage: tiered platform
    const stage = svg("g", { class: "b-stage" }, root);
    [[CX - 250, 586, 500, 26], [CX - 220, 566, 440, 22], [CX - 190, 548, 380, 20]].forEach(([x, y, w, h], i) => {
      svg("rect", { x, y, width: w, height: h, fill: "url(#bStage)" }, stage);
      svg("rect", { x, y, width: w, height: 3, fill: "url(#bGold)" }, stage);
      for (let k = 0; k < w; k += 28) svg("use", { href: i % 2 ? "#bRose" : "#bRoseIvory", transform: `translate(${x + 14 + k} ${y + h - 4}) scale(.7)` }, stage);
    });
    // backdrop floral arch
    const arch = svg("g", { class: "b-arch" }, stage);
    const archD = `M${CX - 170} 548 L${CX - 170} 400 C${CX - 170} 330 ${CX - 60} 320 ${CX - 20} 270 C${CX - 8} 256 ${CX - 3} 246 ${CX} 236 C${CX + 3} 246 ${CX + 8} 256 ${CX + 20} 270 C${CX + 60} 320 ${CX + 170} 330 ${CX + 170} 400 L${CX + 170} 548`;
    svg("path", { d: archD + "Z", fill: "#2a0612", opacity: 0.85 }, arch);
    svg("path", { d: archD, fill: "none", stroke: "url(#bGold)", "stroke-width": 5, pathLength: 1, class: "b-arch-line" }, arch);
    const archRoses = svg("g", { class: "b-arch-roses" }, arch);
    const tmp = svg("path", { d: archD }, root);
    const L = tmp.getTotalLength();
    for (let i = 0; i <= 46; i++) {
      const p = tmp.getPointAtLength((i / 46) * L);
      svg("use", { href: i % 3 === 0 ? "#bRoseIvory" : "#bRose", transform: `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) scale(${(1.1 + (i % 2) * 0.4).toFixed(1)})`, style: `--d:${(Math.abs(i - 23) * 0.04).toFixed(2)}s` }, archRoses);
      if (i % 2) svg("use", { href: "#bLeaf", fill: "#1d5c46", transform: `translate(${(p.x + 6).toFixed(1)} ${(p.y + 4).toFixed(1)}) rotate(${(i * 37) % 360}) scale(1.1)` }, archRoses);
    }
    tmp.remove();
    // jali lattice inside the arch
    const jali = svg("g", { class: "b-jali", stroke: "url(#bGold)", "stroke-opacity": 0.35, fill: "none" }, arch);
    for (let y = 300; y < 548; y += 24) for (let x = CX - 160; x < CX + 160; x += 24) {
      if (Math.abs(x - CX) > 160 - Math.max(0, 400 - y) * 0.9) continue;
      svg("path", { d: `M${x} ${y + 12} L${x + 12} ${y} L${x + 24} ${y + 12} L${x + 12} ${y + 24}Z` }, jali);
    }
    // settee
    const sofa = svg("g", { class: "b-sofa" }, stage);
    svg("path", { d: `M${CX - 90} 548 L${CX - 90} 488 C${CX - 90} 456 ${CX - 50} 452 ${CX} 446 C${CX + 50} 452 ${CX + 90} 456 ${CX + 90} 488 L${CX + 90} 548Z`, fill: "#f3e7cf", stroke: "url(#bGold)", "stroke-width": 3 }, sofa);
    svg("rect", { x: CX - 100, y: 512, width: 200, height: 24, rx: 10, fill: "#e8d7b5", stroke: "url(#bGold)", "stroke-width": 2 }, sofa);
    svg("path", { d: `M${CX - 106} 548 L${CX - 106} 500 Q${CX - 106} 490 ${CX - 94} 492 L${CX - 90} 548Z M${CX + 106} 548 L${CX + 106} 500 Q${CX + 106} 490 ${CX + 94} 492 L${CX + 90} 548Z`, fill: "#d9b779" }, sofa);
    svg("circle", { cx: CX, cy: 470, r: 6, fill: "#8e1c3a" }, sofa);

    // canopy: pillars wrapped in flowers, scalloped floral roof, drapes
    const canopy = svg("g", { class: "b-canopy" }, root);
    [CX - 235, CX + 235].forEach((px, i) => {
      svg("rect", { x: px - 9, y: 230, width: 18, height: 356, fill: "url(#bGold)" }, canopy);
      for (let y = 240; y < 580; y += 16) svg("use", { href: (y / 16) % 2 ? "#bRose" : "#bRoseIvory", transform: `translate(${px + Math.sin(y / 20) * 8} ${y}) scale(.8)` }, canopy);
      // side curtains tied back with gold
      const s = i ? -1 : 1;
      svg("path", { class: "b-curtain", d: `M${px + s * 6} 236 C${px + s * 60} 300 ${px + s * 50} 380 ${px + s * 14} 430 C${px + s * 30} 480 ${px + s * 40} 540 ${px + s * 26} 586 L${px + s * 6} 586Z`, fill: "url(#bDrapeSide)" }, canopy);
      svg("ellipse", { cx: px + s * 18, cy: 430, rx: 9, ry: 5, fill: "url(#bGold)" }, canopy);
    });
    // roof and swags
    svg("path", { d: `M${CX - 260} 236 Q${CX} 150 ${CX + 260} 236 L${CX + 260} 246 L${CX - 260} 246Z`, fill: "url(#bDrape)" }, canopy);
    for (let k = 0; k < 5; k++) {
      const x0 = CX - 260 + k * 104;
      svg("path", { class: "b-swag", d: `M${x0} 244 Q${x0 + 52} 300 ${x0 + 104} 244`, fill: "url(#bDrape)", stroke: "url(#bGold)", "stroke-width": 2 }, canopy);
      for (let j = 0; j < 16; j++) svg("use", { href: "#bRoseIvory", transform: `translate(${x0 + 3 + j * 6.5} ${244 + Math.sin((j / 15) * Math.PI) * 26}) scale(.42)` }, canopy);
    }
    const roofRoses = svg("g", null, canopy);
    for (let j = 0; j <= 40; j++) {
      const t = j / 40, x = CX - 260 + t * 520, y = 236 - Math.sin(t * Math.PI) * 43;
      svg("use", { href: j % 2 ? "#bRose" : "#bRoseIvory", transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(1)` }, roofRoses);
    }
    // chandeliers
    const ch = svg("g", { class: "b-chandeliers" }, root);
    [CX - 120, CX + 120].forEach((x) => {
      svg("line", { x1: x, y1: 246, x2: x, y2: 300, stroke: "url(#bGold)", "stroke-width": 1.5 }, ch);
      svg("circle", { class: "chglow", cx: x, cy: 320, r: 60, fill: "url(#bGlow)" }, ch);
      svg("path", { d: `M${x - 34} 316 Q${x} 340 ${x + 34} 316 M${x - 22} 330 Q${x} 352 ${x + 22} 330`, stroke: "url(#bGold)", "stroke-width": 2, fill: "none" }, ch);
      for (let k = -2; k <= 2; k++) svg("path", { class: "drop", d: `M${x + k * 15} ${322 + Math.abs(k) * -3} l-3 7 l3 6 l3 -6z`, fill: "#fff6de" }, ch);
      svg("circle", { cx: x, cy: 300, r: 4, fill: "#f4dc9a" }, ch);
    });

    // monogram above the stage
    const mono = svg("g", { class: "b-mono" }, root);
    svg("circle", { cx: CX, cy: 170, r: 90, fill: "url(#bGlow)", opacity: 0.55 }, mono);
    mono.insertAdjacentHTML("beforeend", window.EG.monogram({ size: 140 }));
    const ms = mono.querySelector("svg.monogram");
    ms.setAttribute("x", CX - 70); ms.setAttribute("y", 100);

    // flowers along the walkway (bloom in sequence)
    const beds = svg("g", { class: "b-beds" }, root);
    for (let i = 0; i < 22; i++) {
      const t = 1 - i / 21, y = 618 + t * t * 382, hw = 124 + t * t * 404, s = 0.45 + t * t * 1.4;
      [-1, 1].forEach((side) => {
        const g = svg("g", { class: "bed", transform: `translate(${(CX + side * hw).toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})`, style: `--d:${(i * 0.09).toFixed(2)}s` }, beds);
        const inner = svg("g", { class: "bloom-in" }, g);
        svg("ellipse", { cx: 0, cy: -6, rx: 26, ry: 14, fill: "#1d3d2c" }, inner);
        for (let k = 0; k < 5; k++) svg("use", { href: k % 2 ? "#bRose" : "#bRoseIvory", transform: `translate(${-16 + k * 8} ${-12 - (k % 2) * 6}) scale(1.1)` }, inner);
      });
    }
    // brass lanterns along the walkway (illuminate from the entrance to the stage)
    const lamps = svg("g", { class: "b-lamps" }, root);
    for (let i = 0; i < 7; i++) {
      const t = 1 - i / 6, y = 624 + t * t * 376, hw = 150 + t * t * 430, s = 0.5 + t * t * 1.6;
      [-1, 1].forEach((side) => {
        const g = svg("g", { class: "lamp", transform: `translate(${(CX + side * hw).toFixed(1)} ${y.toFixed(1)}) scale(${s.toFixed(2)})`, style: `--d:${(i * 0.32).toFixed(2)}s` }, lamps);
        svg("rect", { x: -2.5, y: -90, width: 5, height: 90, fill: "#7a5a2c" }, g);
        svg("circle", { class: "lglow", cx: 0, cy: -104, r: 46, fill: "url(#bGlow)" }, g);
        svg("path", { d: "M-11 -118 L11 -118 L14 -96 L-14 -96Z", fill: "#3a2410", stroke: "#d9b779", "stroke-width": 1.5 }, g);
        svg("rect", { class: "lcore", x: -7, y: -115, width: 14, height: 16, rx: 2, fill: "#5a3a18" }, g);
        svg("path", { d: "M-13 -118 L0 -130 L13 -118Z M-14 -96 L0 -88 L14 -96Z", fill: "#c79a4b" }, g);
      });
    }

    // foreground: rich fabric swags and floral strings across the top
    const fg = svg("g", { class: "b-fg" }, root);
    for (let k = 0; k < 6; k++) {
      const x0 = -40 + k * 280;
      svg("path", { d: `M${x0} -10 Q${x0 + 140} 90 ${x0 + 280} -10 L${x0 + 280} -20 L${x0} -20Z`, fill: "url(#bDrape)" }, fg);
      svg("path", { d: `M${x0} -6 Q${x0 + 140} 92 ${x0 + 280} -6`, fill: "none", stroke: "url(#bGold)", "stroke-width": 3 }, fg);
      for (let j = 0; j < 3; j++) {
        const hx = x0 + 70 + j * 70, top = 30 + Math.sin(((j + 1) / 4) * Math.PI) * 18;
        for (let b = 0; b < 9; b++) svg("use", { href: b % 2 ? "#bRose" : "#bRoseIvory", transform: `translate(${hx} ${top + b * 13}) scale(.75)` }, fg);
      }
    }

    /* ---- lighting layers ----
       Everything that glows or loops lives in small overlay layers above a "night veil",
       so the detailed base illustration never repaints while lights flicker. */
    const mk = (cls) => svg("svg", { class: `scene-svg ${cls}`, viewBox: "0 0 1600 1000", preserveAspectRatio: "xMidYMid slice", "aria-hidden": "true" });
    const veil = document.createElement("div"); veil.className = "b-veil"; host.appendChild(veil);
    const water = mk("b-water"), fa = mk("b-fairyA"), fb = mk("b-fairyB"), gl = mk("b-glows");
    host.append(water, fa, fb, gl);
    water.appendChild(root.querySelector(".b-refl"));
    root.querySelectorAll(".fairy").forEach((c, i) => (i % 2 ? fb : fa).appendChild(c));
    root.querySelectorAll(".b-stars .tw").forEach((c) => fb.appendChild(c));
    gl.appendChild(root.querySelector(".b-stageglow"));
    gl.appendChild(root.querySelector(".b-spots"));
    root.querySelectorAll(".chglow").forEach((c) => gl.appendChild(c));
    const monoGlow = root.querySelector(".b-mono > circle");
    const mg = svg("g", { class: "b-monoglow" }, gl); mg.appendChild(monoGlow);
    [".lamp", ".diya"].forEach((sel) => root.querySelectorAll(sel).forEach((grp) => {
      const w = svg("g", { class: grp.getAttribute("class"), transform: grp.getAttribute("transform"), style: grp.getAttribute("style") }, gl);
      grp.querySelectorAll(".lglow, .dglow, .flame").forEach((n) => w.appendChild(n));
    }));
    host.classList.add("baraat");
    return host;
  }

  async function play(root) {
    const steps = [["s-on", 100], ["s-path", 500], ["s-bloom", 1100], ["s-canopy", 1300], ["s-stage", 1100], ["s-mono", 900]];
    for (const [cls, ms] of steps) {
      if (!(await wait(ms))) return false;
      root.classList.add(cls);
    }
    return wait(900);
  }

  window.EG.SceneArt = window.EG.SceneArt || {};
  window.EG.SceneArt.baraat = { build, play, petals: ["#8e1c3a", "#b83b5a", "#f3e7cf", "#d98fa2"], tone: "#1a0610" };
})();
