// Everything drawn in world space: the harbour (sea, sand, grass), the
// Tidebreak Circuit itself (asphalt, curbs, start/finish, boost pads, corner
// names), the scenery, the ghost lap and the four race cars — each car a
// different silhouette so you can tell them apart at a glance.
import { FIELD, PALETTE, TRACK_HALF_WIDTH, CARS } from './config.js';
import { CORNERS, BOOST_PADS } from './trackGeometry.js';
import { CAR_LENGTH, CAR_WIDTH } from './carPhysics.js';
import { makeRandom } from './random.js';

/** Scenery placed once from a fixed seed: trees, crates and a lighthouse. */
export function buildScenery(track) {
  const random = makeRandom(20261203);
  const trees = [];
  const crates = [];
  for (let tries = 0; tries < 260 && trees.length < 46; tries += 1) {
    const x = 30 + random() * (FIELD.width - 60);
    const y = 30 + random() * (FIELD.height - 60);
    const nearest = nearestDistanceToTrack(track, x, y);
    if (nearest < 78) continue;
    if (y > 620 && x > 700) continue; // keep the harbour water clear
    trees.push({ x, y, r: 9 + random() * 7 });
  }
  for (let i = 0; i < 8; i += 1) {
    crates.push({ x: 980 + (i % 4) * 34, y: 640 + Math.floor(i / 4) * 30, w: 26, h: 20, hue: ['#b5672f', '#7a5a34', '#9c4a2f'][i % 3] });
  }
  return { trees, crates, lighthouse: { x: 1180, y: 130 } };
}

function nearestDistanceToTrack(track, x, y) {
  let best = Infinity;
  for (let i = 0; i < track.samples.length; i += 24) {
    const s = track.samples[i];
    const d = Math.hypot(s.x - x, s.y - y);
    if (d < best) best = d;
  }
  return best;
}

function strokeCentreline(ctx, track, width, style) {
  ctx.strokeStyle = style;
  ctx.lineWidth = width;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();
  const s0 = track.samples[0];
  ctx.moveTo(s0.x, s0.y);
  for (let i = 1; i < track.samples.length; i += 1) ctx.lineTo(track.samples[i].x, track.samples[i].y);
  ctx.closePath();
  ctx.stroke();
}

/** The red/cream curb: dashed strokes along both edges of the asphalt. */
function drawCurbs(ctx, track) {
  const n = track.samples.length;
  for (const side of [-1, 1]) {
    for (let i = 0; i < n; i += 8) {
      const a = track.samples[i];
      const b = track.samples[(i + 8) % n];
      const dashRed = Math.floor(i / 8) % 2 === 0;
      ctx.strokeStyle = dashRed ? PALETTE.curbRed : PALETTE.curbCream;
      ctx.lineWidth = 7;
      ctx.lineCap = 'butt';
      ctx.beginPath();
      ctx.moveTo(a.x - Math.sin(a.angle) * side * TRACK_HALF_WIDTH, a.y + Math.cos(a.angle) * side * TRACK_HALF_WIDTH);
      ctx.lineTo(b.x - Math.sin(b.angle) * side * TRACK_HALF_WIDTH, b.y + Math.cos(b.angle) * side * TRACK_HALF_WIDTH);
      ctx.stroke();
    }
  }
}

function drawStartFinish(ctx, track) {
  const s = track.samples[0];
  const nx = -Math.sin(s.angle);
  const ny = Math.cos(s.angle);
  const half = TRACK_HALF_WIDTH;
  const square = 12;
  const rows = 2;
  const cols = Math.floor((half * 2) / square);
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      const along = (r - rows / 2 + 0.5) * square;
      const across = -half + (c + 0.5) * square;
      const x = s.x + Math.cos(s.angle) * along + nx * across;
      const y = s.y + Math.sin(s.angle) * along + ny * across;
      ctx.fillStyle = (r + c) % 2 === 0 ? '#f5efdd' : '#1d1a16';
      ctx.fillRect(x - square / 2, y - square / 2, square, square);
    }
  }
  // FINISH banner above the line, so the line means something at a glance.
  ctx.save();
  ctx.translate(s.x + nx * 0, s.y + ny * -78);
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(-52, -15, 104, 30);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(-52, -15, 104, 30);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('FINISH', 0, 1);
  ctx.restore();
}

function drawBoostPads(ctx, track, raceTime) {
  const pulse = 0.75 + Math.sin(raceTime * 4) * 0.25;
  for (const pad of BOOST_PADS) {
    const index = Math.round(pad.at * (track.samples.length - 1));
    const s = track.samples[index];
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.rotate(s.angle);
    ctx.fillStyle = `rgba(255, 180, 0, ${0.85 * pulse})`;
    ctx.fillRect(-16, -TRACK_HALF_WIDTH + 6, 32, TRACK_HALF_WIDTH * 2 - 12);
    ctx.restore();
    // The label stays horizontal so it reads at a glance from any angle.
    ctx.fillStyle = '#fff3c4';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('BOOST', s.x, s.y);
  }
}

function drawCornerLabels(ctx) {
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (const corner of CORNERS) {
    ctx.fillStyle = 'rgba(24, 22, 18, 0.72)';
    const w = ctx.measureText(corner.name).width + 16;
    ctx.fillRect(corner.labelX - w / 2, corner.labelY - 11, w, 22);
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(corner.name, corner.labelX, corner.labelY + 1);
  }
}

function drawScenery(ctx, scenery) {
  // The harbour bay along the bottom-right: sea, sand, then grass.
  ctx.fillStyle = PALETTE.sea;
  ctx.beginPath();
  ctx.moveTo(640, 720);
  ctx.lineTo(1280, 720);
  ctx.lineTo(1280, 600);
  ctx.quadraticCurveTo(1080, 585, 940, 640);
  ctx.quadraticCurveTo(800, 690, 640, 720);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i += 1) {
    ctx.beginPath();
    const y = 668 + i * 12;
    ctx.moveTo(760 + i * 22, y);
    ctx.quadraticCurveTo(980, y - 6, 1240, y + 4);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.sand;
  ctx.beginPath();
  ctx.moveTo(640, 720);
  ctx.lineTo(1280, 720);
  ctx.lineTo(1280, 606);
  ctx.quadraticCurveTo(1080, 592, 940, 646);
  ctx.quadraticCurveTo(800, 694, 640, 720);
  ctx.closePath();
  ctx.fill();
  // The sea takes the bottom strip back: sand is a beach, not a field.
  ctx.fillStyle = PALETTE.sea;
  ctx.beginPath();
  ctx.moveTo(700, 720);
  ctx.lineTo(1280, 720);
  ctx.lineTo(1280, 640);
  ctx.quadraticCurveTo(1060, 628, 920, 676);
  ctx.quadraticCurveTo(820, 706, 700, 720);
  ctx.closePath();
  ctx.fill();

  for (const tree of scenery.trees) {
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.beginPath();
    ctx.ellipse(tree.x + 3, tree.y + 4, tree.r, tree.r * 0.7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4e7a35';
    ctx.beginPath();
    ctx.arc(tree.x, tree.y, tree.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6da24a';
    ctx.beginPath();
    ctx.arc(tree.x - 2, tree.y - 2, tree.r * 0.6, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const crate of scenery.crates) {
    ctx.fillStyle = crate.hue;
    ctx.fillRect(crate.x, crate.y, crate.w, crate.h);
    ctx.strokeStyle = 'rgba(0,0,0,0.3)';
    ctx.lineWidth = 2;
    ctx.strokeRect(crate.x, crate.y, crate.w, crate.h);
  }
  // Lighthouse on the point, top right.
  const lh = scenery.lighthouse;
  ctx.fillStyle = '#f2e6c8';
  ctx.fillRect(lh.x - 7, lh.y - 26, 14, 26);
  ctx.fillStyle = '#c65a3c';
  ctx.fillRect(lh.x - 7, lh.y - 14, 14, 8);
  ctx.fillStyle = '#2e2a24';
  ctx.beginPath();
  ctx.moveTo(lh.x - 9, lh.y - 26);
  ctx.lineTo(lh.x, lh.y - 36);
  ctx.lineTo(lh.x + 9, lh.y - 26);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 220, 120, 0.5)';
  ctx.beginPath();
  ctx.arc(lh.x, lh.y - 28, 16, 0, Math.PI * 2);
  ctx.fill();
}

/** Draw one car. Silhouettes differ by body type; the player also gets a tag. */
export function drawRaceCar(ctx, car, isPlayer, isGhost) {
  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.angle);
  if (isGhost) {
    ctx.globalAlpha = 0.38;
  }
  const halfL = CAR_LENGTH / 2;
  const halfW = CAR_WIDTH / 2;
  // Wheels.
  ctx.fillStyle = '#141210';
  const wheelPositions = [[-halfL + 7, -halfW - 1], [halfL - 8, -halfW - 1], [-halfL + 7, halfW - 2], [halfL - 8, halfW - 2]];
  for (const [wx, wy] of wheelPositions) ctx.fillRect(wx - 4, wy, 8, 4);
  // Body, by silhouette.
  ctx.fillStyle = car.def.color;
  ctx.strokeStyle = isPlayer ? '#ffffff' : 'rgba(0,0,0,0.35)';
  ctx.lineWidth = isPlayer ? 2.5 : 1.5;
  ctx.beginPath();
  if (car.def.body === 'pickup') {
    ctx.moveTo(-halfL, -halfW + 3);
    ctx.lineTo(-halfL + 5, -halfW);
    ctx.lineTo(halfL - 4, -halfW);
    ctx.quadraticCurveTo(halfL + 2, -halfW + 3, halfL + 2, 0);
    ctx.quadraticCurveTo(halfL + 2, halfW - 3, halfL - 4, halfW);
    ctx.lineTo(-halfL + 5, halfW);
    ctx.lineTo(-halfL, halfW - 3);
    ctx.closePath();
  } else if (car.def.body === 'roadster') {
    ctx.moveTo(-halfL + 2, -halfW + 2);
    ctx.quadraticCurveTo(0, -halfW - 2, halfL - 2, -halfW + 4);
    ctx.lineTo(halfL + 3, -halfW + 8);
    ctx.lineTo(halfL + 3, halfW - 8);
    ctx.lineTo(halfL - 2, halfW - 4);
    ctx.quadraticCurveTo(0, halfW + 2, -halfL + 2, halfW - 2);
    ctx.closePath();
  } else {
    ctx.roundRect(-halfL, -halfW, CAR_LENGTH, CAR_WIDTH, 6);
  }
  ctx.fill();
  ctx.stroke();
  // Cabin / windshield / bed, by silhouette.
  if (car.def.body === 'pickup') {
    ctx.fillStyle = '#2b2b26';
    ctx.fillRect(-halfL + 3, -halfW + 4, 12, CAR_WIDTH - 8);
    ctx.fillStyle = car.def.trim;
    ctx.fillRect(halfL - 12, -halfW + 3, 8, CAR_WIDTH - 6);
  } else if (car.def.body === 'roadster') {
    ctx.fillStyle = '#2b2b26';
    ctx.beginPath();
    ctx.ellipse(-2, 0, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (car.def.body === 'coupe') {
    ctx.fillStyle = '#20242c';
    ctx.beginPath();
    ctx.moveTo(-2, -halfW + 3);
    ctx.lineTo(halfL - 8, -halfW + 5);
    ctx.lineTo(halfL - 8, halfW - 5);
    ctx.lineTo(-2, halfW - 3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = car.def.trim;
    ctx.fillRect(-halfL + 4, -halfW + 4, 6, CAR_WIDTH - 8);
  } else {
    ctx.fillStyle = '#20242c';
    ctx.beginPath();
    ctx.roundRect(-6, -halfW + 3, 16, CAR_WIDTH - 6, 3);
    ctx.fill();
    ctx.fillStyle = car.def.trim;
    ctx.fillRect(-halfL + 4, -halfW + 4, 5, CAR_WIDTH - 8);
  }
  // Boost flame when boosting.
  if (car.boosting) {
    ctx.fillStyle = '#ffb400';
    ctx.beginPath();
    ctx.moveTo(-halfL - 2, -5);
    ctx.lineTo(-halfL - 14 - Math.random() * 8, 0);
    ctx.lineTo(-halfL - 2, 5);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  if (isPlayer && !isGhost) {
    ctx.save();
    ctx.translate(car.x, car.y - 30);
    ctx.fillStyle = PALETTE.playerTag;
    ctx.font = 'bold 12px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('YOU', 0, 0);
    ctx.fillStyle = '#ff7a1a';
    ctx.beginPath();
    ctx.moveTo(-5, 4);
    ctx.lineTo(5, 4);
    ctx.lineTo(0, 11);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  if (car.drafting && !isGhost) {
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = '#ffe9a8';
    ctx.lineWidth = 2;
    for (let i = 0; i < 3; i += 1) {
      const behind = 24 + i * 9;
      ctx.beginPath();
      ctx.moveTo(car.x - Math.cos(car.angle) * behind - Math.sin(car.angle) * 8, car.y - Math.sin(car.angle) * behind + Math.cos(car.angle) * 8);
      ctx.lineTo(car.x - Math.cos(car.angle) * (behind + 6) - Math.sin(car.angle) * 8, car.y - Math.sin(car.angle) * (behind + 6) + Math.cos(car.angle) * 8);
      ctx.stroke();
    }
    ctx.restore();
  }
}

/** The whole world: ground, sea, track, pads, labels, scenery, ghost, cars. */
export function drawWorld(ctx, track, scenery, cars, ghostSample, raceTime) {
  ctx.fillStyle = PALETTE.grass;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  // Mown stripes on the grass, for a sense of a kept park.
  ctx.fillStyle = PALETTE.grassDark;
  for (let i = 0; i < 6; i += 1) {
    ctx.fillRect(0, 60 + i * 120, FIELD.width, 60);
  }
  drawScenery(ctx, scenery);
  strokeCentreline(ctx, track, TRACK_HALF_WIDTH * 2 + 14, PALETTE.curbCream);
  strokeCentreline(ctx, track, TRACK_HALF_WIDTH * 2, PALETTE.asphalt);
  strokeCentreline(ctx, track, TRACK_HALF_WIDTH * 2 - 10, PALETTE.asphaltInner);
  drawCurbs(ctx, track);
  // Centre dashed line.
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 3;
  ctx.setLineDash([18, 22]);
  ctx.beginPath();
  const s0 = track.samples[0];
  ctx.moveTo(s0.x, s0.y);
  for (let i = 1; i < track.samples.length; i += 1) ctx.lineTo(track.samples[i].x, track.samples[i].y);
  ctx.closePath();
  ctx.stroke();
  ctx.setLineDash([]);
  drawStartFinish(ctx, track);
  drawBoostPads(ctx, track, raceTime);
  drawCornerLabels(ctx);
  if (ghostSample) {
    drawRaceCar(ctx, { x: ghostSample.x, y: ghostSample.y, angle: ghostSample.angle, def: CARS[0], boosting: false, drafting: false }, false, true);
  }
  for (const car of cars) drawRaceCar(ctx, car, car === cars[0], false);
}

export { CARS };
