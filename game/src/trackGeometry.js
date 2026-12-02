// The Tidebreak Circuit: a closed loop around the harbour, built from a
// Catmull-Rom spline through control points and sampled into a dense polyline.
// Every other system (physics, AI, laps, rendering) reads the samples here:
// position, heading, distance-from-centreline and curvature ahead.
import { FIELD, TRACK_HALF_WIDTH } from './config.js';

/**
 * Control points of the circuit, clockwise, start/finish on the long harbour
 * straight at the bottom. The shape is a paperclip with an S-curve at the top
 * and a hairpin on the right — a silhouette you can recognise at a glance.
 */
export const CONTROL_POINTS = [
  { x: 215, y: 548 },
  { x: 560, y: 556 },
  { x: 900, y: 552 },
  { x: 1085, y: 528 },
  { x: 1152, y: 452 },
  { x: 1138, y: 348 },
  { x: 1062, y: 252 },
  { x: 948, y: 176 },
  { x: 788, y: 148 },
  { x: 648, y: 208 },
  { x: 528, y: 150 },
  { x: 356, y: 158 },
  { x: 216, y: 238 },
  { x: 152, y: 356 },
  { x: 158, y: 468 },
];

const SAMPLES_PER_SEGMENT = 56;

function catmullRomPoint(p0, p1, p2, p3, t) {
  const t2 = t * t;
  const t3 = t2 * t;
  return {
    x: 0.5 * (2 * p1.x + (-p0.x + p2.x) * t + (2 * p0.x - 5 * p1.x + 4 * p2.x - p3.x) * t2 + (-p0.x + 3 * p1.x - 3 * p2.x + p3.x) * t3),
    y: 0.5 * (2 * p1.y + (-p0.y + p2.y) * t + (2 * p0.y - 5 * p1.y + 4 * p2.y - p3.y) * t2 + (-p0.y + 3 * p1.y - 3 * p2.y + p3.y) * t3),
  };
}

/** Build the sampled centreline: points with heading, arc length and curvature. */
export function buildTrackGeometry() {
  const points = CONTROL_POINTS;
  const count = points.length;
  const raw = [];
  for (let i = 0; i < count; i += 1) {
    const p0 = points[(i - 1 + count) % count];
    const p1 = points[i];
    const p2 = points[(i + 1) % count];
    const p3 = points[(i + 2) % count];
    for (let s = 0; s < SAMPLES_PER_SEGMENT; s += 1) {
      raw.push(catmullRomPoint(p0, p1, p2, p3, s / SAMPLES_PER_SEGMENT));
    }
  }
  const samples = raw.map((p, i) => {
    const next = raw[(i + 1) % raw.length];
    const prev = raw[(i - 1 + raw.length) % raw.length];
    return { x: p.x, y: p.y, angle: Math.atan2(next.y - prev.y, next.x - prev.x), arc: 0, curve: 0 };
  });
  // Arc length along the loop.
  let total = 0;
  for (let i = 0; i < samples.length; i += 1) {
    const next = samples[(i + 1) % samples.length];
    total += Math.hypot(next.x - samples[i].x, next.y - samples[i].y);
    samples[i].arc = total;
  }
  const length = total;
  for (let i = 0; i < samples.length; i += 1) samples[i].arc /= length; // 0..1 fractions
  // Curvature: how sharply the heading turns over the next stretch (0 straight, ~1 hairpin).
  for (let i = 0; i < samples.length; i += 1) {
    const ahead = samples[(i + 28) % samples.length];
    let turn = Math.abs(normalizeAngle(ahead.angle - samples[i].angle));
    samples[i].curve = Math.min(1, turn / 1.1);
  }
  return { samples, length, halfWidth: TRACK_HALF_WIDTH, field: FIELD };
}

/** Wrap an angle to (-PI, PI]. */
export function normalizeAngle(angle) {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle <= -Math.PI) angle += Math.PI * 2;
  return angle;
}

/**
 * Nearest centreline sample to (x, y). Searches a window around the previous
 * index (cars move a few units a step) and falls back to a full scan, so a
 * teleport (reset, shot staging) still lands on the right sample.
 */
export function nearestSampleIndex(track, x, y, previousIndex) {
  const n = track.samples.length;
  const distanceSquared = (i) => {
    const s = track.samples[i];
    const dx = s.x - x;
    const dy = s.y - y;
    return dx * dx + dy * dy;
  };
  if (previousIndex === undefined || previousIndex === null) {
    let best = 0;
    let bestDistance = Infinity;
    for (let i = 0; i < n; i += 1) {
      const d = distanceSquared(i);
      if (d < bestDistance) { bestDistance = d; best = i; }
    }
    return best;
  }
  let best = previousIndex;
  let bestDistance = distanceSquared(previousIndex);
  const WINDOW = 48;
  for (let off = -WINDOW; off <= WINDOW; off += 1) {
    const i = (previousIndex + off + n) % n;
    const d = distanceSquared(i);
    if (d < bestDistance) { bestDistance = d; best = i; }
  }
  // If the window's best is at its edge, the car jumped further than expected.
  if (Math.abs(((best - previousIndex + n + WINDOW) % n) - WINDOW) >= WINDOW - 1) {
    for (let i = 0; i < n; i += 1) {
      const d = distanceSquared(i);
      if (d < bestDistance) { bestDistance = d; best = i; }
    }
  }
  return best;
}

/** Signed distance from the centreline at sample i: positive = left of travel. */
export function signedOffset(track, index, x, y) {
  const s = track.samples[index];
  const dx = x - s.x;
  const dy = y - s.y;
  return -Math.sin(s.angle) * dx + Math.cos(s.angle) * dy;
}

/** The five named corners, for the clean-corner bonus and the track labels. */
export const CORNERS = [
  { name: 'T1 Harbour Hairpin', at: 0.30, labelX: 1152, labelY: 392 },
  { name: 'T2 Sunset Bend', at: 0.40, labelX: 1010, labelY: 300 },
  { name: 'T3 Gull S-Curve', at: 0.55, labelX: 640, labelY: 250 },
  { name: 'T4 Lighthouse Dip', at: 0.68, labelX: 300, labelY: 120 },
  { name: 'T5 Anchor Turn', at: 0.88, labelX: 150, labelY: 420 },
];

/** Three amber boost pads, placed on straights so reaching one is a line choice. */
export const BOOST_PADS = [
  { at: 0.08, takenLap: -1 },
  { at: 0.45, takenLap: -1 },
  { at: 0.76, takenLap: -1 },
];
