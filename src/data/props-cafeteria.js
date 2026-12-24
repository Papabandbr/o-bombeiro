// Móveis da cafeteria (fase 5): o balcão de tampo de mármore com a máquina de café expresso,
// o moedor, a pilha de xícaras e a caixa registradora em cima.

const CAFE = {
  K: '#101018',
  marmore: '#dcd8d0',
  marmoreClaro: '#f0ece4',
  marmoreVeio: '#b4b0a8',
  madeira: '#6a4630',
  madeiraClara: '#8a6044',
  madeiraEsc: '#4e3222',
  rodape: '#2a1a14',
  cromo: '#b8bcc8',
  cromoClaro: '#e8ecf4',
  cromoEsc: '#787c8c',
  vermelho: '#c03828',
  vermelhoClaro: '#e86048',
  preto: '#2c2c34',
  pretoClaro: '#4a4a58',
  xicara: '#f4f0e8',
  xicaraEsc: '#c0bcb4',
  grao: '#5a3018',
  graoClaro: '#8a5030',
};

// o balcão visto de cima e de frente (112 x 50): tampo de mármore em y 26-35, frente de
// tábuas de madeira em y 37-49 e, em cima, a máquina, o moedor, as xícaras e a registradora
function criarSpriteBalcaoCafe() {
  const c = CAFE;
  const K = c.K;
  return makeCanvas(112, 50, (ctx) => {
    // ---- o balcão ----
    rect(ctx, 0, 25, 112, 25, K);
    rect(ctx, 1, 26, 110, 9, c.marmore);
    rect(ctx, 1, 26, 110, 1, c.marmoreClaro);
    for (let x = 1; x < 111; x++) {
      for (let y = 27; y < 35; y++) {
        if (valueNoise(x * 0.18, y * 0.5) > 0.7) px(ctx, x, y, c.marmoreVeio);
      }
    }
    rect(ctx, 1, 35, 110, 2, c.madeiraEsc);
    rect(ctx, 1, 37, 110, 10, c.madeira);
    for (let x = 1; x < 111; x += 8) {
      rect(ctx, x, 37, 1, 10, c.madeiraClara);
      rect(ctx, x + 7, 37, 1, 10, c.madeiraEsc);
    }
    rect(ctx, 1, 37, 110, 1, c.madeiraClara);
    rect(ctx, 1, 47, 110, 2, c.rodape);

    // ---- a máquina de café expresso (x 10-44) ----
    const mx = 10;
    rect(ctx, mx, 5, 34, 26, K);
    rect(ctx, mx + 1, 6, 32, 24, c.cromo);
    rect(ctx, mx + 1, 6, 32, 1, c.cromoClaro);
    rect(ctx, mx + 1, 6, 2, 24, c.cromoClaro);
    rect(ctx, mx + 31, 6, 2, 24, c.cromoEsc);
    // a bandeja de aquecer xícaras, no alto, com duas xícaras emborcadas
    rect(ctx, mx + 2, 7, 30, 2, c.cromoEsc);
    [mx + 6, mx + 22].forEach((x) => {
      rect(ctx, x - 1, 3, 7, 5, K);
      rect(ctx, x, 4, 5, 3, c.xicara);
      px(ctx, x, 4, '#ffffff');
      rect(ctx, x, 6, 5, 1, c.xicaraEsc);
    });
    // a faixa vermelha, o manômetro e as luzinhas
    rect(ctx, mx + 1, 11, 32, 3, c.vermelho);
    rect(ctx, mx + 1, 11, 32, 1, c.vermelhoClaro);
    fillEllipse(ctx, mx + 17, 17, 3, 3, K);
    fillEllipse(ctx, mx + 17, 17, 2, 2, c.xicara);
    px(ctx, mx + 17, 16, c.vermelho);
    px(ctx, mx + 17, 17, K);
    px(ctx, mx + 6, 16, '#f8d030');
    px(ctx, mx + 28, 16, '#58d858');
    // os dois grupos, com os porta-filtros de cabo preto
    [mx + 7, mx + 25].forEach((x) => {
      rect(ctx, x - 3, 20, 7, 3, K);
      rect(ctx, x - 2, 20, 5, 2, c.cromoEsc);
      rect(ctx, x - 1, 23, 3, 2, K);
      rect(ctx, x + 2, 22, 6, 2, K);
      rect(ctx, x + 3, 22, 4, 1, c.pretoClaro);
    });
    // a bandeja de pingos
    rect(ctx, mx + 2, 27, 30, 3, K);
    for (let x = mx + 3; x < mx + 31; x += 2) px(ctx, x, 28, c.cromoEsc);
    // o bico de vapor, do lado direito
    rect(ctx, mx + 34, 13, 2, 16, K);
    px(ctx, mx + 34, 14, c.cromoClaro);
    rect(ctx, mx + 34, 15, 1, 13, c.cromo);

    // ---- o moedor (x 50-62): o funil de grãos e o motor ----
    const gx = 50;
    rect(ctx, gx, 3, 13, 11, K);
    rect(ctx, gx + 1, 4, 11, 9, c.grao);
    for (let y = 6; y < 13; y += 2) {
      for (let x = gx + 2; x < gx + 12; x += 3) px(ctx, x + (y % 4 ? 1 : 0), y, c.graoClaro);
    }
    rect(ctx, gx + 1, 4, 11, 1, '#b08060');
    rect(ctx, gx + 2, 13, 9, 18, K);
    rect(ctx, gx + 3, 14, 7, 16, c.preto);
    rect(ctx, gx + 3, 14, 1, 16, c.pretoClaro);
    rect(ctx, gx + 4, 22, 5, 3, c.cromoEsc);
    px(ctx, gx + 5, 23, c.cromoClaro);

    // ---- a pilha de xícaras (x 68-76) ----
    [[68, 22], [69, 18], [70, 26]].forEach(([x, y]) => {
      rect(ctx, x - 1, y - 1, 9, 6, K);
      rect(ctx, x, y, 7, 4, c.xicara);
      rect(ctx, x, y + 3, 7, 1, c.xicaraEsc);
      px(ctx, x + 7, y + 1, K);
    });

    // ---- a caixa registradora (x 84-104) ----
    const rx = 84;
    rect(ctx, rx, 10, 21, 21, K);
    rect(ctx, rx + 1, 11, 19, 19, '#4c5462');
    rect(ctx, rx + 1, 11, 19, 1, '#6c7684');
    rect(ctx, rx + 3, 12, 15, 5, K);
    rect(ctx, rx + 4, 13, 13, 3, '#205830');
    rect(ctx, rx + 5, 14, 5, 1, '#58d858');
    for (let y = 19; y < 27; y += 3) {
      for (let x = rx + 3; x < rx + 18; x += 4) {
        rect(ctx, x, y, 3, 2, '#c8ccd4');
        px(ctx, x, y + 1, '#8a8e98');
      }
    }
    rect(ctx, rx + 1, 28, 19, 2, '#2c323c');
  });
}

Object.assign(PROPS, {
  balcaoCafe: {
    sprite: criarSpriteBalcaoCafe(),
    ancora: { x: 56, y: 49 },
    solido: { ox: -56, oy: -24, w: 112, h: 24 },
    sombra: { rx: 56, ry: 3 },
  },
});
