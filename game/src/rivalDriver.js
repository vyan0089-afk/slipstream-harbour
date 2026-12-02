// The rival drivers: they follow the racing line, brake early for corners
// (the fast way round), use their earned boost on straights, and rubber-band
// lightly — they catch up when behind and ease off when far ahead, so the
// field stays close for a whole race instead of spreading out.
import { RIVAL_REFERENCE_SPEED } from './config.js';
import { normalizeAngle } from './trackGeometry.js';
import { steerToward } from './carPhysics.js';

/**
 * Drive input for one AI car this step. `playerRaceDistance` is the player's
 * progress, for the rubber band; `pace` is the cup's rival speed (0.92–1.08).
 */
export function rivalDriveInput(car, track, playerRaceDistance, pace, lapCount) {
  const n = track.samples.length;
  const spacing = track.length / n;
  const speed = Math.max(0, car.speed);
  // Look further ahead the faster we go.
  const lookAheadSamples = Math.round((52 + speed * 0.42) / spacing);
  const targetIndex = (car.nearestIndex + lookAheadSamples) % n;
  const target = track.samples[targetIndex];
  // Each rival holds its own line across the track (its racing offset), so
  // the field fans out instead of stacking on one centreline.
  const offset = car.racingOffset || 0;
  const targetX = target.x - Math.sin(target.angle) * offset;
  const targetY = target.y + Math.cos(target.angle) * offset;
  const steer = steerToward(car, targetX, targetY);

  // Target speed: full pace on straights, much slower into sharp corners.
  // Look at the worst corner in the next stretch, not just the next sample.
  // Rivals aim at one reference speed (times the cup pace), so no rival is
  // unbeatable just because its car is faster on paper.
  let worstCurve = 0;
  for (let i = 0; i < 42; i += 1) {
    const curve = track.samples[(car.nearestIndex + i) % n].curve;
    if (curve > worstCurve) worstCurve = curve;
  }
  let targetSpeed = RIVAL_REFERENCE_SPEED * pace * (1 - worstCurve * 0.52);
  // This rival's own pace: the field spreads out over a race.
  targetSpeed *= car.paceFactor || 1;
  // Rubber band: up to +8% when behind the player, -6% when far ahead.
  const gap = playerRaceDistance - car.raceDistance;
  const band = Math.max(-0.06, Math.min(0.08, gap / 4000));
  targetSpeed *= 1 + band;
  // Rivals get a touch quicker every lap, so the race tightens at the end.
  targetSpeed *= 1 + (car.lap - 1) * 0.02;

  const throttle = speed < targetSpeed ? 1 : 0;
  const brake = speed > targetSpeed + 26 ? 1 : 0;
  // Spend a full meter on a straight, like a player would.
  const boost = car.boostMeter > 88 && worstCurve < 0.12 && speed > 140;
  return { throttle, brake, steer, boost };
}
