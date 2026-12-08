// Live-site smoke test. Results are written as GitHub annotations (::notice / ::error).
import { chromium, devices } from "playwright";
import fs from "fs";
const URL = process.env.SITE_URL || "https://tinytruthsai-sudo.github.io/enchanted-garden-wedding/";
fs.mkdirSync("shots", { recursive: true });
let failures = 0;
const ok = (m) => console.log(`::notice::${m}`);
const bad = (m) => { failures++; console.log(`::error::${m}`); };
const check = (cond, m) => (cond ? ok("PASS " + m) : bad("FAIL " + m));

const browser = await chromium.launch({ args: ["--autoplay-policy=no-user-gesture-required"] });
const profiles = [
  ["desktop-1440", { viewport: { width: 1440, height: 900 } }],
  ["mobile-iphone", { ...devices["iPhone 13"] }],
  ["mobile-android", { ...devices["Pixel 7"] }],
  ["tablet-768", { viewport: { width: 768, height: 1024 }, hasTouch: true }],
];
for (const [name, opts] of profiles) {
  const ctx = await browser.newContext(opts);
  const p = await ctx.newPage();
  const errs = [], badReq = [];
  p.on("pageerror", (e) => errs.push(e.message));
  p.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
  p.on("response", (r) => { if (r.status() >= 400) badReq.push(`${r.status()} ${r.url()}`); });
  p.on("requestfailed", (r) => { if (!/\.mp3/.test(r.url())) badReq.push(`failed ${r.url()}`); });
  const T = (m) => `[${name}] ${m}`;
  await p.goto(URL, { waitUntil: "networkidle" });
  await p.waitForTimeout(1500);
  await p.screenshot({ path: `shots/${name}-1-sleeping.png` });

  // full awakening (only the first two profiles; the rest use Skip)
  if (name === "desktop-1440" || name === "mobile-iphone") {
    await p.click("#seed-btn");
    const seen = new Set();
    const t0 = Date.now();
    while (Date.now() - t0 < 32000) {
      (await p.evaluate(() => document.getElementById("world").className)).split(/\s+/).forEach((c) => seen.add(c));
      if (await p.evaluate(() => { const i = document.getElementById("invite"); return i && !i.hidden && getComputedStyle(i).opacity > 0.9; })) break;
      await p.waitForTimeout(250);
    }
    const stages = ["seed-lit", "earth-open", "roots", "bloom", "tree-grow", "tree-lit"];
    check(stages.every((s) => seen.has(s)), T(`seed awakening ran all stages (${stages.filter((s) => seen.has(s)).join(", ")})`));
    await p.waitForTimeout(1500);
    await p.screenshot({ path: `shots/${name}-2-invitation.png` });
    // invitation mini countdown vs real time
    const mini = await p.evaluate(() => [...document.querySelectorAll("#invite [data-mini-countdown] *")].map((n) => n.textContent).join(" "));
    const days = Math.floor((Date.parse("2027-04-17T19:00:00+05:00") - Date.now()) / 864e5);
    check(mini.includes(String(days)), T(`invitation countdown shows ${days} days`));
    await p.click("#enter-garden");
  } else {
    await p.click("#skip-intro");
    await p.waitForTimeout(3500);
  }
  const ready = await p.waitForFunction(() => document.body.classList.contains("garden-ready"), null, { timeout: 15000 }).then(() => true, () => false);
  await p.waitForTimeout(1500);
  check(ready, T("garden map is open"));
  const markers = await p.evaluate(() => document.querySelectorAll(".marker[data-event]").length);
  check(markers >= 7, T(`garden map has ${markers} destination lights`));
  await p.screenshot({ path: `shots/${name}-3-garden.png` });

  // open Baraat from its light on the map
  await p.click('.marker[data-event="baraat"]', { force: true });
  await p.waitForTimeout(8000);
  const scene = await p.evaluate(() => ({ open: !document.getElementById("scene").hidden, hash: location.hash, title: document.getElementById("scene-title")?.textContent || "" }));
  check(scene.open && scene.hash === "#baraat", T(`Baraat scene opens (${scene.title.trim().slice(0, 40)})`));
  await p.screenshot({ path: `shots/${name}-4-baraat.png` });
  // calendar link + map behaviour on the card
  const card = await p.evaluate(() => ({ gcal: !!document.querySelector('#scene-card a[href*="calendar.google.com"]'), btns: [...document.querySelectorAll("#scene-card button, #scene-card a")].map((b) => b.textContent.trim()).filter(Boolean) }));
  check(card.btns.length > 0, T(`Baraat card actions: ${card.btns.join(" | ")}`));
  await p.click("#scene-back");
  await p.waitForTimeout(1200);
  check(await p.evaluate(() => document.getElementById("scene").hidden), T("back to the garden closes the scene"));

  // Tree of Time countdown
  await p.evaluate(() => document.getElementById("tree-of-time").scrollIntoView());
  await p.waitForTimeout(2000);
  const cd = await p.evaluate(() => document.querySelector("#tree-of-time .tot-grid").innerText.replace(/\s+/g, " ").trim());
  ok(T(`Tree of Time shows ${cd}`));
  await p.screenshot({ path: `shots/${name}-5-tree-of-time.png` });

  // music: the exact file, served correctly, and the button plays it
  const mus = await p.evaluate(async () => { const a = document.getElementById("music"); const r = await fetch(a.getAttribute("src") || a.querySelector("source")?.src || window.WEDDING.music.src); return { status: r.status, type: r.headers.get("content-type"), size: (await r.arrayBuffer()).byteLength }; });
  check([200, 206].includes(mus.status) && /audio\/(mpeg|mp3)/.test(mus.type) && mus.size === 3840768, T(`music file served (${mus.status}, ${mus.type}, ${mus.size} bytes)`));
  await p.evaluate(() => window.scrollTo(0, 0));
  const before = await p.evaluate(() => !document.getElementById("music").paused);
  await p.click("#music-btn");
  await p.waitForTimeout(2500);
  const after = await p.evaluate(() => { const a = document.getElementById("music"); return { paused: a.paused, t: a.currentTime }; });
  if (before) check(after.paused, T(`music was playing (opted in at the seed) and the button pauses it`));
  else check(!after.paused && after.t > 0.5, T(`music plays from the button (t=${after.t.toFixed(1)}s)`));
  const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  check(overflow <= 0, T(`no sideways scrolling (${overflow}px)`));
  check(errs.length === 0, T(`no console errors${errs.length ? ": " + errs.slice(0, 3).join(" / ") : ""}`));
  check(badReq.length === 0, T(`all assets load${badReq.length ? ": " + badReq.slice(0, 4).join(" / ") : ""}`));
  await ctx.close();
}
await browser.close();
console.log(failures ? `${failures} check(s) failed` : "all checks passed");
process.exit(failures ? 1 : 0);
