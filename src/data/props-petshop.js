// Móveis do pet shop (fase 7): o cercadinho dos filhotes (baixo: o herói não passa, o jato
// passa por cima), a mesa de banho e tosa (o tampo barra o jato alto, como a copa de uma
// árvore: o fogo debaixo dela só sai com o jato longo), o balcão do caixa, a gôndola de
// rações, a pilha de sacos de ração e o arranhador dos gatis. E, para os mapas, a patinha
// pintada e o padrão de energia de quatro chaves.

const PET = {
  K: PAL.contorno,
  inox: '#c8d0d8',
  inoxClaro: '#eef2f6',
  inoxEsc: '#8890a0',
  inoxSombra: '#687080',
  tapete: '#3c6c9c',
  tapeteClaro: '#5888c0',
  grade: '#c8ced8',
  gradeClara: '#f0f0f4',
  gradeEsc: '#9098a8',
  madeira: '#c08850',
  madeiraClara: '#e0b078',
  madeiraEsc: '#8c5c30',
  verde: '#2c9c6c',
  verdeClaro: '#58c890',
  verdeEsc: '#1c6c48',
  sisal: '#d8b878',
  sisalEsc: '#a88848',
  pelucia: '#e88098',
  peluciaEsc: '#b85068',
};

// a patinha (4 dedinhos e a almofada), para letreiros, adesivos e o chão
function pintarPatinha(ctx, x, y, cor) {
  rect(ctx, x + 1, y + 3, 3, 2, cor);
  px(ctx, x + 2, y + 5, cor);
  [[0, 1], [1, 0], [3, 0], [4, 1]].forEach(([dx, dy]) => px(ctx, x + dx, y + dy, cor));
}

// ---------- o cercadinho dos filhotes ----------
// um trecho de 16 px, de frente (corre em x)
function criarSpriteCercadoH() {
  const c = PET;
  return makeCanvas(16, 12, (ctx) => {
    rect(ctx, 0, 0, 16, 1, c.K);
    rect(ctx, 0, 1, 16, 2, c.gradeClara);
    rect(ctx, 0, 3, 16, 7, 'rgba(0,0,0,0)');
    for (let y = 3; y < 10; y++) {
      for (let x = 0; x < 16; x++) {
        if ((x + y) % 3 === 0 || (x - y + 30) % 3 === 0) px(ctx, x, y, c.grade);
      }
    }
    rect(ctx, 0, 10, 16, 1, c.gradeEsc);
    rect(ctx, 0, 11, 16, 1, c.K);
    // os pés de apoio nas pontas
    [0, 14].forEach((x) => {
      rect(ctx, x, 0, 2, 12, c.K);
      px(ctx, x + (x ? 0 : 1), 2, c.gradeClara);
      rect(ctx, x + (x ? 0 : 1), 3, 1, 7, c.gradeEsc);
    });
  });
}

// um trecho de 16 px, de lado (corre em y): a grade vista de quina, com a altura dela
function criarSpriteCercadoV() {
  const c = PET;
  return makeCanvas(6, 26, (ctx) => {
    rect(ctx, 0, 0, 6, 26, c.K);
    rect(ctx, 1, 1, 4, 24, c.grade);
    rect(ctx, 1, 1, 1, 24, c.gradeClara);
    rect(ctx, 4, 1, 1, 24, c.gradeEsc);
    for (let y = 3; y < 24; y += 3) rect(ctx, 2, y, 2, 1, c.gradeEsc);
    rect(ctx, 0, 0, 6, 2, c.K);
    rect(ctx, 1, 0, 4, 1, c.gradeClara);
  });
}

// ---------- a mesa de banho e tosa (44 x 40) ----------
// tampo de inox com o tapete azul, a 15 px do chão, pernas finas e o braço da coleira
function criarSpriteMesaTosa() {
  const c = PET;
  return makeCanvas(44, 40, (ctx) => {
    // as pernas de trás (mais curtas, lá no fundo)
    [8, 34].forEach((x) => {
      rect(ctx, x - 1, 24, 4, 9, c.K);
      rect(ctx, x, 24, 2, 8, c.inoxSombra);
    });
    // o braço da coleira: o poste no canto e o braço por cima do tampo
    rect(ctx, 35, 0, 5, 14, c.K);
    rect(ctx, 36, 1, 3, 13, c.inox);
    rect(ctx, 36, 1, 1, 13, c.inoxClaro);
    rect(ctx, 19, 0, 20, 4, c.K);
    rect(ctx, 20, 1, 18, 2, c.inox);
    rect(ctx, 20, 1, 18, 1, c.inoxClaro);
    // a coleira vermelha pendurada
    rect(ctx, 20, 4, 3, 1, c.K);
    rect(ctx, 21, 4, 1, 6, '#c83028');
    rect(ctx, 19, 9, 5, 4, c.K);
    rect(ctx, 20, 10, 3, 2, '#e04838');
    px(ctx, 21, 10, c.K);
    // o tampo
    rect(ctx, 0, 11, 44, 15, c.K);
    rect(ctx, 1, 12, 42, 10, c.inox);
    rect(ctx, 1, 12, 42, 1, c.inoxClaro);
    rect(ctx, 6, 14, 32, 6, c.tapete);
    for (let x = 7; x < 38; x += 3) rect(ctx, x, 15, 1, 4, c.tapeteClaro);
    rect(ctx, 1, 22, 42, 3, c.inoxEsc);
    rect(ctx, 1, 22, 42, 1, c.inox);
    // as pernas da frente, até o chão
    [3, 38].forEach((x) => {
      rect(ctx, x - 1, 25, 5, 15, c.K);
      rect(ctx, x, 25, 3, 14, c.inox);
      rect(ctx, x, 25, 1, 14, c.inoxClaro);
      rect(ctx, x + 2, 25, 1, 14, c.inoxEsc);
    });
    // a travessa entre as pernas da frente
    rect(ctx, 6, 33, 32, 3, c.K);
    rect(ctx, 6, 34, 32, 1, c.inoxEsc);
  });
}

// ---------- o balcão do caixa (64 x 40) ----------
function criarSpriteBalcaoPet() {
  const c = PET;
  return makeCanvas(64, 40, (ctx) => {
    // a caixa registradora
    rect(ctx, 39, 1, 19, 16, c.K);
    rect(ctx, 40, 2, 17, 6, '#3c4450');
    rect(ctx, 42, 3, 13, 3, '#58d878');
    rect(ctx, 40, 8, 17, 8, '#e8e4dc');
    for (let y = 9; y < 15; y += 2) {
      for (let x = 42; x < 55; x += 3) rect(ctx, x, y, 2, 1, '#8c8478');
    }
    // o pote de petiscos (ossinhos)
    rect(ctx, 6, 5, 14, 12, c.K);
    rect(ctx, 7, 6, 12, 10, '#c8e8f0');
    rect(ctx, 7, 6, 12, 2, '#e8f8f8');
    [[9, 10], [13, 12], [10, 13], [14, 9]].forEach(([x, y]) => rect(ctx, x, y, 3, 1, '#f0d8b0'));
    rect(ctx, 6, 3, 14, 3, c.K);
    rect(ctx, 7, 4, 12, 1, '#d82818');
    // o tampo de madeira
    rect(ctx, 0, 15, 64, 25, c.K);
    rect(ctx, 1, 16, 62, 6, c.madeira);
    rect(ctx, 1, 16, 62, 1, c.madeiraClara);
    rect(ctx, 1, 21, 62, 1, c.madeiraEsc);
    // a frente verde, com a patinha
    rect(ctx, 1, 22, 62, 16, c.verde);
    rect(ctx, 1, 22, 62, 1, c.verdeClaro);
    for (let x = 1; x < 63; x += 10) rect(ctx, x, 23, 1, 15, c.verdeEsc);
    rect(ctx, 26, 26, 12, 9, '#f8f0e0');
    pintarPatinha(ctx, 29, 27, c.verdeEsc);
    rect(ctx, 1, 37, 62, 2, '#14402c');
  });
}

// ---------- a gôndola de rações (48 x 36) ----------
function criarSpriteGondolaPet() {
  const c = PET;
  const sacos = ['#d82818', '#f8c020', '#3878d8', '#40a050', '#f87818', '#9850c0'];
  return makeCanvas(48, 36, (ctx) => {
    rect(ctx, 0, 0, 48, 36, c.K);
    rect(ctx, 1, 1, 46, 4, '#e8e4dc');
    rect(ctx, 1, 1, 46, 1, '#ffffff');
    rect(ctx, 1, 5, 46, 29, '#5c6676');
    [13, 23].forEach((y) => {
      rect(ctx, 1, y, 46, 2, c.inox);
      rect(ctx, 1, y, 46, 1, c.inoxClaro);
    });
    // os pacotes de ração e as latinhas nas prateleiras
    [[6, 0], [15, 1], [25, 0]].forEach(([y, f]) => {
      for (let i = 0; i < 6; i++) {
        const x = 3 + i * 7;
        const cor = sacos[(i + f * 2) % sacos.length];
        const h = y === 25 ? 7 : 6;
        rect(ctx, x, y + (8 - h), 6, h, c.K);
        rect(ctx, x + 1, y + (9 - h), 4, h - 2, cor);
        px(ctx, x + 2, y + (9 - h), '#f8f8f8');
        if (i % 2 === 0) pintarPatinha(ctx, x, y + 3, 'rgba(255,255,255,0.55)');
      }
    });
    rect(ctx, 1, 33, 46, 2, '#2c323c');
  });
}

// ---------- a pilha de sacos de ração (26 x 22) ----------
function criarSpriteSacosRacao() {
  const c = PET;
  const saco = (ctx, x, y, w, h, cor, claro) => {
    rect(ctx, x, y, w, h, c.K);
    rect(ctx, x + 1, y + 1, w - 2, h - 2, cor);
    rect(ctx, x + 1, y + 1, w - 2, 1, claro);
    rect(ctx, x + 3, y + 3, w - 6, h - 6, '#f8f0e0');
    pintarPatinha(ctx, x + Math.floor(w / 2) - 2, y + Math.floor(h / 2) - 3, cor);
  };
  return makeCanvas(26, 22, (ctx) => {
    saco(ctx, 0, 9, 13, 13, '#d86818', '#f89848');
    saco(ctx, 13, 9, 13, 13, '#3878d8', '#68a0f0');
    saco(ctx, 6, 0, 14, 12, '#c83028', '#e86050');
  });
}

// ---------- o arranhador dos gatis (28 x 48) ----------
function criarSpriteArranhador() {
  const c = PET;
  const plataforma = (ctx, x, y, w) => {
    rect(ctx, x, y, w, 6, c.K);
    rect(ctx, x + 1, y + 1, w - 2, 3, c.pelucia);
    rect(ctx, x + 1, y + 1, w - 2, 1, '#f8b0c0');
    rect(ctx, x + 1, y + 4, w - 2, 1, c.peluciaEsc);
  };
  const poste = (ctx, x, y0, y1) => {
    rect(ctx, x, y0, 6, y1 - y0, c.K);
    for (let y = y0; y < y1; y++) rect(ctx, x + 1, y, 4, 1, y % 2 ? c.sisal : c.sisalEsc);
  };
  return makeCanvas(28, 48, (ctx) => {
    poste(ctx, 6, 18, 42);
    poste(ctx, 17, 4, 42);
    // a casinha lá no alto e a plataforma do meio
    plataforma(ctx, 11, 0, 17);
    rect(ctx, 14, 1, 11, 2, c.peluciaEsc);
    plataforma(ctx, 0, 16, 16);
    // a bolinha pendurada
    rect(ctx, 3, 22, 1, 6, c.K);
    rect(ctx, 2, 27, 3, 3, c.K);
    px(ctx, 3, 28, '#f8d030');
    // a base
    rect(ctx, 0, 40, 28, 8, c.K);
    rect(ctx, 1, 41, 26, 5, c.pelucia);
    rect(ctx, 1, 41, 26, 1, '#f8b0c0');
    rect(ctx, 1, 46, 26, 1, c.peluciaEsc);
  });
}

Object.assign(PROPS, {
  cercadoH: {
    sprite: criarSpriteCercadoH(),
    ancora: { x: 8, y: 11 },
    solido: { ox: -8, oy: -4, w: 16, h: 4 },
    sombra: { rx: 8, ry: 2 },
    baixo: true,
  },
  cercadoV: {
    sprite: criarSpriteCercadoV(),
    ancora: { x: 3, y: 25 },
    solido: { ox: -3, oy: -16, w: 6, h: 16 },
    baixo: true,
  },
  // o tampo fica a 15 px do chão: o jato alto bate nele (como na copa de uma árvore) e o
  // jato reto passa por baixo, entre as pernas
  mesaTosa: {
    sprite: criarSpriteMesaTosa(),
    ancora: { x: 22, y: 39 },
    solido: { ox: -20, oy: -14, w: 40, h: 14 },
    sombra: { rx: 20, ry: 4 },
    baixo: true,
    copa: { ox: -22, oy: -30, w: 44, h: 48, z: 4 },
  },
  balcaoPet: {
    sprite: criarSpriteBalcaoPet(),
    ancora: { x: 32, y: 39 },
    solido: { ox: -32, oy: -16, w: 64, h: 16 },
    sombra: { rx: 32, ry: 3 },
  },
  gondolaPet: {
    sprite: criarSpriteGondolaPet(),
    ancora: { x: 24, y: 35 },
    solido: { ox: -24, oy: -12, w: 48, h: 12 },
    sombra: { rx: 24, ry: 3 },
  },
  sacosRacao: {
    sprite: criarSpriteSacosRacao(),
    ancora: { x: 13, y: 21 },
    solido: { ox: -12, oy: -8, w: 24, h: 8 },
    sombra: { rx: 13, ry: 3 },
  },
  arranhador: {
    sprite: criarSpriteArranhador(),
    ancora: { x: 14, y: 47 },
    solido: { ox: -12, oy: -8, w: 24, h: 8 },
    sombra: { rx: 13, ry: 3 },
  },
});

// ---------- o padrão de energia do pet shop (30 x 28) ----------
// Em cima, a chave do padrão geral (larga); embaixo, as três que ela alimenta: sala principal,
// corredor e gatil. Cada chave mostra a alavanca (para cima, ligada) e a luzinha de que a
// energia chega até ela (verde) ou não (vermelha).
// estado: o da energia da sala ({ desligados, chaves }); C: os nomes dos circuitos
function pintarPadraoPetshop(ctx, x, y, estado, C) {
  const K = PAL.contorno;
  const off = estado.desligados || {};
  const chaves = estado.chaves || {};
  // o eletroduto subindo até o teto
  rect(ctx, x + 13, 0, 4, y, K);
  rect(ctx, x + 14, 0, 2, y, '#a8b0bc');
  rect(ctx, x, y, 30, 28, K);
  rect(ctx, x + 1, y + 1, 28, 26, '#8890a0');
  rect(ctx, x + 1, y + 1, 28, 1, '#c8ced8');
  rect(ctx, x + 1, y + 1, 1, 26, '#a8b0bc');
  rect(ctx, x + 28, y + 1, 1, 26, '#5c6474');
  rect(ctx, x + 1, y + 26, 28, 1, '#5c6474');
  // o raio amarelo, no cantinho
  [[2, 2], [3, 2], [2, 3], [3, 3], [1, 4], [2, 4], [3, 4], [2, 5]].forEach(([dx, dy]) => px(ctx, x + 22 + dx, y + 1 + dy, '#f8d030'));
  // uma chave: o corpo preto, a alavanca e a luzinha
  const chave = (cx, cy, w, ligada, energia) => {
    rect(ctx, cx, cy, w, 9, K);
    rect(ctx, cx + 1, cy + 1, w - 2, 7, '#2c2c38');
    const ax = cx + Math.floor(w / 2) - 1;
    rect(ctx, ax, ligada ? cy + 1 : cy + 4, 2, 4, ligada ? '#f0f0f4' : '#d82818');
    px(ctx, cx + w - 2, cy + 1, energia ? '#58e858' : '#c82818');
  };
  const geralLigado = !off[C.geral];
  chave(x + 9, y + 4, 12, !chaves[C.geral], geralLigado);
  [C.sala, C.corredor, C.gatil].forEach((nome, i) => {
    chave(x + 3 + i * 8, y + 15, 8, !chaves[nome], geralLigado && !chaves[nome]);
  });
}
