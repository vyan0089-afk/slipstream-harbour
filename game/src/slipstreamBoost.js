// The earned-boost economy. Boost is never free and never refills on its own:
// a car earns it by drafting in another car's slipstream, by taking a corner
// cleanly, or by driving over an amber boost pad. SPACE spends it.
import { BOOST } from './config.js';
import { CORNERS, BOOST_PADS } from './trackGeometry.js';

/**
 * Update one car's boost meter for this step. `others` are the other cars on
 * track. Returns whether the car is drafting right now (for HUD + sound).
 */
export function updateBoostMeter(car, others, track, dt) {
  // 1. Slipstream: tucked behind another car, inside a narrow cone.
  let drafting = false;
  for (const other of others) {
    if (other === car || other.finished) continue;
    const dx = other.x - car.x;
    const dy = other.y - car.y;
    const distance = Math.hypot(dx, dy);
    if (distance > BOOST.draftRange || distance < 4) continue;
    const aheadX = Math.cos(car.angle);
    const aheadY = Math.sin(car.angle);
    const cosToOther = (dx * aheadX + dy * aheadY) / distance;
    if (cosToOther > BOOST.draftConeCos) {
      drafting = true;
      break;
    }
  }
  car.drafting = drafting;
  if (drafting) car.boostMeter = Math.min(BOOST.max, car.boostMeter + BOOST.draftPerSecond * dt);

  // 2. Clean corner: pass a named corner's fraction without scraping since the
  // last corner. One bonus per corner per lap.
  const lapFraction = (car.lapDistance / track.length) % 1;
  for (let c = 0; c < CORNERS.length; c += 1) {
    const corner = CORNERS[c];
    const key = `${car.lap}:${c}`;
    if (car.lastCornerIndex !== key && lapFraction >= corner.at && lapFraction < corner.at + 0.06) {
      car.lastCornerIndex = key;
      if (!car.scrapedThisLap) {
        car.boostMeter = Math.min(BOOST.max, car.boostMeter + BOOST.cleanCorner);
        car.cleanCornerBonus += BOOST.cleanCorner;
      }
    }
  }

  // 3. Boost pads: amber strips on the straights, once per lap each.
  for (let p = 0; p < BOOST_PADS.length; p += 1) {
    const pad = BOOST_PADS[p];
    const padKey = `${car.lap}:${p}`;
    if (car.lastPadKey === padKey) continue;
    const padArc = pad.at * track.length;
    const along = car.lapDistance;
    if (Math.abs(along - padArc) < 26) {
      const sampleIndex = Math.round(pad.at * (track.samples.length - 1));
      const sample = track.samples[sampleIndex];
      const distance = Math.hypot(car.x - sample.x, car.y - sample.y);
      if (distance < 60) {
        car.lastPadKey = padKey;
        car.boostMeter = Math.min(BOOST.max, car.boostMeter + BOOST.padBonus);
        car.padFlash = 1;
      }
    }
  }

  // Spending: handled by carPhysics (boosting flag); drain here.
  if (car.boosting) {
    car.boostMeter = Math.max(0, car.boostMeter - BOOST.drainPerSecond * dt);
  }
  if (car.padFlash > 0) car.padFlash = Math.max(0, car.padFlash - dt * 2);
  return drafting;
}
