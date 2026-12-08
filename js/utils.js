/* Shared helpers: SVG building, seeded randomness, tweening, dates, calendar. */
(function () {
  const NS = "http://www.w3.org/2000/svg";
  const W = window.WEDDING;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function svg(tag, attrs, parent) {
    const el = document.createElementNS(NS, tag);
    if (attrs) for (const k in attrs) el.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(el);
    return el;
  }

  // Deterministic random so the garden grows the same way for every guest.
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const ease = {
    inOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    out: (t) => 1 - Math.pow(1 - t, 3),
    in: (t) => t * t * t,
    sine: (t) => -(Math.cos(Math.PI * t) - 1) / 2
  };

  // Promise-based tween; cancelled tweens resolve immediately at the end state.
  const activeTweens = new Set();
  function tween(duration, fn, easing) {
    const e = easing || ease.inOut;
    if (reduceMotion) duration = Math.min(duration, 200);
    return new Promise((resolve) => {
      const start = performance.now();
      const t = { done: false, finish: () => { if (!t.done) { t.done = true; fn(1); activeTweens.delete(t); resolve(); } } };
      activeTweens.add(t);
      function frame(now) {
        if (t.done) return;
        const p = Math.min(1, (now - start) / duration);
        fn(e(p));
        if (p < 1) requestAnimationFrame(frame); else t.finish();
      }
      requestAnimationFrame(frame);
    });
  }
  function finishAllTweens() { [...activeTweens].forEach((t) => t.finish()); }

  let skipToken = 0;
  function wait(ms) {
    const token = skipToken;
    if (reduceMotion) ms = Math.min(ms, 120);
    return new Promise((res) => setTimeout(() => res(token === skipToken), ms));
  }
  function cancelWaits() { skipToken++; }
  function currentToken() { return skipToken; }

  /* ---------- dates ---------- */
  function eventDate(ev) { return new Date(`${ev.date}T${ev.time}:00${W.utcOffset}`); }
  function fmt(ev, opts) {
    return new Intl.DateTimeFormat("en-GB", Object.assign({ timeZone: W.timeZone }, opts)).format(eventDate(ev));
  }
  function weekday(ev) { return fmt(ev, { weekday: "long" }); }
  function longDate(ev) { return fmt(ev, { day: "numeric", month: "long", year: "numeric" }); }
  function timeLabel(ev) {
    return fmt(ev, { hour: "numeric", minute: "2-digit", hour12: true }).replace("am", "AM").replace("pm", "PM");
  }

  /* ---------- calendar ---------- */
  function icsStamp(d) { return d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, ""); }
  function calendarDetails(ev) {
    const start = eventDate(ev);
    const end = new Date(start.getTime() + ev.durationHours * 3600000);
    const title = `${ev.name} — ${W.couple.groom.first} & ${W.couple.bride.first}`;
    const desc = `${ev.message}\nDress code: ${ev.dressCode}\n${W.site.url}`;
    return { start, end, title, desc, location: ev.venue };
  }
  function googleCalendarUrl(ev) {
    const c = calendarDetails(ev);
    const p = new URLSearchParams({
      action: "TEMPLATE", text: c.title,
      dates: `${icsStamp(c.start)}/${icsStamp(c.end)}`,
      details: c.desc, location: c.location, ctz: W.timeZone
    });
    return `https://calendar.google.com/calendar/render?${p.toString()}`;
  }
  function downloadIcs(ev) {
    const c = calendarDetails(ev);
    const esc = (s) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
    const ics = [
      "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Enchanted Garden//Wedding//EN", "CALSCALE:GREGORIAN",
      "BEGIN:VEVENT",
      `UID:${ev.id}-${ev.date}@enchanted-garden`,
      `DTSTAMP:${icsStamp(new Date())}`,
      `DTSTART:${icsStamp(c.start)}`, `DTEND:${icsStamp(c.end)}`,
      `SUMMARY:${esc(c.title)}`, `DESCRIPTION:${esc(c.desc)}`, `LOCATION:${esc(c.location)}`,
      "END:VEVENT", "END:VCALENDAR"
    ].join("\r\n");
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${ev.id}-${W.couple.groom.first}-${W.couple.bride.first}.ics`.toLowerCase();
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }

  window.EG = window.EG || {};
  Object.assign(window.EG, {
    NS, svg, rng, ease, tween, wait, cancelWaits, currentToken, finishAllTweens, reduceMotion,
    eventDate, weekday, longDate, timeLabel, googleCalendarUrl, downloadIcs
  });
})();
