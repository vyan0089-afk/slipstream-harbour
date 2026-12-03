// Every tuning number, colour and car definition in one place. The playfield is a
// fixed 1280x720 logical area; the renderer scales it to the window, so no rule
// below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Half the drivable width of the track, in world units. */
export const TRACK_HALF_WIDTH = 48;

export const LAPS_DEFAULT = 3;

/** Cars the player can pick. Each plays differently: top speed, acceleration,
// grip (how fast sideways slide dies) and boost efficiency are all different,
// and each has its own silhouette (drawn in trackRenderer.drawRaceCar). */
export const CARS = [
  {
    id: 'sunbeam',
    name: 'Sunbeam Hatch',
    body: 'hatchback',
    color: '#ff7a1a',
    trim: '#ffd9b0',
    topSpeed: 212,
    accel: 330,
    grip: 6.0,
    boostGain: 1.0,
    blurb: 'Balanced — quick off the line.',
  },
  {
    id: 'tealfox',
    name: 'Teal Fox Coupe',
    body: 'coupe',
    color: '#0f8a7a',
    trim: '#bfeee6',
    topSpeed: 228,
    accel: 300,
    grip: 5.4,
    boostGain: 1.1,
    blurb: 'Fastest on the straight.',
  },
  {
    id: 'mustard',
    name: 'Mustard Mule Pickup',
    body: 'pickup',
    color: '#e0a800',
    trim: '#fff0b3',
    topSpeed: 200,
    accel: 360,
    grip: 6.8,
    boostGain: 0.9,
    blurb: 'Grippy — rockets out of corners.',
  },
  {
    id: 'coral',
    name: 'Coral Roadster',
    body: 'roadster',
    color: '#e84a5f',
    trim: '#ffd2d8',
    topSpeed: 220,
    accel: 320,
    grip: 5.0,
    boostGain: 1.25,
    blurb: 'Loose tail, huge boost.',
  },
];

/** The three cups: difficulty climbs (rival speed) and the last cup adds a lap. */
export const CUPS = [
  { id: 'harbour', name: 'Harbour Cup', laps: 3, rivalPace: 0.92, blurb: 'Gentle rivals, 3 laps.' },
  { id: 'sunset', name: 'Sunset Cup', laps: 3, rivalPace: 1.0, blurb: 'Even fight, 3 laps.' },
  { id: 'tidebreak', name: 'Tidebreak Cup', laps: 4, rivalPace: 1.08, blurb: 'Fast rivals, 4 laps.' },
];

/** The earned-boost economy: the one resource. Boost is never free. */
export const BOOST = {
  max: 100,
  draftPerSecond: 22,
  draftRange: 95,
  draftConeCos: 0.906, // cos(25 degrees): must be tucked behind the car ahead
  cleanCorner: 8,
  padBonus: 25,
  drainPerSecond: 70,
  minToFire: 15,
  extraTopSpeed: 120,
  extraAccel: 200,
};

/** Rivals aim at this speed (times the cup pace), not at their own top speed,
// so no rival is unbeatable just because its car is faster on paper. */
export const RIVAL_REFERENCE_SPEED = 205;

/** Golden-hour harbour palette. Deliberately NOT purple/cyan neon. */
export const PALETTE = {
  grass: '#7d9b52',
  grassDark: '#6d8a46',
  sand: '#e2c184',
  sea: '#2e7f86',
  seaDeep: '#256b73',
  asphalt: '#4b4640',
  asphaltInner: '#55504a',
  curbRed: '#c65a3c',
  curbCream: '#f2e6c8',
  line: '#f5efdd',
  pad: '#ffb400',
  padGlow: '#ffcf4d',
  text: '#fff8ea',
  muted: '#d8cdb2',
  panel: 'rgba(24, 22, 18, 0.82)',
  panelEdge: '#ffb400',
  playerTag: '#ffffff',
};

/** Cup points, shown on the finish screen: 1st 10, 2nd 7, 3rd 5, 4th 3. */
export const CUP_POINTS = { 1: 10, 2: 7, 3: 5, 4: 3 };

/** v2 type system (embedded WOFF2 in game/fonts/, never a CDN):
 *  Rajdhani = HUD + menus, Orbitron = display/titles, Share Tech Mono = numbers. */
export const FONT_UI = 'Rajdhani, system-ui, -apple-system, "Segoe UI", sans-serif';
export const FONT_DISPLAY = 'Orbitron, Rajdhani, system-ui, sans-serif';
export const FONT_NUM = '"Share Tech Mono", ui-monospace, SFMono-Regular, monospace';

export const FONT = FONT_UI;

/** Where best results are kept between visits (this browser only). */
export const BEST_KEY = 'slipstream-harbour.best.v1';

/** Deterministic seed used by the ?shot= screenshot scenes. */
export const SHOT_SEED = 7;
