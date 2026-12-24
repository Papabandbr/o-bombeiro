// Sistema genérico de partículas em pixel (gotas, pó, fumaça, brasas, brilhos)
// ax/ay: aceleração na tela (usada nas gotas do jato alto, que caem em arco)

function createParticleSystem() {
  return { list: [] };
}

function emit(ps, p) {
  ps.list.push({
    x: p.x,
    y: p.y,
    vx: p.vx || 0,
    vy: p.vy || 0,
    drag: p.drag || 0,
    ax: p.ax || 0,
    ay: p.ay || 0,
    life: p.life,
    maxLife: p.life,
    size: p.size || 1,
    grow: p.grow || 0,
    colors: p.colors,
    alpha: p.alpha ?? 1,
    fade: p.fade ?? true,
    onDeath: p.onDeath || null,
  });
}

function updateParticles(ps, dt) {
  const old = ps.list;
  ps.list = [];
  for (const p of old) {
    p.life -= dt;
    if (p.life <= 0) {
      if (p.onDeath) p.onDeath(p);
      continue;
    }
    if (p.drag) {
      const k = Math.max(0, 1 - p.drag * dt);
      p.vx *= k;
      p.vy *= k;
    }
    p.vx += p.ax * dt;
    p.vy += p.ay * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.size += p.grow * dt;
    ps.list.push(p);
  }
}

function drawParticles(ctx, ps) {
  for (const p of ps.list) {
    const t = 1 - p.life / p.maxLife;
    const color = p.colors[Math.min(p.colors.length - 1, Math.floor(t * p.colors.length))];
    // alfa em degraus, para manter o visual retrô
    const a = p.fade ? p.alpha * (Math.ceil((1 - t) * 4) / 4) : p.alpha;
    if (a <= 0) continue;
    const s = Math.max(1, Math.round(p.size));
    ctx.globalAlpha = a;
    ctx.fillStyle = color;
    ctx.fillRect(Math.round(p.x - s / 2), Math.round(p.y - s / 2), s, s);
  }
  ctx.globalAlpha = 1;
}
