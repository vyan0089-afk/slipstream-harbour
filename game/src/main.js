// Slipstream Harbour — wiring: the canvas, the fixed-step loop, the screens
// (title / countdown / race / pause / results), input, best-result saving and
// the deterministic ?shot= scenes. All rules live in the modules it imports.
import { FIELD, STEP, BEST_KEY, SHOT_SEED } from './config.js';
import { makeRaceWorld, stepRaceWorld } from './raceWorld.js';
import { drawWorld } from './trackRenderer.js';
import { drawTitleScreen, drawRaceHud, drawCountdown, drawPausedOverlay, drawResultsScreen, titleLayout, notifyPositionChange, notifyLapComplete } from './hudRenderer.js';
import { makeKeyboardInput, attachKeyboardInput, readDriveInput, attachTouchButton } from './keyboardInput.js';
import { makeSoundSynth, ensureAudio, updateEngineSound, soundEffects, toggleMute } from './soundSynth.js';
import { drawParticles, shakeOffset } from './raceParticles.js';
import { ghostSampleAt } from './ghostLap.js';
import { makeShotWorld, stageShot } from './shotStager.js';
import { SCREEN_TITLE, SCREEN_COUNTDOWN, SCREEN_PLAY, SCREEN_PAUSED, SCREEN_RESULTS } from './screens.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusLine = document.getElementById('status');

/** Best results, kept between visits; a failed storage never breaks the game. */
function loadBest() {
  try {
    const raw = window.localStorage.getItem(BEST_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
function saveBest(best) {
  try {
    window.localStorage.setItem(BEST_KEY, JSON.stringify(best));
  } catch {
    // Storage unavailable (private mode, blocked): the race still counts.
  }
}

const input = makeKeyboardInput();
const synth = makeSoundSynth();
/** Touch (coarse-pointer) devices get the speed plate top-left, clear of the
 *  on-screen buttons; desktop (fine pointer) gets it bottom-right, over the sea. */
const isCoarse = typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches;
let lastPosition = 4; // player starts last on the grid; pops fire on change
let best = loadBest();
let carIndex = 0;
let cupIndex = 1;
let world = makeRaceWorld(carIndex, cupIndex, (Date.now() % 100000) + 1);
let screen = SCREEN_TITLE;
let paused = false;
let countdownTime = 0;
let lastCountdownNumber = 4;
let lastScrapeSound = 0;
let shotMode = null;

const soundSink = {
  onEvent(name) {
    const now = performance.now();
    if (name === 'scrape') {
      if (now - lastScrapeSound > 180) { soundEffects.scrape(synth); lastScrapeSound = now; }
    } else if (name === 'pad') soundEffects.padChime(synth);
    else if (name === 'lap') soundEffects.lapChime(synth);
    else if (name === 'boost') soundEffects.boostWhoosh(synth);
    else if (name === 'draft') soundEffects.draftWind(synth);
    else if (name === 'raceOver') {
      if (world.race.result === 'win') soundEffects.fanfare(synth);
    }
  },
};

function startRace() {
  ensureAudio(synth);
  soundEffects.click(synth);
  world = makeRaceWorld(carIndex, cupIndex, (Date.now() % 100000) + 1);
  lastPosition = world.race.playerPosition;
  screen = SCREEN_COUNTDOWN;
  countdownTime = 0;
  lastCountdownNumber = 4;
  paused = false;
}

function backToTitle() {
  world = makeRaceWorld(carIndex, cupIndex, (Date.now() % 100000) + 1);
  screen = SCREEN_TITLE;
  paused = false;
}

function restartRace() {
  if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED || screen === SCREEN_RESULTS) startRace();
}

attachKeyboardInput(
  input,
  () => { // P: pause / resume, only mid-race.
    if (screen === SCREEN_PLAY) { paused = true; screen = SCREEN_PAUSED; }
    else if (screen === SCREEN_PAUSED) { paused = false; screen = SCREEN_PLAY; }
  },
  () => { toggleMute(synth); },
  () => restartRace(),
  () => { // Enter: start from title or results, restart from results.
    ensureAudio(synth);
    if (screen === SCREEN_TITLE) startRace();
    else if (screen === SCREEN_RESULTS) startRace();
  },
  () => { if (screen === SCREEN_RESULTS || screen === SCREEN_PAUSED) backToTitle(); },
);
for (const [id, flag] of [['btn-left', 'left'], ['btn-right', 'right'], ['btn-gas', 'gas'], ['btn-brake', 'brake'], ['btn-boost', 'boost']]) {
  attachTouchButton(input, id, flag);
}
canvas.addEventListener('pointerdown', (event) => {
  ensureAudio(synth);
  if (screen !== SCREEN_TITLE) return;
  const rect = canvas.getBoundingClientRect();
  const x = (event.clientX - rect.left) * (FIELD.width / rect.width);
  const y = (event.clientY - rect.top) * (FIELD.height / rect.height);
  const layout = titleLayout();
  const inside = (r) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  if (inside(layout.carPrev)) { carIndex = (carIndex + CARS_COUNT - 1) % CARS_COUNT; soundEffects.click(synth); }
  else if (inside(layout.carNext)) { carIndex = (carIndex + 1) % CARS_COUNT; soundEffects.click(synth); }
  else if (inside(layout.cupPrev)) { cupIndex = (cupIndex + CUPS_COUNT - 1) % CUPS_COUNT; soundEffects.click(synth); }
  else if (inside(layout.cupNext)) { cupIndex = (cupIndex + 1) % CUPS_COUNT; soundEffects.click(synth); }
  else if (inside(layout.start)) startRace();
});
const CARS_COUNT = 4;
const CUPS_COUNT = 3;

// Pause when the tab loses focus mid-race: a hidden tab must never cost a race.
document.addEventListener('visibilitychange', () => {
  if (document.hidden && screen === SCREEN_PLAY) {
    paused = true;
    screen = SCREEN_PAUSED;
  }
});

/** Fit the 1280x720 field into the window, keeping the aspect ratio. */
function resizeCanvas() {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = Math.min(window.innerWidth / FIELD.width, window.innerHeight / FIELD.height);
  canvas.width = Math.round(FIELD.width * scale * dpr);
  canvas.height = Math.round(FIELD.height * scale * dpr);
  canvas.style.width = `${Math.round(FIELD.width * scale)}px`;
  canvas.style.height = `${Math.round(FIELD.height * scale)}px`;
  ctx.setTransform(canvas.width / FIELD.width, 0, 0, canvas.height / FIELD.height, 0, 0);
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

function recordBestIfBetter() {
  const player = world.cars[0];
  const race = world.race;
  let changed = false;
  if (!best) best = { bestLap: null, bestFinish: null };
  if (world.ghost.bestLapTime !== null && (best.bestLap === null || world.ghost.bestLapTime < best.bestLap)) {
    best.bestLap = world.ghost.bestLapTime;
    changed = true;
  }
  const finishLabel = `${race.finalPosition}${race.finalPosition === 1 ? 'st' : race.finalPosition === 2 ? 'nd' : race.finalPosition === 3 ? 'rd' : 'th'} — ${world.cup.name}`;
  if (best.bestFinish === null || race.finalPosition < parseInt(best.bestFinish, 10)) {
    best.bestFinish = finishLabel;
    changed = true;
  }
  if (changed) saveBest(best);
}

function stepGame(dt) {
  // Edge-triggered title keys.
  if (screen === SCREEN_TITLE) {
    if (input.pressed.has('arrowleft')) { carIndex = (carIndex + CARS_COUNT - 1) % CARS_COUNT; soundEffects.click(synth); }
    if (input.pressed.has('arrowright')) { carIndex = (carIndex + 1) % CARS_COUNT; soundEffects.click(synth); }
    if (input.pressed.has('arrowup')) { cupIndex = (cupIndex + CUPS_COUNT - 1) % CUPS_COUNT; soundEffects.click(synth); }
    if (input.pressed.has('arrowdown')) { cupIndex = (cupIndex + 1) % CUPS_COUNT; soundEffects.click(synth); }
  }
  input.pressed.clear();

  if (screen === SCREEN_COUNTDOWN) {
    countdownTime += dt;
    const number = 3 - Math.floor(countdownTime);
    if (number !== lastCountdownNumber && number > 0) {
      lastCountdownNumber = number;
      soundEffects.countdownBeep(synth);
    }
    if (countdownTime >= 3.0 && lastCountdownNumber !== 0) {
      lastCountdownNumber = 0;
      soundEffects.goBeep(synth);
    }
    if (countdownTime >= 3.6) screen = SCREEN_PLAY;
    return;
  }
  if (screen !== SCREEN_PLAY) return;
  const drive = readDriveInput(input);
  const player = world.cars[0];
  const events = stepRaceWorld(world, drive, dt, soundSink);
  updateEngineSound(synth, Math.min(1, Math.abs(player.speed) / player.def.topSpeed), player.boosting);
  // v2 feedback wiring: position-change pops and lap-time pops (vs best).
  if (events.lapComplete) {
    const lapTime = world.race.lapTimes[world.race.lapTimes.length - 1];
    notifyLapComplete(world.race.lapTimes.length, lapTime, world.ghost.bestLapTime, world.race.raceTime);
  }
  if (world.race.playerPosition !== lastPosition) {
    notifyPositionChange(lastPosition, world.race.playerPosition, world.race.raceTime);
    lastPosition = world.race.playerPosition;
  }
  if (events.raceOver) {
    recordBestIfBetter();
    screen = SCREEN_RESULTS;
    updateEngineSound(synth, 0, false);
  }
}

function render() {
  const shake = shakeOffset(world.particles);
  ctx.save();
  ctx.translate(shake.x, shake.y);
  const raceTime = world.race.raceTime;
  const lapTime = raceTime - world.race.lapStartTime;
  const ghost = ghostSampleAt(world.ghost, lapTime);
  drawWorld(ctx, world.track, world.scenery, world.cars, ghost, raceTime);
  drawParticles(ctx, world.particles);
  ctx.restore();
  if (screen === SCREEN_TITLE) {
    drawTitleScreen(ctx, carIndex, cupIndex, best);
  } else if (screen === SCREEN_COUNTDOWN) {
    drawRaceHud(ctx, world.race, world.cars[0], world.ghost, synth.muted, false, world.track, world.cars, isCoarse);
    const number = 3 - Math.floor(countdownTime);
    drawCountdown(ctx, countdownTime >= 3.0 ? 0 : number);
  } else if (screen === SCREEN_PLAY || screen === SCREEN_PAUSED) {
    drawRaceHud(ctx, world.race, world.cars[0], world.ghost, synth.muted, screen === SCREEN_PAUSED, world.track, world.cars, isCoarse);
    if (screen === SCREEN_PAUSED) drawPausedOverlay(ctx);
  } else if (screen === SCREEN_RESULTS) {
    drawRaceHud(ctx, world.race, world.cars[0], world.ghost, synth.muted, false, world.track, world.cars, isCoarse);
    drawResultsScreen(ctx, world.race, world.cars, best, world.newBestLap);
  }
  const player = world.cars[0];
  statusLine.textContent = screen === SCREEN_PLAY
    ? `Lap ${player.lap} of ${world.race.laps}, position ${world.race.playerPosition} of 4, ${Math.round(Math.abs(player.speed) * 1.8)} kilometres per hour.`
    : screen === SCREEN_RESULTS
      ? `Race over: you finished ${world.race.finalPosition} of 4.`
      : 'Slipstream Harbour: a harbour-circuit racing game. Press Enter to start.';
}

// The debug handle the play-test bot reads (state only — it steers with real keys).
window.__slipstream = {
  get screen() { return screen; },
  get world() { return world; },
  get muted() { return synth.muted; },
  get carIndex() { return carIndex; },
  get cupIndex() { return cupIndex; },
  startRace,
  backToTitle,
};

// Deterministic screenshot scenes: ?shot=title|race|win|lose (seed fixed).
const shotParam = new URLSearchParams(window.location.search).get('shot');
if (shotParam) {
  shotMode = shotParam;
  world = makeShotWorld();
  const staged = stageShot(shotParam, world);
  screen = staged.screen;
  // v2: wait for the embedded fonts before the single frame, or the shot
  // would render in the fallback face. Live play draws every frame, so it
  // picks the fonts up as soon as they arrive.
  const renderShot = () => {
    render();
    window.__shotReady = true;
    window.__shotScreen = screen;
  };
  if (document.fonts && document.fonts.load) {
    Promise.all([
      document.fonts.load('700 34px Orbitron'),
      document.fonts.load('700 22px Rajdhani'),
      document.fonts.load('400 17px "Share Tech Mono"'),
    ]).catch(() => {}).finally(() => renderShot());
  } else {
    renderShot();
  }
} else {
  let lastTime = performance.now();
  let accumulator = 0;
  function frame(now) {
    const frameDt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;
    accumulator += frameDt;
    while (accumulator >= STEP) {
      stepGame(STEP);
      accumulator -= STEP;
    }
    render();
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
