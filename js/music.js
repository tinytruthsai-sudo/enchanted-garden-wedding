/* Music: the couple's supplied track. Never plays before the guest interacts. */
(function () {
  const W = window.WEDDING;
  const audio = document.getElementById("music");
  const btn = document.getElementById("music-btn");
  let fadeRaf = 0, loaded = false;

  function ensureSrc() { if (!loaded) { audio.src = W.music.src; loaded = true; } }
  function setUi(playing) {
    btn.setAttribute("aria-pressed", String(playing));
    btn.setAttribute("aria-label", playing ? "Pause music" : "Play music");
    btn.classList.toggle("playing", playing);
  }
  function fade(to, ms, done) {
    cancelAnimationFrame(fadeRaf);
    const from = audio.volume, t0 = performance.now();
    (function step(now) {
      const p = Math.min(1, (now - t0) / ms);
      try { audio.volume = from + (to - from) * p; } catch (e) { /* iOS ignores volume */ }
      if (p < 1) fadeRaf = requestAnimationFrame(step); else if (done) done();
    })(t0);
  }

  const Music = {
    play() {
      ensureSrc();
      try { audio.volume = 0; } catch (e) {}
      const p = audio.play();
      setUi(true);
      if (p && p.catch) p.catch(() => { setUi(false); });
      fade(0.8, 2200);
    },
    pause() { fade(0, 500, () => audio.pause()); setUi(false); },
    toggle() { if (audio.paused || btn.getAttribute("aria-pressed") === "false") this.play(); else this.pause(); },
    get playing() { return !audio.paused; }
  };
  btn.addEventListener("click", () => Music.toggle());
  audio.addEventListener("pause", () => setUi(false));
  audio.addEventListener("play", () => setUi(true));
  audio.addEventListener("error", () => { setUi(false); window.EG.toast && window.EG.toast("The music could not be loaded."); });

  // Pause when the invitation is hidden (switching apps on mobile), resume on return if it was playing.
  let resumeOnShow = false;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { resumeOnShow = !audio.paused; if (resumeOnShow) audio.pause(); }
    else if (resumeOnShow) { audio.play().catch(() => {}); }
  });

  window.EG.Music = Music;
})();
