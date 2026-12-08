/* The Tree of Time: a live countdown to the Baraat in Pakistan Standard Time.
   Calculated from the absolute target instant, so refreshing never resets it. */
(function () {
  const { svg, eventDate, weekday, longDate, timeLabel, ParticleField, reduceMotion } = window.EG;
  const W = window.WEDDING;
  const ev = W.events.find((e) => e.id === W.countdownEventId);
  const target = eventDate(ev).getTime();
  const endAt = target + ev.durationHours * 3600000;

  const RINGS = [
    { unit: "days", r: 190, col: "#e3c27e", max: 365 },
    { unit: "hours", r: 174, col: "#d9a0ae", max: 24 },
    { unit: "minutes", r: 158, col: "#b9a6e3", max: 60 },
    { unit: "seconds", r: 142, col: "#7fe8d6", max: 60 }
  ];

  function parts(now) {
    const diff = Math.max(0, target - now);
    const s = Math.floor(diff / 1000);
    return { diff, days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
  }

  /* ---------- the big botanical clock ---------- */
  const clock = document.getElementById("tot-clock");
  const ringSvg = clock.querySelector(".tot-rings");
  ringSvg.setAttribute("viewBox", "-40 -40 480 480");
  const prog = {};
  function buildRings() {
    // inner wood grain: wobbly growth rings
    const grain = svg("g", { class: "grain" }, ringSvg);
    for (let i = 0; i < 9; i++) {
      const r = 28 + i * 13; let d = "";
      for (let k = 0; k <= 48; k++) {
        const a = (k / 48) * Math.PI * 2, rr = r + Math.sin(a * 3 + i) * 2.2 + Math.cos(a * 5 + i * 2) * 1.4;
        d += `${k ? "L" : "M"}${(200 + Math.cos(a) * rr).toFixed(1)} ${(200 + Math.sin(a) * rr).toFixed(1)}`;
      }
      svg("path", { d: d + "Z", fill: "none", stroke: "#d9b779", "stroke-opacity": 0.08 + (i % 3) * 0.03, "stroke-width": 1 }, grain);
    }
    // cross of vines dividing the four chambers
    svg("path", { d: "M200 70 L200 330 M70 200 L330 200", stroke: "#d9b779", "stroke-opacity": 0.35, "stroke-width": 1 }, ringSvg);
    svg("circle", { cx: 200, cy: 200, r: 5, fill: "#e3c27e" }, ringSvg);
    RINGS.forEach((R) => {
      svg("circle", { cx: 200, cy: 200, r: R.r, fill: "none", stroke: R.col, "stroke-opacity": 0.14, "stroke-width": 7 }, ringSvg);
      prog[R.unit] = svg("circle", { class: "tot-arc", cx: 200, cy: 200, r: R.r, fill: "none", stroke: R.col, "stroke-width": 7, "stroke-linecap": "round", pathLength: 100, "stroke-dasharray": "0 100", transform: "rotate(-90 200 200)" }, ringSvg);
    });
    // outer wreath of leaves and four blossoms
    const wreath = svg("g", { class: "tot-wreath" }, ringSvg);
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2, x = 200 + Math.cos(a) * 212, y = 200 + Math.sin(a) * 212;
      const deg = (a * 180) / Math.PI + 90 + (i % 2 ? 35 : -35);
      svg("path", { d: "M0 0 C4 -5 10 -5 14 0 C10 5 4 5 0 0Z", fill: i % 3 ? "#2c6b4c" : "#4f8f6c", transform: `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${deg.toFixed(0)}) scale(1.15)` }, wreath);
    }
    [0, 90, 180, 270].forEach((deg) => {
      const a = (deg * Math.PI) / 180, g = svg("g", { transform: `translate(${200 + Math.cos(a) * 212} ${200 + Math.sin(a) * 212})` }, wreath);
      svg("circle", { r: 20, fill: "url(#totGlow)" }, g);
      for (let k = 0; k < 5; k++) svg("ellipse", { cx: 0, cy: -6, rx: 3.6, ry: 6.5, fill: "#f6e3c1", transform: `rotate(${k * 72})` }, g);
      svg("circle", { r: 2.6, fill: "#e3a94f" }, g);
    });
    const defs = svg("defs", null, ringSvg);
    defs.innerHTML = `<radialGradient id="totGlow"><stop offset="0" stop-color="#ffe7b0" stop-opacity=".8"/><stop offset="1" stop-color="#ffe7b0" stop-opacity="0"/></radialGradient>`;
  }
  buildRings();

  const cells = {};
  clock.querySelectorAll(".tot-cell").forEach((c) => (cells[c.dataset.unit] = c.querySelector("b")));
  const doneEl = clock.querySelector(".tot-done");
  const grid = clock.querySelector(".tot-grid");
  document.querySelector("[data-tot-sub]").textContent =
    `Until the Baraat · ${weekday(ev)}, ${longDate(ev)} · ${timeLabel(ev)} Pakistan Standard Time`;

  const sparkCanvas = clock.querySelector(".tot-sparks");
  const sparks = new ParticleField(sparkCanvas, { count: 0, colors: ["#bffff3", "#ffe7a6"] });

  const last = {};
  function setNum(unit, val) {
    const txt = String(val).padStart(unit === "days" ? 2 : 2, "0");
    if (last[unit] === txt) return;
    last[unit] = txt;
    const el = cells[unit];
    el.textContent = txt;
    if (!reduceMotion) { el.classList.remove("tick"); void el.offsetWidth; el.classList.add("tick"); }
  }

  /* ---------- mini countdowns on the invitation cards ---------- */
  function miniHtml(p) {
    const u = (n, l) => `<span><b>${String(n).padStart(2, "0")}</b>${l}</span>`;
    return `<span class="mc-label">Until the Baraat</span>${u(p.days, "days")}${u(p.hours, "hrs")}${u(p.minutes, "min")}${u(p.seconds, "sec")}`;
  }

  function tick() {
    const now = Date.now();
    const p = parts(now);
    if (p.diff <= 0) {
      grid.hidden = true; doneEl.hidden = false;
      doneEl.textContent = now < endAt
        ? "The Baraat is happening now. The garden is in full bloom."
        : "Alhamdulillah, the celebration has blossomed. Thank you for being part of our beginning.";
      RINGS.forEach((R) => prog[R.unit].setAttribute("stroke-dasharray", "100 0"));
      document.querySelectorAll("[data-mini-countdown]").forEach((m) => (m.innerHTML = `<span class="mc-label">${now < endAt ? "Celebrating now" : "With gratitude"}</span>`));
      return;
    }
    RINGS.forEach((R) => {
      const v = p[R.unit];
      setNum(R.unit, v);
      const pct = R.unit === "days" ? Math.min(100, (v / R.max) * 100) : (v / R.max) * 100;
      const arc = prog[R.unit];
      // when a unit wraps (0 → 59) the ring refills instantly instead of sweeping backwards
      arc.style.transition = pct > (arc._pct ?? pct) ? "none" : "";
      arc._pct = pct;
      arc.setAttribute("stroke-dasharray", `${pct.toFixed(2)} ${(100 - pct).toFixed(2)}`);
    });
    // fireflies answer each passing second, from the tip of the aqua ring
    const rect = clock.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) {
      const a = -Math.PI / 2 + (p.seconds / 60) * Math.PI * 2;
      const scale = rect.width / 480;
      sparks.burst((40 + 200 + Math.cos(a) * 142) * scale, (40 + 200 + Math.sin(a) * 142) * scale, reduceMotion ? 1 : 5);
    }
    const html = miniHtml(p);
    document.querySelectorAll("[data-mini-countdown]").forEach((m) => (m.innerHTML = html));
    setTimeout(tick, 1000 - (Date.now() % 1000) + 5);
  }

  window.EG.Countdown = { start: tick, parts, target };
})();
