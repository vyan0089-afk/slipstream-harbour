// One race car's movement: arcade physics with a real velocity vector, so a
// hard steer at speed slides the tail (drift), grass slows the car, and the
// wall scrapes instead of stopping it dead.
import { STEP, TRACK_HALF_WIDTH, BOOST } from './config.js';
import { nearestSampleIndex, normalizeAngle, signedOffset } from './trackGeometry.js';

export const CAR_LENGTH = 34;
export const CAR_WIDTH = 18;

/** Fresh car state, placed on the starting grid behind the start/finish line. */
export function makeCarState(carDef, gridSlot, track) {
  const startIndex = 0;
  const back = 26 + gridSlot * 44;
  const lateral = gridSlot % 2 === 0 ? -20 : 20;
  const sample = track.samples[(startIndex - Math.round(back / (track.length / track.samples.length)) + track.samples.length) % track.samples.length];
  const nx = -Math.sin(sample.angle);
  const ny = Math.cos(sample.angle);
  return {
    def: carDef,
    x: sample.x + nx * lateral,
    y: sample.y + ny * lateral,
    angle: sample.angle,
    vx: 0,
    vy: 0,
    speed: 0,
    nearestIndex: 0,
    lapDistance: 0,
    raceDistance: 0,
    lap: 1,
    finished: false,
    finishTime: null,
    boostMeter: 30,
    boosting: false,
    drafting: false,
    drifting: false,
    scraping: false,
    offTrack: false,
    padFlash: 0,
    cleanCornerBonus: 0,
    scrapedThisLap: false,
    lastCornerIndex: -1,
    lastPadKey: null,
    paceFactor: 1,
    racingOffset: 0,
    gridSlot,
  };
}

/**
 * Step one car. `drive` is { throttle 0..1, brake 0..1, steer -1..1, boost bool }.
 * Returns events for sound/particles: { scraped, drifted, padHit }.
 */
export function stepCarPhysics(car, drive, track, dt) {
  const events = { scraped: false, drifted: false, padHit: false };
  const def = car.def;
  const forwardX = Math.cos(car.angle);
  const forwardY = Math.sin(car.angle);
  const forwardSpeed = car.vx * forwardX + car.vy * forwardY;
  const lateralX = -forwardY;
  const lateralY = forwardX;
  const lateralSpeed = car.vx * lateralX + car.vy * lateralY;

  // Where am I relative to the track?
  car.nearestIndex = nearestSampleIndex(track, car.x, car.y, car.nearestIndex);
  const offset = signedOffset(track, car.nearestIndex, car.x, car.y);
  car.offTrack = Math.abs(offset) > TRACK_HALF_WIDTH;

  // Steering: sharper when slow, and the tail steps out when steering hard fast.
  const steerAuthority = Math.min(1, Math.abs(forwardSpeed) / 170);
  const turnRate = drive.steer * 2.7 * steerAuthority * (forwardSpeed >= 0 ? 1 : -1);
  car.angle += turnRate * dt;
  car.drifting = Math.abs(drive.steer) > 0.75 && Math.abs(forwardSpeed) > 175 && !car.offTrack;

  // Forward force: engine, boost, drag, and the grass tax.
  let topSpeed = def.topSpeed;
  let accel = def.accel * drive.throttle;
  car.boosting = false;
  if (drive.boost && car.boostMeter > 0) {
    car.boosting = true;
    topSpeed += BOOST.extraTopSpeed;
    accel += BOOST.extraAccel * def.boostGain;
  }
  if (car.offTrack) {
    topSpeed = Math.min(topSpeed, 150);
    accel *= 0.45;
  }
  if (drive.brake > 0) accel -= 620 * drive.brake;
  // Reverse only from (almost) a standstill, and slowly.
  let newForwardSpeed = forwardSpeed + accel * dt;
  if (drive.brake > 0 && forwardSpeed < 5) newForwardSpeed = Math.max(newForwardSpeed, -120);
  const drag = 0.35 + 0.0009 * Math.abs(newForwardSpeed);
  newForwardSpeed -= newForwardSpeed * drag * dt;
  if (!drive.boost && newForwardSpeed > def.topSpeed && !car.offTrack) {
    newForwardSpeed = Math.max(def.topSpeed, newForwardSpeed - 260 * dt);
  }
  if (car.offTrack && newForwardSpeed > 150) newForwardSpeed = Math.max(150, newForwardSpeed - 420 * dt);

  // Lateral slide dies at the car's grip rate (slower while drifting / off track).
  let grip = def.grip;
  if (car.drifting) grip = 3.2;
  if (car.offTrack) grip = 3.0;
  const newLateralSpeed = lateralSpeed * Math.exp(-grip * dt);

  const newForwardX = Math.cos(car.angle);
  const newForwardY = Math.sin(car.angle);
  car.vx = newForwardX * newForwardSpeed + -newForwardY * newLateralSpeed;
  car.vy = newForwardY * newForwardSpeed + newForwardX * newLateralSpeed;
  car.x += car.vx * dt;
  car.y += car.vy * dt;
  car.speed = Math.hypot(car.vx, car.vy);
  if (car.drifting && Math.abs(newLateralSpeed) > 40) events.drifted = true;

  // The wall: push back inside, kill the outward speed, spark and slow down.
  car.nearestIndex = nearestSampleIndex(track, car.x, car.y, car.nearestIndex);
  const offsetAfter = signedOffset(track, car.nearestIndex, car.x, car.y);
  car.scraping = false;
  if (Math.abs(offsetAfter) > TRACK_HALF_WIDTH + 6) {
    const s = track.samples[car.nearestIndex];
    const over = Math.abs(offsetAfter) - (TRACK_HALF_WIDTH + 6);
    const side = Math.sign(offsetAfter);
    car.x -= -Math.sin(s.angle) * side * over;
    car.y -= Math.cos(s.angle) * side * over;
    const outward = car.vx * -Math.sin(s.angle) * side + car.vy * Math.cos(s.angle) * side;
    if (outward > 0) {
      car.vx -= -Math.sin(s.angle) * side * outward * 1.4;
      car.vy -= Math.cos(s.angle) * side * outward * 1.4;
    }
    car.vx *= 0.86;
    car.vy *= 0.86;
    car.speed = Math.hypot(car.vx, car.vy);
    car.scraping = true;
    events.scraped = true;
  }

  // Lap distance along the loop, unwrapped so it keeps growing across the line.
  const sampleArc = track.samples[car.nearestIndex].arc * track.length;
  const previousArc = car.lapDistance % track.length;
  let delta = sampleArc - previousArc;
  if (delta < -track.length / 2) delta += track.length;
  if (delta > track.length / 2) delta -= track.length;
  // Ignore teleport-sized jumps (reset, shot staging): only trust small deltas.
  if (Math.abs(delta) < 60) car.lapDistance += Math.max(0, delta);
  car.raceDistance = (car.lap - 1) * track.length + car.lapDistance;
  return events;
}

/** Steer input (-1..1) that points a car at a target point. */
export function steerToward(car, targetX, targetY) {
  const wanted = Math.atan2(targetY - car.y, targetX - car.x);
  const diff = normalizeAngle(wanted - car.angle);
  return Math.max(-1, Math.min(1, diff * 2.2));
}
