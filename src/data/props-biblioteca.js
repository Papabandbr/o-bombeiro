// Móveis da Biblioteca do quartel: as duas estantes de livros (a de primeiros socorros e
// a dos santos), a mesa de estudo com as cadeiras, o globo terrestre e a poltrona de leitura.

const BIBLIOTECA = {
  madeira: '#6a3c20',
  madeiraClara: '#9a6440',
  madeiraBrilho: '#b88058',
  madeiraEsc: '#4a2614',
  fundo: '#2c160c',
  fundoClaro: '#3e2214',
};

// lombadas de livros enfileiradas numa prateleira, de x1 a x2, com o pé em yBase.
// Cada livro sorteia (sempre igual) largura, altura e cor; alguns têm frisos dourados,
// etiqueta ou ficam deitados em pilha.
function pintarLivrosPrateleira(ctx, x1, x2, yBase, altMax, cores, semente) {
  const K = PAL.contorno;
  let x = x1;
  let i = 0;
  while (x < x2) {
    const r = (k) => hash2(semente * 31 + i * 7 + k, semente + i * 13 + k * 5);
    i += 1;
    // de vez em quando, um vãozinho
    if (r(9) < 0.08 && x > x1 + 4) {
      x += 2;
      continue;
    }
    // pilha de livros deitados
    if (r(8) < 0.1 && x2 - x >= 9) {
      const w = 8;
      for (let n = 0; n < 3; n++) {
        const cor = cores[Math.floor(r(20 + n) * cores.length)];
        const ly = yBase - 3 * (n + 1);
        const lx = x + (n % 2);
        rect(ctx, lx, ly, w - 1, 3, K);
        rect(ctx, lx + 1, ly + 1, w - 3, 1, cor.base);
        px(ctx, lx + w - 3, ly + 1, '#f0e8d0');
      }
      x += w;
      continue;
    }
    const w = 2 + Math.floor(r(1) * 3);
    if (x + w > x2) break;
    const h = Math.max(6, altMax - Math.floor(r(2) * 4));
    const cor = cores[Math.floor(r(3) * cores.length)];
    const y = yBase - h;
    rect(ctx, x, y, w, h, cor.base);
    px(ctx, x, y, K);
    rect(ctx, x, y, w, 1, K);
    rect(ctx, x, y + 1, 1, h - 1, cor.clara);
    if (w > 2) rect(ctx, x + w - 1, y + 1, 1, h - 1, cor.esc);
    // frisos dourados ou etiqueta na lombada
    const enfeite = r(4);
    if (enfeite < 0.4) {
      rect(ctx, x, y + 2, w, 1, cor.friso || '#f8d030');
      rect(ctx, x, y + h - 3, w, 1, cor.friso || '#f8d030');
    } else if (enfeite < 0.6 && w > 2) {
      rect(ctx, x + 1, y + 3, w - 1, 2, '#f0e8d0');
    }
    x += w;
  }
}

// Estante de livros encostada na parede: coroa entalhada no alto (com a plaquinha do
// assunto), três prateleiras cheias e o rodapé. pintarPlaca e pintarTopo desenham o
// que muda de uma estante para a outra.
function criarSpriteEstanteLivros(cores, semente, pintarPlaca, pintarTopo) {
  const B = BIBLIOTECA;
  const K = PAL.contorno;
  const W = 46;
  const H = 64;
  const y0 = 12; // onde começa o móvel (acima dele, os enfeites em cima da estante)
  return makeCanvas(W, H, (ctx) => {
    rect(ctx, 0, y0, W, H - y0, K);
    // coroa
    rect(ctx, 1, y0 + 1, W - 2, 6, B.madeira);
    rect(ctx, 1, y0 + 1, W - 2, 1, B.madeiraBrilho);
    rect(ctx, 1, y0 + 2, W - 2, 1, B.madeiraClara);
    rect(ctx, 1, y0 + 6, W - 2, 1, B.madeiraEsc);
    for (let x = 3; x < W - 3; x += 4) px(ctx, x, y0 + 4, B.madeiraEsc);
    rect(ctx, 0, y0 + 7, W, 1, K);
    // laterais
    const yi = y0 + 8;
    const yf = H - 5;
    [1, W - 4].forEach((x, lado) => {
      rect(ctx, x, yi, 3, yf - yi, B.madeira);
      rect(ctx, x + (lado ? 2 : 0), yi, 1, yf - yi, lado ? B.madeiraEsc : B.madeiraClara);
    });
    rect(ctx, 4, yi, 1, yf - yi, K);
    rect(ctx, W - 5, yi, 1, yf - yi, K);
    // fundo e prateleiras
    const ALT = 11;
    for (let p = 0; p < 3; p++) {
      const py = yi + p * (ALT + 2);
      rect(ctx, 5, py, W - 10, ALT, B.fundo);
      rect(ctx, 5, py, W - 10, 2, '#1c0c06');
      for (let x = 5; x < W - 5; x++) if (hash2(x, py + semente) < 0.15) px(ctx, x, py + 3 + (x % 5), B.fundoClaro);
      pintarLivrosPrateleira(ctx, 6, W - 6, py + ALT, ALT - 1, cores, semente + p * 17);
      // tábua da prateleira
      rect(ctx, 5, py + ALT, W - 10, 1, B.madeiraBrilho);
      rect(ctx, 5, py + ALT + 1, W - 10, 1, B.madeiraEsc);
    }
    // rodapé
    rect(ctx, 1, yf, W - 2, 4, B.madeira);
    rect(ctx, 1, yf, W - 2, 1, B.madeiraClara);
    rect(ctx, 1, yf + 3, W - 2, 1, B.madeiraEsc);
    pintarPlaca(ctx, Math.floor(W / 2), y0 + 1);
    pintarTopo(ctx, W, y0);
  });
}

// plaquinha da coroa: um escudinho claro com o símbolo do assunto
function pintarPlaquinha(ctx, cx, y, fundo, simbolo) {
  const K = PAL.contorno;
  rect(ctx, cx - 5, y - 1, 11, 8, K);
  rect(ctx, cx - 4, y, 9, 6, fundo);
  rect(ctx, cx - 4, y, 9, 1, '#ffffff');
  simbolo(cx, y);
}

const CORES_LIVROS_SOCORROS = [
  { base: '#e02818', clara: '#f86050', esc: '#901010', friso: '#f8f8f8' },
  { base: '#f0f0f0', clara: '#ffffff', esc: '#b8b8c8', friso: '#e02818' },
  { base: '#38a048', clara: '#68d070', esc: '#206830', friso: '#f8f8f8' },
  { base: '#f89020', clara: '#f8c060', esc: '#b05810' },
  { base: '#3868c0', clara: '#78a8f0', esc: '#20448c' },
  { base: '#f8d030', clara: '#fff0a0', esc: '#b08818', friso: '#e02818' },
];

const CORES_LIVROS_SANTOS = [
  { base: '#7c1c20', clara: '#b03838', esc: '#4c0c10' },
  { base: '#24346c', clara: '#3c5098', esc: '#141c44' },
  { base: '#5a3a20', clara: '#8a6038', esc: '#3a2010' },
  { base: '#e8dcc0', clara: '#fff8e8', esc: '#b0a080', friso: '#b07818' },
  { base: '#2c5a34', clara: '#48844c', esc: '#18381c' },
  { base: '#5c2c70', clara: '#8048a0', esc: '#381848' },
];

// estante de primeiros socorros: livros coloridos, a plaquinha com a cruz vermelha
// e, em cima, a maleta de primeiros socorros e um capacete de bombeiro
function criarSpriteEstanteSocorros() {
  const K = PAL.contorno;
  return criarSpriteEstanteLivros(CORES_LIVROS_SOCORROS, 3, (ctx, cx, y) => {
    pintarPlaquinha(ctx, cx, y, '#f8f8f8', () => {
      rect(ctx, cx - 1, y + 1, 3, 5, '#e02818');
      rect(ctx, cx - 3, y + 2, 7, 3, '#e02818');
    });
  }, (ctx, W, y0) => {
    // maleta branca com a cruz vermelha
    const mx = 5;
    rect(ctx, mx + 4, y0 - 12, 8, 3, K);
    rect(ctx, mx + 5, y0 - 11, 6, 1, '#f8f8f8');
    rect(ctx, mx + 6, y0 - 11, 4, 2, K);
    rect(ctx, mx, y0 - 9, 16, 10, K);
    rect(ctx, mx + 1, y0 - 8, 14, 8, '#f0f0f0');
    rect(ctx, mx + 1, y0 - 8, 14, 1, '#ffffff');
    rect(ctx, mx + 13, y0 - 7, 2, 7, '#b8b8c8');
    rect(ctx, mx + 7, y0 - 7, 2, 6, '#e02818');
    rect(ctx, mx + 5, y0 - 5, 6, 2, '#e02818');
    // capacete amarelo
    const hx = W - 18;
    rect(ctx, hx + 2, y0 - 7, 10, 7, K);
    rect(ctx, hx + 3, y0 - 6, 8, 6, '#f8d030');
    rect(ctx, hx + 4, y0 - 6, 3, 2, '#fff8b0');
    rect(ctx, hx + 9, y0 - 5, 2, 5, '#c08810');
    rect(ctx, hx, y0 - 2, 14, 3, K);
    rect(ctx, hx + 1, y0 - 1, 12, 1, '#c08810');
    rect(ctx, hx + 6, y0 - 5, 2, 2, '#e02818');
  });
}

// estante dos santos: livros de capa dura com frisos dourados, a plaquinha com a cruz
// dourada e, em cima, uma vela acesa, o terço pendurado e uma Bíblia aberta num suporte
function criarSpriteEstanteSantos() {
  const q = QUARTEL;
  const K = PAL.contorno;
  return criarSpriteEstanteLivros(CORES_LIVROS_SANTOS, 11, (ctx, cx, y) => {
    pintarPlaquinha(ctx, cx, y, '#3858a8', () => {
      rect(ctx, cx, y + 1, 1, 5, q.ouro);
      rect(ctx, cx - 2, y + 2, 5, 1, q.ouro);
    });
  }, (ctx, W, y0) => {
    // Bíblia aberta num suporte de madeira
    const bx = 6;
    rect(ctx, bx + 3, y0 - 3, 10, 3, K);
    rect(ctx, bx + 4, y0 - 2, 8, 1, BIBLIOTECA.madeiraClara);
    rect(ctx, bx, y0 - 9, 16, 7, K);
    rect(ctx, bx + 1, y0 - 8, 6, 5, '#f8f0d8');
    rect(ctx, bx + 9, y0 - 8, 6, 5, '#f8f0d8');
    rect(ctx, bx + 7, y0 - 8, 2, 6, '#c8b890');
    [y0 - 7, y0 - 5].forEach((ly) => {
      rect(ctx, bx + 2, ly, 4, 1, '#a09078');
      rect(ctx, bx + 10, ly, 4, 1, '#a09078');
    });
    px(ctx, bx + 8, y0 - 2, '#e02818');
    px(ctx, bx + 8, y0 - 1, '#e02818');
    // vela num castiçal dourado
    const vx = W - 12;
    rect(ctx, vx, y0 - 3, 7, 3, K);
    rect(ctx, vx + 1, y0 - 2, 5, 1, q.ouro);
    rect(ctx, vx + 2, y0 - 10, 3, 8, K);
    rect(ctx, vx + 3, y0 - 9, 1, 7, '#f8f0e0');
    px(ctx, vx + 3, y0 - 11, K);
    px(ctx, vx + 3, y0 - 12, '#f8a020');
    px(ctx, vx + 3, y0 - 13, '#f8d030');
    px(ctx, vx + 3, y0 - 14, '#fff0a0');
    // terço pendurado na coroa
    [[29, 1], [29, 2], [30, 3], [31, 4], [32, 3], [33, 2], [33, 1]].forEach(([tx, ty]) => px(ctx, tx, y0 + ty, '#f8f8f8'));
    px(ctx, 31, y0 + 5, q.ouro);
    px(ctx, 30, y0 + 6, q.ouro);
    px(ctx, 31, y0 + 6, q.ouro);
    px(ctx, 32, y0 + 6, q.ouro);
    px(ctx, 31, y0 + 7, q.ouro);
  });
}

// Mesa de estudo: tampo de madeira com o abajur verde, um livro aberto, o caderno com o
// lápis, o porta-lápis e uma pilha de livros; atrás dela, duas cadeiras de encosto alto
function criarSpriteMesaEstudo() {
  const B = BIBLIOTECA;
  const q = QUARTEL;
  const K = PAL.contorno;
  const W = 80;
  return makeCanvas(W, 42, (ctx) => {
    // encostos das cadeiras de madeira, aparecendo atrás da mesa: travessa curva em
    // cima e as ripas, com o chão aparecendo entre elas
    [16, 50].forEach((cx) => {
      rect(ctx, cx, 1, 14, 5, K);
      rect(ctx, cx + 1, 0, 12, 1, K);
      rect(ctx, cx + 1, 1, 12, 4, B.madeiraClara);
      rect(ctx, cx + 2, 1, 10, 1, B.madeiraBrilho);
      rect(ctx, cx + 1, 4, 12, 1, B.madeira);
      [0, 4, 8, 11].forEach((rx, i) => {
        const w = i === 0 || i === 3 ? 3 : 2;
        const sx = cx + rx;
        rect(ctx, sx, 5, w, 10, K);
        rect(ctx, sx + 1, 5, w - 2 || 1, 9, i === 3 ? B.madeira : B.madeiraClara);
      });
      rect(ctx, cx + 1, 6, 12, 1, B.madeiraEsc);
    });

    // tampo
    rect(ctx, 0, 14, W, 13, K);
    rect(ctx, 1, 15, W - 2, 11, '#a86c40');
    rect(ctx, 1, 15, W - 2, 1, '#d09868');
    for (let y = 17; y < 25; y += 2) {
      for (let x = 2; x < W - 2; x++) {
        if (valueNoise(x * 0.16 + 80, y * 0.9) > 0.62) px(ctx, x, y, '#94603a');
      }
    }
    rect(ctx, 1, 25, W - 2, 1, '#7c4c2c');
    // frente: travessa com gaveta e as pernas torneadas
    rect(ctx, 0, 26, W, 6, K);
    rect(ctx, 1, 26, W - 2, 5, B.madeira);
    rect(ctx, 1, 26, W - 2, 1, B.madeiraClara);
    rect(ctx, 1, 30, W - 2, 1, B.madeiraEsc);
    rect(ctx, 30, 27, 20, 3, B.madeiraEsc);
    rect(ctx, 31, 27, 18, 2, B.madeiraClara);
    rect(ctx, 38, 28, 4, 1, q.ouro);
    [1, W - 7].forEach((lx) => {
      rect(ctx, lx, 31, 6, 11, K);
      rect(ctx, lx + 1, 31, 4, 10, B.madeira);
      rect(ctx, lx + 1, 31, 1, 10, B.madeiraClara);
      rect(ctx, lx + 1, 35, 4, 1, B.madeiraEsc);
      rect(ctx, lx + 1, 36, 4, 1, B.madeiraBrilho);
    });

    // abajur de banqueiro: base dourada e cúpula verde, com a luz caindo no tampo
    fillEllipse(ctx, 10, 20, 8, 3, 'rgba(255,240,160,0.35)');
    rect(ctx, 5, 21, 9, 2, K);
    rect(ctx, 6, 21, 7, 1, q.ouro);
    rect(ctx, 9, 11, 2, 10, K);
    px(ctx, 9, 12, q.ouroClaro);
    rect(ctx, 2, 6, 16, 6, K);
    rect(ctx, 3, 7, 14, 4, '#208848');
    rect(ctx, 3, 7, 14, 1, '#58c878');
    rect(ctx, 4, 8, 4, 1, '#88e0a0');
    rect(ctx, 3, 11, 14, 1, '#fff0a0');

    // livro aberto no meio
    rect(ctx, 30, 16, 22, 8, K);
    rect(ctx, 31, 17, 9, 6, '#f8f0d8');
    rect(ctx, 42, 17, 9, 6, '#f8f0d8');
    rect(ctx, 40, 17, 2, 7, '#c8b890');
    [18, 20].forEach((ly) => {
      rect(ctx, 32, ly, 7, 1, '#a09078');
      rect(ctx, 43, ly, 7, 1, '#a09078');
    });
    rect(ctx, 32, 22, 4, 1, '#a09078');
    rect(ctx, 30, 24, 22, 1, '#7c1c20');

    // caderno com o lápis
    rect(ctx, 20, 17, 8, 7, K);
    rect(ctx, 21, 18, 6, 5, '#3868c0');
    rect(ctx, 21, 18, 6, 1, '#78a8f0');
    rect(ctx, 22, 20, 4, 1, '#f8f8f8');
    rect(ctx, 24, 23, 7, 1, '#f8d030');
    px(ctx, 31, 23, '#f8c090');
    px(ctx, 23, 23, '#e02818');

    // porta-lápis
    rect(ctx, 55, 15, 5, 8, K);
    rect(ctx, 56, 17, 3, 5, '#e02818');
    px(ctx, 56, 16, '#f8d030');
    px(ctx, 58, 15, '#38a048');
    px(ctx, 57, 14, K);

    // pilha de livros
    [
      { y: 20, cor: '#7c1c20', clara: '#b03838' },
      { y: 16, cor: '#24346c', clara: '#3c5098' },
      { y: 12, cor: '#2c5a34', clara: '#48844c' },
    ].forEach((l, i) => {
      const lx = 63 + (i === 1 ? 1 : 0);
      rect(ctx, lx, l.y, 14, 5, K);
      rect(ctx, lx + 1, l.y + 1, 12, 3, l.cor);
      rect(ctx, lx + 1, l.y + 1, 12, 1, l.clara);
      rect(ctx, lx + 10, l.y + 1, 2, 3, '#f0e8d0');
      px(ctx, lx + 3, l.y + 2, q.ouro);
    });
  });
}

// globo terrestre num pé de madeira, com o arco de latão
function criarSpriteGlobo() {
  const q = QUARTEL;
  const B = BIBLIOTECA;
  const K = PAL.contorno;
  return makeCanvas(20, 34, (ctx) => {
    // globo: oceano azul com os continentes verdes
    fillEllipse(ctx, 10, 9, 8, 8, K);
    fillEllipse(ctx, 10, 9, 7, 7, '#3878d0');
    for (let y = 2; y <= 16; y++) {
      for (let x = 3; x <= 17; x++) {
        if ((x - 10) ** 2 + (y - 9) ** 2 > 48) continue;
        const n = valueNoise(x * 0.42 + 3, y * 0.42 + 1);
        if (n > 0.58) px(ctx, x, y, n > 0.7 ? '#58b040' : '#3c9038');
      }
    }
    // brilho e sombra da esfera
    px(ctx, 6, 5, '#b8e0ff');
    px(ctx, 7, 4, '#b8e0ff');
    px(ctx, 6, 6, '#80b8f0');
    for (let y = 4; y <= 15; y++) px(ctx, 16 - Math.abs(y - 10) / 3, y, '#2050a0');
    // arco de latão
    for (let a = -1.9; a <= 1.9; a += 0.05) {
      px(ctx, Math.round(10 + Math.sin(a) * 9), Math.round(9 - Math.cos(a) * 9), q.ouroEsc);
    }
    px(ctx, 10, 0, q.ouro);
    // pé torneado
    rect(ctx, 8, 18, 5, 3, K);
    rect(ctx, 9, 18, 3, 2, q.ouro);
    rect(ctx, 9, 21, 3, 8, K);
    px(ctx, 10, 22, B.madeiraClara);
    px(ctx, 10, 23, B.madeiraClara);
    px(ctx, 10, 25, B.madeira);
    rect(ctx, 6, 26, 9, 2, K);
    rect(ctx, 3, 28, 15, 5, K);
    rect(ctx, 4, 29, 13, 3, B.madeira);
    rect(ctx, 4, 29, 13, 1, B.madeiraClara);
    rect(ctx, 2, 33, 4, 1, K);
    rect(ctx, 15, 33, 4, 1, K);
  });
}

// poltrona de leitura de couro vinho, com almofada e uma manta xadrez no braço
function criarSpritePoltrona() {
  const q = QUARTEL;
  const K = PAL.contorno;
  return makeCanvas(30, 30, (ctx) => {
    // encosto
    rect(ctx, 3, 0, 24, 18, K);
    rect(ctx, 4, 1, 22, 16, '#8c2028');
    rect(ctx, 4, 1, 22, 2, '#b84048');
    for (let x = 8; x < 24; x += 5) {
      px(ctx, x, 6, '#5c1018');
      px(ctx, x + 2, 11, '#5c1018');
    }
    // braços
    [0, 23].forEach((bx, lado) => {
      rect(ctx, bx, 9, 7, 17, K);
      rect(ctx, bx + 1, 10, 5, 15, '#a02c34');
      rect(ctx, bx + 1, 10, 5, 2, '#c85058');
      rect(ctx, bx + (lado ? 4 : 1), 12, 1, 13, lado ? '#5c1018' : '#b84048');
      // tachinhas douradas
      for (let y = 14; y < 25; y += 3) px(ctx, bx + (lado ? 1 : 5), y, q.ouro);
    });
    // assento e almofada
    rect(ctx, 7, 15, 16, 11, K);
    rect(ctx, 7, 16, 16, 9, '#a02c34');
    rect(ctx, 7, 16, 16, 1, '#c85058');
    rect(ctx, 7, 24, 16, 1, '#5c1018');
    rect(ctx, 10, 9, 10, 7, K);
    rect(ctx, 11, 10, 8, 5, '#f8d030');
    rect(ctx, 11, 10, 8, 1, '#fff0a0');
    px(ctx, 15, 12, '#b08818');
    // manta xadrez no braço esquerdo
    rect(ctx, 1, 13, 5, 10, K);
    for (let y = 14; y < 22; y++) {
      for (let x = 2; x < 5; x++) px(ctx, x, y, (x + y) % 3 === 0 ? '#f8f0d8' : '#3868c0');
    }
    // pés
    rect(ctx, 2, 26, 3, 3, K);
    rect(ctx, 25, 26, 3, 3, K);
    px(ctx, 3, 26, BIBLIOTECA.madeiraClara);
    px(ctx, 26, 26, BIBLIOTECA.madeiraClara);
  });
}

Object.assign(PROPS, {
  estanteSocorros: {
    sprite: criarSpriteEstanteSocorros(),
    ancora: { x: 23, y: 63 },
    solido: { ox: -23, oy: -10, w: 46, h: 10 },
    sombra: { rx: 22, ry: 2 },
    interacao: 'estanteSocorros', // "A" de frente para a estante abre a lista dos livros
  },
  estanteSantos: {
    sprite: criarSpriteEstanteSantos(),
    ancora: { x: 23, y: 63 },
    solido: { ox: -23, oy: -10, w: 46, h: 10 },
    sombra: { rx: 22, ry: 2 },
    interacao: 'estanteSantos',
  },
  mesaEstudo: {
    sprite: criarSpriteMesaEstudo(),
    ancora: { x: 40, y: 41 },
    solido: { ox: -40, oy: -26, w: 80, h: 26 },
    sombra: { rx: 38, ry: 2 },
    interacao: 'mesaEstudo',
  },
  globo: {
    sprite: criarSpriteGlobo(),
    ancora: { x: 10, y: 33 },
    solido: { ox: -7, oy: -5, w: 14, h: 5 },
    sombra: { rx: 8, ry: 2 },
  },
  poltrona: {
    sprite: criarSpritePoltrona(),
    ancora: { x: 15, y: 28 },
    solido: { ox: -14, oy: -14, w: 28, h: 14 },
    sombra: { rx: 14, ry: 2 },
  },
});
