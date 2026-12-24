// Jato do extintor: água (normal, longo ou alto) ou pó químico.
// Núcleo contínuo + gotas/nuvem de pó + respingos + marcas no chão.
// A água e o pó param no primeiro obstáculo sólido; só o jato alto passa por cima.
// Obstáculos baixos (ex.: os cavaletes de obra) seguram o herói, mas o jato reto passa por
// cima deles. O jato alto, por sua vez, bate na copa de uma árvore frondosa e se desfaz nas
// folhas: o fogo debaixo dela só se apaga com um jato reto.

const DIRS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const AGUA = {
  branco: '#f8f8f8',
  clara: '#a8e0f8',
  media: '#58b0f0',
  escura: '#2c78d0',
  sombra: 'rgba(16,24,64,0.28)',
};

const PO = {
  branco: '#f8f8f8',
  claro: '#f0ead0',
  medio: '#d8ceb0',
  escuro: '#a89c84',
  sombra: 'rgba(40,32,24,0.22)',
};

// Eixo lateral sempre apontando para baixo/direita, para o lado sombreado ficar consistente
function lateralDe(dir) {
  return dir.x !== 0 ? { x: 0, y: 1 } : { x: 1, y: 0 };
}

function configDoJato(equip) {
  const agente = AGENTES[equip.agente];
  return agente.jatos ? JATOS[equip.jato] : agente.jato;
}

function agenteApaga(equip, foco) {
  return AGENTES[equip.agente].classes.includes(foco.classe);
}

function createJato() {
  return {
    ativo: false,
    len: 0,
    alcance: 0,
    arcoD: 0, // onde o arco do jato alto cairia (ele pode parar antes, numa copa)
    t: 0,
    acc: 0,
    origem: { x: 0, y: 0 },
    altura: 0,
    dir: DIRS.down,
    cfg: JATOS.normal,
    alvo: null,
    pocas: [],
  };
}

// Distância até o primeiro obstáculo. Os sólidos são a "pegada" dos objetos no chão,
// então o teste cobre a faixa vertical entre o bico e o chão logo abaixo dele.
function medirBloqueio(origem, dir, altura, alcance, livre) {
  const faixa = dir.x !== 0
    ? { x0: 0, x1: 0, y0: 2, y1: altura + 2 }
    : { x0: -SPRAY_BLOCK_HALF_WIDTH, x1: SPRAY_BLOCK_HALF_WIDTH, y0: 0, y1: altura };
  for (let s = 0; s <= alcance; s++) {
    const x = origem.x + dir.x * s;
    const y = origem.y + dir.y * s;
    for (let yy = faixa.y0; yy <= faixa.y1; yy += 2) {
      for (let xx = faixa.x0; xx <= faixa.x1; xx++) {
        if (!livre(x + xx, y + yy)) return s;
      }
    }
  }
  return alcance;
}

function medirAlvo(origem, dir, focos, cfg, limite) {
  let melhor = null;
  for (const f of focos) {
    if (f.extinto) continue;
    // no telhado (ou lá no alto, em cima de uma máquina), só o jato alto (que cai do alto) chega
    if ((f.telhado || f.alto) && !cfg.arco) continue;
    const dx = f.x - origem.x;
    const dy = f.cy - origem.y;
    const along = dx * dir.x + dy * dir.y;
    const lateral = Math.abs(dx * dir.y - dy * dir.x);
    if (lateral > SPRAY_HIT_HALF_WIDTH + f.r || along + f.r < 0) continue;
    // antes da zona de efeito, o jato passa direto pela chama
    if (along < cfg.zonaInicio) continue;
    // mirando de raspão, o jato ainda entra um pouco na chama
    const penetra = Math.max(2, Math.sqrt(Math.max(0, f.r * f.r - lateral * lateral)));
    const dist = Math.max(0, along - penetra);
    // em cima de um móvel, o jato passa por cima da frente dele até a chama
    const porCima = f.fundo && dist <= cfg.alcance && dist - f.fundo <= limite;
    if (dist > limite && !porCima) continue;
    if (!melhor || dist < melhor.dist) melhor = { foco: f, dist, centro: Math.min(along, cfg.alcance) };
  }
  return melhor;
}

function addPoca(jato, x, y, tipo) {
  const perto = jato.pocas.find((p) => p.tipo === tipo && Math.abs(p.x - x) < 5 && Math.abs(p.y - y) < 4);
  if (perto) {
    perto.r = Math.min(7, perto.r + 0.3);
    perto.life = 5;
  } else if (jato.pocas.length < 30) {
    jato.pocas.push({ x, y, r: 2, life: 5, tipo });
  }
}

function respingar(jato, ps, x, y, dir, acertando, livre, chao) {
  const n = acertando ? 2 : (Math.random() < 0.5 ? 1 : 0);
  for (let i = 0; i < n; i++) {
    const ang = Math.random() * Math.PI * 2;
    const v = rand(20, 55);
    emit(ps, {
      x,
      y,
      vx: Math.cos(ang) * v - dir.x * 20,
      vy: Math.sin(ang) * v - dir.y * 20,
      drag: 5,
      life: rand(0.12, 0.28),
      colors: [AGUA.branco, AGUA.clara],
      fade: false,
    });
  }
  if (!acertando && Math.random() < 0.08 && livre(x, chao)) addPoca(jato, x, chao, 'agua');
}

function emitirGota(jato, ps, livre) {
  const { origem, dir, altura } = jato;
  const lat = lateralDe(dir);
  const longo = jato.cfg.visual === 'agua-longo';
  const speed = longo ? rand(280, 330) : rand(170, 220);
  const lateral = longo ? rand(-6, 6) : rand(-14, 14);
  const alcance = Math.max(3, jato.len + rand(-3, 3));
  const acertando = !!jato.alvo;
  emit(ps, {
    x: origem.x + lat.x * rand(-1, 1),
    y: origem.y + lat.y * rand(-1, 1),
    vx: dir.x * speed + lat.x * lateral,
    vy: dir.y * speed + lat.y * lateral,
    life: alcance / speed,
    size: Math.random() < 0.25 ? 2 : 1,
    colors: [AGUA.branco, AGUA.clara, AGUA.media],
    fade: false,
    onDeath: (p) => respingar(jato, ps, p.x, p.y, dir, acertando, livre, p.y + altura),
  });
}

// Gota do jato alto: sobe e cai em parábola, pousando no fim do arco
function emitirGotaArco(jato, ps, livre) {
  const { origem, dir, altura } = jato;
  const lat = lateralDe(dir);
  const D = Math.max(4, jato.arcoD + rand(-4, 3));
  const vg = rand(135, 155);
  const T = D / vg;
  const h = SPRAY_ARC_HEIGHT * D;
  const g = (8 * h) / (T * T);
  const vz = (4 * h) / T;
  const lateral = rand(-6, 6);
  // enquanto o jato ainda está crescendo, a gota se desfaz no ar na ponta dele
  const vida = Math.min(T, (jato.len + 2) / vg);
  const pousou = vida >= T - 0.001;
  const acertando = !!jato.alvo;
  emit(ps, {
    x: origem.x,
    y: origem.y,
    vx: dir.x * vg + lat.x * lateral - (dir.x === 0 ? vz * SPRAY_ARC_SIDE : 0),
    vy: dir.y * vg + lat.y * lateral - vz,
    ax: dir.x === 0 ? g * SPRAY_ARC_SIDE : 0,
    ay: g,
    life: vida,
    size: Math.random() < 0.3 ? 2 : 1,
    colors: [AGUA.branco, AGUA.clara, AGUA.media, AGUA.clara],
    fade: false,
    onDeath: (p) => {
      if (pousou) respingar(jato, ps, p.x, p.y, dir, acertando, livre, p.y + altura);
    },
  });
}

function assentarPo(jato, ps, x, y, dir, chao, livre) {
  if (Math.random() < 0.45) {
    emit(ps, {
      x,
      y,
      vx: rand(-8, 8) - dir.x * 6,
      vy: rand(-10, -2) - dir.y * 6,
      drag: 2,
      life: rand(0.6, 1.1),
      size: rand(2, 3),
      grow: 5,
      colors: [PO.claro, PO.medio, PO.escuro],
      alpha: 0.6,
    });
  }
  if (Math.random() < 0.05 && livre(x, chao)) addPoca(jato, x, chao, 'po');
}

function emitirPo(jato, ps, livre) {
  const { origem, dir, altura } = jato;
  const lat = lateralDe(dir);
  const speed = rand(120, 160);
  const alcance = Math.max(3, jato.len + rand(-5, 2));
  const vida = alcance / speed;
  // o pó abre em leque, mas sem passar muito da largura do jato
  const lateral = (rand(-1, 1) * 9) / vida;
  emit(ps, {
    x: origem.x + lat.x * rand(-1, 1),
    y: origem.y + lat.y * rand(-1, 1),
    vx: dir.x * speed + lat.x * lateral,
    vy: dir.y * speed + lat.y * lateral,
    life: vida,
    size: Math.random() < 0.4 ? 2 : 1,
    grow: 2,
    colors: [PO.branco, PO.claro, PO.medio],
    alpha: 0.9,
    fade: false,
    onDeath: (p) => assentarPo(jato, ps, p.x, p.y, dir, p.y + altura, livre),
  });
}

// altura do arco do jato alto a "s" do bico, num arco que cai a D do bico
function alturaDoArco(s, D) {
  const u = s / D;
  return 4 * SPRAY_ARC_HEIGHT * D * u * (1 - u);
}

// até onde o arco do jato alto (que cairia a D do bico) vai antes de entrar numa copa de
// árvore. sobCopa(x, y, z): o ponto do chão (x, y) fica debaixo de uma copa que, ali,
// começa a z px do chão ou mais baixo.
function medirCopa(origem, dir, altura, D, sobCopa) {
  for (let s = 0; s <= D; s++) {
    const z = alturaDoArco(s, D) + altura;
    if (sobCopa(origem.x + dir.x * s, origem.y + dir.y * s + altura, z)) return s;
  }
  return D;
}

// o jato alto se desfazendo na copa: respingos e, de vez em quando, uma folha caindo
function respingarNaCopa(jato, ps) {
  const { origem, dir } = jato;
  const s = jato.len;
  const z = alturaDoArco(s, jato.arcoD);
  const lado = dir.x === 0 ? SPRAY_ARC_SIDE : 0;
  const x = origem.x + dir.x * s - z * lado;
  const y = origem.y + dir.y * s - z;
  emit(ps, {
    x: x + rand(-2, 2),
    y: y + rand(-2, 2),
    vx: rand(-30, 30),
    vy: rand(-25, 5),
    ay: 160,
    life: rand(0.15, 0.35),
    colors: [AGUA.branco, AGUA.clara],
    fade: false,
  });
  if (Math.random() < 0.06) {
    emit(ps, {
      x: x + rand(-4, 4),
      y,
      vx: rand(-14, 14),
      vy: rand(-6, 2),
      drag: 2,
      ay: 30,
      life: rand(0.7, 1.1),
      size: 2,
      colors: [COPA_CORES.clara, COPA_CORES.media],
      fade: false,
    });
  }
}

// sobCopa (opcional): ver medirCopa
function updateJato(jato, dt, ativo, origem, altura, dir, cfg, focos, ps, livre, sobCopa) {
  jato.t += dt;
  jato.ativo = ativo;
  jato.origem = origem;
  jato.altura = altura;
  jato.dir = dir;
  jato.cfg = cfg;

  const bloqueio = cfg.arco ? cfg.alcance : medirBloqueio(origem, dir, altura, cfg.alcance, livre);
  const alvo = ativo ? medirAlvo(origem, dir, focos, cfg, bloqueio) : null;
  let limite = bloqueio;
  if (alvo) limite = cfg.arco ? alvo.centro : alvo.dist;
  // o jato alto que entra numa copa no meio do caminho para nela, ainda no ar
  const corte = cfg.arco && sobCopa ? medirCopa(origem, dir, altura, limite, sobCopa) : limite;
  const naCopa = corte < limite - 0.5;
  jato.arcoD = limite;
  jato.alcance = naCopa ? corte : limite;

  const cresce = cfg.arco ? SPRAY_ARC_GROW_SPEED : SPRAY_GROW_SPEED;
  jato.len = ativo ? Math.min(jato.alcance, jato.len + cresce * dt) : 0;
  jato.alvo = alvo && !naCopa && jato.len >= limite - 0.5 ? alvo.foco : null;
  if (ativo && naCopa && jato.len >= corte - 0.5) respingarNaCopa(jato, ps);

  if (ativo) {
    const emitir = cfg.visual === 'po' ? emitirPo : cfg.arco ? emitirGotaArco : emitirGota;
    jato.acc += dt * (cfg.visual === 'po' ? 110 : 150);
    while (jato.acc >= 1) {
      jato.acc -= 1;
      emitir(jato, ps, livre);
    }
  }

  jato.pocas.forEach((p) => { p.life -= dt; });
  jato.pocas = jato.pocas.filter((p) => p.life > 0);
}

function drawPocas(ctx, jato) {
  for (const p of jato.pocas) {
    const a = Math.min(1, p.life / 1.5);
    const x = Math.round(p.x);
    const y = Math.round(p.y);
    const r = Math.round(p.r);
    if (p.tipo === 'po') {
      // pó assentado: mancha pontilhada
      ctx.globalAlpha = (Math.ceil(a * 4) / 4) * 0.7;
      const ry = Math.max(1, Math.round(r * 0.5));
      for (let yy = -ry; yy <= ry; yy++) {
        for (let xx = -r; xx <= r; xx++) {
          if ((xx * xx) / (r * r) + (yy * yy) / (ry * ry) > 1) continue;
          if (hash2(x + xx, y + yy) < 0.45) px(ctx, x + xx, y + yy, (xx + yy) & 1 ? PO.claro : PO.medio);
        }
      }
    } else {
      ctx.globalAlpha = (Math.ceil(a * 4) / 4) * 0.6;
      fillEllipse(ctx, x, y, r, Math.max(1, Math.round(r * 0.5)), AGUA.media);
      px(ctx, x - Math.floor(r / 2), y - 1, AGUA.clara);
    }
  }
  ctx.globalAlpha = 1;
}

function drawEsguicho(ctx, ox, oy, t, cor) {
  ctx.fillStyle = cor;
  if (Math.floor(t * 40) % 2 === 0) ctx.fillRect(ox - 1, oy - 1, 2, 2);
  else ctx.fillRect(ox, oy, 1, 1);
}

// perfil do jato (de um lado ao outro)
const PERFIS_AGUA = {
  2: [AGUA.clara, AGUA.media],
  3: [AGUA.escura, AGUA.clara, AGUA.escura],
  4: [AGUA.escura, AGUA.clara, AGUA.media, AGUA.escura],
};

function drawJatoReto(ctx, jato) {
  const { dir, t } = jato;
  const lat = lateralDe(dir);
  const ox = Math.round(jato.origem.x);
  const oy = Math.round(jato.origem.y);
  const len = Math.floor(jato.len);
  // o jato longo sai mais fino e firme; o normal abre em leque na ponta
  const longo = jato.cfg.visual === 'agua-longo';
  const fluxo = t * (longo ? 260 : 150);

  const trecho = [];
  for (let d = 0; d < len; d++) {
    const largura = longo ? (d < 8 ? 2 : 3) : (d < 4 ? 2 : d < 18 ? 3 : 4);
    const amp = longo ? clamp((d - 40) / 60, 0, 1) : clamp((d - 8) / 30, 0, 1);
    const ondula = Math.round(Math.sin(t * 18 + d * 0.25) * amp);
    const perfil = PERFIS_AGUA[largura];
    for (let w = 0; w < largura; w++) {
      // ponta do jato se desfazendo em gotas
      if (d > len - 6 && hash2(d * 7 + w, Math.floor(t * 24)) < 0.5) continue;
      let cor = perfil[w];
      if (cor === AGUA.clara && ((d - fluxo) % 12 + 12) % 12 < 3) cor = AGUA.branco;
      trecho.push({ d, off: w - Math.floor(largura / 2) + ondula, cor });
    }
  }

  ctx.fillStyle = AGUA.sombra;
  for (const s of trecho) {
    ctx.fillRect(ox + dir.x * s.d + lat.x * s.off + 1, oy + dir.y * s.d + lat.y * s.off + 3, 1, 1);
  }
  for (const s of trecho) {
    ctx.fillStyle = s.cor;
    ctx.fillRect(ox + dir.x * s.d + lat.x * s.off, oy + dir.y * s.d + lat.y * s.off, 1, 1);
  }

  drawEsguicho(ctx, ox, oy, t, AGUA.branco);
}

// Jato alto: arco por cima dos obstáculos, com a sombra correndo pelo chão
function drawJatoArco(ctx, jato) {
  const { dir, t } = jato;
  const ox = jato.origem.x;
  const oy = jato.origem.y;
  const D = Math.max(1, jato.arcoD);
  const h = SPRAY_ARC_HEIGHT * D;
  const len = jato.len;
  const fluxo = t * 140;

  const alturaEm = (s) => {
    const u = s / D;
    return 4 * h * u * (1 - u);
  };
  // quanto mais alto, mais "perto da câmera": o jato engorda no meio do arco
  const grosso = (z) => (z > h * 0.55 ? 3 : 2);

  // mirando na vertical, o arco se curva para o lado, deixando a sombra reta no chão
  const lado = dir.x === 0 ? SPRAY_ARC_SIDE : 0;

  // sombra no chão, pontilhada
  ctx.fillStyle = AGUA.sombra;
  for (let s = 2; s < len; s += 2) {
    ctx.fillRect(Math.round(ox + dir.x * s), Math.round(oy + dir.y * s + jato.altura), 2, 1);
  }

  const pontos = [];
  for (let s = 0; s < len; s += 0.5) {
    // ponta do arco se desfazendo em gotas
    if (s > len - 6 && hash2(Math.floor(s * 2), Math.floor(t * 24)) < 0.5) continue;
    const z = alturaEm(s);
    pontos.push({ s, g: grosso(z), x: Math.round(ox + dir.x * s - z * lado), y: Math.round(oy + dir.y * s - z) });
  }

  for (const p of pontos) {
    ctx.fillStyle = AGUA.escura;
    ctx.fillRect(p.x, p.y, p.g, p.g);
  }
  for (const p of pontos) {
    ctx.fillStyle = AGUA.media;
    ctx.fillRect(p.x, p.y, p.g, p.g - 1);
  }
  for (const p of pontos) {
    const brilha = ((p.s - fluxo) % 14 + 14) % 14 < 3;
    ctx.fillStyle = brilha ? AGUA.branco : AGUA.clara;
    ctx.fillRect(p.x, p.y, 1, 1);
  }

  drawEsguicho(ctx, Math.round(ox), Math.round(oy), t, AGUA.branco);
}

// Pó químico: leque denso de pó saindo do bico (a nuvem vem das partículas)
function drawJatoPo(ctx, jato) {
  const { dir, t } = jato;
  const lat = lateralDe(dir);
  const ox = Math.round(jato.origem.x);
  const oy = Math.round(jato.origem.y);
  const len = Math.floor(jato.len);
  const quadro = Math.floor(t * 20);
  const cores = [PO.branco, PO.claro, PO.medio];

  const trecho = [];
  for (let d = 0; d < len; d++) {
    const meia = Math.floor(1 + (d / Math.max(1, len)) * 3);
    const densidade = 0.85 - (d / Math.max(1, len)) * 0.55;
    for (let w = -meia; w <= meia; w++) {
      if (hash2(d * 13 + w, quadro) > densidade) continue;
      const cor = cores[Math.floor(hash2(d + 7, w * 3 + quadro) * cores.length)];
      trecho.push({ x: ox + dir.x * d + lat.x * w, y: oy + dir.y * d + lat.y * w, cor });
    }
  }

  ctx.fillStyle = PO.sombra;
  for (const p of trecho) ctx.fillRect(p.x + 1, p.y + 3, 1, 1);
  for (const p of trecho) {
    ctx.fillStyle = p.cor;
    ctx.fillRect(p.x, p.y, 1, 1);
  }

  drawEsguicho(ctx, ox, oy, t, PO.branco);
}

function drawJato(ctx, jato) {
  if (!jato.ativo || jato.len < 1) return;
  if (jato.cfg.visual === 'po') drawJatoPo(ctx, jato);
  else if (jato.cfg.arco) drawJatoArco(ctx, jato);
  else drawJatoReto(ctx, jato);
}
