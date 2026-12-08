/* Wiring: fills the invitation from config, builds the lantern path, starts the countdown. */
(function () {
  const EG = window.EG;
  const W = window.WEDDING;

  // toast
  const toastEl = document.getElementById("toast");
  let toastT = 0;
  EG.toast = (msg) => { toastEl.textContent = msg; toastEl.classList.add("show"); clearTimeout(toastT); toastT = setTimeout(() => toastEl.classList.remove("show"), 3200); };

  // invitation panel
  const inv = document.getElementById("invite");
  inv.querySelector("[data-monogram]").innerHTML = EG.monogram({ size: 104, cls: "invite-mono" });
  inv.querySelector("[data-groom]").textContent = W.couple.groom.full;
  inv.querySelector("[data-bride]").textContent = W.couple.bride.full;
  inv.querySelector("[data-month]").textContent = W.monthLabel;
  inv.querySelector("[data-location]").textContent = W.location;
  const frame = inv.querySelector(".arch-frame");
  frame.insertAdjacentHTML("afterend", EG.Cards.archCrown({ fill: "rgba(10,24,20,.78)", vines: true, cls: "invite-crown" }));
  frame.remove();

  // lantern path list (accessible route to every destination)
  const list = document.getElementById("path-list");
  W.events.slice().sort((a, b) => a.order - b.order).forEach((ev) => {
    const li = document.createElement("li");
    li.style.setProperty("--c1", ev.palette[0]); li.style.setProperty("--c2", ev.palette[1]); li.style.setProperty("--c3", ev.palette[2]);
    li.innerHTML = `<button type="button" class="path-stop${ev.id === "baraat" ? " grand" : ""}" data-event="${ev.id}">
        <span class="ps-lantern" aria-hidden="true"><i></i></span>
        <span class="ps-text">
          <span class="ps-num">${String(ev.order).padStart(2, "0")} · ${ev.name}</span>
          <span class="ps-place">${ev.place}</span>
          <span class="ps-when">${EG.weekday(ev)}, ${EG.longDate(ev)} · ${EG.timeLabel(ev)}</span>
        </span>
        <span class="ps-go" aria-hidden="true">Visit</span>
      </button>`;
    list.appendChild(li);
  });
  list.addEventListener("click", (e) => { const b = e.target.closest("[data-event]"); if (b) EG.Scenes.open(b.dataset.event); });

  document.querySelector("[data-music-credit]").textContent = W.music.credit;

  // start the opening text only once the invitation fonts are ready (no flash of fallback fonts)
  const ready = () => document.body.classList.remove("loading");
  if (document.fonts && document.fonts.ready) Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]).then(ready); else ready();

  // the garden hint fades once the guest has had time to read it, or starts exploring
  const hintDone = () => document.body.classList.add("hint-done");
  new MutationObserver(() => { if (document.body.classList.contains("garden-ready")) setTimeout(hintDone, 9000); })
    .observe(document.body, { attributes: true, attributeFilter: ["class"] });
  document.getElementById("world").addEventListener("pointerdown", () => { if (document.body.classList.contains("garden-ready")) setTimeout(hintDone, 1500); });

  // invitation reveal mini countdown + Tree of Time
  EG.Countdown.start();

  // deep link to a destination, e.g. …/#baraat
  const hash = location.hash.slice(1);
  if (W.events.some((e) => e.id === hash)) { EG.Opening.skip(); EG.Scenes.open(hash); }
  // a link to another destination typed or shared while the page is open
  window.addEventListener("hashchange", () => {
    const id = location.hash.slice(1);
    if (!W.events.some((e) => e.id === id)) return;
    if (!document.body.classList.contains("garden-ready")) EG.Opening.skip();
    EG.Scenes.open(id);
  });

  // touch hint only on touch devices
  if (!window.matchMedia("(pointer: coarse)").matches) document.querySelectorAll(".only-touch").forEach((n) => n.remove());
})();
document.querySelector(".skip-link").addEventListener("click", (e) => {
  if (window.EG.Opening.phase !== "garden") { e.preventDefault(); window.EG.Opening.skip(); setTimeout(() => document.getElementById("tree-of-time").scrollIntoView(), 80); }
});
