/* Destination scenes: each wedding function opens as its own corner of the garden. */
(function () {
  const EG = window.EG;
  const W = window.WEDDING;
  const el = document.getElementById("scene");
  const art = document.getElementById("scene-art");
  const cardSlot = document.getElementById("scene-card");
  const titleEl = document.getElementById("scene-title");
  const scroller = document.getElementById("scene-scroll");
  const fxCanvas = document.getElementById("scene-fx");
  let petals = null, current = null, lastFocus = null;

  function open(id) {
    const ev = W.events.find((e) => e.id === id);
    if (!ev) return;
    EG.cancelWaits();
    lastFocus = document.activeElement;
    current = ev;
    const built = !!EG.SceneArt[id];
    const A = EG.SceneArt[id] || EG.SceneArt.concept;
    el.hidden = false;
    el.className = `scene scene-${id}${built ? "" : " scene-concept"}`;
    document.body.classList.add("scene-open");
    art.innerHTML = ""; art.className = "scene-art"; cardSlot.innerHTML = ""; scroller.scrollTop = 0;
    const root = A.build(art, ev);
    titleEl.innerHTML = `<p class="scene-kicker">Destination ${String(ev.order).padStart(2, "0")} of 07</p>
      <h2>${ev.place}</h2><p class="scene-event">The ${ev.name}</p>`;
    const card = built ? EG.Cards.jharokha(ev) : EG.Cards.folio(ev);
    cardSlot.appendChild(card);
    if (petals) petals.stop();
    petals = new EG.ParticleField(fxCanvas, { type: "petal", count: 0, colors: A.petals || ev.palette });
    requestAnimationFrame(() => el.classList.add("visible"));
    history.replaceState(null, "", `#${id}`);
    el.querySelector("#scene-back").focus({ preventScroll: true });

    A.play(root).then((ok) => {
      if (ok === false || current !== ev) return;
      el.classList.add("card-in");
      if (A.petals) { petals.items = Array.from({ length: EG.reduceMotion ? 6 : 22 }, () => petals.spawn()); petals.start(); }
    });
    if (EG.reduceMotion) { root.classList.add("s-on", "s-path", "s-bloom", "s-canopy", "s-stage", "s-mono"); el.classList.add("card-in"); }
  }

  function close() {
    EG.cancelWaits();
    el.classList.remove("visible", "card-in");
    document.body.classList.remove("scene-open");
    if (petals) petals.stop();
    setTimeout(() => { if (current) return; el.hidden = true; art.innerHTML = ""; art.className = "scene-art"; cardSlot.innerHTML = ""; }, 480);
    history.replaceState(null, "", location.pathname + location.search);
    current = null;
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  }

  function step(dir) {
    if (!current) return;
    const list = W.events.slice().sort((a, b) => a.order - b.order);
    const i = list.findIndex((e) => e.id === current.id);
    open(list[(i + dir + list.length) % list.length].id);
  }

  document.getElementById("scene-back").addEventListener("click", close);
  document.getElementById("scene-prev").addEventListener("click", () => step(-1));
  document.getElementById("scene-next").addEventListener("click", () => step(1));
  document.addEventListener("keydown", (e) => {
    if (el.hidden) return;
    if (e.key === "Escape") close();
  });
  EG.Cards.wire(el);

  EG.Scenes = { open, close };
})();
