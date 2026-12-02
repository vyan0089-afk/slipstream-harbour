// The ghost of your best lap: while you race, the game records where your car
// was on every step of the current lap. Finish a lap quicker than your best
// and that recording becomes the ghost — a translucent car replaying your best
// lap ahead of you, a visible target to beat.
export function makeGhostLap() {
  return {
    bestLapTime: null,
    bestSamples: null,
    recording: [],
    recordingLap: 0,
  };
}

/** Record one step of the player's current lap (called every other step). */
export function ghostRecordStep(ghost, playerCar, lapTime) {
  ghost.recording.push({ x: playerCar.x, y: playerCar.y, angle: playerCar.angle, t: lapTime });
}

/**
 * A lap ended: keep the recording when it beats the best lap. Returns true
 * when a new best lap (and a new ghost) was set.
 */
export function ghostFinishLap(ghost, lapTime, lapNumber) {
  let isBest = false;
  if (lapTime > 0 && (ghost.bestLapTime === null || lapTime < ghost.bestLapTime)) {
    ghost.bestLapTime = lapTime;
    ghost.bestSamples = ghost.recording;
    isBest = true;
  }
  ghost.recording = [];
  ghost.recordingLap = lapNumber;
  return isBest;
}

/** Where the ghost is right now: the best lap's position at this lap time. */
export function ghostSampleAt(ghost, lapTime) {
  if (!ghost.bestSamples || ghost.bestSamples.length === 0 || ghost.bestLapTime === null) return null;
  const scaled = (lapTime / ghost.bestLapTime) * (ghost.bestSamples.length - 1);
  const index = Math.max(0, Math.min(ghost.bestSamples.length - 1, Math.floor(scaled)));
  return ghost.bestSamples[index];
}
