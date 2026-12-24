// A Igreja: o piso de mármore, as paredes de pedra clara com os vitrais, o presbitério e os
// objetos (os bancos, o altar com a taça e o ostensório, e as imagens de São José e de Nossa
// Senhora). A sala é vista de cima, como o quartel; o altar fica embaixo, ao sul.

const IGREJA = {
  ...QUARTEL, // as medidas e as madeiras são as mesmas
  base: 186,

  piso: '#dcd4c8',
  pisoAlt: '#b8a898',
  pisoClaro: '#f0ece4',
  pisoEsc: '#a09080',
  rejunte: '#8c7c70',

  reboco: '#e8dcc4',
  rebocoClaro: '#f8f0e0',
  rebocoEsc: '#c8b898',
  rebocoSombra: '#a89878',
  rodape: '#6c5c4c',

  tampaBase: '#8c7c6c',
  tampaClara: '#a89888',
  tampaEsc: '#685848',

  presbiterio: 134, // onde fica o degrau do presbitério
};

// mármore em xadrez, com os veios
function pintarPisoIgreja(ctx, x0, y0, tx, ty) {
  const g = IGREJA;
  const escuro = (tx + ty) % 2;
  rect(ctx, x0, y0, 16, 16, escuro ? g.pisoAlt : g.piso);
  // um veio torto atravessa cada peça
  let vx = 2 + Math.floor(hash2(tx * 5 + 1, ty * 11) * 11);
  for (let y = 1; y < 15; y++) {
    if (hash2(x0 + 3, y0 + y) > 0.55) vx += hash2(x0 + y, y0) > 0.5 ? 1 : -1;
    if (vx > 0 && vx < 15 && hash2(x0 + 9, y0 + y) > 0.25) px(ctx, x0 + vx, y0 + y, escuro ? '#a89888' : '#c8beb0');
  }
  rect(ctx, x0, y0, 16, 1, escuro ? '#c8baac' : g.pisoClaro);
  rect(ctx, x0, y0, 1, 16, escuro ? '#c8baac' : g.pisoClaro);
  rect(ctx, x0, y0 + 15, 16, 1, g.pisoEsc);
  rect(ctx, x0 + 15, y0, 1, 16, g.pisoEsc);
}

const TILESET_IGREJA = { m: pintarPisoIgreja };

// vitral em arco (16x25), com a cruz ou a pomba no meio
const VITRAL_IGREJA = [
  '.....KKKKKK.....',
  '...KKPPPPPPKK...',
  '..KPBBKYYKBBPK..',
  '.KPBBKYYYYKBBPK.',
  '.KBBKYYWWYYKBBK.',
  'KPBKYYWWWWYYKBPK',
  'KBKRRKWWWWKRRKBK',
  'KBKRRRKWWKRRRKBK',
  'KKGGKKKWWKKKGGKK',
  'KGGKWWWWWWWWKGGK',
  'KGGKWWWWWWWWKGGK',
  'KKGGKKKWWKKKGGKK',
  'KBKRRRKWWKRRRKBK',
  'KBKRRRKWWKRRRKBK',
  'KBBKRRKWWKRRKBBK',
  'KPBKYYKWWKYYKBPK',
  'KPBBKYKWWKYKBBPK',
  'KPPBBKKKKKKBBPPK',
  'KGGKPPKYYKPPKGGK',
  'KGKPPKYYYYKPPKGK',
  'KKKKKKKKKKKKKKKK',
];
const VITRAL_CORES = {
  K: '#283048', P: '#7848c0', B: '#3878d8', Y: '#f8c838', W: '#fff8d8', R: '#d83840', G: '#38a868',
};

function pintarVitral(ctx, x, y) {
  // a moldura de pedra e o peitoril
  rect(ctx, x - 1, y + 5, 18, 16, IGREJA.rebocoSombra);
  rect(ctx, x + 1, y + 1, 14, 5, IGREJA.rebocoSombra);
  ctx.drawImage(makeSprite(VITRAL_IGREJA, VITRAL_CORES), x, y);
  rect(ctx, x - 2, y + 21, 20, 2, IGREJA.rebocoClaro);
  rect(ctx, x - 2, y + 23, 20, 1, IGREJA.rebocoSombra);
}

// a porta por onde o herói entrou: de madeira, em arco, fechada
function pintarPortaIgreja(ctx, x, w) {
  const g = IGREJA;
  const K = PAL.contorno;
  const y = g.tampa + 2;
  const h = g.paredeTopo - y;
  rect(ctx, x - 3, y + 3, w + 6, h - 3, g.rebocoSombra);
  rect(ctx, x + 1, y - 1, w - 2, 5, g.rebocoSombra);
  rect(ctx, x, y + 4, w, h - 4, K);
  rect(ctx, x + 3, y + 1, w - 6, 4, K);
  rect(ctx, x + 1, y + 5, w - 2, h - 6, g.madeira);
  rect(ctx, x + 4, y + 2, w - 8, 3, g.madeira);
  for (let xx = x + 4; xx < x + w - 2; xx += 4) {
    rect(ctx, xx, y + 3, 1, h - 4, g.madeiraEsc);
    rect(ctx, xx + 1, y + 3, 1, h - 4, g.madeiraClara);
  }
  // as ferragens, a junta das folhas e as argolas
  [y + 9, y + 21].forEach((yy) => {
    rect(ctx, x + 1, yy, w - 2, 2, '#383840');
    rect(ctx, x + 1, yy, w - 2, 1, '#686874');
  });
  rect(ctx, x + w / 2 - 1, y + 2, 2, h - 2, K);
  [x + w / 2 - 5, x + w / 2 + 3].forEach((xx) => {
    rect(ctx, xx, y + 14, 2, 4, g.ouroEsc);
    rect(ctx, xx, y + 14, 2, 2, g.ouro);
  });
}

// a nave e o presbitério: o que não muda, pintado uma vez no fundo
function pintarIgreja(ctx, porta) {
  const g = IGREJA;
  const K = PAL.contorno;
  const x0 = g.lado;
  const larg = WORLD_W - g.lado * 2;

  // o presbitério: um degrau acima, de mármore mais claro, com a borda dourada
  for (let y = g.presbiterio; y < g.base; y++) {
    for (let x = x0; x < x0 + larg; x++) {
      const n = hash2(x, y);
      px(ctx, x, y, n > 0.94 ? '#ffffff' : n < 0.05 ? '#d0c4b4' : '#ece4d8');
    }
  }
  for (let x = x0 + 20; x < x0 + larg; x += 24) rect(ctx, x, g.presbiterio, 1, g.base - g.presbiterio, '#d0c4b4');
  for (let y = g.presbiterio + 16; y < g.base; y += 16) rect(ctx, x0, y, larg, 1, '#d0c4b4');
  rect(ctx, x0, g.presbiterio - 4, larg, 1, 'rgba(16,16,40,0.18)');
  rect(ctx, x0, g.presbiterio - 3, larg, 3, '#b8a898');
  rect(ctx, x0, g.presbiterio - 3, larg, 1, K);
  rect(ctx, x0, g.presbiterio, larg, 1, g.ouro);
  rect(ctx, x0, g.presbiterio + 1, larg, 1, g.ouroEsc);

  // a passadeira vermelha, da porta ao altar, e o tapete do altar
  pintarTapete(ctx, porta.x + (porta.w - 20) / 2, g.paredeTopo + 1, 150);
  rect(ctx, 82, 144, 92, 41, K);
  rect(ctx, 83, 145, 90, 39, g.ouro);
  rect(ctx, 85, 147, 86, 35, K);
  for (let y = 148; y < 181; y++) {
    for (let x = 86; x < 170; x++) {
      const losango = Math.abs(((x + y) % 12) - 6) + Math.abs(((x - y + 600) % 12) - 6) === 6;
      px(ctx, x, y, losango ? g.faixaEsc : g.faixa);
    }
  }

  // a parede do norte: pedra clara com as fiadas e o rodapé
  pintarTampa(ctx, 0, 0, WORLD_W, g.tampa, g);
  const y0 = g.tampa;
  rect(ctx, x0, y0, larg, g.paredeTopo - y0, g.reboco);
  rect(ctx, x0, y0, larg, 1, K);
  rect(ctx, x0, y0 + 1, larg, 2, g.rebocoEsc);
  for (let y = y0 + 3; y < g.paredeTopo - 4; y++) {
    const fila = Math.floor((y - y0) / 7);
    for (let x = x0; x < x0 + larg; x++) {
      const junta = (y - y0) % 7 === 0 || (x + (fila % 2) * 9) % 18 === 0;
      if (junta) px(ctx, x, y, g.rebocoEsc);
      else if (hash2(x, y) > 0.95) px(ctx, x, y, g.rebocoClaro);
    }
  }
  rect(ctx, x0, g.paredeTopo - 4, larg, 3, g.rodape);
  rect(ctx, x0, g.paredeTopo - 4, larg, 1, g.rebocoSombra);
  rect(ctx, x0, g.paredeTopo - 1, larg, 1, K);
  rect(ctx, x0, g.paredeTopo, larg, 2, 'rgba(16,16,40,0.18)');
  pintarPortaIgreja(ctx, porta.x, porta.w);

  // as paredes dos lados e a de baixo
  pintarLateral(ctx, 'esquerda', null, g);
  pintarLateral(ctx, 'direita', null, g);
  rect(ctx, x0, g.paredeTopo, 2, g.base - g.paredeTopo, 'rgba(16,16,40,0.14)');
  pintarParedeBaixo(ctx, { x: WORLD_W, w: 0 }, g);

  [28, 78, 162, 212].forEach((x) => {
    pintarVitral(ctx, x, 11);
  });
  pintarCrucifixo(ctx, 57, 16);
  pintarCrucifixo(ctx, 192, 16);
}

// ---------- objetos ----------

// banco comprido, de frente para o altar: o encosto aparece atrás de quem está de pé
function criarSpriteBancoIgreja() {
  const g = IGREJA;
  const K = PAL.contorno;
  const W = 78;
  return makeCanvas(W, 20, (ctx) => {
    // encosto
    rect(ctx, 2, 0, W - 4, 11, K);
    rect(ctx, 3, 1, W - 6, 9, g.madeira);
    rect(ctx, 3, 1, W - 6, 1, '#d0a070');
    rect(ctx, 3, 2, W - 6, 1, g.madeiraClara);
    for (let x = 6; x < W - 6; x += 11) {
      rect(ctx, x, 4, 9, 5, g.madeiraEsc);
      rect(ctx, x + 1, 5, 8, 4, g.madeiraClara);
    }
    // assento e a frente dele
    rect(ctx, 2, 11, W - 4, 8, K);
    rect(ctx, 3, 11, W - 6, 3, g.madeiraClara);
    rect(ctx, 3, 11, W - 6, 1, '#d0a070');
    rect(ctx, 3, 15, W - 6, 2, g.madeiraEsc);
    // as laterais entalhadas
    [0, W - 5].forEach((x) => {
      rect(ctx, x, 1, 5, 19, K);
      rect(ctx, x + 1, 2, 3, 17, g.madeira);
      rect(ctx, x + 1, 2, 1, 17, g.madeiraClara);
      rect(ctx, x + 1, 2, 3, 1, '#d0a070');
    });
  });
}

// o ostensório eucarístico: o sol dourado com a Hóstia no centro, a haste e o pé
const OSTENSORIO = makeSprite([
  '.......y.......',
  '......yYy......',
  '...y...Y...y...',
  '....Y.YYY.Y....',
  '.....YYYYY.....',
  '..Y.YKKKKKY.Y..',
  '...YKWWWWWKY...',
  '..YYKWWrWWKYY..',
  'yYYYKWrrrWKYYYy',
  '..YYKWWrWWKYY..',
  '...YKWWrWWKY...',
  '..Y.YKKKKKY.Y..',
  '.....YYYYY.....',
  '....Y.YYy.Y....',
  '...y..KYK..y...',
  '......KYK......',
  '.....KYYyK.....',
  '......KYK......',
  '....KKYYyKK....',
  '...KYYYYYyyK...',
  '...KKKKKKKKK...',
], { K: '#5c3808', Y: '#f8d038', y: '#c08818', W: '#ffffff', r: '#e8b8a0' });

// a taça (o cálice) dourada, com o nó e as pedras
const TACA_ALTAR = makeSprite([
  'KKKKKKKKK',
  'KRRRRRRRK',
  'KYwYYYYyK',
  'KYwYYYYyK',
  'KYwYYYYyK',
  '.KYYYYyK.',
  '..KKYKK..',
  '...KYK...',
  '..KRYRK..',
  '...KYK...',
  '..KYYyK..',
  '.KYYYYyK.',
  '.KKKKKKK.',
], { K: '#5c3808', Y: '#f8d038', y: '#c08818', w: '#fff8c8', R: '#a01828' });

// o altar (80x46), visto do lado do padre: a toalha branca de renda sobre a pedra, com o
// ostensório no meio, a taça de um lado, o missal do outro e as velas nas pontas
const ALTAR = { w: 80, h: 46, tampo: 18, velas: [7, 72], ostensorio: { x: 32, y: 3 } };
function criarSpriteAltar() {
  const g = IGREJA;
  const K = PAL.contorno;
  const { w: W, h: H, tampo } = ALTAR;
  return makeCanvas(W, H, (ctx) => {
    // o corpo de pedra, com os arcos entalhados e o friso dourado
    rect(ctx, 3, tampo + 8, W - 6, H - tampo - 8, K);
    rect(ctx, 4, tampo + 8, W - 8, H - tampo - 9, '#d8c8b0');
    rect(ctx, 4, H - 4, W - 8, 3, '#a89478');
    rect(ctx, 4, H - 5, W - 8, 1, g.ouro);
    for (let x = 9; x < W - 12; x += 13) {
      rect(ctx, x + 1, tampo + 14, 9, 9, '#a89478');
      rect(ctx, x + 2, tampo + 13, 7, 1, '#a89478');
      rect(ctx, x + 2, tampo + 15, 8, 8, '#c0ac90');
      rect(ctx, x + 5, tampo + 15, 1, 7, g.ouroEsc);
      rect(ctx, x + 3, tampo + 17, 5, 1, g.ouroEsc);
    }
    // o tampo com a toalha e a barra de renda
    rect(ctx, 0, tampo, W, 12, K);
    rect(ctx, 1, tampo + 1, W - 2, 7, '#ffffff');
    rect(ctx, 1, tampo + 1, W - 2, 1, '#e0e4f0');
    rect(ctx, 1, tampo + 8, W - 2, 3, '#d8dcea');
    rect(ctx, 1, tampo + 8, W - 2, 1, g.ouro);
    for (let x = 1; x < W - 1; x++) {
      if (x % 4 === 0) px(ctx, x, tampo + 11, '#d8dcea');
      if (x % 4 === 2) px(ctx, x, tampo + 9, '#a8b0c8');
    }
    // as velas nos castiçais (a chama é animada, ver desenharChamasAltar)
    ALTAR.velas.forEach((x) => {
      rect(ctx, x - 2, tampo - 7, 5, 9, K);
      rect(ctx, x - 1, tampo - 7, 3, 8, '#f8f0d8');
      rect(ctx, x + 1, tampo - 7, 1, 8, '#d0c4a0');
      rect(ctx, x - 3, tampo + 1, 7, 4, K);
      rect(ctx, x - 2, tampo + 2, 5, 2, g.ouro);
      rect(ctx, x - 2, tampo + 3, 5, 1, g.ouroEsc);
    });
    // a taça, o ostensório e o missal aberto
    ctx.drawImage(TACA_ALTAR, 17, tampo - 6);
    ctx.drawImage(OSTENSORIO, ALTAR.ostensorio.x, ALTAR.ostensorio.y);
    rect(ctx, 51, tampo + 1, 16, 7, '#8c1820');
    rect(ctx, 52, tampo + 1, 14, 6, '#fff8e8');
    rect(ctx, 58, tampo + 1, 2, 6, '#c8b898');
    [2, 4].forEach((y) => {
      rect(ctx, 53, tampo + y, 4, 1, '#787080');
      rect(ctx, 61, tampo + y, 4, 1, '#787080');
    });
    px(ctx, 53, tampo + 2, '#d02028');
    rect(ctx, 59, tampo + 5, 1, 4, '#d02028');
  });
}

// só o ostensório, no lugar dele em cima do altar (x, y: a âncora do altar)
function desenharOstensorio(ctx, x, y) {
  ctx.drawImage(OSTENSORIO, x - ALTAR.w / 2 + ALTAR.ostensorio.x, y - ALTAR.h + ALTAR.ostensorio.y);
}

// as chamas das velas do altar, tremendo, com um clarão em volta (x, y: a âncora do altar)
function desenharChamasAltar(ctx, x, y, t) {
  ALTAR.velas.forEach((v, i) => {
    const cx = x - ALTAR.w / 2 + v;
    const cy = y - ALTAR.h + ALTAR.tampo - 8;
    const k = Math.floor(t * 7 + i * 2.5) % 3;
    fillEllipse(ctx, cx, cy - 2, 6 + (k % 2), 6 + (k % 2), 'rgba(255,224,120,0.16)');
    rect(ctx, cx - 1, cy - 2, 3, 3, '#f88820');
    rect(ctx, cx, cy - 4 - (k === 1 ? 1 : 0), 1, 3, '#f8b030');
    rect(ctx, cx, cy - 2, 1, 2, '#fff8c0');
    if (k === 2) px(ctx, cx + 1, cy - 3, '#f8b030');
  });
}

// imagem num pedestal de pedra encostado na parede, com flores e uma velinha aos pés
function criarSpriteImagem(linhas, cores, flor) {
  const K = PAL.contorno;
  const W = 22;
  const alto = linhas.length;
  return makeCanvas(W, alto + 15, (ctx) => {
    const y = alto - 1;
    rect(ctx, 0, y, W, 5, K);
    rect(ctx, 1, y + 1, W - 2, 3, '#e8dcc8');
    rect(ctx, 1, y + 3, W - 2, 1, '#b8a488');
    rect(ctx, 2, y + 5, W - 4, 11, K);
    rect(ctx, 3, y + 5, W - 6, 10, '#d0c0a4');
    rect(ctx, 3, y + 5, 2, 10, '#ece0c8');
    rect(ctx, W - 5, y + 5, 2, 10, '#a89478');
    rect(ctx, 3, y + 5, W - 6, 1, '#a89478');
    // a cruzinha dourada no pedestal
    rect(ctx, 10, y + 7, 2, 6, IGREJA.ouroEsc);
    rect(ctx, 8, y + 9, 6, 2, IGREJA.ouroEsc);
    ctx.drawImage(makeSprite(linhas, { K, Y: '#f8d850', E: K, ...cores }), (W - linhas[0].length) / 2, 0);
    // as flores dos dois lados, na beira do pedestal
    [1, W - 5].forEach((x) => {
      rect(ctx, x, y - 1, 4, 2, '#2f7a2c');
      px(ctx, x, y - 2, flor);
      px(ctx, x + 2, y - 3, flor);
      px(ctx, x + 3, y - 1, flor);
      px(ctx, x + 1, y - 1, '#ffffff');
    });
  });
}

// Nossa Senhora: manto azul, véu, túnica branca com a faixa e as mãos postas
const IMAGEM_NOSSA_SENHORA = [
  '......YYYY......',
  '....YY....YY....',
  '...Y..KKKK..Y...',
  '..Y.KKBBBBKK.Y..',
  '..Y.KBllBBBK.Y..',
  '..YKBlSSSSBBKY..',
  '..YKBSSSSSSBKY..',
  '..YKBSESSESBKY..',
  '...KBSSSSSSBK...',
  '...KBBSMMSBBK...',
  '..KBlBWSSWBBBK..',
  '.KBlBWWWWWWBBbK.',
  '.KBlWWWSsWWWBbK.',
  '.KBlWWSSssWWBbK.',
  '.KBlBWSSssWBBbK.',
  '.KBlBWWSsWWBBbK.',
  '.KBlBWLLLLWBBbK.',
  '.KBlBWWLLWwBBbK.',
  '.KBlBWWLLWwBBbK.',
  '.KBlWWWLLWwwBbK.',
  '.KBlWWwLlWwwBbK.',
  '.KBBWWwWWwWwBbK.',
  '..KBWWwWWwWwbK..',
  '..KKKKKKKKKKKK..',
];

// São José: barba, túnica verde e manto marrom, o lírio numa mão e o Menino Jesus no braço
const IMAGEM_SAO_JOSE = [
  '.......YYYY.......',
  '.....YY....YY.....',
  '....Y..KKKK..Y....',
  '...Y.KKNNNNKK.Y...',
  '...Y.KNnnNNNK.Y...',
  '...YKNNSSSSNNKY...',
  '...YKNSSSSSSNKY...',
  '...YKNSESSESNKY...',
  '....KNSSSSSSNK....',
  '.W..KNNNMMNNNKYY..',
  'WYW.KKNNNNNNKKKKY.',
  '.W.KRGGNNNNGKHHHK.',
  'W.WKRGGGNNGKHSSSK.',
  '.v.KRGGGGGGKSESEK.',
  '.vKRRGGGGGGKsSSSK.',
  '.KSSKGGGGGKKWWWKK.',
  '.KSsRRGGGGKWWWWwK.',
  '.vKKRRGGGKSSSWWwK.',
  '.v.KRRRGGKKSSSwK..',
  '.v.KRRRGGGGKKKKK..',
  '.v.KRRGGGgGGRrK...',
  '...KRRGGgGGgRrK...',
  '...KRRGGgGGgRrK...',
  '...KRGGGgGGgrrK...',
  '...KKKKKKKKKKKK...',
];

Object.assign(PROPS, {
  bancoIgreja: {
    sprite: criarSpriteBancoIgreja(),
    ancora: { x: 39, y: 20 },
    solido: { ox: -39, oy: -6, w: 78, h: 6 },
  },
  altar: {
    sprite: criarSpriteAltar(),
    ancora: { x: ALTAR.w / 2, y: ALTAR.h },
    solido: { ox: -ALTAR.w / 2, oy: -16, w: ALTAR.w, h: 16 },
  },
  imagemNossaSenhora: {
    sprite: criarSpriteImagem(IMAGEM_NOSSA_SENHORA, {
      B: '#3068c8', b: '#1c4088', l: '#68a0f0', W: '#f8f8f8', w: '#b8c0d8', L: '#78b8f0', S: '#f8d0b0', s: '#d09878',
      M: '#c85058',
    }, '#f898c8'),
    ancora: { x: 11, y: 38 },
    solido: { ox: -11, oy: -10, w: 22, h: 10 },
    sombra: { rx: 11, ry: 2 },
  },
  imagemSaoJose: {
    sprite: criarSpriteImagem(IMAGEM_SAO_JOSE, {
      N: '#5a3418', n: '#885830', S: '#f0c098', s: '#c08860', M: '#a84840', G: '#50885c', g: '#305c3c',
      R: '#a06838', r: '#6c4020', H: '#b07838', W: '#f8f8f8', w: '#b8c0d8', v: '#489848',
    }, '#f8f8f8'),
    ancora: { x: 11, y: 39 },
    solido: { ox: -11, oy: -10, w: 22, h: 10 },
    sombra: { rx: 11, ry: 2 },
  },
});
