/* Invitation cards. Each destination gets its own composition; they share the
   detail block (date, weekday, time, venue, dress code) and the actions. */
(function () {
  const EG = window.EG;
  const W = window.WEDDING;

  // Pointed (ogee) Mughal-garden arch crown. Width-responsive: the body below continues its lines.
  function archCrown(o) {
    const opt = Object.assign({ fill: "#f7f0e2", line: "url(#cg)", vines: false, cls: "" }, o);
    const id = "cr" + Math.random().toString(36).slice(2, 7);
    const ln = `url(#${id}g)`;
    let vines = "";
    if (opt.vines) {
      // leaves following the outer edge, drawn in sequence
      const pts = [[14, 110], [30, 84], [58, 66], [92, 54], [126, 44], [156, 32], [178, 18], [194, 2]];
      pts.forEach(([x, y], i) => {
        [[x, y], [400 - x, y]].forEach(([px, py], side) => {
          const rot = side ? 180 + 20 - i * 6 : -20 + i * 6;
          vines += `<path class="cv-leaf" style="--i:${i}" d="M0 0 C5 -6 12 -6 17 0 C12 6 5 6 0 0Z" transform="translate(${px} ${py}) rotate(${side ? -rot : rot - 40})"/>`;
        });
      });
    }
    return `
<svg class="arch-crown ${opt.cls}" viewBox="0 -34 400 184" preserveAspectRatio="xMidYMax meet" aria-hidden="true">
  <defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#b8893d"/><stop offset=".3" stop-color="#f4dc9a"/><stop offset=".55" stop-color="#c79a4b"/><stop offset=".8" stop-color="#f7e3ad"/><stop offset="1" stop-color="#a87a32"/>
  </linearGradient></defs>
  <path class="crown-fill" d="M0 150 L0 120 C0 70 120 62 170 32 C186 22 195 10 200 0 C205 10 214 22 230 32 C280 62 400 70 400 120 L400 150Z" fill="${opt.fill}"/>
  <path class="crown-line l1" pathLength="1" d="M10 150 L10 122 C10 79 124 71 174 41 C188 33 196 22 200 13 C204 22 212 33 226 41 C276 71 390 79 390 122 L390 150" fill="none" stroke="${ln}" stroke-width="1.6"/>
  <path class="crown-line l2" pathLength="1" d="M18 150 L18 124 C18 87 128 79 178 50 C190 43 197 34 200 27 C203 34 210 43 222 50 C272 79 382 87 382 124 L382 150" fill="none" stroke="${ln}" stroke-width=".8"/>
  <g class="finial" fill="${ln}">
    <path d="M200 -32 C205 -24 205 -16 200 -8 C195 -16 195 -24 200 -32Z"/>
    <path d="M200 -8 C192 -12 186 -18 183 -25 C191 -24 197 -18 200 -8Z"/>
    <path d="M200 -8 C208 -12 214 -18 217 -25 C209 -24 203 -18 200 -8Z"/>
    <circle cx="200" cy="-3" r="2.4"/>
  </g>
  <g class="crown-vines" fill="#5c8f6e">${vines}</g>
</svg>`;
  }

  function cornerSvg(cls) {
    return `<svg class="corner ${cls}" viewBox="0 0 80 80" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1">
      <path d="M4 76 L4 40 C4 20 20 4 40 4 L76 4"/><path d="M10 76 L10 44 C10 26 26 10 44 10 L76 10" stroke-opacity=".6"/>
      <path d="M4 40 C18 40 26 32 26 18 C34 26 34 36 26 44 C20 50 10 48 4 40Z" fill="currentColor" fill-opacity=".25"/></g>
      <circle cx="26" cy="26" r="3" fill="currentColor"/></svg>`;
  }

  function details(ev) {
    const isCountdown = ev.id === W.countdownEventId;
    return `
      <dl class="ev-details">
        <div class="ev-row ev-date"><dt>Date</dt><dd><span class="wd">${EG.weekday(ev)}</span> ${EG.longDate(ev)}</dd></div>
        <div class="ev-row"><dt>Time</dt><dd>${EG.timeLabel(ev)} <small>PKT</small></dd></div>
        <div class="ev-row"><dt>Venue</dt><dd>${ev.venue}<small class="fictional">Fictional demo venue</small></dd></div>
        <div class="ev-row"><dt>Dress code</dt><dd>${ev.dressCode}</dd></div>
      </dl>
      ${isCountdown ? `<div class="mini-countdown" data-mini-countdown></div>` : ""}
      <div class="ev-actions">
        <div class="cal-wrap">
          <button type="button" class="gold-btn small" data-cal-toggle aria-expanded="false">
            <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="2" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M4 10h16M9 3v4M15 3v4" stroke="currentColor" stroke-width="1.5"/></svg>
            Add to Calendar
          </button>
          <div class="cal-menu" hidden>
            <a href="${EG.googleCalendarUrl(ev)}" target="_blank" rel="noopener">Google Calendar</a>
            <button type="button" data-ics="${ev.id}">Apple / Outlook (.ics)</button>
          </div>
        </div>
        ${ev.mapUrl
          ? `<a class="ghost-btn small" href="${ev.mapUrl}" target="_blank" rel="noopener">Directions</a>`
          : `<button type="button" class="ghost-btn small" data-map-pending>
               <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-6-6.2-6-11a6 6 0 1 1 12 0c0 4.8-6 11-6 11z" fill="none" stroke="currentColor" stroke-width="1.5"/><circle cx="12" cy="10" r="2.2" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>
               Directions</button>`}
      </div>`;
  }

  // Baraat: a layered jharokha card rising from the stage.
  function jharokha(ev) {
    const el = document.createElement("article");
    el.className = "card card-jharokha";
    el.setAttribute("aria-label", `${ev.name} invitation`);
    el.innerHTML = `
      <div class="layer-back" aria-hidden="true"></div>
      <div class="layer-paper">
        ${archCrown({ fill: "#f8f1e3" })}
        <div class="card-body">
          <div class="vellum">
            ${EG.monogram({ size: 86, cls: "card-mono", dark: true })}
            <p class="ev-kicker">Destination ${String(ev.order).padStart(2, "0")} · The ${ev.name}</p>
          </div>
          <h3 class="ev-title">${ev.place}</h3>
          <p class="ev-families"><span>${W.families.groom}</span><i>&amp;</i><span>${W.families.bride}</span></p>
          <p class="ev-message">${ev.message}</p>
          <div class="ev-names"><span>${W.couple.groom.full}</span><i>weds</i><span>${W.couple.bride.full}</span></div>
          ${details(ev)}
          ${cornerSvg("bl")}${cornerSvg("br")}
        </div>
      </div>`;
    return el;
  }

  // Concept destinations (next phase): an elegant folio card in the event palette.
  function folio(ev) {
    const el = document.createElement("article");
    el.className = "card card-folio";
    el.style.setProperty("--c1", ev.palette[0]); el.style.setProperty("--c2", ev.palette[1]);
    el.style.setProperty("--c3", ev.palette[2]); el.style.setProperty("--c4", ev.palette[3]);
    el.innerHTML = `
      <div class="folio-band" aria-hidden="true"></div>
      <div class="card-body">
        ${cornerSvg("tl")}${cornerSvg("tr")}
        <p class="ev-kicker">Destination ${String(ev.order).padStart(2, "0")} · The ${ev.name}</p>
        <h3 class="ev-title">${ev.place}</h3>
        <p class="ev-message">${ev.message}</p>
        ${details(ev)}
        <p class="phase-note">The illustrated ${ev.name} scene is being cultivated for the next phase of this preview.</p>
      </div>`;
    return el;
  }

  function wire(root) {
    root.addEventListener("click", (e) => {
      const t = e.target.closest("[data-cal-toggle],[data-ics],[data-map-pending]");
      if (!t) return;
      if (t.hasAttribute("data-cal-toggle")) {
        const menu = t.parentElement.querySelector(".cal-menu");
        menu.hidden = !menu.hidden; t.setAttribute("aria-expanded", String(!menu.hidden));
      } else if (t.dataset.ics) {
        EG.downloadIcs(W.events.find((x) => x.id === t.dataset.ics));
      } else {
        EG.toast("Directions will be added once the real venue is confirmed.");
      }
    });
  }

  EG.Cards = { jharokha, folio, archCrown, wire };
})();
