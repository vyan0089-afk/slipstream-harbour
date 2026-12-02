// Everything drawn on top of the world: the race HUD (kept in a bar above the
// road, never over it), the title screen with car and cup pickers, the
// countdown, the pause overlay and the results table. Clickable title regions
// are exported so main.js can hit-test them.
import { FIELD, PALETTE, FONT, CARS, CUPS } from './config.js';
import { formatRaceTime } from './raceStandings.js';

/** Title-screen buttons, in logical coordinates, for click hit-testing. */
export function titleLayout() {
  return {
    carPrev: { x: 300, y: 330, w: 44, h: 44 },
    carNext: { x: 936, y: 330, w: 44, h: 44 },
    cupPrev: { x: 300, y: 420, w: 44, h: 44 },
    cupNext: { x: 936, y: 420, w: 44, h: 44 },
    start: { x: 490, y: 520, w: 300, h: 62 },
  };
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

function arrowButton(ctx, rect, label) {
  panel(ctx, rect.x, rect.y, rect.w, rect.h);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 26px ' + FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1);
}

export function drawTitleScreen(ctx, carIndex, cupIndex, best) {
  const layout = titleLayout();
  // Dim the track behind the panel so the title reads at a glance.
  ctx.fillStyle = 'rgba(20, 18, 14, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  panel(ctx, 240, 78, 800, 540);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.font = 'bold 54px ' + FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText('SLIPSTREAM', 640, 152);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 30px ' + FONT;
  ctx.fillText('H A R B O U R', 640, 192);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '16px ' + FONT;
  ctx.fillText('Tidebreak Circuit  •  Boost is earned, never free.', 640, 222);
  ctx.fillText('Draft behind a rival, corner clean, or hit a BOOST pad — then burn it with SPACE.', 640, 246);

  // Car picker.
  const car = CARS[carIndex];
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 20px ' + FONT;
  ctx.textAlign = 'left';
  ctx.fillText('YOUR CAR', 360, 322);
  arrowButton(ctx, layout.carPrev, '‹');
  arrowButton(ctx, layout.carNext, '›');
  ctx.fillStyle = car.color;
  ctx.beginPath();
  ctx.roundRect(480, 316, 320, 72, 10);
  ctx.fill();
  ctx.fillStyle = '#141210';
  ctx.font = 'bold 19px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText(car.name, 640, 344);
  ctx.font = '14px ' + FONT;
  ctx.fillText(car.blurb, 640, 368);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px ' + FONT;
  ctx.fillText(`Top ${Math.round(car.topSpeed * 1.8)} km/h  •  Grip ${car.grip.toFixed(1)}  •  Boost x${car.boostGain}`, 640, 402);

  // Cup picker.
  const cup = CUPS[cupIndex];
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 20px ' + FONT;
  ctx.textAlign = 'left';
  ctx.fillText('CUP', 360, 448);
  arrowButton(ctx, layout.cupPrev, '‹');
  arrowButton(ctx, layout.cupNext, '›');
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 22px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText(`${cup.name} — ${cup.laps} laps`, 640, 446);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '14px ' + FONT;
  ctx.fillText(cup.blurb, 640, 470);

  // Start button.
  panel(ctx, layout.start.x, layout.start.y, layout.start.w, layout.start.h);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.font = 'bold 26px ' + FONT;
  ctx.fillText('START RACE  ⏎', 640, layout.start.y + 40);

  ctx.fillStyle = PALETTE.muted;
  ctx.font = '14px ' + FONT;
  ctx.fillText('Arrows / WASD drive  •  SPACE boost  •  P pause  •  M mute  •  R restart', 640, 606);
  if (best) {
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 15px ' + FONT;
    ctx.fillText(`Best lap ${formatRaceTime(best.bestLap)}  •  Best finish ${best.bestFinish || '—'}`, 640, 632);
  } else {
    ctx.fillText('No results yet — your best lap and best finish will live here.', 640, 632);
  }
}

/** The race HUD: one bar across the top, off the road. */
export function drawRaceHud(ctx, race, player, ghost, muted, paused) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(0, 0, FIELD.width, 58);
  ctx.fillStyle = PALETTE.panelEdge;
  ctx.fillRect(0, 58, FIELD.width, 3);
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 24px ' + FONT;
  ctx.fillText(`LAP ${Math.min(player.lap, race.laps)}/${race.laps}`, 18, 30);
  ctx.font = 'bold 24px ' + FONT;
  ctx.fillStyle = race.playerPosition === 1 ? '#ffe9a8' : PALETTE.text;
  ctx.fillText(`POS ${race.playerPosition}/4`, 150, 30);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '16px ' + FONT;
  ctx.fillText(`TIME ${formatRaceTime(race.raceTime)}`, 300, 30);
  const bestLap = ghost.bestLapTime;
  ctx.fillText(`BEST LAP ${bestLap === null ? '--:--.---' : formatRaceTime(bestLap)}`, 480, 30);
  // Speed readout, big, top right.
  const kmh = Math.round(Math.abs(player.speed) * 1.8);
  ctx.textAlign = 'right';
  ctx.fillStyle = player.boosting ? '#ffb400' : PALETTE.text;
  ctx.font = 'bold 34px ' + FONT;
  ctx.fillText(`${kmh}`, 1080, 30);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '15px ' + FONT;
  ctx.fillText('km/h', 1130, 32);
  // Boost meter: label + bar, left of the speed readout, never under it.
  ctx.fillStyle = PALETTE.muted;
  ctx.font = 'bold 12px ' + FONT;
  ctx.textAlign = 'left';
  ctx.fillText('BOOST [SPACE]', 700, 30);
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(800, 22, 140, 14);
  ctx.fillStyle = player.boostMeter > 15 ? '#ffb400' : '#c65a3c';
  ctx.fillRect(800, 22, 140 * (player.boostMeter / 100), 14);
  if (player.drafting) {
    // Slipstream callout: a pill just below the HUD bar, over grass, not road.
    ctx.fillStyle = 'rgba(24, 22, 18, 0.82)';
    ctx.beginPath();
    ctx.roundRect(565, 66, 150, 26, 13);
    ctx.fill();
    ctx.strokeStyle = '#ffb400';
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = '#ffe9a8';
    ctx.font = 'bold 14px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('SLIPSTREAM +', 640, 84);
  }
  // Mute / pause state, far right.
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '15px ' + FONT;
  ctx.textAlign = 'right';
  ctx.fillText(muted ? 'MUTED (M)' : 'SOUND (M)', 1262, 16);
  ctx.fillText(paused ? 'PAUSED (P)' : 'PAUSE (P)', 1262, 40);

  // Lap counter also lives on the road's edge: a small flag at the line.
  ctx.textAlign = 'left';
}

export function drawCountdown(ctx, count) {
  ctx.fillStyle = 'rgba(20, 18, 14, 0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (count > 0) {
    ctx.fillStyle = '#ffb400';
    ctx.font = 'bold 120px ' + FONT;
    ctx.fillText(String(count), 640, 330);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 26px ' + FONT;
    ctx.fillText('Get ready — lights out on GO', 640, 430);
  } else {
    ctx.fillStyle = '#7ddc5a';
    ctx.font = 'bold 120px ' + FONT;
    ctx.fillText('GO!', 640, 330);
  }
}

export function drawPausedOverlay(ctx) {
  ctx.fillStyle = 'rgba(20, 18, 14, 0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 56px ' + FONT;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('PAUSED', 640, 320);
  ctx.font = '18px ' + FONT;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('P to resume  •  R to restart  •  Esc for the title screen', 640, 380);
}

export function drawResultsScreen(ctx, race, cars, best, isNewBestLap) {
  ctx.fillStyle = 'rgba(20, 18, 14, 0.62)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  panel(ctx, 290, 90, 700, 540);
  const title = race.result === 'win' ? 'YOU WIN!' : race.result === 'podium' ? `PODIUM — ${race.finalPosition}${race.finalPosition === 2 ? 'ND' : 'RD'} PLACE` : '4TH — SO CLOSE';
  ctx.fillStyle = race.result === 'win' ? '#ffe9a8' : PALETTE.text;
  ctx.font = 'bold 52px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText(title, 640, 168);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '17px ' + FONT;
  ctx.fillText(
    race.result === 'win'
      ? 'First across the line on the Tidebreak Circuit.'
      : race.result === 'podium'
        ? 'On the podium — one more draft and the win was yours.'
        : 'Last home. Draft more, brake later, burn the boost on the straight.',
    640, 204,
  );
  // Standings table.
  const order = [...cars].sort((a, b) => {
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return b.raceDistance - a.raceDistance;
  });
  ctx.font = '18px ' + FONT;
  ctx.textAlign = 'left';
  let y = 258;
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('POS', 340, y);
  ctx.fillText('DRIVER', 420, y);
  ctx.fillText('TIME', 760, y);
  y += 30;
  for (let i = 0; i < order.length; i += 1) {
    const car = order[i];
    const isPlayer = car === cars[0];
    ctx.fillStyle = isPlayer ? '#ffe9a8' : PALETTE.text;
    ctx.fillText(`${i + 1}`, 340, y);
    ctx.fillStyle = car.def.color;
    ctx.fillRect(392, y - 9, 18, 18);
    ctx.fillStyle = isPlayer ? '#ffe9a8' : PALETTE.text;
    ctx.fillText(`${car.def.name}${isPlayer ? '  (YOU)' : ''}`, 420, y);
    ctx.fillText(car.finished ? formatRaceTime(car.finishTime) : '—', 760, y);
    y += 30;
  }
  // Lap times.
  y += 12;
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '16px ' + FONT;
  ctx.fillText('YOUR LAPS', 340, y);
  y += 26;
  ctx.fillStyle = PALETTE.text;
  race.lapTimes.forEach((lapTime, i) => {
    ctx.fillText(`Lap ${i + 1}`, 340, y);
    ctx.fillText(formatRaceTime(lapTime), 470, y);
    if (best && best.bestLap === lapTime && isNewBestLap) {
      ctx.fillStyle = '#ffe9a8';
      ctx.fillText('★ NEW BEST LAP', 620, y);
      ctx.fillStyle = PALETTE.text;
    }
    y += 26;
  });
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '15px ' + FONT;
  ctx.textAlign = 'center';
  ctx.fillText('R — race again    •    Esc — back to title', 640, 596);
}
