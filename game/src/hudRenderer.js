// Everything drawn on top of the world: the race HUD (four zones — position
// pill top-centre, minimap top-right, speed+boost bottom-right, transient
// messages in the centre), the title screen with car and cup pickers, the
// countdown, the pause overlay and the results table. Clickable title regions
// are exported so main.js can hit-test them.
//
// v2 (YouTube references: GDC 2024 Art Direction for AAA UI, SuperTuxKart race
// UI overhaul, Formula Legends): one visual grammar on every screen; every
// HUD text has a black outline (readable over any background); numbers use a
// monospace face; nothing permanent lives outside the four HUD zones.
import { FIELD, PALETTE, FONT_UI, FONT_DISPLAY, FONT_NUM, CARS, CUPS, CUP_POINTS } from './config.js';
import { formatRaceTime } from './raceStandings.js';
import { BOOST_PADS } from './trackGeometry.js';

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

/** Transient pop-ups, fed by main.js (position changes, lap completions). */
let posPop = null; // { from, to, time }
let lapPop = null; // { lap, lapTime, isBest, delta, time }
export function notifyPositionChange(from, to, now) {
  if (from !== to) posPop = { from, to, time: now };
}
export function notifyLapComplete(lap, lapTime, bestLapTime, now) {
  const isBest = bestLapTime !== null && lapTime <= bestLapTime + 0.0005;
  const delta = bestLapTime !== null && !isBest ? lapTime - bestLapTime : null;
  lapPop = { lap, lapTime, isBest, delta, time: now };
}

/** Text with a black outline: readable over grass, sea, asphalt and sky. */
function otext(ctx, text, x, y, font, fill, align = 'left', baseline = 'alphabetic') {
  const size = parseInt(/(\d+)px/.exec(font)?.[1] || '16', 10);
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = baseline;
  ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(12, 10, 8, 0.92)';
  ctx.lineWidth = Math.max(3, Math.round(size / 6));
  ctx.strokeText(text, x, y);
  ctx.fillStyle = fill;
  ctx.fillText(text, x, y);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PALETTE.panel;
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
}

function roundPanel(ctx, x, y, w, h, r, edge = PALETTE.panelEdge) {
  ctx.fillStyle = PALETTE.panel;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
  ctx.strokeStyle = edge;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function arrowButton(ctx, rect, label) {
  panel(ctx, rect.x, rect.y, rect.w, rect.h);
  otext(ctx, label, rect.x + rect.w / 2, rect.y + rect.h / 2 + 1, '700 26px ' + FONT_UI, PALETTE.text, 'center', 'middle');
}

export function drawTitleScreen(ctx, carIndex, cupIndex, best) {
  const layout = titleLayout();
  // Dim the track behind the panel so the title reads at a glance.
  ctx.fillStyle = 'rgba(20, 18, 14, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  panel(ctx, 240, 78, 800, 540);
  otext(ctx, 'SLIPSTREAM', 640, 152, '700 54px ' + FONT_DISPLAY, PALETTE.panelEdge, 'center');
  otext(ctx, 'H A R B O U R', 640, 192, '700 30px ' + FONT_DISPLAY, PALETTE.text, 'center');
  otext(ctx, 'Tidebreak Circuit  •  Boost is earned, never free.', 640, 222, '600 16px ' + FONT_UI, PALETTE.muted, 'center');
  otext(ctx, 'Draft behind a rival, corner clean, or hit a BOOST pad — then burn it with SPACE.', 640, 246, '600 16px ' + FONT_UI, PALETTE.muted, 'center');

  // Car picker.
  const car = CARS[carIndex];
  otext(ctx, 'YOUR CAR', 360, 322, '700 20px ' + FONT_UI, PALETTE.text, 'left');
  arrowButton(ctx, layout.carPrev, '‹');
  arrowButton(ctx, layout.carNext, '›');
  ctx.fillStyle = car.color;
  ctx.beginPath();
  ctx.roundRect(480, 316, 320, 72, 10);
  ctx.fill();
  ctx.fillStyle = '#141210';
  ctx.font = '700 19px ' + FONT_UI;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(car.name, 640, 344);
  ctx.font = '400 14px ' + FONT_UI;
  ctx.fillText(car.blurb, 640, 368);
  otext(ctx, `Top ${Math.round(car.topSpeed * 1.8)} km/h  •  Grip ${car.grip.toFixed(1)}  •  Boost x${car.boostGain}`, 640, 402, '400 13px ' + FONT_UI, PALETTE.muted, 'center');

  // Cup picker.
  const cup = CUPS[cupIndex];
  otext(ctx, 'CUP', 360, 448, '700 20px ' + FONT_UI, PALETTE.text, 'left');
  arrowButton(ctx, layout.cupPrev, '‹');
  arrowButton(ctx, layout.cupNext, '›');
  otext(ctx, `${cup.name} — ${cup.laps} laps`, 640, 446, '700 22px ' + FONT_UI, PALETTE.text, 'center');
  otext(ctx, cup.blurb, 640, 470, '400 14px ' + FONT_UI, PALETTE.muted, 'center');

  // Start button.
  panel(ctx, layout.start.x, layout.start.y, layout.start.w, layout.start.h);
  otext(ctx, 'START RACE  ⏎', 640, layout.start.y + 40, '700 26px ' + FONT_UI, PALETTE.panelEdge, 'center');

  otext(ctx, 'Arrows / WASD drive  •  SPACE boost  •  P pause  •  M mute  •  R restart', 640, 606, '400 14px ' + FONT_UI, PALETTE.muted, 'center');
  if (best) {
    otext(ctx, `Best lap ${formatRaceTime(best.bestLap)}  •  Best finish ${best.bestFinish || '—'}`, 640, 632, '700 15px ' + FONT_UI, '#ffe9a8', 'center');
  } else {
    otext(ctx, 'No results yet — your best lap and best finish will live here.', 640, 632, '400 14px ' + FONT_UI, PALETTE.muted, 'center');
  }
}

/** Minimap, top-right: track outline, start line, boost pads, four car dots. */
function drawMinimap(ctx, track, cars) {
  const PX = 1044;
  const PY = 8;
  const PW = 228;
  const PH = 132;
  roundPanel(ctx, PX, PY, PW, PH, 10);
  // World bounds of the circuit, from the control points.
  const minX = 152;
  const minY = 148;
  const spanX = 1000;
  const spanY = 408;
  const scale = Math.min((PW - 24) / spanX, (PH - 24) / spanY);
  const ox = PX + 12 + ((PW - 24) - spanX * scale) / 2;
  const oy = PY + 12 + ((PH - 24) - spanY * scale) / 2;
  const mapX = (x) => ox + (x - minX) * scale;
  const mapY = (y) => oy + (y - minY) * scale;
  // Track outline.
  ctx.strokeStyle = '#b9b2a4';
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.beginPath();
  track.samples.forEach((s, i) => {
    if (i === 0) ctx.moveTo(mapX(s.x), mapY(s.y));
    else ctx.lineTo(mapX(s.x), mapY(s.y));
  });
  ctx.closePath();
  ctx.stroke();
  // Start/finish tick at sample 0.
  const s0 = track.samples[0];
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(mapX(s0.x) - Math.sin(s0.angle) * 6, mapY(s0.y) + Math.cos(s0.angle) * 6);
  ctx.lineTo(mapX(s0.x) + Math.sin(s0.angle) * 6, mapY(s0.y) - Math.cos(s0.angle) * 6);
  ctx.stroke();
  // Boost pads, amber.
  ctx.fillStyle = '#ffb400';
  for (const pad of BOOST_PADS) {
    const s = track.samples[Math.round(pad.at * (track.samples.length - 1))];
    ctx.beginPath();
    ctx.arc(mapX(s.x), mapY(s.y), 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Car dots: player white with a dark ring, rivals in their own colours.
  cars.forEach((car, i) => {
    const x = mapX(car.x);
    const y = mapY(car.y);
    if (i === 0) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#141210';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    } else {
      ctx.fillStyle = car.def.color;
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  otext(ctx, 'TIDEBREAK', PX + PW / 2, PY + PH - 8, '600 10px ' + FONT_UI, PALETTE.muted, 'center');
}

/** Speed + boost plate. Bottom-right over the harbour water on desktop;
 *  top-left on coarse-pointer (touch) devices, clear of the touch buttons. */
function drawSpeedBoost(ctx, player, raceTime, isCoarse) {
  const W = 276;
  const H = 100;
  const X = isCoarse ? 8 : FIELD.width - 8 - W;
  const Y = isCoarse ? 64 : FIELD.height - 8 - H;
  const drafting = player.drafting;
  const full = player.boostMeter >= 99;
  const pulse = full ? 0.55 + 0.45 * Math.sin(raceTime * 10) : 1;
  roundPanel(ctx, X, Y, W, H, 10, drafting ? `rgba(255, 180, 0, ${0.65 + 0.35 * Math.sin(raceTime * 6)})` : PALETTE.panelEdge);
  // Big speed digits, monospace; amber while boosting.
  otext(ctx, String(Math.round(Math.abs(player.speed) * 1.8)), X + 16, Y + 50, '700 46px ' + FONT_NUM, player.boosting ? '#ffb400' : PALETTE.text, 'left', 'middle');
  otext(ctx, 'km/h', X + W - 16, Y + 52, '600 14px ' + FONT_UI, PALETTE.muted, 'right', 'middle');
  // Boost label + bar. Drafting turns the label into live feedback.
  otext(
    ctx,
    drafting ? 'BOOST — DRAFTING +22/s' : 'BOOST  [SPACE]',
    X + 16,
    Y + 74,
    '700 12px ' + FONT_UI,
    drafting ? '#ffb400' : PALETTE.muted,
    'left',
  );
  const barX = X + 16;
  const barY = Y + 80;
  const barW = W - 32;
  const barH = 14;
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.fillRect(barX, barY, barW, barH);
  const fillW = barW * Math.max(0, Math.min(1, player.boostMeter / 100));
  ctx.fillStyle = player.boostMeter > 15 ? '#ffb400' : '#c65a3c';
  ctx.fillRect(barX, barY, fillW, barH);
  if (full) {
    ctx.fillStyle = `rgba(255, 255, 255, ${0.35 * pulse})`;
    ctx.fillRect(barX, barY, fillW, barH);
  }
  if (drafting) {
    // Animated chevrons crawling along the bar while it charges.
    ctx.fillStyle = 'rgba(255, 233, 168, 0.85)';
    const phase = (raceTime * 40) % 12;
    for (let x = barX + phase - 12; x < barX + fillW; x += 12) {
      ctx.fillRect(Math.max(barX, x), barY + 2, 4, barH - 4);
    }
  }
}

/** The race HUD, four zones only: position pill (top-centre), minimap
 *  (top-right), speed+boost (bottom-right), transient pops (centre). */
export function drawRaceHud(ctx, race, player, ghost, muted, paused, track, cars, isCoarse) {
  // --- Zone 1: position pill, top-centre. One dark backing, always legible.
  roundPanel(ctx, 440, 8, 400, 68, 12);
  otext(ctx, 'POS', 458, 27, '700 11px ' + FONT_UI, PALETTE.muted, 'left');
  otext(
    ctx,
    `${race.playerPosition}/4`,
    458,
    62,
    '700 34px ' + FONT_DISPLAY,
    race.playerPosition === 1 ? '#ffe9a8' : PALETTE.text,
    'left',
  );
  ctx.strokeStyle = 'rgba(255, 248, 234, 0.25)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(556, 20);
  ctx.lineTo(556, 64);
  ctx.stroke();
  otext(ctx, `⚑ LAP ${Math.min(player.lap, race.laps)}/${race.laps}`, 572, 34, '700 21px ' + FONT_UI, PALETTE.text, 'left');
  otext(ctx, `TIME ${formatRaceTime(race.raceTime)}`, 572, 60, '400 17px ' + FONT_NUM, PALETTE.text, 'left');
  const bestLap = ghost.bestLapTime;
  otext(ctx, `BEST ${bestLap === null ? '--:--.---' : formatRaceTime(bestLap)}`, 824, 60, '400 14px ' + FONT_NUM, PALETTE.muted, 'right');

  // --- Zone 2: minimap, top-right (also visible during the countdown).
  if (track && cars) drawMinimap(ctx, track, cars);

  // --- Zone 3: speed + boost, bottom-right (top-left on touch).
  drawSpeedBoost(ctx, player, race.raceTime, isCoarse);

  // --- Mute / pause state, top-left, small.
  otext(ctx, muted ? 'MUTED (M)' : 'SOUND (M)', 18, 24, '600 13px ' + FONT_UI, PALETTE.muted, 'left');
  otext(ctx, paused ? 'PAUSED (P)' : 'PAUSE (P)', 18, 46, '600 13px ' + FONT_UI, PALETTE.muted, 'left');

  // --- Zone 4: transient pops. Position change, then lap time vs best.
  if (posPop) {
    const age = race.raceTime - posPop.time;
    if (age < 2.5) {
      const alpha = age > 1.8 ? (2.5 - age) / 0.7 : 1;
      const up = posPop.to < posPop.from;
      ctx.save();
      ctx.globalAlpha = alpha;
      otext(
        ctx,
        `${up ? '▲ +' : '▼ −'}${Math.abs(posPop.to - posPop.from)}  POS ${posPop.to}/4`,
        640,
        104,
        '700 26px ' + FONT_DISPLAY,
        up ? '#7ddc5a' : '#ff6b5e',
        'center',
        'middle',
      );
      ctx.restore();
    } else {
      posPop = null;
    }
  }
  if (lapPop) {
    const age = race.raceTime - lapPop.time;
    if (age < 3) {
      const alpha = age > 2.2 ? (3 - age) / 0.8 : 1;
      ctx.save();
      ctx.globalAlpha = alpha;
      otext(
        ctx,
        `LAP ${lapPop.lap} — ${formatRaceTime(lapPop.lapTime)}`,
        640,
        138,
        '700 22px ' + FONT_UI,
        PALETTE.text,
        'center',
        'middle',
      );
      otext(
        ctx,
        lapPop.isBest ? '★ NEW BEST LAP' : `+${lapPop.delta.toFixed(3)} vs best`,
        640,
        164,
        '700 15px ' + FONT_UI,
        lapPop.isBest ? '#ffe9a8' : '#ff6b5e',
        'center',
        'middle',
      );
      ctx.restore();
    } else {
      lapPop = null;
    }
  }
}

export function drawCountdown(ctx, count) {
  ctx.fillStyle = 'rgba(20, 18, 14, 0.45)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (count > 0) {
    otext(ctx, String(count), 640, 330, '700 120px ' + FONT_DISPLAY, '#ffb400', 'center', 'middle');
    otext(ctx, 'Get ready — lights out on GO', 640, 430, '700 26px ' + FONT_UI, PALETTE.text, 'center', 'middle');
  } else {
    otext(ctx, 'GO!', 640, 330, '700 120px ' + FONT_DISPLAY, '#7ddc5a', 'center', 'middle');
  }
}

export function drawPausedOverlay(ctx) {
  ctx.fillStyle = 'rgba(20, 18, 14, 0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  otext(ctx, 'PAUSED', 640, 320, '700 56px ' + FONT_DISPLAY, PALETTE.text, 'center', 'middle');
  otext(ctx, 'P to resume  •  R to restart  •  Esc for the title screen', 640, 380, '400 18px ' + FONT_UI, PALETTE.muted, 'center', 'middle');
}

export function drawResultsScreen(ctx, race, cars, best, isNewBestLap) {
  ctx.fillStyle = 'rgba(20, 18, 14, 0.62)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  panel(ctx, 290, 90, 700, 540);
  const title = race.result === 'win' ? 'YOU WIN!' : race.result === 'podium' ? `PODIUM — ${race.finalPosition}${race.finalPosition === 2 ? 'ND' : 'RD'} PLACE` : '4TH — SO CLOSE';
  otext(ctx, title, 640, 168, '700 52px ' + FONT_DISPLAY, race.result === 'win' ? '#ffe9a8' : PALETTE.text, 'center');
  otext(
    ctx,
    race.result === 'win'
      ? 'First across the line on the Tidebreak Circuit.'
      : race.result === 'podium'
        ? 'On the podium — one more draft and the win was yours.'
        : 'Last home. Draft more, brake later, burn the boost on the straight.',
    640,
    204,
    '400 17px ' + FONT_UI,
    PALETTE.muted,
    'center',
  );
  // Standings table.
  const order = [...cars].sort((a, b) => {
    if (a.finished && b.finished) return a.finishTime - b.finishTime;
    if (a.finished) return -1;
    if (b.finished) return 1;
    return b.raceDistance - a.raceDistance;
  });
  let y = 258;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '600 18px ' + FONT_UI;
  ctx.fillText('POS', 340, y);
  ctx.fillText('DRIVER', 420, y);
  ctx.fillText('TIME', 760, y);
  y += 30;
  for (let i = 0; i < order.length; i += 1) {
    const car = order[i];
    const isPlayer = car === cars[0];
    ctx.fillStyle = isPlayer ? '#ffe9a8' : PALETTE.text;
    ctx.font = '600 18px ' + FONT_UI;
    ctx.fillText(`${i + 1}`, 340, y);
    ctx.fillStyle = car.def.color;
    ctx.fillRect(392, y - 9, 18, 18);
    ctx.fillStyle = isPlayer ? '#ffe9a8' : PALETTE.text;
    ctx.fillText(`${car.def.name}${isPlayer ? '  (YOU)' : ''}`, 420, y);
    ctx.font = '400 18px ' + FONT_NUM;
    ctx.fillText(car.finished ? formatRaceTime(car.finishTime) : '—', 760, y);
    y += 30;
  }
  // Lap times.
  y += 12;
  otext(ctx, 'YOUR LAPS', 340, y, '600 16px ' + FONT_UI, PALETTE.muted, 'left');
  y += 26;
  race.lapTimes.forEach((lapTime, i) => {
    otext(ctx, `Lap ${i + 1}`, 340, y, '400 16px ' + FONT_UI, PALETTE.text, 'left');
    otext(ctx, formatRaceTime(lapTime), 470, y, '400 16px ' + FONT_NUM, PALETTE.text, 'left');
    if (best && best.bestLap === lapTime && isNewBestLap) {
      otext(ctx, '★ NEW BEST LAP', 620, y, '700 16px ' + FONT_UI, '#ffe9a8', 'left');
    }
    y += 26;
  });
  // Total time + cup points (v2): the finish screen now closes the race.
  const player = cars[0];
  const totalTime = player.finished ? formatRaceTime(player.finishTime) : formatRaceTime(race.raceTime);
  const points = CUP_POINTS[race.finalPosition] ?? 0;
  y += 8;
  otext(ctx, 'TOTAL TIME', 340, y, '600 16px ' + FONT_UI, PALETTE.muted, 'left');
  otext(ctx, totalTime, 470, y, '700 16px ' + FONT_NUM, PALETTE.text, 'left');
  otext(ctx, 'CUP POINTS', 620, y, '600 16px ' + FONT_UI, PALETTE.muted, 'left');
  otext(ctx, `+${points} PTS`, 740, y, '700 16px ' + FONT_NUM, '#ffe9a8', 'left');
  otext(ctx, 'R — race again    •    Esc — back to title', 640, 596, '400 15px ' + FONT_UI, PALETTE.muted, 'center');
}
