# Pomodoro Timer

**Live demo:** [https://ryadlagdim.github.io/pomodoro-timer/](https://ryadlagdim.github.io/pomodoro-timer/)

A focus timer that follows the Pomodoro technique: work sessions, short breaks and a long break after every fourth session. The timer logic is a pure state machine with an injectable clock, so it is fully unit tested.

## Screenshots

![Timer running](screenshots/app.png)

Responsive from 375px phones to wide desktops:

<img src="screenshots/mobile.png" alt="Mobile view" width="260">

_Screenshots are real captures of the running project._

## Features

- Focus, short break and long break modes, with configurable lengths
- Automatic switch to the next mode, long break every 4th session
- Pause, resume, reset and skip
- Sessions completed today, stored in `localStorage`
- Time in the browser tab title, sound at the end of each session
- Validates settings (whole minutes, 1 to 180)

## Requirements

Node.js 16+ (only for the tests)

## Run

Open `index.html` in a browser.

## Tests

```bash
node tests/timer.test.js   # or: npm test
```

9 tests driven by a fake clock: countdown, pause, mode changes, long break, reset, skip, validation.

## Project structure

```
index.html
styles.css
src/timer.js   # state machine (UMD)
src/app.js
tests/timer.test.js
```

## License

MIT
