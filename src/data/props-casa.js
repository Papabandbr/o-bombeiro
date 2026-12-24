// Móveis da casa (fase 1): mesinha com duas cadeiras, poltrona, estante, o entulho que
// caiu do telhado e, no quarto, cama, criado-mudo e guarda-roupa. Tudo em madeira escura
// e panos desbotados, para combinar com a casa às escuras.

const MOVEL = {
  K: '#101018',
  clara: '#7a5840',
  base: '#5c4030',
  esc: '#3e2a20',
  sombra: '#2a1a14',
  metal: '#8a8a98',
  metalEsc: '#56565e',
  // panos
  vinho: '#5e2a34',
  vinhoClaro: '#7c3c46',
  vinhoEsc: '#3c1a22',
  azul: '#3e4a64',
  azulClaro: '#586684',
  azulEsc: '#28303e',
  lencol: '#a09c94',
  lencolClaro: '#bcb8ae',
  lencolEsc: '#74706c',
};

// veios de madeira dentro de um retângulo
function veiosMovel(ctx, x, y, w, h, semente) {
  for (let yy = y; yy < y + h; yy += 2) {
    for (let xx = x; xx < x + w; xx++) {
      if (valueNoise(xx * 0.22 + semente, yy * 0.9) > 0.64) px(ctx, xx, yy, MOVEL.esc);
    }
  }
}

// mesinha de madeira: toalha de centro, um castiçal com a vela apagada e uma tigela
function criarSpriteMesaPequena() {
  const m = MOVEL;
  const K = m.K;
  return makeCanvas(34, 34, (ctx) => {
    // pés (os de trás aparecem mais curtos, por baixo do tampo)
    [2, 28].forEach((x) => {
      rect(ctx, x, 22, 4, 12, K);
      rect(ctx, x + 1, 22, 2, 11, m.base);
      rect(ctx, x + 1, 22, 1, 11, m.clara);
    });
    // tampo, visto de cima
    rect(ctx, 0, 6, 34, 17, K);
    rect(ctx, 1, 7, 32, 12, m.base);
    veiosMovel(ctx, 2, 8, 30, 10, 3);
    rect(ctx, 1, 7, 32, 1, m.clara);
    // beirada do tampo e a saia da mesa
    rect(ctx, 1, 19, 32, 1, m.esc);
    rect(ctx, 1, 20, 32, 2, m.sombra);
    // toalha de centro
    rect(ctx, 11, 7, 12, 15, m.vinho);
    rect(ctx, 11, 7, 1, 15, m.vinhoClaro);
    rect(ctx, 22, 7, 1, 15, m.vinhoEsc);
    rect(ctx, 11, 19, 12, 1, m.vinhoEsc);
    [12, 15, 18, 21].forEach((x) => px(ctx, x, 22, m.vinhoClaro));
    // castiçal
    rect(ctx, 15, 0, 3, 9, K);
    px(ctx, 16, 0, '#3a3438');
    rect(ctx, 16, 1, 1, 5, '#c8c0a0');
    px(ctx, 16, 6, '#a09880');
    rect(ctx, 14, 8, 5, 3, K);
    rect(ctx, 15, 9, 3, 1, '#8a7c50');
    // tigela
    fillEllipse(ctx, 27, 12, 3, 2, K);
    fillEllipse(ctx, 27, 12, 2, 1, '#8c8c9c');
    px(ctx, 26, 11, '#b8b8c8');
    // colher largada do outro lado
    rect(ctx, 4, 13, 5, 1, m.metal);
    px(ctx, 3, 13, '#b8b8c8');
  });
}

// cadeira vista de lado, virada para a direita (o encosto fica à esquerda)
function criarSpriteCadeira() {
  const m = MOVEL;
  const K = m.K;
  return makeCanvas(13, 26, (ctx) => {
    // encosto: o montante e duas travessas
    rect(ctx, 0, 0, 4, 26, K);
    rect(ctx, 1, 1, 2, 24, m.base);
    rect(ctx, 1, 1, 1, 24, m.clara);
    rect(ctx, 1, 1, 2, 1, m.clara);
    [3, 8].forEach((y) => {
      rect(ctx, 3, y, 3, 4, K);
      rect(ctx, 3, y + 1, 2, 2, m.esc);
    });
    // assento, com uma almofadinha
    rect(ctx, 0, 13, 13, 5, K);
    rect(ctx, 1, 14, 11, 3, m.base);
    rect(ctx, 1, 14, 11, 1, m.clara);
    rect(ctx, 3, 12, 9, 2, K);
    rect(ctx, 4, 12, 7, 1, m.vinhoClaro);
    rect(ctx, 4, 13, 7, 1, m.vinho);
    // pé da frente e a travessa de baixo
    rect(ctx, 9, 17, 4, 9, K);
    rect(ctx, 10, 17, 2, 8, m.base);
    px(ctx, 10, 18, m.clara);
    rect(ctx, 3, 21, 7, 3, K);
    rect(ctx, 3, 22, 7, 1, m.esc);
  });
}

// poltrona de pano vinho, de frente, com o estofado afundado
function criarSpritePoltrona() {
  const m = MOVEL;
  const K = m.K;
  return makeCanvas(26, 30, (ctx) => {
    // encosto arredondado
    rect(ctx, 4, 0, 18, 18, K);
    rect(ctx, 3, 2, 20, 16, K);
    rect(ctx, 5, 1, 16, 16, m.vinho);
    rect(ctx, 4, 3, 18, 14, m.vinho);
    rect(ctx, 5, 1, 16, 1, m.vinhoClaro);
    rect(ctx, 4, 3, 1, 12, m.vinhoClaro);
    rect(ctx, 21, 3, 1, 14, m.vinhoEsc);
    // botões do capitonê
    [[9, 6], [16, 6], [12, 10]].forEach(([x, y]) => {
      px(ctx, x, y, m.vinhoEsc);
      px(ctx, x + 1, y + 1, m.vinhoClaro);
    });
    // braços
    [0, 20].forEach((x, i) => {
      rect(ctx, x, 10, 6, 16, K);
      rect(ctx, x + 1, 11, 4, 14, m.vinho);
      rect(ctx, x + 1, 11, 4, 2, m.vinhoClaro);
      rect(ctx, x + (i ? 4 : 1), 13, 1, 12, i ? m.vinhoEsc : m.vinhoClaro);
    });
    // almofada do assento
    rect(ctx, 5, 15, 16, 8, K);
    rect(ctx, 6, 16, 14, 6, m.vinhoClaro);
    rect(ctx, 6, 18, 14, 4, m.vinho);
    rect(ctx, 9, 19, 8, 1, m.vinhoEsc);
    // saia e pezinhos
    rect(ctx, 5, 22, 16, 5, K);
    rect(ctx, 6, 23, 14, 3, m.vinhoEsc);
    [2, 20].forEach((x) => {
      rect(ctx, x, 26, 4, 4, K);
      rect(ctx, x + 1, 26, 2, 3, m.base);
    });
  });
}

// estante alta: poucos livros, alguns tombados, um vaso e portinhas embaixo
function criarSpriteEstante() {
  const m = MOVEL;
  const K = m.K;
  return makeCanvas(32, 46, (ctx) => {
    rect(ctx, 0, 0, 32, 46, K);
    rect(ctx, 1, 1, 30, 3, m.clara);
    rect(ctx, 1, 3, 30, 1, m.base);
    rect(ctx, 1, 4, 30, 41, m.base);
    rect(ctx, 1, 4, 2, 41, m.clara);
    rect(ctx, 29, 4, 2, 41, m.esc);
    const lombadas = ['#5e2a34', '#3e4a64', '#4a5a48', '#6a5438', '#3a2c44', '#74706c'];
    [5, 16].forEach((y, fila) => {
      // nicho escuro e a prateleira
      rect(ctx, 3, y, 26, 10, K);
      rect(ctx, 4, y + 1, 24, 8, '#1c1418');
      rect(ctx, 3, y + 10, 26, 1, m.clara);
      let x = 5;
      for (let i = 0; i < 7; i++) {
        const w = 2 + (hash2(i * 3 + fila, 8) > 0.6 ? 1 : 0);
        const alt = 5 + Math.floor(hash2(i + fila * 9, 2) * 3);
        if (hash2(i + fila * 4, 17) > 0.3 && x + w < 27) {
          const cor = lombadas[(i + fila * 2) % lombadas.length];
          rect(ctx, x, y + 9 - alt, w, alt, cor);
          px(ctx, x, y + 10 - alt, '#a09880');
        }
        x += w + (hash2(i, fila + 5) > 0.7 ? 2 : 1);
      }
    });
    // um livro deitado e um vasinho rachado na prateleira de cima
    rect(ctx, 20, 12, 7, 2, '#6a5438');
    rect(ctx, 20, 12, 7, 1, '#8a7450');
    rect(ctx, 22, 8, 3, 4, '#74706c');
    px(ctx, 22, 8, '#a09c94');
    px(ctx, 24, 10, K);
    // portinhas com puxadores
    [3, 16].forEach((x, i) => {
      rect(ctx, x, 29, 13, 15, K);
      rect(ctx, x + 1, 30, 11, 13, m.base);
      rect(ctx, x + 2, 31, 9, 11, m.esc);
      rect(ctx, x + 2, 31, 9, 1, m.sombra);
      rect(ctx, i ? x + 2 : x + 9, 35, 2, 3, K);
      px(ctx, i ? x + 2 : x + 9, 35, m.metal);
    });
    veiosMovel(ctx, 4, 32, 9, 9, 21);
  });
}

// entulho que despencou do telhado: telhas quebradas, ripas e reboco
function criarSpriteEntulho() {
  const K = MOVEL.K;
  const telha = ['#7c4030', '#5e2c22', '#96543e'];
  return makeCanvas(40, 24, (ctx) => {
    const monte = [
      { x: 12, y: 15, rx: 11, ry: 6 }, { x: 25, y: 16, rx: 12, ry: 6 },
      { x: 19, y: 10, rx: 9, ry: 6 }, { x: 31, y: 18, rx: 7, ry: 4 }, { x: 7, y: 18, rx: 6, ry: 4 },
    ];
    const dentro = (x, y) => monte.some((b) => ((x - b.x) / b.rx) ** 2 + ((y - b.y) / b.ry) ** 2 <= 1);
    for (let y = 0; y < 24; y++) {
      for (let x = 0; x < 40; x++) {
        if (!dentro(x, y)) continue;
        const borda = !dentro(x - 1, y) || !dentro(x + 1, y) || !dentro(x, y - 1) || !dentro(x, y + 1);
        if (borda) {
          px(ctx, x, y, K);
          continue;
        }
        // reboco e pó, mais claro em cima (onde bate a luz do rombo)
        const n = valueNoise(x * 0.5, y * 0.6) + (12 - y) * 0.03;
        px(ctx, x, y, n > 0.75 ? '#8c8880' : n > 0.45 ? '#6a6660' : '#4a4644');
      }
    }
    // telhas quebradas por cima do monte
    [[8, 13, 5], [16, 7, 6], [23, 12, 5], [28, 16, 6], [13, 18, 4], [20, 17, 5], [31, 13, 4]].forEach(([x, y, w], i) => {
      rect(ctx, x - 1, y - 1, w + 2, 5, K);
      rect(ctx, x, y, w, 3, telha[i % 3]);
      rect(ctx, x, y, w, 1, telha[2]);
      px(ctx, x + w - 1, y + 2, telha[1]);
      // a ponta lascada
      px(ctx, x + (i % 2 ? 0 : w - 1), y, K);
    });
    // ripas do telhado, atravessadas
    [[4, 12, 16, -1], [18, 5, 18, 1]].forEach(([x, y, comp, sobe]) => {
      for (let i = 0; i < comp; i++) {
        const yy = y + Math.round((i * sobe) / 3);
        rect(ctx, x + i, yy - 1, 1, 4, K);
        px(ctx, x + i, yy, CAIXA_COR.medio);
        px(ctx, x + i, yy + 1, CAIXA_COR.sombra);
      }
      px(ctx, x, y, CAIXA_COR.fibra);
    });
  });
}

// cama de solteiro com a cabeceira encostada na parede: travesseiro e cobertor azul
function criarSpriteCama() {
  const m = MOVEL;
  const K = m.K;
  return makeCanvas(30, 50, (ctx) => {
    // cabeceira
    rect(ctx, 0, 0, 30, 14, K);
    rect(ctx, 1, 1, 28, 12, m.base);
    rect(ctx, 1, 1, 28, 2, m.clara);
    rect(ctx, 4, 4, 22, 8, m.esc);
    rect(ctx, 4, 4, 22, 1, m.sombra);
    veiosMovel(ctx, 5, 6, 20, 5, 12);
    // colchão e lençol
    rect(ctx, 1, 11, 28, 34, K);
    rect(ctx, 2, 12, 26, 32, m.lencol);
    rect(ctx, 2, 12, 26, 1, m.lencolEsc);
    // travesseiro amassado
    rect(ctx, 5, 13, 20, 9, K);
    rect(ctx, 6, 14, 18, 7, m.lencolClaro);
    rect(ctx, 6, 20, 18, 1, m.lencolEsc);
    rect(ctx, 11, 16, 7, 1, m.lencol);
    px(ctx, 12, 17, m.lencolEsc);
    // cobertor, com a dobra virada e as rugas
    rect(ctx, 1, 23, 28, 22, K);
    rect(ctx, 2, 24, 26, 20, m.azul);
    rect(ctx, 2, 24, 26, 3, m.lencolClaro);
    rect(ctx, 2, 26, 26, 1, m.lencolEsc);
    rect(ctx, 2, 27, 1, 17, m.azulClaro);
    rect(ctx, 27, 27, 1, 17, m.azulEsc);
    [[6, 30, 9], [14, 34, 10], [5, 38, 7], [17, 41, 8]].forEach(([x, y, w]) => {
      rect(ctx, x, y, w, 1, m.azulEsc);
      rect(ctx, x + 1, y - 1, w - 2, 1, m.azulClaro);
    });
    // listras do cobertor
    rect(ctx, 2, 42, 26, 1, m.vinhoClaro);
    // pés da cama
    rect(ctx, 0, 44, 30, 6, K);
    rect(ctx, 1, 45, 28, 3, m.base);
    rect(ctx, 1, 45, 28, 1, m.clara);
    rect(ctx, 1, 48, 28, 1, m.sombra);
  });
}

// criado-mudo com um abajur apagado
function criarSpriteCriadoMudo() {
  const m = MOVEL;
  const K = m.K;
  return makeCanvas(16, 30, (ctx) => {
    // abajur: cúpula torta, haste e pé
    rect(ctx, 3, 0, 9, 2, K);
    rect(ctx, 2, 2, 11, 7, K);
    rect(ctx, 4, 1, 7, 1, '#8a7c58');
    rect(ctx, 3, 2, 9, 6, '#6e6244');
    rect(ctx, 3, 2, 2, 6, '#8a7c58');
    rect(ctx, 10, 2, 2, 6, '#4e4430');
    rect(ctx, 3, 7, 9, 1, '#4e4430');
    rect(ctx, 6, 9, 3, 5, K);
    px(ctx, 7, 9, m.metal);
    px(ctx, 7, 10, m.metalEsc);
    rect(ctx, 4, 12, 7, 2, K);
    rect(ctx, 5, 12, 5, 1, m.metalEsc);
    // tampo
    rect(ctx, 0, 13, 16, 4, K);
    rect(ctx, 1, 14, 14, 2, m.clara);
    rect(ctx, 1, 15, 14, 1, m.base);
    // corpo com gaveta e portinha
    rect(ctx, 1, 16, 14, 14, K);
    rect(ctx, 2, 17, 12, 11, m.base);
    rect(ctx, 2, 17, 1, 11, m.clara);
    rect(ctx, 13, 17, 1, 11, m.esc);
    rect(ctx, 3, 18, 10, 4, m.esc);
    rect(ctx, 7, 19, 2, 2, m.metal);
    rect(ctx, 3, 23, 10, 5, m.esc);
    px(ctx, 11, 25, m.metal);
    rect(ctx, 2, 28, 12, 1, m.sombra);
  });
}

// guarda-roupa de duas portas, uma delas entreaberta
function criarSpriteGuardaRoupa() {
  const m = MOVEL;
  const K = m.K;
  return makeCanvas(34, 50, (ctx) => {
    // cimalha
    rect(ctx, 0, 0, 34, 6, K);
    rect(ctx, 1, 1, 32, 4, m.clara);
    rect(ctx, 1, 3, 32, 2, m.base);
    // corpo
    rect(ctx, 1, 5, 32, 45, K);
    rect(ctx, 2, 6, 30, 42, m.base);
    rect(ctx, 2, 6, 1, 42, m.clara);
    rect(ctx, 31, 6, 1, 42, m.esc);
    // porta da esquerda, fechada: duas almofadas
    [[4, 8, 11, 15], [4, 26, 11, 19]].forEach(([x, y, w, h]) => {
      rect(ctx, x, y, w, h, m.esc);
      rect(ctx, x, y, w, 1, m.sombra);
      rect(ctx, x, y, 1, h, m.sombra);
      rect(ctx, x + w - 1, y, 1, h, m.clara);
      veiosMovel(ctx, x + 2, y + 2, w - 4, h - 4, y);
    });
    rect(ctx, 16, 6, 1, 42, K);
    rect(ctx, 13, 24, 2, 4, K);
    px(ctx, 13, 24, m.metal);
    // porta da direita, entreaberta: a fresta escura e uma manga de camisa aparecendo
    rect(ctx, 17, 6, 5, 42, '#141018');
    rect(ctx, 18, 16, 3, 12, m.lencolEsc);
    rect(ctx, 18, 16, 1, 12, m.lencol);
    px(ctx, 19, 28, m.lencolEsc);
    rect(ctx, 22, 6, 1, 42, K);
    rect(ctx, 23, 6, 9, 42, m.base);
    rect(ctx, 23, 6, 1, 42, m.clara);
    [[25, 8, 6, 15], [25, 26, 6, 19]].forEach(([x, y, w, h]) => {
      rect(ctx, x, y, w, h, m.esc);
      rect(ctx, x, y, w, 1, m.sombra);
      rect(ctx, x + w - 1, y, 1, h, m.clara);
    });
    rect(ctx, 24, 24, 2, 4, K);
    px(ctx, 24, 24, m.metal);
    // rodapé e pés
    rect(ctx, 2, 46, 30, 2, m.sombra);
    rect(ctx, 2, 48, 5, 2, K);
    rect(ctx, 27, 48, 5, 2, K);
  });
}

Object.assign(PROPS, {
  mesaPequena: {
    sprite: criarSpriteMesaPequena(),
    ancora: { x: 17, y: 33 },
    solido: { ox: -17, oy: -14, w: 34, h: 14 },
    sombra: { rx: 17, ry: 3 },
  },
  // cadeiraDir olha para a direita (fica à esquerda da mesa); cadeiraEsq, o contrário
  cadeiraDir: {
    sprite: criarSpriteCadeira(),
    ancora: { x: 6, y: 25 },
    solido: { ox: -6, oy: -7, w: 13, h: 7 },
    sombra: { rx: 7, ry: 2 },
  },
  cadeiraEsq: {
    sprite: flipSprite(criarSpriteCadeira()),
    ancora: { x: 6, y: 25 },
    solido: { ox: -6, oy: -7, w: 13, h: 7 },
    sombra: { rx: 7, ry: 2 },
  },
  poltrona: {
    sprite: criarSpritePoltrona(),
    ancora: { x: 13, y: 29 },
    solido: { ox: -13, oy: -10, w: 26, h: 10 },
    sombra: { rx: 13, ry: 3 },
  },
  estante: {
    sprite: criarSpriteEstante(),
    ancora: { x: 16, y: 45 },
    solido: { ox: -16, oy: -8, w: 32, h: 8 },
    sombra: { rx: 16, ry: 2 },
  },
  entulho: {
    sprite: criarSpriteEntulho(),
    ancora: { x: 20, y: 23 },
    solido: { ox: -17, oy: -11, w: 34, h: 10 },
    sombra: { rx: 19, ry: 3 },
  },
  cama: {
    sprite: criarSpriteCama(),
    ancora: { x: 15, y: 49 },
    solido: { ox: -15, oy: -38, w: 30, h: 38 },
    sombra: { rx: 16, ry: 2 },
  },
  criadoMudo: {
    sprite: criarSpriteCriadoMudo(),
    ancora: { x: 8, y: 29 },
    solido: { ox: -8, oy: -8, w: 16, h: 8 },
    sombra: { rx: 8, ry: 2 },
  },
  guardaRoupa: {
    sprite: criarSpriteGuardaRoupa(),
    ancora: { x: 17, y: 49 },
    solido: { ox: -17, oy: -8, w: 34, h: 8 },
    sombra: { rx: 17, ry: 2 },
  },
});
