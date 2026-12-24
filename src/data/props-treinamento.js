// Objetos da área de treinamento do quartel (ao ar livre): o extintor de pó químico num
// poste de sinalização (posto de recarga do pó, como o de parede), os cones de
// treinamento e a pilha de paletes de madeira. O hidrante é o mesmo da rua.

// o extintor de pó químico de parede (props-recarga.js), preso num poste de metal fincado
// no chão, com a sapata de concreto
function criarSpriteExtintorPoste() {
  const K = PAL.contorno;
  const extintor = makeSprite(EXTINTOR_PAREDE, EXTINTOR_PAREDE_PALETA);
  return makeCanvas(13, 40, (ctx) => {
    // poste
    rect(ctx, 5, 6, 3, 31, K);
    rect(ctx, 6, 6, 1, 31, '#c8c8d0');
    // sapata de concreto
    rect(ctx, 2, 35, 9, 5, K);
    rect(ctx, 3, 35, 7, 1, '#cecad4');
    rect(ctx, 3, 36, 7, 3, '#8e8a9a');
    // a placa e o extintor, por cima do poste
    ctx.drawImage(extintor, 2, 2);
  });
}

// cone de treinamento laranja, com a faixa refletiva
function criarSpriteConeTreino() {
  return makeSprite([
    '....KK....',
    '...KoOK...',
    '...KoOK...',
    '..KWWWWK..',
    '..KoOOrK..',
    '.KoOOOOrK.',
    '.KWWWWWWK.',
    '.KoOOOOrK.',
    'KoOOOOOOrK',
    'KKKKKKKKKK',
    'KrrrrrrrrK',
    '.KKKKKKKK.',
  ], { K: PAL.contorno, o: '#f8a050', O: '#f87818', r: '#b04808', W: '#f8f8f8' });
}

// pilha de paletes de madeira (para os exercícios de fogo)
function criarSpritePaletes() {
  const K = PAL.contorno;
  const W = 28;
  return makeCanvas(W, 22, (ctx) => {
    for (let n = 0; n < 3; n++) {
      const y = 14 - n * 6;
      rect(ctx, 0, y, W, 8, K);
      // tábuas de cima
      for (let x = 1; x < W - 1; x += 5) {
        rect(ctx, x, y + 1, 4, 3, '#d0a060');
        px(ctx, x, y + 1, '#e8c088');
        px(ctx, x + 3, y + 3, '#a87840');
      }
      // os blocos e o vão escuro entre os andares
      rect(ctx, 1, y + 4, W - 2, 3, '#2c1c10');
      [1, Math.floor(W / 2) - 2, W - 5].forEach((x) => {
        rect(ctx, x, y + 4, 4, 3, '#b88050');
        px(ctx, x, y + 4, '#d0a060');
      });
    }
  });
}

Object.assign(PROPS, {
  extintorPoste: {
    sprite: criarSpriteExtintorPoste(),
    ancora: { x: 6, y: 39 },
    solido: { ox: -4, oy: -4, w: 9, h: 4 },
    sombra: { rx: 5, ry: 2 },
    recarrega: 'po', // de frente para ele, segurando "A", o pó químico enche
  },
  coneTreino: {
    sprite: criarSpriteConeTreino(),
    ancora: { x: 5, y: 11 },
    solido: { ox: -4, oy: -3, w: 8, h: 3 },
    sombra: { rx: 5, ry: 1 },
    baixo: true, // o jato passa por cima
  },
  paletes: {
    sprite: criarSpritePaletes(),
    ancora: { x: 14, y: 21 },
    solido: { ox: -14, oy: -10, w: 28, h: 10 },
    sombra: { rx: 14, ry: 2 },
  },
});
