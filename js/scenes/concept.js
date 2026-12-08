/* Placeholder art for destinations still being cultivated: a quiet garden
   silhouette in the event's own palette. Replaced scene by scene in phase two. */
(function () {
  const { svg, rng, wait } = window.EG;
  function build(host, ev) {
    const R = rng(ev.order * 97);
    const [c1, c2, c3, c4] = ev.palette;
    const root = svg("svg", { class: "scene-svg concept", viewBox: "0 0 1600 1000", preserveAspectRatio: "xMidYMid slice", "aria-hidden": "true" });
    host.appendChild(root);
    const d = svg("defs", null, root);
    d.innerHTML = `<linearGradient id="cs${ev.id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05070c"/><stop offset=".6" stop-color="${c1}"/><stop offset="1" stop-color="#05070c"/></linearGradient>
      <radialGradient id="cg${ev.id}"><stop offset="0" stop-color="${c2}" stop-opacity=".55"/><stop offset="1" stop-color="${c2}" stop-opacity="0"/></radialGradient>`;
    svg("rect", { width: 1600, height: 1000, fill: `url(#cs${ev.id})` }, root);
    svg("ellipse", { cx: 800, cy: 560, rx: 700, ry: 380, fill: `url(#cg${ev.id})` }, root);
    for (let l = 0; l < 3; l++) {
      let p = `M0 1000 L0 ${700 + l * 60}`;
      for (let x = 0; x <= 1600; x += 80) p += ` Q${x + 40} ${640 + l * 70 - R() * 120} ${x + 80} ${700 + l * 60 - R() * 30}`;
      svg("path", { d: p + " L1600 1000Z", fill: l === 2 ? "#04060a" : c4, opacity: 0.25 + l * 0.3 }, root);
    }
    for (let i = 0; i < 40; i++) svg("circle", { class: "fairy", cx: R() * 1600, cy: 300 + R() * 500, r: 2 + R() * 2, fill: i % 2 ? c2 : c3, style: `animation-delay:${(R() * 3).toFixed(1)}s` }, root);
    return root;
  }
  async function play(root) { root.classList.add("s-on"); return wait(400); }
  window.EG.SceneArt = window.EG.SceneArt || {};
  window.EG.SceneArt.concept = { build, play };
})();
