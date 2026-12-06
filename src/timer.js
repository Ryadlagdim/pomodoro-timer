/* Pomodoro state machine. Pure logic with an injectable clock so it is fully unit-testable. */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.Pomodoro = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  const DEFAULTS = { work: 25, shortBreak: 5, longBreak: 15, longEvery: 4 }; // minutes

  function validate(cfg) {
    for (const k of ["work", "shortBreak", "longBreak", "longEvery"]) {
      if (!Number.isInteger(cfg[k]) || cfg[k] < 1 || cfg[k] > 180) throw new RangeError(`${k} must be a whole number between 1 and 180`);
    }
    return cfg;
  }

  class Pomodoro {
    constructor(config = {}, now = Date.now) {
      this.config = validate({ ...DEFAULTS, ...config });
      this.now = now;
      this.mode = "work";
      this.completedWork = 0;
      this.running = false;
      this.remainingMs = this.config.work * 60000;
      this.endsAt = null;
    }
    modeMs(mode) { return { work: this.config.work, shortBreak: this.config.shortBreak, longBreak: this.config.longBreak }[mode] * 60000; }
    start() { if (this.running) return; this.running = true; this.endsAt = this.now() + this.remainingMs; }
    pause() { if (!this.running) return; this.remainingMs = Math.max(0, this.endsAt - this.now()); this.running = false; this.endsAt = null; }
    reset() { this.running = false; this.endsAt = null; this.remainingMs = this.modeMs(this.mode); }
    /** Returns remaining ms; moves to the next mode automatically when time is up. Returns a finished event or null. */
    tick() {
      if (!this.running) return null;
      const left = this.endsAt - this.now();
      if (left > 0) { this.remainingMs = left; return null; }
      const finished = this.mode;
      if (finished === "work") {
        this.completedWork++;
        this.mode = this.completedWork % this.config.longEvery === 0 ? "longBreak" : "shortBreak";
      } else this.mode = "work";
      this.remainingMs = this.modeMs(this.mode); this.running = false; this.endsAt = null;
      return { finished, next: this.mode };
    }
    skip() { this.running = false; this.endsAt = null; this.endsAtForce(); }
    endsAtForce() {
      if (this.mode === "work") { this.mode = "shortBreak"; } else { this.mode = "work"; }
      this.remainingMs = this.modeMs(this.mode);
    }
    secondsLeft() { return Math.ceil((this.running ? Math.max(0, this.endsAt - this.now()) : this.remainingMs) / 1000); }
  }

  function format(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }
  return { Pomodoro, format, DEFAULTS };
});
