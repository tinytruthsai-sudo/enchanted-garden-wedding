/* The couple's monogram: two script initials entwined inside a botanical wreath,
   crowned with a single blossom. Returns an SVG string so it can be reused. */
(function () {
  const W = window.WEDDING;
  let uid = 0;

  function wreathSide() {
    // left half of the wreath: a stem arc with paired leaves; mirrored for the right
    let out = `<path d="M96 178 A78 78 0 0 1 26 86" fill="none" stroke="currentColor" stroke-width="1.4"/>`;
    for (let i = 0; i < 9; i++) {
      const deg = 100 + i * 12, r = (deg * Math.PI) / 180;
      const x = 100 + Math.cos(r) * 78, y = 100 + Math.sin(r) * 78;
      const tan = deg + 90, s = 0.6 + Math.sin((i / 8) * Math.PI) * 0.5;
      out += `<path d="M0 0 C4 -5 10 -5 14 0 C10 5 4 5 0 0Z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tan - 38}) scale(${s.toFixed(2)})"/>`;
      out += `<path d="M0 0 C4 -5 10 -5 14 0 C10 5 4 5 0 0Z" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${tan + 38}) scale(${(s * 0.85).toFixed(2)})"/>`;
    }
    return out;
  }

  function monogram(opts) {
    const o = Object.assign({ size: 120, color: "#e8cf96", ink: "#f6e7c1", cls: "" }, opts);
    const id = `mg${++uid}`;
    const [a, b] = W.couple.monogram;
    return `
<svg class="monogram ${o.cls}" viewBox="0 0 200 200" width="${o.size}" height="${o.size}" role="img" aria-label="Monogram ${a} and ${b}">
  <defs>
    <linearGradient id="${id}f" x1="0" y1="0" x2="1" y2="1">
      ${o.dark
        ? `<stop offset="0" stop-color="#9a6f2c"/><stop offset=".45" stop-color="#c79a4b"/><stop offset=".7" stop-color="#7a5420"/><stop offset="1" stop-color="#b8893d"/>`
        : `<stop offset="0" stop-color="#fff2c8"/><stop offset=".45" stop-color="${o.color}"/><stop offset=".7" stop-color="#b48a3e"/><stop offset="1" stop-color="#f3dc9c"/>`}
    </linearGradient>
  </defs>
  <g class="mg-wreath" fill="url(#${id}f)" color="${o.color}">
    <g>${wreathSide()}</g>
    <g transform="translate(200 0) scale(-1 1)">${wreathSide()}</g>
  </g>
  <circle cx="100" cy="100" r="62" fill="none" stroke="url(#${id}f)" stroke-width=".8" opacity=".7"/>
  <circle cx="100" cy="100" r="58" fill="none" stroke="url(#${id}f)" stroke-width=".4" opacity=".6"/>
  <g class="mg-crown" fill="url(#${id}f)">
    <path d="M100 18 C104 26 104 32 100 38 C96 32 96 26 100 18Z"/>
    <path d="M100 38 C92 34 86 30 82 24 C90 24 96 28 100 38Z"/>
    <path d="M100 38 C108 34 114 30 118 24 C110 24 104 28 100 38Z"/>
    <circle cx="100" cy="44" r="2.2"/>
  </g>
  <g class="mg-letters" fill="url(#${id}f)" font-family="'Pinyon Script', cursive" text-anchor="middle">
    <text x="84" y="118" font-size="68">${a}</text>
    <text x="118" y="132" font-size="62">${b}</text>
  </g>
  <path d="M62 150 C80 142 120 158 138 150" fill="none" stroke="url(#${id}f)" stroke-width="1"/>
  <circle cx="100" cy="151" r="2" fill="url(#${id}f)"/>
</svg>`;
  }

  window.EG.monogram = monogram;
})();
