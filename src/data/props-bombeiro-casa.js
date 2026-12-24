// Objetos do apartamento de um bombeiro (o do Machado Mágico, fase 2 - F): a farda de combate
// pendurada no cabide com o capacete, as botas perto da porta, os halteres e a mangueira
// enrolada que ele trouxe para remendar. Nenhum tem interação.

// o cabide de pé com o capacete vermelho em cima e o casaco de combate, com as faixas refletivas
function criarSpriteFardaDeCasa() {
  const K = PAL.contorno;
  return makeCanvas(22, 44, (ctx) => {
    // haste e pé
    rect(ctx, 9, 8, 4, 34, K);
    rect(ctx, 10, 9, 2, 32, '#9a6a3c');
    rect(ctx, 4, 40, 14, 4, K);
    rect(ctx, 5, 41, 12, 2, '#6a4224');
    // o casaco: ombros, mangas e a barra
    rect(ctx, 3, 13, 16, 21, K);
    rect(ctx, 4, 14, 14, 19, '#c8a058');
    rect(ctx, 4, 14, 14, 1, '#e8c888');
    rect(ctx, 15, 15, 3, 18, '#a07c3c');
    rect(ctx, 0, 14, 4, 15, K);
    rect(ctx, 1, 15, 2, 13, '#c8a058');
    rect(ctx, 18, 14, 4, 15, K);
    rect(ctx, 19, 15, 2, 13, '#a07c3c');
    // a abertura da frente e os fechos
    rect(ctx, 10, 15, 2, 18, '#6c5024');
    [18, 22].forEach((y) => px(ctx, 9, y, '#e0e0e8'));
    // as faixas refletivas no peito, na barra e nos punhos
    [[4, 24, 14], [4, 30, 14], [1, 25, 2], [19, 25, 2]].forEach(([x, y, w]) => {
      rect(ctx, x, y, w, 2, '#f8e040');
      rect(ctx, x, y + 1, w, 1, '#d0d8e0');
    });
    // o capacete, com a aba e a plaqueta dourada
    fillEllipse(ctx, 11, 7, 7, 6, K);
    fillEllipse(ctx, 11, 7, 6, 5, '#e02818');
    rect(ctx, 7, 3, 4, 1, '#f86050');
    rect(ctx, 2, 9, 18, 4, K);
    rect(ctx, 3, 10, 16, 2, '#a01810');
    rect(ctx, 9, 6, 4, 4, K);
    rect(ctx, 10, 7, 2, 2, '#f8d030');
  });
}

// o par de botas de combate, lado a lado
function criarSpriteBotas() {
  return makeSprite([
    '.KKKK...KKKK.....',
    '.KYYK...KYYK.....',
    '.KBbK...KBbK.....',
    '.KBbK...KBbK.....',
    '.KBbKK..KBbKK....',
    'KBBBbbK.KBBbbbK..',
    'KBBBBBbKKBBBBBbK.',
    'KKKKKKKKKKKKKKKK.',
  ], { K: PAL.contorno, B: '#2c2c38', b: '#54546a', Y: '#f8e040' });
}

// dois halteres no chão
function criarSpriteHalteres() {
  const K = PAL.contorno;
  return makeCanvas(24, 12, (ctx) => {
    [[0, 0], [8, 5]].forEach(([x, y]) => {
      rect(ctx, x + 4, y + 2, 8, 3, K);
      rect(ctx, x + 4, y + 3, 8, 1, '#c8c8d0');
      [x, x + 11].forEach((dx) => {
        rect(ctx, dx, y, 5, 7, K);
        rect(ctx, dx + 1, y + 1, 3, 5, '#484858');
        rect(ctx, dx + 1, y + 1, 1, 5, '#787890');
      });
    });
  });
}

// a mangueira enrolada no chão, com o esguicho de bronze
function criarSpriteMangueira() {
  const K = PAL.contorno;
  return makeCanvas(28, 16, (ctx) => {
    fillEllipse(ctx, 11, 8, 11, 7, K);
    fillEllipse(ctx, 11, 8, 10, 6, '#e8d8b0');
    fillEllipse(ctx, 11, 8, 8, 4, '#b8a47c');
    fillEllipse(ctx, 11, 8, 6, 3, '#e8d8b0');
    fillEllipse(ctx, 11, 8, 3, 1, '#8a6438');
    rect(ctx, 18, 11, 10, 4, K);
    rect(ctx, 19, 12, 5, 2, '#e8d8b0');
    rect(ctx, 24, 12, 3, 2, '#f8c040');
  });
}

Object.assign(PROPS, {
  fardaDeCasa: {
    sprite: criarSpriteFardaDeCasa(),
    ancora: { x: 11, y: 43 },
    solido: { ox: -8, oy: -6, w: 16, h: 6 },
    sombra: { rx: 9, ry: 2 },
  },
  botasCombate: {
    sprite: criarSpriteBotas(),
    ancora: { x: 8, y: 7 },
    solido: { ox: -8, oy: -5, w: 16, h: 5 },
    sombra: { rx: 9, ry: 1 },
  },
  halteres: {
    sprite: criarSpriteHalteres(),
    ancora: { x: 12, y: 11 },
    solido: { ox: -12, oy: -8, w: 24, h: 8 },
    sombra: { rx: 11, ry: 2 },
  },
  mangueiraEnrolada: {
    sprite: criarSpriteMangueira(),
    ancora: { x: 14, y: 15 },
    solido: { ox: -13, oy: -10, w: 26, h: 10 },
    sombra: { rx: 13, ry: 2 },
  },
});
