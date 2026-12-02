// Race standings: laps, positions, lap times and the result. A lap counts
// when the car has covered the full loop length; positions come from total
// race distance, so the field order is always honest, even mid-corner.
import { STEP } from './config.js';

/** Fresh race state for a cup with `laps` laps. */
export function makeRaceState(laps) {
  return {
    laps,
    raceTime: 0,
    lapStartTime: 0,
    lapTimes: [],
    finishedCars: [],
    over: false,
    result: null, // 'win' | 'podium' | 'last'
    playerPosition: 4,
    countdown: 0,
  };
}

/**
 * Step the standings after the cars moved. `cars` is [player, ...rivals] and
 * the player is always cars[0]. Returns events: { lapComplete, raceOver }.
 */
export function stepRaceStandings(race, cars, track, ghost, onLapComplete) {
  const events = { lapComplete: false, raceOver: false };
  race.raceTime += STEP;
  const player = cars[0];

  for (const car of cars) {
    if (car.finished) continue;
    if (car.lapDistance >= track.length) {
      car.lapDistance -= track.length;
      car.lap += 1;
      car.scrapedThisLap = false;
      if (car === player) {
        const lapTime = race.raceTime - race.lapStartTime;
        race.lapTimes.push(lapTime);
        race.lapStartTime = race.raceTime;
        events.lapComplete = true;
        if (onLapComplete) onLapComplete(lapTime, car.lap - 1);
      }
      if (car.lap > race.laps) {
        car.finished = true;
        car.finishTime = race.raceTime;
        race.finishedCars.push(car);
        if (car === player) {
          car.lap = race.laps;
        }
      }
    }
  }

  // Positions by race distance; finished cars keep their finish order.
  const order = [...cars].sort((a, b) => {
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return b.raceDistance - a.raceDistance;
  });
  race.playerPosition = order.indexOf(player) + 1;

  if (!race.over && race.finishedCars.length === cars.length) {
    race.over = true;
    events.raceOver = true;
    const position = order.indexOf(player) + 1;
    race.result = position === 1 ? 'win' : position === 4 ? 'last' : 'podium';
    race.finalPosition = position;
  }
  return events;
}

/** Format seconds as M:SS.mmm for the HUD and results table. */
export function formatRaceTime(seconds) {
  if (seconds === null || seconds === undefined || !Number.isFinite(seconds)) return '--:--.---';
  const minutes = Math.floor(seconds / 60);
  const rest = seconds - minutes * 60;
  const whole = Math.floor(rest);
  const millis = Math.floor((rest - whole) * 1000);
  return `${minutes}:${String(whole).padStart(2, '0')}.${String(millis).padStart(3, '0')}`;
}
