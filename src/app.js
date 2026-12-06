(function () {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const KEY = "pomodoro.stats.v1";
  const LABELS = { work: "Focus", shortBreak: "Short break", longBreak: "Long break" };
  let timer = new Pomodoro.Pomodoro();
  let stats = { days: {} };
  try { stats = JSON.parse(localStorage.getItem(KEY)) || stats; } catch (e) { /* ignore corrupted or unavailable storage */ }
  const today = () => new Date().toISOString().slice(0, 10);
  function saveStat() {
    stats.days[today()] = (stats.days[today()] || 0) + 1;
    try { localStorage.setItem(KEY, JSON.stringify(stats)); } catch (e) { /* storage full or disabled */ }
  }
  function render() {
    const left = timer.secondsLeft();
    $("time").textContent = Pomodoro.format(left);
    $("mode").textContent = LABELS[timer.mode];
    $("toggle").textContent = timer.running ? "Pause" : "Start";
    document.title = (timer.running ? Pomodoro.format(left) + " - " : "") + "Pomodoro";
    document.body.dataset.mode = timer.mode;
    const total = timer.modeMs(timer.mode) / 1000;
    $("ring").style.setProperty("--p", String(Math.round(((total - left) / total) * 100)));
    $("today").textContent = String(stats.days[today()] || 0);
    $("cycle").textContent = `${timer.completedWork % timer.config.longEvery}/${timer.config.longEvery} until long break`;
  }
  setInterval(() => { const ev = timer.tick(); if (ev) { if (ev.finished === "work") saveStat(); beep(); } render(); }, 250);
  function beep() {
    try { const c = new (window.AudioContext || window.webkitAudioContext)(); const o = c.createOscillator(); o.connect(c.destination); o.frequency.value = 880; o.start(); o.stop(c.currentTime + 0.25); } catch (e) { /* audio not available */ }
  }
  $("toggle").addEventListener("click", () => { timer.running ? timer.pause() : timer.start(); render(); });
  $("reset").addEventListener("click", () => { timer.reset(); render(); });
  $("skip").addEventListener("click", () => { timer.skip(); render(); });
  $("settings").addEventListener("submit", (e) => {
    e.preventDefault();
    const cfg = { work: Number($("work").value), shortBreak: Number($("short").value), longBreak: Number($("long").value) };
    try { timer = new Pomodoro.Pomodoro(cfg); $("error").textContent = ""; } catch (err) { $("error").textContent = err.message; }
    render();
  });
  render();
})();
