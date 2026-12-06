const assert = require("assert");
const { Pomodoro, format } = require("../src/timer");
let passed = 0;
function test(name, fn) { fn(); passed++; console.log("ok - " + name); }
function clock() { let t = 0; const f = () => t; f.advance = (ms) => { t += ms; }; return f; }

test("format mm:ss", () => { assert.strictEqual(format(1500), "25:00"); assert.strictEqual(format(61), "01:01"); assert.strictEqual(format(-5), "00:00"); });
test("starts in work mode with 25 minutes", () => { const p = new Pomodoro(); assert.strictEqual(p.mode, "work"); assert.strictEqual(p.secondsLeft(), 1500); });
test("counts down while running and pauses exactly", () => {
  const c = clock(), p = new Pomodoro({}, c);
  p.start(); c.advance(60000); p.tick(); assert.strictEqual(p.secondsLeft(), 1440);
  p.pause(); c.advance(600000); assert.strictEqual(p.secondsLeft(), 1440);
  p.start(); c.advance(1000); assert.strictEqual(p.secondsLeft(), 1439);
});
test("work finishes into a short break, then back to work", () => {
  const c = clock(), p = new Pomodoro({ work: 1, shortBreak: 1 }, c);
  p.start(); c.advance(60001);
  assert.deepStrictEqual(p.tick(), { finished: "work", next: "shortBreak" });
  assert.strictEqual(p.completedWork, 1); assert.strictEqual(p.running, false);
  p.start(); c.advance(60001);
  assert.deepStrictEqual(p.tick(), { finished: "shortBreak", next: "work" });
});
test("every 4th session earns a long break", () => {
  const c = clock(), p = new Pomodoro({ work: 1, shortBreak: 1, longBreak: 2 }, c);
  let last;
  for (let i = 0; i < 4; i++) { p.start(); c.advance(60001); last = p.tick(); if (i < 3) { p.start(); c.advance(60001); p.tick(); } }
  assert.strictEqual(last.next, "longBreak"); assert.strictEqual(p.secondsLeft(), 120);
});
test("reset restores the current mode length", () => {
  const c = clock(), p = new Pomodoro({}, c); p.start(); c.advance(5000); p.tick(); p.reset();
  assert.strictEqual(p.secondsLeft(), 1500); assert.strictEqual(p.running, false);
});
test("skip switches mode without counting a session", () => {
  const p = new Pomodoro(); p.skip(); assert.strictEqual(p.mode, "shortBreak"); assert.strictEqual(p.completedWork, 0);
  p.skip(); assert.strictEqual(p.mode, "work");
});
test("invalid settings are rejected", () => {
  assert.throws(() => new Pomodoro({ work: 0 }), /between 1 and 180/);
  assert.throws(() => new Pomodoro({ shortBreak: 2.5 }), RangeError);
  assert.throws(() => new Pomodoro({ longBreak: 999 }), RangeError);
});
test("tick while paused does nothing", () => { const p = new Pomodoro(); assert.strictEqual(p.tick(), null); });
console.log(`${passed} tests passed`);
