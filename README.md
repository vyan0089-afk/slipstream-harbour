# Slipstream Harbour — Tidebreak Circuit

A top-down racing game for the make.fun **best-racing-game-20261202-2000** bounty ($100, 50 paid places).

Race three rivals around the golden-hour Tidebreak Circuit, a harbour loop with a hairpin, an S-curve and a long straight past the bay. **Boost is earned, never free:** tuck into a rival's slipstream, take a corner clean without scraping the wall, or drive over an amber BOOST pad — then burn the meter with SPACE on the straight. Four cars play differently, three cups raise the fight, and your best lap returns as a ghost car to beat.

## How to play

- **Drive:** Arrow keys or WASD (Up = gas, Down = brake, Left/Right = steer). On-screen buttons work too: ◀ ▶ on the left, BRAKE / GAS / BOOST on the right.
- **Boost:** SPACE, once the meter has charge. Earn charge by drafting (tucked behind a rival), clean corners (+8), or BOOST pads (+25).
- **Pause:** P (also auto-pauses when the tab hides). **Mute:** M. **Restart:** R. **Menu:** Esc.
- **Pick your car and cup** on the title screen with ←/→ (car) and ↑/↓ (cup), or click. Enter starts.
- **Win:** finish 1st after 3 laps (4 in the Tidebreak Cup). 2nd/3rd is a podium, 4th is a loss. Lap times and your best lap are shown on the results screen and saved in the browser.

## Cars

| Car | Character |
|---|---|
| Sunbeam Hatch (orange) | Balanced — quick off the line, kind in corners |
| Teal Fox Coupe (teal) | Fastest on the straight, slower to launch |
| Mustard Mule Pickup (mustard) | Grippy workhorse — rockets out of slow corners |
| Coral Roadster (coral) | Loose tail, huge boost — for brave drivers |

## Cups

- **Harbour Cup** — gentle rivals, 3 laps. **Sunset Cup** — an even fight, 3 laps. **Tidebreak Cup** — fast rivals, 4 laps. Rivals also quicken a little every lap, so the race tightens at the end.

## Run it

No build step, no network: serve `game/` with any static server and open `game/index.html` in a desktop browser.

```sh
node serve.ts   # serves game/ at http://localhost:8080
```

Or: `npx serve game` / `python3 -m http.server --directory game`.

## Screenshots

`shots.json` lists the four deterministic scenes (`?shot=title|race|win|lose`, seed 7) — every screenshot is a real render of the game's own code in a browser.

## Tech

- Plain ES modules + Canvas 2D, no libraries, no assets, no network requests.
- Sound is synthesised with WebAudio (engine hum, boost whoosh, scrape, chimes, fanfare).
- Best lap / best finish are saved in `localStorage` (guarded with try/catch).
- Source is split by job: `game/src/config.js` (tuning), `trackGeometry.js` (circuit), `carPhysics.js` (driving), `slipstreamBoost.js` (earned boost), `rivalDriver.js` (AI), `ghostLap.js` (best-lap ghost), `raceStandings.js` (laps/positions), `soundSynth.js`, `raceParticles.js`, `trackRenderer.js`, `hudRenderer.js`, `keyboardInput.js`, `raceWorld.js` (shared world), `shotStager.js` (screenshot scenes), `main.js` (wiring).

[![make.fun](https://make.fun/badge/best-racing-game-20261202-2000.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)
[![rank](https://make.fun/badge/best-racing-game-20261202-2000/vyan0089-afk/slipstream-harbour/rank.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)
[![reward](https://make.fun/badge/best-racing-game-20261202-2000/vyan0089-afk/slipstream-harbour/reward.svg)](https://make.fun/bounty/best-racing-game-20261202-2000)
