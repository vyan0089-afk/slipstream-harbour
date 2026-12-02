// The deterministic screenshot scenes behind ?shot=title|race|win|lose.
// Each one plays the real rules forward from a fresh world for a fixed number
// of steps, steered by an autopilot (the same rival driver, at different
// skill), so the frame is what a real game looks like and the same seed
// always gives the same frame. No mockups, no hand-placed cars.
import { STEP, SHOT_SEED } from './config.js';
import { makeRaceWorld, stepRaceWorld } from './raceWorld.js';
import { rivalDriveInput } from './rivalDriver.js';
import { SCREEN_TITLE, SCREEN_PLAY, SCREEN_RESULTS } from './screens.js';

const RACE_SECONDS = 26;
const RACE_LIMIT_SECONDS = 600;
const SAMPLE = STEP;

/** Autopilot for the player car in a shot: the rival driver at a skill level. */
function shotAutopilot(world, skill, useBoost) {
  const player = world.cars[0];
  const drive = rivalDriveInput(player, world.track, player.raceDistance, skill, world.cup.laps);
  if (!useBoost) drive.boost = false;
  return drive;
}

/**
 * Set `world` to the named scene and return the screen to draw over it.
 * Scenes: title (cars on the grid), race (mid-race, lap 2, drafting),
 * win (player finishes 1st), lose (player finishes 4th).
 */
export function stageShot(name, world) {
  if (name === 'title') {
    return { screen: SCREEN_TITLE, best: null };
  }
  if (name === 'race') {
    for (let index = 0; index < RACE_SECONDS / SAMPLE; index += 1) {
      if (world.race.over) break;
      stepRaceWorld(world, shotAutopilot(world, 1.0, true), SAMPLE, null);
    }
    return { screen: SCREEN_PLAY, best: world.ghost.bestLapTime };
  }
  if (name === 'win' || name === 'lose') {
    const skill = name === 'win' ? 1.08 : 0.82;
    const useBoost = name === 'win';
    for (let index = 0; index < RACE_LIMIT_SECONDS / SAMPLE; index += 1) {
      if (world.race.over) break;
      stepRaceWorld(world, shotAutopilot(world, skill, useBoost), SAMPLE, null);
    }
    return { screen: world.race.over ? SCREEN_RESULTS : SCREEN_PLAY, best: world.ghost.bestLapTime };
  }
  return { screen: SCREEN_TITLE, best: null };
}

/** A fresh world for a shot: Sunset Cup, Sunbeam Hatch, the fixed seed. */
export function makeShotWorld() {
  return makeRaceWorld(0, 1, SHOT_SEED);
}
