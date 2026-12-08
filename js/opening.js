/* THE AWAKENING — the cinematic opening.
   Scene 1 sleeping garden → 2 plant the seed → 3 the ancient tree awakens →
   4 the invitation is revealed → 5 the garden comes alive. */
(function () {
  const EG = window.EG;
  const { svg, rng, wait, tween, ease } = EG;
  const { GX, GY } = EG.World;
  const body = document.body;
  const worldEl = document.getElementById("world");
  const invite = document.getElementById("invite");
  const openingUi = document.getElementById("opening-ui");
  const gardenUi = document.getElementById("garden-ui");
  const skipBtn = document.getElementById("skip-intro");
  const musicOpt = document.getElementById("music-opt");

  const STATES = ["seed-lit", "earth-open", "roots", "bloom", "tree-grow", "tree-lit", "alive"];
  const CAM = {
    sleeping: { cx: GX, cy: 640, h: 760 },
    soil: { cx: GX, cy: 870, h: 420 },
    roots: { cx: GX, cy: 850, h: 640 },
    tree: { cx: GX, cy: 560, h: 1120 },
    garden: { cx: GX, cy: 600, h: 1200 }
  };

  let camera, fx, seedEl, layers, phase = "sleeping";

  /* ---------- edge framing: an ancient overhanging bough and hanging vines ---------- */
  function buildFrames() {
    const R = rng(33);
    [["frame-left", 1], ["frame-right", -1]].forEach(([id, dir]) => {
      const f = document.getElementById(id);
      f.setAttribute("viewBox", "0 0 320 1000");
      f.setAttribute("preserveAspectRatio", dir > 0 ? "xMinYMin slice" : "xMaxYMin slice");
      const g = svg("g", { transform: dir > 0 ? "" : "translate(320 0) scale(-1 1)" }, f);
      if (dir > 0) {
        // gnarled trunk at the very edge with a bough reaching across the top
        svg("path", { d: "M0 1000 L0 0 L70 0 C60 120 40 220 52 330 C64 450 30 560 46 700 C56 820 40 900 60 1000Z", fill: "#050d0c" }, g);
      } else {
        svg("path", { d: "M0 0 L36 0 C30 80 22 160 0 220Z", fill: "#050d0c" }, g);
      }
      // hanging moss / vines with leaves
      for (let i = 0; i < 9; i++) {
        const x = 20 + i * 34 + R() * 12, top = -10 + (i % 3) * 6, len = 160 + R() * 360;
        const v = svg("g", { class: "vine-sway", style: `animation-delay:${(R() * 4).toFixed(1)}s;transform-origin:${x}px ${top}px` }, g);
        svg("path", { d: `M${x} ${top} C${x + 12} ${top + len * 0.3} ${x - 10} ${top + len * 0.6} ${x + 4} ${top + len}`, stroke: "#0f2a20", "stroke-width": 1.6, fill: "none" }, v);
        for (let k = 0; k < len / 26; k++) {
          const y = top + k * 26 + 10, xx = x + Math.sin(k * 0.9) * 6;
          svg("use", { href: "#leaf", fill: R() < 0.5 ? "#0f2f22" : "#16402e", transform: `translate(${xx.toFixed(1)} ${y.toFixed(1)}) rotate(${k % 2 ? 60 : 120}) scale(${(0.8 + R() * 0.5).toFixed(2)})` }, v);
        }
        if (R() < 0.45) {
          const y = top + len;
          const b = svg("g", { class: "vine-bloom", transform: `translate(${x + 4} ${y})` }, v);
          svg("circle", { r: 16, fill: "url(#gGlowLav)" }, b);
          svg("circle", { r: 3, fill: "#e6dcff" }, b);
        }
      }
    });
    // frames use the world's <defs> (leaf, glows)
  }

  function seedScreenPos() {
    const r = seedEl.querySelector(".seed-core").getBoundingClientRect();
    return [r.left + r.width / 2, r.top + r.height / 2];
  }
  function svgToScreen(x, y) {
    const ref = layers.growth;
    const pt = ref.createSVGPoint(); pt.x = x; pt.y = y;
    const p = pt.matrixTransform(ref.getScreenCTM());
    return [p.x, p.y];
  }
  function setSeed(y, s, o) { seedEl.setAttribute("transform", `translate(${GX} ${y.toFixed(2)}) scale(${s.toFixed(3)})`); if (o !== undefined) seedEl.style.opacity = o; }

  /* ---------- the awakening sequence ---------- */
  async function awaken() {
    if (phase !== "sleeping") return;
    phase = "awakening";
    if (musicOpt.checked) EG.Music.play();
    body.classList.add("awakening");
    worldEl.classList.add("seed-lit");
    const [sx, sy] = seedScreenPos();
    fx.burst(sx, sy, 26);

    if (!(await wait(900))) return;
    // the seed gently rises; the pedestal sinks into the moss; the camera follows down to the earth
    worldEl.classList.add("ped-sink");
    const y0 = GY - 128;
    const rise = tween(1500, (p) => setSeed(y0 - 70 * p, 1 + 0.35 * p), ease.out);
    camera.to(CAM.soil, 3000, ease.inOut);
    await rise;
    if (!(await wait(250))) return;
    await tween(1300, (p) => setSeed(y0 - 70 + (GY + 2 - (y0 - 70)) * p, 1.35 - 0.7 * p), ease.in);
    if (phase !== "awakening") return;
    // the earth opens with a magical glow
    worldEl.classList.add("earth-open");
    seedEl.style.opacity = 0;
    fx.burst(...svgToScreen(GX, GY), 40);
    if (!(await wait(700))) return;
    // roots spread, plants emerge, flowers bloom
    worldEl.classList.add("roots");
    camera.to(CAM.roots, 2800, ease.inOut);
    if (!(await wait(1500))) return;
    worldEl.classList.add("bloom");
    fx.setCount(34);
    if (!(await wait(1000))) return;
    // the camera rises to make room, then the ancient tree awakens in front of it
    camera.to(CAM.tree, 3600, ease.inOut);
    if (!(await wait(2300))) return;
    worldEl.classList.add("tree-grow");
    if (!(await wait(5600))) return;
    worldEl.classList.add("tree-lit");
    fx.setCount(60);
    // let the guest take in the illuminated tree before the invitation appears
    if (!(await wait(2800))) return;
    showInvite(true);
  }

  function showInvite(fromIntro) {
    phase = fromIntro ? "invite" : phase;
    invite.classList.remove("closing");
    invite.hidden = false;
    invite.classList.toggle("reopened", !fromIntro);
    requestAnimationFrame(() => requestAnimationFrame(() => invite.classList.add("open")));
    document.getElementById("enter-garden").textContent = fromIntro ? "Enter the Garden" : "Return to the Garden";
    setTimeout(() => document.getElementById("enter-garden").focus({ preventScroll: true }), 1200);
  }
  function hideInvite() {
    invite.classList.add("closing");
    setTimeout(() => {
      if (!invite.classList.contains("closing")) return;
      invite.classList.remove("open", "closing");
      invite.hidden = true;
    }, 650);
  }

  async function enterGarden() {
    if (phase === "garden") { hideInvite(); return; }
    hideInvite();
    phase = "garden";
    worldEl.classList.add("alive");
    body.classList.remove("awakening", "intro");
    body.classList.add("garden");
    await camera.to(CAM.garden, 3400, ease.inOut);
    gardenUi.setAttribute("aria-hidden", "false");
    body.classList.add("garden-ready");
  }

  function skip() {
    EG.cancelWaits();
    EG.finishAllTweens();
    worldEl.classList.add("instant");
    STATES.concat(["ped-sink"]).forEach((c) => worldEl.classList.add(c));
    seedEl.style.opacity = 0;
    camera.set(CAM.garden);
    invite.classList.remove("open"); invite.hidden = true;
    fx.setCount(60);
    phase = "garden";
    body.classList.remove("awakening", "intro");
    body.classList.add("garden", "garden-ready");
    gardenUi.setAttribute("aria-hidden", "false");
    setTimeout(() => worldEl.classList.remove("instant"), 60);
  }

  function replay() {
    EG.cancelWaits();
    EG.finishAllTweens();
    window.scrollTo({ top: 0, behavior: "instant" in window ? "instant" : "auto" });
    worldEl.classList.add("instant");
    STATES.concat(["ped-sink"]).forEach((c) => worldEl.classList.remove(c));
    invite.classList.remove("open"); invite.hidden = true;
    body.classList.remove("garden", "garden-ready", "awakening");
    body.classList.add("intro");
    gardenUi.setAttribute("aria-hidden", "true");
    camera.set(CAM.sleeping);
    setSeed(GY - 128, 1, 1);
    fx.setCount(10);
    phase = "sleeping";
    setTimeout(() => { worldEl.classList.remove("instant"); document.getElementById("seed-btn").focus({ preventScroll: true }); }, 60);
  }

  /* ---------- drag to wander the garden ---------- */
  function enablePan() {
    let down = null, moved = 0;
    worldEl.addEventListener("pointerdown", (e) => { if (phase !== "garden") return; down = e.clientX; moved = 0; });
    window.addEventListener("pointermove", (e) => {
      if (down === null) return;
      const dx = e.clientX - down; down = e.clientX; moved += Math.abs(dx);
      if (moved > 6) camera.panBy(dx);
    });
    window.addEventListener("pointerup", () => { down = null; });
    worldEl.addEventListener("click", (e) => {
      if (moved > 8) { e.stopPropagation(); e.preventDefault(); moved = 0; return; }
      const m = e.target.closest(".marker");
      if (m) activateMarker(m);
    }, true);
    worldEl.addEventListener("keydown", (e) => {
      const m = e.target.closest && e.target.closest(".marker");
      if (m && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); activateMarker(m); }
      if (e.target === seedEl && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); awaken(); }
    });
  }
  function activateMarker(m) {
    if (phase !== "garden") return;
    if (m.dataset.event) EG.Scenes.open(m.dataset.event);
    else document.getElementById("tree-of-time").scrollIntoView({ behavior: EG.reduceMotion ? "auto" : "smooth" });
  }

  function init() {
    const camEl = document.getElementById("camera");
    const built = EG.World.build(camEl);
    seedEl = built.seed; layers = built.layers;
    buildFrames();
    camera = new EG.World.Camera(worldEl, camEl);
    camera.set(CAM.sleeping);
    fx = new EG.ParticleField(document.getElementById("fx"), { count: 10 });
    fx.start();
    seedEl.addEventListener("click", (e) => { if (phase === "sleeping") { e.stopPropagation(); awaken(); } });
    document.getElementById("seed-btn").addEventListener("click", awaken);
    document.getElementById("enter-garden").addEventListener("click", enterGarden);
    document.getElementById("open-invite").addEventListener("click", () => showInvite(false));
    document.getElementById("replay").addEventListener("click", replay);
    skipBtn.addEventListener("click", skip);
    enablePan();
    EG.Opening = { skip, replay, awaken, showInvite, camera, get phase() { return phase; } };
  }

  init();
})();
