// Particles and screen shake: tyre smoke when drifting or on grass, sparks
// when the wall scrapes, a gold flash on boost pads, and speed streaks when
// the boost fires. All drawn in world space, capped so the frame stays cheap.
export function makeParticleSystem() {
  return { particles: [], shake: 0 };
}

export function addScreenShake(system, amount) {
  system.shake = Math.min(9, system.shake + amount);
}

export function spawnTyreSmoke(system, x, y, angle) {
  if (system.particles.length > 320) return;
  const backX = x - Math.cos(angle) * 14;
  const backY = y - Math.sin(angle) * 14;
  system.particles.push({
    kind: 'smoke', x: backX, y: backY,
    vx: (Math.random() - 0.5) * 24, vy: (Math.random() - 0.5) * 24 - 8,
    life: 0.55, maxLife: 0.55, size: 7 + Math.random() * 6,
  });
}

export function spawnWallSparks(system, x, y, angle) {
  if (system.particles.length > 320) return;
  for (let i = 0; i < 6; i += 1) {
    const spread = angle + (Math.random() - 0.5) * 1.8;
    const speed = 120 + Math.random() * 160;
    system.particles.push({
      kind: 'spark', x, y,
      vx: Math.cos(spread) * speed, vy: Math.sin(spread) * speed,
      life: 0.3, maxLife: 0.3, size: 2 + Math.random() * 2,
    });
  }
}

export function spawnPadFlash(system, x, y) {
  if (system.particles.length > 320) return;
  for (let i = 0; i < 10; i += 1) {
    const a = Math.random() * Math.PI * 2;
    const speed = 40 + Math.random() * 90;
    system.particles.push({
      kind: 'pad', x, y,
      vx: Math.cos(a) * speed, vy: Math.sin(a) * speed,
      life: 0.45, maxLife: 0.45, size: 3 + Math.random() * 3,
    });
  }
}

export function spawnSpeedStreaks(system, x, y, angle, count) {
  if (system.particles.length > 320) return;
  for (let i = 0; i < count; i += 1) {
    const side = (Math.random() - 0.5) * 260;
    const behind = 60 + Math.random() * 180;
    const px = x - Math.cos(angle) * behind - Math.sin(angle) * side;
    const py = y - Math.sin(angle) * behind + Math.cos(angle) * side;
    system.particles.push({
      kind: 'streak', x: px, y: py,
      vx: Math.cos(angle) * 320, vy: Math.sin(angle) * 320,
      life: 0.22, maxLife: 0.22, size: 14 + Math.random() * 22, angle,
    });
  }
}

export function stepParticles(system, dt) {
  for (const p of system.particles) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.kind === 'smoke') p.size += 26 * dt;
    if (p.kind === 'spark') { p.vx *= 0.92; p.vy *= 0.92; }
  }
  system.particles = system.particles.filter((p) => p.life > 0);
  system.shake = Math.max(0, system.shake - dt * 22);
}

export function drawParticles(ctx, system) {
  for (const p of system.particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    if (p.kind === 'smoke') {
      ctx.fillStyle = `rgba(230, 225, 210, ${0.4 * alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'spark') {
      ctx.fillStyle = `rgba(255, 190, 60, ${alpha})`;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    } else if (p.kind === 'pad') {
      ctx.fillStyle = `rgba(255, 200, 40, ${alpha})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'streak') {
      ctx.strokeStyle = `rgba(255, 248, 230, ${0.5 * alpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.x, p.y);
      ctx.lineTo(p.x - Math.cos(p.angle) * p.size, p.y - Math.sin(p.angle) * p.size);
      ctx.stroke();
    }
  }
}

/** The shake offset to apply to the world transform this frame. */
export function shakeOffset(system) {
  if (system.shake <= 0.1) return { x: 0, y: 0 };
  return {
    x: (Math.random() - 0.5) * system.shake,
    y: (Math.random() - 0.5) * system.shake,
  };
}
