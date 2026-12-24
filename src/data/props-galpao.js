// Maquinário do galpão (fase 4): o torno mecânico verde, a prensa hidráulica amarela, o
// quadro elétrico cinza e os tambores de óleo. Vistos de cima e um pouco de frente, como os
// móveis da casa: o tampo mais claro em cima e a frente mais escura embaixo.

const MAQUINA = {
  K: PAL.contorno,
  verde: { claro: '#78a888', base: '#4e7c64', esc: '#2e5040', sombra: '#1e3a2c' },
  amarelo: { claro: '#f8d860', base: '#e8b020', esc: '#a87410', sombra: '#704c08' },
  cinza: { claro: '#d0d6de', base: '#a8b0bc', esc: '#707a88', sombra: '#4c5462' },
  aco: { claro: '#e0e6ee', base: '#a0aab6', esc: '#5c6676' },
  azul: { claro: '#7898d8', base: '#3858a0', medio: '#5878c0', esc: '#243c74' },
  vidro: '#2c3038',
  luzVermelha: '#e02818',
  luzVerde: '#40c040',
  luzAmarela: '#f8d030',
  zebraEsc: '#201c20',
};

// Torno mecânico: o cabeçote com o painel de botões à esquerda, a placa e a peça presa no
// meio, o carro do ferramental e o contraponto à direita, tudo sobre o armário de duas portas
function criarSpriteTorno() {
  return makeCanvas(48, 28, (ctx) => {
    const { K, verde: G, aco: S } = MAQUINA;
    const r = (x, y, w, h, cor) => rect(ctx, x, y, w, h, cor);

    // o armário da base, com as duas portas e os pés
    r(1, 13, 46, 13, K);
    r(2, 14, 44, 11, G.esc);
    r(2, 14, 44, 1, G.base);
    [5, 29].forEach((x) => {
      r(x, 16, 14, 8, K);
      r(x + 1, 17, 12, 6, G.base);
      r(x + 1, 17, 12, 1, G.claro);
      r(x + 1, 22, 12, 1, G.esc);
      px(ctx, x + 11, 19, S.claro);
      px(ctx, x + 11, 20, S.esc);
    });
    r(2, 26, 4, 2, K);
    r(42, 26, 4, 2, K);

    // o barramento, com as duas guias de aço
    r(12, 7, 34, 7, K);
    r(13, 8, 32, 5, G.base);
    r(13, 8, 32, 1, G.claro);
    r(13, 9, 32, 1, S.base);
    r(13, 11, 32, 1, S.esc);

    // o cabeçote: tampo com as aletas do motor e o painel de botões na frente
    r(0, 0, 16, 15, K);
    r(1, 1, 14, 4, G.claro);
    r(1, 5, 14, 9, G.base);
    r(1, 5, 14, 1, G.esc);
    [2, 4].forEach((y) => r(3, y, 10, 1, G.base));
    r(3, 7, 9, 5, K);
    r(4, 8, 7, 3, MAQUINA.vidro);
    px(ctx, 5, 9, MAQUINA.luzVermelha);
    px(ctx, 7, 9, MAQUINA.luzVerde);
    px(ctx, 9, 9, MAQUINA.luzAmarela);

    // a placa (que segura a peça) e a peça
    r(15, 5, 5, 8, K);
    r(16, 6, 3, 6, S.base);
    r(16, 6, 1, 6, S.claro);
    px(ctx, 18, 8, S.esc);
    r(20, 8, 14, 1, S.claro);
    r(20, 9, 14, 1, S.esc);

    // o carro do ferramental, com o volante
    r(25, 4, 9, 6, K);
    r(26, 5, 7, 4, S.base);
    r(26, 5, 7, 1, S.claro);
    px(ctx, 29, 7, K);
    px(ctx, 30, 7, S.esc);

    // o contraponto
    r(36, 3, 10, 10, K);
    r(37, 4, 8, 3, G.claro);
    r(37, 7, 8, 5, G.base);
    r(37, 11, 8, 1, G.esc);
    r(34, 8, 2, 2, S.base);
  });
}

// Prensa hidráulica: a coroa com o cilindro em cima, as duas colunas, o martelo no meio e a
// mesa de aço embaixo, sobre a base com a faixa zebrada de advertência
function criarSpritePrensa() {
  return makeCanvas(32, 42, (ctx) => {
    const { K, amarelo: Y, aco: S } = MAQUINA;
    const r = (x, y, w, h, cor) => rect(ctx, x, y, w, h, cor);

    // o vão entre as colunas: o fundo escuro da máquina
    r(8, 8, 16, 23, '#2a2630');

    // a base, com a zebra na frente
    r(0, 30, 32, 12, K);
    r(1, 31, 30, 3, Y.base);
    r(1, 31, 30, 1, Y.claro);
    r(1, 34, 30, 6, Y.esc);
    for (let y = 35; y < 39; y++) {
      for (let x = 2; x < 30; x++) px(ctx, x, y, Math.floor((x + y) / 2) % 2 ? MAQUINA.luzAmarela : MAQUINA.zebraEsc);
    }
    r(1, 40, 30, 1, Y.sombra);

    // as colunas
    [2, 24].forEach((x) => {
      r(x, 6, 6, 25, K);
      r(x + 1, 6, 4, 24, Y.base);
      r(x + 1, 6, 1, 24, Y.claro);
      r(x + 4, 6, 1, 24, Y.esc);
    });

    // a coroa
    r(0, 0, 32, 9, K);
    r(1, 1, 30, 3, Y.claro);
    r(1, 4, 30, 4, Y.base);
    r(1, 7, 30, 1, Y.esc);
    [6, 25].forEach((x) => { px(ctx, x, 5, Y.sombra); px(ctx, x, 2, Y.base); });

    // o cilindro e a haste do martelo
    r(12, 9, 8, 6, K);
    r(13, 9, 6, 5, S.base);
    r(13, 9, 2, 5, S.claro);
    r(18, 9, 1, 5, S.esc);

    // o martelo
    r(9, 14, 14, 7, K);
    r(10, 15, 12, 5, Y.base);
    r(10, 15, 12, 1, Y.claro);
    r(10, 19, 12, 1, Y.esc);

    // a mesa de aço
    r(9, 26, 14, 5, K);
    r(10, 27, 12, 3, S.base);
    r(10, 27, 12, 1, S.claro);

    // a botoeira presa na coluna da direita
    r(26, 17, 6, 9, K);
    r(27, 18, 4, 7, '#c0c8d0');
    px(ctx, 28, 20, MAQUINA.luzVermelha);
    px(ctx, 29, 20, MAQUINA.luzVermelha);
    px(ctx, 28, 23, MAQUINA.luzVerde);
  });
}

// Quadro elétrico de força: armário de chapa com duas portas, as grades de ventilação, a
// plaquinha do raio e as luzes de sinalização no alto
function criarSpriteQuadroForca() {
  return makeCanvas(30, 36, (ctx) => {
    const { K, cinza: P } = MAQUINA;
    const r = (x, y, w, h, cor) => rect(ctx, x, y, w, h, cor);

    r(0, 0, 30, 36, K);
    r(1, 1, 28, 4, P.claro);
    r(1, 5, 28, 30, P.base);
    r(1, 5, 28, 1, P.esc);
    px(ctx, 24, 2, MAQUINA.luzVermelha);
    px(ctx, 26, 2, MAQUINA.luzVerde);

    // as duas portas
    r(2, 7, 26, 27, K);
    [3, 16].forEach((x) => {
      r(x, 8, 11, 25, P.base);
      r(x, 8, 11, 1, P.claro);
      r(x, 8, 1, 25, P.claro);
      r(x + 10, 8, 1, 25, P.esc);
      r(x, 32, 11, 1, P.esc);
    });
    // as maçanetas
    [12, 17].forEach((x) => {
      r(x, 18, 1, 4, K);
      px(ctx, x, 18, P.claro);
    });
    // a grade de ventilação da porta da esquerda
    for (let y = 24; y <= 30; y += 2) r(5, y, 6, 1, P.sombra);

    // a plaquinha do raio, na porta da direita
    for (let i = 0; i <= 4; i++) {
      r(21 - i, 11 + i, i * 2 + 1, 1, K);
      if (i > 0 && i < 4) r(22 - i, 11 + i, i * 2 - 1, 1, MAQUINA.luzAmarela);
    }
    px(ctx, 21, 12, K);
    px(ctx, 21, 13, MAQUINA.luzVermelha);
    px(ctx, 20, 14, MAQUINA.luzVermelha);
    px(ctx, 21, 14, MAQUINA.luzVermelha);
  });
}

// Tambor de óleo, azul, com os frisos de reforço
function criarSpriteTambor() {
  return makeCanvas(12, 17, (ctx) => {
    const { K, azul: A } = MAQUINA;
    const r = (x, y, w, h, cor) => rect(ctx, x, y, w, h, cor);
    r(2, 0, 8, 1, K);
    r(1, 1, 10, 1, K);
    r(0, 2, 12, 14, K);
    r(2, 16, 8, 1, K);
    r(2, 1, 8, 1, A.claro);
    r(1, 2, 10, 2, A.medio);
    px(ctx, 7, 2, K); // a tampinha do bocal
    r(1, 4, 10, 11, A.base);
    r(1, 4, 10, 1, A.esc);
    r(2, 5, 2, 10, A.medio);
    r(9, 5, 1, 10, A.esc);
    [8, 12].forEach((y) => r(1, y, 10, 1, A.esc));
    r(1, 15, 10, 1, A.esc);
  });
}

Object.assign(PROPS, {
  torno: {
    sprite: criarSpriteTorno(),
    ancora: { x: 24, y: 27 },
    solido: { ox: -23, oy: -14, w: 46, h: 14 },
    sombra: { rx: 23, ry: 3 },
  },
  prensa: {
    sprite: criarSpritePrensa(),
    ancora: { x: 16, y: 41 },
    solido: { ox: -15, oy: -10, w: 30, h: 10 },
    sombra: { rx: 16, ry: 3 },
  },
  quadroForca: {
    sprite: criarSpriteQuadroForca(),
    ancora: { x: 15, y: 35 },
    solido: { ox: -14, oy: -8, w: 28, h: 8 },
    sombra: { rx: 15, ry: 3 },
  },
  tambor: {
    sprite: criarSpriteTambor(),
    ancora: { x: 6, y: 16 },
    solido: { ox: -6, oy: -5, w: 12, h: 5 },
    sombra: { rx: 6, ry: 2 },
  },
});

// os focos de fogo elétrico de cada máquina posta em (x, y): onde a chama sai dela
// (o y fica 1 px à frente do pé, para a chama ser desenhada por cima da máquina)
const FOGO_DA_MAQUINA = {
  torno: (x, y) => ({ x: x - 16, y: y + 1, elevacao: 21, tamanho: 0.7, eletrico: true }), // o motor do cabeçote
  prensa: (x, y) => ({ x: x + 13, y: y + 1, elevacao: 20, tamanho: 0.6, eletrico: true }), // a botoeira
  quadroForca: (x, y) => ({ x: x - 4, y: y + 1, elevacao: 22, tamanho: 0.75, eletrico: true }), // atrás das portas
};
