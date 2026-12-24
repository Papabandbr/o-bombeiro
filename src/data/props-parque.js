// Cenário do parque (fase 3): a praça de areia, a trilha, o lago com vitórias-régias e os
// objetos do parque (banco, lixeira, lampião e a árvore florida).

const PARQUE_COR = {
  areia: '#e0c088',
  areiaClara: '#f0d8a8',
  areiaEsc: '#b89460',
  areiaBorda: '#a07c48',
  agua: '#3880d0',
  aguaClara: '#68b0f0',
  aguaEsc: '#2058a0',
  aguaBrilho: '#c8e8f8',
  folhaLago: '#3c9c3c',
  folhaLagoClara: '#78c858',
  madeira: '#a0602c',
  madeiraClara: '#d08848',
  madeiraEsc: '#6a3c18',
  ferro: '#3a3a48',
  ferroClaro: '#686878',
  flor: '#f898c8',
  florClara: '#ffd0e8',
};

// a areia batida: salpicada de grãos claros e escuros e de pedrinhas, com a borda
// irregular "mordida" pela grama
function areiaEm(x, y) {
  const h = hash2(x * 3 + 11, y * 5 + 7);
  if (h > 0.93) return PARQUE_COR.areiaClara;
  if (h < 0.08) return PARQUE_COR.areiaEsc;
  return PARQUE_COR.areia;
}

// retângulo de areia com cantos arredondados (raio r) e a borda com tufos de grama;
// "abertoEmCima" emenda o topo em outra areia já pintada (a trilha que chega na praça)
function pintarAreia(ctx, x0, y0, w, h, r, abertoEmCima = false) {
  const dentro = (x, y) => {
    if (abertoEmCima && y < y0 + r) return x >= x0 && x < x0 + w;
    const cx = clamp(x, x0 + r, x0 + w - 1 - r);
    const cy = clamp(y, y0 + r, y0 + h - 1 - r);
    return (x - cx) ** 2 + (y - cy) ** 2 <= r * r;
  };
  for (let y = y0; y < y0 + h; y++) {
    for (let x = x0; x < x0 + w; x++) {
      if (!dentro(x, y)) continue;
      const borda = !dentro(x - 1, y) || !dentro(x + 1, y) || !dentro(x, y - 1) || !dentro(x, y + 1);
      // na beirada, uns pixels de grama invadem a areia
      if (borda && hash2(x * 7, y * 3) > 0.55) continue;
      px(ctx, x, y, borda ? PARQUE_COR.areiaBorda : areiaEm(x, y));
    }
  }
  // pedrinhas soltas
  for (let i = 0; i < Math.floor((w * h) / 300); i++) {
    const px0 = x0 + r + Math.floor(hash2(i * 13, x0) * (w - r * 2));
    const py0 = y0 + r + Math.floor(hash2(y0, i * 17) * (h - r * 2));
    px(ctx, px0, py0, PAL.pedra);
    px(ctx, px0 + 1, py0, PAL.pedraClara);
    px(ctx, px0, py0 + 1, PAL.pedraEsc);
  }
}

// lago oval com borda de pedras, marolas, brilhos e vitórias-régias
function pintarLago(ctx, cx, cy, rx, ry) {
  const d = (x, y, ex = 0) => ((x - cx) / (rx + ex)) ** 2 + ((y - cy) / (ry + ex)) ** 2;
  for (let y = cy - ry - 3; y <= cy + ry + 3; y++) {
    for (let x = cx - rx - 3; x <= cx + rx + 3; x++) {
      const fora = d(x, y, 3);
      if (fora > 1) continue;
      const agua = d(x, y);
      if (agua > 1) {
        // anel de pedras arredondadas em volta da água
        const ang = Math.atan2(y - cy, x - cx);
        const pedra = Math.floor((ang + Math.PI) * 6) % 2;
        const fundo = d(x, y, 2) > 1;
        px(ctx, x, y, fundo ? PAL.pedraEsc : (pedra ? PAL.pedra : PAL.pedraClara));
        continue;
      }
      let cor = PARQUE_COR.agua;
      if (agua > 0.82 && y < cy) cor = PARQUE_COR.aguaEsc; // a sombra da beirada de cima
      else if (agua < 0.5 && hash2(Math.floor(x / 3), y) > 0.82) cor = PARQUE_COR.aguaClara;
      px(ctx, x, y, cor);
    }
  }
  // marolas: risquinhos claros
  [[-14, -4], [6, -7], [-4, 4], [14, 2], [-20, 6]].forEach(([dx, dy]) => {
    rect(ctx, cx + dx, cy + dy, 4, 1, PARQUE_COR.aguaClara);
    px(ctx, cx + dx + 1, cy + dy, PARQUE_COR.aguaBrilho);
  });
  // vitórias-régias: folha redonda com o cortezinho e, numa delas, uma flor
  [[-8, 2, true], [10, -3, false], [18, 5, false], [-18, -2, false]].forEach(([dx, dy, flor]) => {
    const x = cx + dx;
    const y = cy + dy;
    fillEllipse(ctx, x, y + 1, 3, 1, PARQUE_COR.aguaEsc);
    fillEllipse(ctx, x, y, 3, 2, PARQUE_COR.folhaLago);
    rect(ctx, x - 2, y - 1, 2, 1, PARQUE_COR.folhaLagoClara);
    px(ctx, x + 1, y, PARQUE_COR.agua);
    px(ctx, x + 2, y, PARQUE_COR.agua);
    if (flor) {
      px(ctx, x, y - 2, PARQUE_COR.flor);
      px(ctx, x - 1, y - 1, PARQUE_COR.flor);
      px(ctx, x + 1, y - 1, PARQUE_COR.flor);
      px(ctx, x, y - 1, PARQUE_COR.florClara);
    }
  });
}

function criarSpriteBanco() {
  return makeSprite([
    '..KKKKKKKKKKKKKKKKKKKK..',
    '.KMMMMMMMMMMMMMMMMMMMMK.',
    '.KmmmmmmmmmmmmmmmmmmmmK.',
    '.KKKKKKKKKKKKKKKKKKKKKK.',
    '.KMMMMMMMMMMMMMMMMMMMMK.',
    '.KmmmmmmmmmmmmmmmmmmmmK.',
    'KKKKKKKKKKKKKKKKKKKKKKKK',
    'KFKMMMMMMMMMMMMMMMMMMKFK',
    'KFKmmmmmmmmmmmmmmmmmmKFK',
    'KFKKKKKKKKKKKKKKKKKKKKFK',
    'KFKMMMMMMMMMMMMMMMMMMKFK',
    'KfKddddddddddddddddddKfK',
    'KfKKKKKKKKKKKKKKKKKKKKfK',
    'KfK..................KfK',
    'KKK..................KKK',
  ], { K: PAL.contorno, M: PARQUE_COR.madeiraClara, m: PARQUE_COR.madeira, d: PARQUE_COR.madeiraEsc,
    F: PARQUE_COR.ferroClaro, f: PARQUE_COR.ferro });
}

function criarSpriteLixeira() {
  return makeSprite([
    '..KKKKKKKK..',
    '.KGGGGGGGGK.',
    'KKKKKKKKKKKK',
    'KgLGGGGGGGgK',
    'KgLGKGGKGGgK',
    'KgLGKGGKGGgK',
    'KgLGKGGKGGgK',
    'KgLGKGGKGGgK',
    'KgLGGGGGGGgK',
    'KgggggggggdK',
    '.KKKKKKKKKK.',
    '..KK....KK..',
  ], { K: PAL.contorno, G: '#3c9c5c', L: '#7cd090', g: '#2c7444', d: '#1c4c2c' });
}

// lampião de ferro com a cúpula de vidro amarelado
function criarSpriteLampiao() {
  return makeSprite([
    '...KKKK...',
    '..KFFFFK..',
    '.KKKKKKKK.',
    '.KYwYYYYK.',
    '.KYwYYYyK.',
    '.KYYYYYyK.',
    '.KKKKKKKK.',
    '..KFFFfK..',
    '...KFfK...',
    '...KFfK...',
    '...KFfK...',
    '...KFfK...',
    '...KFfK...',
    '...KFfK...',
    '...KFfK...',
    '...KFfK...',
    '...KFfK...',
    '...KFfK...',
    '...KFfK...',
    '...KFfK...',
    '..KFFFfK..',
    '.KFFFFffK.',
    '.KKKKKKKK.',
  ], { K: PAL.contorno, F: PARQUE_COR.ferroClaro, f: PARQUE_COR.ferro, Y: '#f8e890', y: '#d8b850', w: '#fffff0' });
}

// a árvore de sempre, salpicada de florzinhas cor-de-rosa na copa
function criarSpriteArvoreFlorida() {
  const base = criarSpriteArvore();
  return makeCanvas(base.width, base.height, (ctx) => {
    ctx.drawImage(base, 0, 0);
    const dados = ctx.getImageData(0, 0, base.width, 30).data;
    const folha = (x, y) => {
      const i = (y * base.width + x) * 4;
      return dados[i + 3] > 0 && dados[i + 1] > 60; // verde da copa (não o contorno)
    };
    for (let y = 2; y < 29; y++) {
      for (let x = 2; x < base.width - 2; x++) {
        if (!folha(x, y) || !folha(x + 1, y) || !folha(x, y + 1)) continue;
        const h = hash2(x * 7 + 3, y * 11 + 5);
        if (h > 0.86) {
          px(ctx, x, y, PARQUE_COR.flor);
          if (h > 0.95) px(ctx, x + 1, y, PARQUE_COR.florClara);
        }
      }
    }
  });
}

Object.assign(PROPS, {
  banco: {
    sprite: criarSpriteBanco(),
    ancora: { x: 12, y: 14 },
    solido: { ox: -12, oy: -8, w: 24, h: 8 },
    sombra: { rx: 12, ry: 3 },
  },
  lixeira: {
    sprite: criarSpriteLixeira(),
    ancora: { x: 6, y: 11 },
    solido: { ox: -5, oy: -4, w: 10, h: 4 },
    sombra: { rx: 6, ry: 2 },
  },
  lampiao: {
    sprite: criarSpriteLampiao(),
    ancora: { x: 5, y: 22 },
    solido: { ox: -3, oy: -3, w: 6, h: 3 },
    sombra: { rx: 5, ry: 2 },
  },
  arvoreFlorida: {
    sprite: criarSpriteArvoreFlorida(),
    ancora: { x: 15, y: 39 },
    solido: { ox: -4, oy: -5, w: 8, h: 5 },
    sombra: { rx: 11, ry: 4 },
  },
});
