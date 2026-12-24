// Machado (item do botão B): desenho em pixel art, golpe em arco e área de acerto.
// O golpe tem quatro poses (preparação, subida, meio e impacto). Os ângulos andam de 45 em
// 45 graus e saem sempre de dois desenhos-base (em pé e na diagonal) girados em múltiplos
// de 90 graus, para os pixels continuarem nítidos em qualquer direção.

const MACHADO_PALETA = {
  K: '#101018', // contorno
  R: '#e02818', // cabeça vermelha
  r: '#901010',
  w: '#f89888',
  G: '#c8c8d0', // aço da lâmina e da ponta
  g: '#707080',
  W: '#f8f8f8', // fio da lâmina
  H: '#c88a48', // cabo de madeira
  h: '#7a4a24',
  B: '#282830', // empunhadura de borracha
  b: '#585868',
};

// Em pé, com a lâmina para a direita e a ponta para a esquerda. O pivô é o ponto da
// empunhadura que fica na mão do bombeiro.
const MACHADO_RETO = [
  '............KK.',
  '....KKKKK..KWWK',
  '...KKwRRrKKGWWK',
  '.KKgKwRRrRRGWWK',
  'KgGGRwRRrRRGWWK',
  '.KKgKwRRrKKGWWK',
  '....KwRRrK.KWWK',
  '....KrrrrK..KK.',
  '.....KKKK......',
  '.....KHhK......',
  '.....KHhK......',
  '.....KHhK......',
  '.....KHhK......',
  '.....KHhK......',
  '.....KbBK......',
  '.....KBBK......',
  '.....KbBK......',
  '.....KKKK......',
];

// Versão pequena, para o HUD
const MACHADO_MINI = [
  '...KKKK.KK',
  '..KwRRrKWK',
  'KKKwRRrRWK',
  'KGGwRRrRWK',
  '.KKwRRrKWK',
  '..KrrrrKKK',
  '...KHhK...',
  '...KHhK...',
  '...KbBK...',
  '...KBBK...',
  '...KKKK...',
];

// A versão diagonal (apontando para cima e para a direita) é desenhada pelas mesmas regras
// da reta, mas na grade diagonal: s = x + y atravessa o machado (lâmina do lado de s maior)
// e k = x - y corre ao longo do cabo, em direção à cabeça.
function corMachadoDiagonal(s, k) {
  // cabeça (olho vermelho)
  if (s >= 16 && s <= 19 && k >= 0 && k <= 8) {
    if (k === 0) return 'r';
    if (s === 16) return 'w';
    return s === 19 ? 'r' : 'R';
  }
  // pescoço e lâmina, que se abre até o fio
  if (s === 20 && k >= 3 && k <= 5) return 'R';
  if (s === 21 && k >= 1 && k <= 7) return 'G';
  if ((s === 22 || s === 23) && k >= 0 && k <= 8) return 'W';
  if (s === 24 && k >= 1 && k <= 7) return 'W';
  // ponta (picareta)
  if ((s === 14 || s === 15) && k >= 3 && k <= 5) return 'G';
  if (s === 13 && k === 4) return 'g';
  // cabo e empunhadura
  if ((s === 17 || s === 18) && k >= -13 && k <= -1) {
    if (k <= -9) return s === 17 ? 'b' : 'B';
    return s === 17 ? 'H' : 'h';
  }
  return null;
}

function criarMachadoDiagonal(paleta) {
  const pintados = new Map();
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (let y = -4; y <= 24; y++) {
    for (let x = -4; x <= 24; x++) {
      const c = corMachadoDiagonal(x + y, x - y);
      if (!c) continue;
      pintados.set(`${x},${y}`, c);
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    }
  }
  // 1px de margem para o contorno
  const ox = 1 - minX;
  const oy = 1 - minY;
  const img = makeCanvas(maxX - minX + 3, maxY - minY + 3, (ctx) => {
    const tem = (x, y) => pintados.has(`${x},${y}`);
    for (let y = minY - 1; y <= maxY + 1; y++) {
      for (let x = minX - 1; x <= maxX + 1; x++) {
        const c = pintados.get(`${x},${y}`);
        if (c) px(ctx, x + ox, y + oy, paleta[c]);
        else if (tem(x - 1, y) || tem(x + 1, y) || tem(x, y - 1) || tem(x, y + 1)) px(ctx, x + ox, y + oy, paleta.K);
      }
    }
  });
  // pivô no meio da empunhadura (k = -11, s = 17.5)
  return { img, pvx: 3 + ox, pvy: 14 + oy };
}

// o MACHADO MÁGICO (item secreto da fase 2 - F, ver data/machado-magico.js) é o mesmo desenho,
// com a cabeça azul
const MACHADO_PALETA_MAGICO = { ...MACHADO_PALETA, R: '#2870e8', r: '#143c98', w: '#98d0f8' };

function criarSpritesMachado(paleta) {
  const reto = { img: makeSprite(MACHADO_RETO, paleta), pvx: 6, pvy: 15 };
  const diag = criarMachadoDiagonal(paleta);
  const espelhar = (b) => ({ img: flipSprite(b.img), pvx: b.img.width - 1 - b.pvx, pvy: b.pvy });
  return {
    reto,
    diag,
    retoEsp: espelhar(reto),
    diagEsp: espelhar(diag),
    icone: reto.img,
    mini: makeSprite(MACHADO_MINI, paleta),
  };
}

const SPRITES_MACHADO = criarSpritesMachado(MACHADO_PALETA);
const SPRITES_MACHADO_MAGICO = criarSpritesMachado(MACHADO_PALETA_MAGICO);

// ---------- golpe ----------

const MACHADO_DURACAO = 0.34;
const MACHADO_POSES = [0, 0.09, 0.13, 0.17]; // início de cada pose
const MACHADO_IMPACTO = MACHADO_POSES[3];

// ângulo de cada pose, em passos de 45° (0 = para cima, sentido horário).
// espelho: o golpe gira no sentido anti-horário, então a lâmina precisa ficar do outro lado.
const MACHADO_GIRO = {
  right: { angulos: [-1, 0, 1, 2], espelho: false },
  down: { angulos: [1, 2, 3, 4], espelho: false },
  up: { angulos: [-3, -2, -1, 0], espelho: false },
  left: { angulos: [1, 0, -1, -2], espelho: true },
};

// ombro (no sprite do bombeiro) em torno do qual o braço gira o machado
const MACHADO_OMBRO = {
  right: { x: 8, y: 14 },
  left: { x: 7, y: 14 },
  down: { x: 9, y: 15 },
  up: { x: 7, y: 13 },
};

// magico: golpe do Machado Mágico (desenhado em azul; a força extra é decidida em fase.js)
function iniciarGolpe(p, magico = false) {
  p.golpe = { t: 0, dir: p.dir, acertou: false, magico };
  p.golpeMagico = magico; // fica até o próximo golpe (o impacto pode vir no quadro em que ele acaba)
}

// Avança o golpe; devolve true só no quadro em que o machado chega ao impacto.
function atualizarGolpe(p, dt) {
  const g = p.golpe;
  if (!g) return false;
  g.t += dt;
  let impacto = false;
  if (!g.acertou && g.t >= MACHADO_IMPACTO) {
    g.acertou = true;
    impacto = true;
  }
  if (g.t >= MACHADO_DURACAO) p.golpe = null;
  return impacto;
}

function poseDoGolpe(g) {
  let i = 0;
  while (i < MACHADO_POSES.length - 1 && g.t >= MACHADO_POSES[i + 1]) i++;
  return i;
}

// Área (no chão) atingida pelo machado, logo à frente do bombeiro
function areaDoGolpe(p) {
  const cx = p.x + p.w / 2;
  switch (p.dir) {
    case 'right': return { x: p.x + p.w, y: p.y - 8, w: 16, h: 14 };
    case 'left': return { x: p.x - 16, y: p.y - 8, w: 16, h: 14 };
    case 'down': return { x: cx - 9, y: p.y + p.h, w: 18, h: 14 };
    default: return { x: cx - 9, y: p.y - 18, w: 18, h: 18 };
  }
}

function baseDaPose(a, espelho, sprites) {
  const n = ((a % 8) + 8) % 8;
  if (!espelho) {
    if (n % 2 === 0) return { base: sprites.reto, q: n / 2 };
    return { base: sprites.diag, q: (n - 1) / 2 };
  }
  // a diagonal espelhada aponta para cima e para a esquerda (ângulo 7)
  if (n % 2 === 0) return { base: sprites.retoEsp, q: n / 2 };
  return { base: sprites.diagEsp, q: ((n + 1) / 2) % 4 };
}

function desenharMachadoNaMao(ctx, a, espelho, hx, hy, magico) {
  const { base, q } = baseDaPose(a, espelho, magico ? SPRITES_MACHADO_MAGICO : SPRITES_MACHADO);
  ctx.save();
  ctx.translate(hx, hy);
  ctx.rotate(q * Math.PI / 2);
  ctx.drawImage(base.img, -base.pvx, -base.pvy);
  ctx.restore();
}

function vetorDoAngulo(a) {
  const th = a * Math.PI / 4;
  return { x: Math.sin(th), y: -Math.cos(th) };
}

// Rastro do golpe: uma meia-lua que engrossa perto da posição atual do machado
function desenharRastro(ctx, hx, hy, a0, a1, forca) {
  const passos = 28;
  const raioExterno = 14;
  for (let i = 0; i <= passos; i++) {
    const f = i / passos;
    const v = vetorDoAngulo(a0 + (a1 - a0) * f);
    const espessura = Math.round(1 + f * 4 * forca);
    for (let r = raioExterno - espessura; r <= raioExterno; r++) {
      const x = Math.round(hx + v.x * r);
      const y = Math.round(hy + v.y * r);
      const borda = r >= raioExterno - 1;
      ctx.globalAlpha = borda ? 0.9 * forca : 0.45 * forca;
      px(ctx, x, y, borda ? '#ffffff' : '#c8e0f8');
    }
  }
  ctx.globalAlpha = 1;
}

// Dados para desenhar o golpe: posição da mão, ângulo atual e se fica atrás do corpo
function montarGolpe(p, spriteX, spriteY) {
  const g = p.golpe;
  const giro = MACHADO_GIRO[g.dir];
  const pose = poseDoGolpe(g);
  const a = giro.angulos[pose];
  const ombro = MACHADO_OMBRO[g.dir];
  const v = vetorDoAngulo(a);
  const hx = spriteX + ombro.x + Math.round(v.x * 3);
  const hy = spriteY + ombro.y + Math.round(v.y * 3);
  const n = ((a % 8) + 8) % 8;
  return { g, giro, pose, a, hx, hy, atras: n === 7 || n === 0 || n === 1 };
}

function desenharGolpe(ctx, m) {
  const { g, giro, pose, a, hx, hy } = m;
  if (pose === 2) {
    desenharRastro(ctx, hx, hy, giro.angulos[1], a, 1);
  } else if (pose === 3 && g.t < MACHADO_IMPACTO + 0.07) {
    const forca = 1 - (g.t - MACHADO_IMPACTO) / 0.07;
    desenharRastro(ctx, hx, hy, giro.angulos[1], a, forca);
  }
  desenharMachadoNaMao(ctx, a, giro.espelho, hx, hy, g.magico);
}
