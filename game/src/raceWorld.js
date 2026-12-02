// The race world: one factory both the live game and the deterministic
// screenshot scenes use, so a ?shot= frame is exactly what real play looks
// like. Holds the track, the four cars, the standings, the ghost and the
// particles; stepWorld advances all of it by one fixed step.
import { CARS, CUPS, STEP } from './config.js';
import { buildTrackGeometry } from './trackGeometry.js';
import { makeCarState, stepCarPhysics } from './carPhysics.js';
import { updateBoostMeter } from './slipstreamBoost.js';
import { rivalDriveInput } from './rivalDriver.js';
import { makeGhostLap, ghostRecordStep, ghostFinishLap } from './ghostLap.js';
import { makeRaceState, stepRaceStandings } from './raceStandings.js';
import { buildScenery } from './trackRenderer.js';
import { makeParticleSystem, spawnTyreSmoke, spawnWallSparks, spawnPadFlash, spawnSpeedStreaks, addScreenShake, stepParticles } from './raceParticles.js';
import { makeRandom } from './random.js';

/** Build a fresh world: player car + 3 rivals on the grid for this cup. */
export function makeRaceWorld(carIndex, cupIndex, seed) {
  const track = buildTrackGeometry();
  const scenery = buildScenery(track);
  const cup = CUPS[cupIndex];
  const random = makeRandom(seed);
  // Rivals: the other three cars, shuffled grid slots behind the player.
  // Each rival gets its own pace (0.97 / 1.00 / 1.03) and its own line across
  // the track, so they spread out and finish seconds apart, not in a clump.
  const rivalDefs = CARS.filter((_, i) => i !== carIndex);
  const gridOrder = [0, 1, 2, 3].sort(() => random() - 0.5);
  const rivalPaces = [0.97, 1.0, 1.03].sort(() => random() - 0.5);
  const rivalOffsets = [-16, 0, 16].sort(() => random() - 0.5);
  const cars = [];
  cars.push(makeCarState(CARS[carIndex], gridOrder[0], track));
  for (let i = 0; i < 3; i += 1) {
    const rival = makeCarState(rivalDefs[i], gridOrder[i + 1], track);
    rival.paceFactor = rivalPaces[i];
    rival.racingOffset = rivalOffsets[i];
    cars.push(rival);
  }
  return {
    track,
    scenery,
    cars,
    race: makeRaceState(cup.laps),
    ghost: makeGhostLap(),
    particles: makeParticleSystem(),
    cup,
    carIndex,
    cupIndex,
    stepCount: 0,
    newBestLap: false,
  };
}

/**
 * Advance the world one fixed step. `playerDrive` is the player's drive input
 * (ignored once the player has finished); rivals drive themselves. `sounds`
 * is an optional { onEvent(name) } sink for sound effects (live game only).
 */
export function stepRaceWorld(world, playerDrive, dt, sounds) {
  const { track, cars, race } = world;
  world.stepCount += 1;
  const player = cars[0];

  for (let i = 0; i < cars.length; i += 1) {
    const car = cars[i];
    if (car.finished) continue;
    const drive = i === 0
      ? playerDrive
      : rivalDriveInput(car, track, player.raceDistance, world.cup.rivalPace, world.cup.laps);
    const others = cars.filter((c) => c !== car);
    const events = stepCarPhysics(car, drive, track, dt);
    updateBoostMeter(car, others, track, dt);
    if (car === player) {
      if (world.stepCount % 2 === 0) ghostRecordStep(world.ghost, car, race.raceTime - race.lapStartTime);
    }
    // Presentation side-effects: particles, shake, sounds.
    if (events.scraped) {
      car.scrapedThisLap = true;
      spawnWallSparks(world.particles, car.x, car.y, car.angle);
      addScreenShake(world.particles, car === player ? 5 : 0);
      if (sounds) sounds.onEvent('scrape');
    }
    if (events.drifted) spawnTyreSmoke(world.particles, car.x, car.y, car.angle);
    if (car.offTrack && car.speed > 120) spawnTyreSmoke(world.particles, car.x, car.y, car.angle);
    if (car.padFlash > 0.9) {
      spawnPadFlash(world.particles, car.x, car.y);
      if (sounds && car === player) sounds.onEvent('pad');
    }
    if (car.boosting && world.stepCount % 3 === 0) {
      spawnSpeedStreaks(world.particles, car.x, car.y, car.angle, 2);
      if (sounds && car === player && world.stepCount % 30 === 0) sounds.onEvent('boost');
    }
    if (car.drafting && sounds && car === player && world.stepCount % 90 === 0) sounds.onEvent('draft');
  }
  stepParticles(world.particles, dt);

  const events = stepRaceStandings(race, cars, track, world.ghost, (lapTime) => {
    if (ghostFinishLap(world.ghost, lapTime, player.lap - 1)) world.newBestLap = true;
    if (sounds) sounds.onEvent('lap');
  });
  if (events.raceOver && sounds) sounds.onEvent('raceOver');
  return events;
}

export { STEP };
