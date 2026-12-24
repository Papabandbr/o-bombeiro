// O Bombeiro: roupa preta com listras amarelas, capacete amarelo e extintor.
// Sprite 16x24; a caixa de colisão fica nos pés.

const BOMBEIRO_PALETA = {
  K: '#101018', // contorno
  B: '#282830', // roupa preta
  b: '#484858', // brilho da roupa
  Y: '#f8d030', // listra refletiva
  y: '#c89818', // sombra da listra
  H: '#f8d030', // capacete
  h: '#c08810', // sombra do capacete
  W: '#fff8b0', // brilho do capacete
  S: '#f8c090', // pele
  s: '#d08858', // sombra da pele
  E: '#101018', // olhos
  N: '#583018', // cabelo
  g: '#585868', // luvas e solado
  R: '#e02818', // vermelho (extintor / brasão)
  r: '#901010',
  w: '#f89888',
  G: '#c8c8d0', // bico metálico
};

const CABECA_FRENTE = [
  '.....KKKKKK.....',
  '...KKHHHHHHKK...',
  '..KHWWHHHHHHhK..',
  '..KHWHHRRHHHhK..',
  '.KHHHHHRRHHHhhK.',
  'KhhhhhhhhhhhhhhK',
  '..KssssssssssK..',
  '..KSSESSSSESSK..',
  '..KSSESSSSESSK..',
  '..KsSSSSSSSSsK..',
  '...KsSSssSSsK...',
  '.KBBBKKKKKKBBBK.',
];

const CABECA_COSTAS = [
  '.....KKKKKK.....',
  '...KKHHHHHHKK...',
  '..KHWWHHHHHHhK..',
  '..KHWHHHHHHHhK..',
  '.KHHHHHHHHHHhhK.',
  'KhHHHHHHHHHHHhhK',
  'KhhhhhhhhhhhhhhK',
  '.KKhhhhhhhhhhKK.',
  '..KNNNNNNNNNNK..',
  '..KNNNNNNNNNNK..',
  '...KNNNNNNNNK...',
  '.KBBBBBBBBBBBBK.',
];

const CABECA_LADO = [
  '......KKKKK.....',
  '....KKHHHHHKK...',
  '...KHWWHHHHHHK..',
  '...KHWHHHHHHHhK.',
  '..KhHHHHHHHHHhK.',
  'KhhhhhhhhhhhhK..',
  '..KNNssssssK....',
  '..KNNSSSSESSK...',
  '..KNNSSSSESSSK..',
  '..KNNSSSSSSSK...',
  '...KNsSSSssK....',
  '...KBBBBBBBK....',
];

const CORPO_FRENTE = [
  'KBBbBBBBBBBBbBBK',
  'KBbBBBBBBBBBBbBK',
  'KYYYYYYYYYYYYYYK',
  'KyyyyyyyyyyyyyyK',
  'KBBKBBBBBBBBKBBK',
  'KBBKBBBbbBBBKBBK',
  'KggKYYYYYYYYKggK',
  '.KKKBBBBBBBBKKK.',
];

const CORPO_LADO = [
  '..KBBBBBBBBBK...',
  '..KBbBBBBBBBK...',
  '..KYYYYYYYYYK...',
  '..KyyyyyyyyyK...',
  '..KBBBKBBBBBK...',
  '..KBBBKBBBBBK...',
  '..KYYYYYYYYK....',
  '...KBBBBBBK.....',
];

const PERNAS_PARADO = [
  '...KBBBKKBBBK...',
  '...KBBBKKBBBK...',
  '..KKgKK..KKgKK..',
  '..KKKKK..KKKKK..',
];

const PERNAS_PASSO_A = [
  '...KBBBKKBBBK...',
  '...KBBBKKKgKK...',
  '..KKgKK.KKKKK...',
  '..KKKKK.........',
];

const PERNAS_PASSO_B = [
  '...KBBBKKBBBK...',
  '...KKgKKKBBBK...',
  '...KKKKK.KKgKK..',
  '.........KKKKK..',
];

const PERNAS_LADO_PARADO = [
  '....KBBBBK......',
  '....KBBBBK......',
  '....KKgKKKK.....',
  '....KKKKKKK.....',
];

const PERNAS_LADO_PASSO = [
  '...KBBKBBK......',
  '..KBBK.KBBK.....',
  '.KKgKK..KKgKK...',
  '.KKKKK..KKKKK...',
];

const EXTINTOR_BAIXO = [
  '.KKK..',
  '.KgK..',
  'KRRRK.',
  'KwRrK.',
  'KwRrK.',
  'KRRrK.',
  'KRRrK.',
  '.KKK..',
  '..K...',
  '.KGK..',
  '.KGK..',
];

const EXTINTOR_CIMA = [
  '..G..',
  '..K..',
  '..K..',
  '.KKK.',
  '.KgK.',
  'KRRRK',
  'KwRrK',
  'KwRrK',
  'KRRrK',
  'KRRrK',
  'KRRrK',
  '.KKK.',
];

const EXTINTOR_LADO = [
  '.KKKKKK...',
  'KRwwwwRK..',
  'KRRRRRrKKG',
  'KrrrrrrK..',
  '.KKggKK...',
  '..KggK....',
  '...KK.....',
];

// Posição do extintor no sprite e do bico (de onde sai o jato), por direção.
// altura: quanto o bico está acima do chão (para o jato colidir com os obstáculos)
const EXTINTOR_POS = {
  down: { x: 11, y: 12, bocal: { x: 13, y: 23 }, altura: 0 },
  up: { x: 11, y: 8, bocal: { x: 13, y: 7 }, altura: 8 },
  right: { x: 8, y: 11, bocal: { x: 18, y: 13 }, altura: 8 },
  left: { x: -2, y: 11, bocal: { x: -3, y: 13 }, altura: 8 },
};

const SPRITES_BOMBEIRO = (function () {
  const montar = (cabeca, corpo, pernas) => makeSprite([...cabeca, ...corpo, ...pernas], BOMBEIRO_PALETA);
  const passosFrente = [PERNAS_PARADO, PERNAS_PASSO_A, PERNAS_PARADO, PERNAS_PASSO_B];
  const passosLado = [PERNAS_LADO_PARADO, PERNAS_LADO_PASSO, PERNAS_LADO_PARADO, PERNAS_LADO_PASSO];
  const right = passosLado.map((p) => montar(CABECA_LADO, CORPO_LADO, p));
  const extLado = makeSprite(EXTINTOR_LADO, BOMBEIRO_PALETA);
  return {
    down: passosFrente.map((p) => montar(CABECA_FRENTE, CORPO_FRENTE, p)),
    up: passosFrente.map((p) => montar(CABECA_COSTAS, CORPO_FRENTE, p)),
    right,
    left: right.map(flipSprite),
    extintor: {
      down: makeSprite(EXTINTOR_BAIXO, BOMBEIRO_PALETA),
      up: makeSprite(EXTINTOR_CIMA, BOMBEIRO_PALETA),
      right: extLado,
      left: flipSprite(extLado),
    },
  };
}());

// ---------- recruta: em treinamento, de camisa branca, bermuda azul e tênis, sem capacete ----------

const RECRUTA_PALETA = {
  K: '#101018', // contorno
  S: '#f8c090', // pele
  s: '#d08858', // sombra da pele
  E: '#101018', // olhos
  N: '#583018', // cabelo
  L: '#7c4a28', // brilho do cabelo
  C: '#f8f8f8', // camisa branca
  c: '#b8c0d8', // sombra da camisa
  D: '#3060c8', // bermuda azul
  d: '#1c3c88', // sombra da bermuda
  T: '#e0e0e8', // tênis
};

const RECRUTA_CABECA_FRENTE = [
  '................',
  '.....KKKKKK.....',
  '...KKNNLLNNKK...',
  '..KNNLLNNNNNNK..',
  '..KNNNNNNNNNNK..',
  '..KNNNNNNNNNNK..',
  '..KNssssssssNK..',
  '..KSSESSSSESSK..',
  '.KsSSESSSSESSsK.',
  '..KsSSSSSSSSsK..',
  '...KsSSssSSsK...',
  '.KCCCKKssKKCCCK.',
];

const RECRUTA_CABECA_COSTAS = [
  '................',
  '.....KKKKKK.....',
  '...KKNNLLNNKK...',
  '..KNNLLNNNNNNK..',
  '..KNNNNNNNNNNK..',
  '..KNNNNNNNNNNK..',
  '..KNNNNNNNNNNK..',
  '.KsNNNNNNNNNNsK.',
  '..KNNNNNNNNNNK..',
  '...KsSSSSSSsK...',
  '...KssssssssK...',
  '.KCCCCCCCCCCCCK.',
];

const RECRUTA_CABECA_LADO = [
  '................',
  '......KKKKK.....',
  '....KKNNLLNKK...',
  '...KNNLLNNNNNK..',
  '..KNNNNNNNNNNK..',
  '..KNNNNNNNNNNK..',
  '..KNNNNsssssK...',
  '..KNNNSSSSESK...',
  '..KNKsKSSSESSK..',
  '..KNNSSSSSSSK...',
  '...KNsSSSssK....',
  '...KCCCCCCCK....',
];

const RECRUTA_CORPO_FRENTE = [
  'KCCcCCCCCCCCcCCK',
  'KCcCCCCCCCCCCcCK',
  'KccKCCCCCCCCKccK',
  'KSSKCCCCCCCCKSSK',
  'KSSKCCCCCCCCKSSK',
  'KsSKccccccccKSsK',
  'KssKDDDDDDDDKssK',
  '.KKKDDDdDDDDKKK.',
];

const RECRUTA_CORPO_LADO = [
  '..KCCCCCCCCCK...',
  '..KCCKKKKKCcK...',
  '..KCCKCCCKCcK...',
  '..KccKCCcKccK...',
  '..KccKSSSKccK...',
  '..KDDKSSsKDDK...',
  '..KDDKKKKKDK....',
  '...KDDDDDDK.....',
];

const RECRUTA_PERNAS_PARADO = [
  '...KDDdKKDDdK...',
  '...KSSSKKSSSK...',
  '..KTTTK..KTTTK..',
  '..KKKKK..KKKKK..',
];

const RECRUTA_PERNAS_PASSO_A = [
  '...KDDdKKDDdK...',
  '...KSSSKKTTTK...',
  '..KTTTK.KKKKK...',
  '..KKKKK.........',
];

const RECRUTA_PERNAS_PASSO_B = [
  '...KDDdKKDDdK...',
  '...KTTTKKSSSK...',
  '...KKKKK.KTTTK..',
  '.........KKKKK..',
];

const RECRUTA_PERNAS_LADO_PARADO = [
  '....KDDDdK......',
  '....KSSSSK......',
  '....KTTTTTK.....',
  '....KKKKKKK.....',
];

const RECRUTA_PERNAS_LADO_PASSO = [
  '...KDDKDdK......',
  '..KSSK.KSSK.....',
  '.KTTTK..KTTTK...',
  '.KKKKK..KKKKK...',
];

const SPRITES_RECRUTA = (function () {
  const montar = (cabeca, corpo, pernas) => makeSprite([...cabeca, ...corpo, ...pernas], RECRUTA_PALETA);
  const passosFrente = [RECRUTA_PERNAS_PARADO, RECRUTA_PERNAS_PASSO_A, RECRUTA_PERNAS_PARADO, RECRUTA_PERNAS_PASSO_B];
  const passosLado = [RECRUTA_PERNAS_LADO_PARADO, RECRUTA_PERNAS_LADO_PASSO, RECRUTA_PERNAS_LADO_PARADO,
    RECRUTA_PERNAS_LADO_PASSO];
  const right = passosLado.map((p) => montar(RECRUTA_CABECA_LADO, RECRUTA_CORPO_LADO, p));
  return {
    down: passosFrente.map((p) => montar(RECRUTA_CABECA_FRENTE, RECRUTA_CORPO_FRENTE, p)),
    up: passosFrente.map((p) => montar(RECRUTA_CABECA_COSTAS, RECRUTA_CORPO_FRENTE, p)),
    right,
    left: right.map(flipSprite),
  };
}());

// ---------- farda de serviço: a roupa do dia a dia no quartel, de soldado para cima ----------
// Toda laranja, de boné, com a faixa refletiva na cintura e coturnos pretos (como o soldado
// do computador). Os detalhes da graduação vêm de letras que cada patente pinta de um jeito:
//   A/a — faixa do boné e divisas nas mangas: douradas a partir de cabo
//   Z/z — emblema do boné, dragonas, distintivo no peito e galão da calça: só do sargento
//   W   — plaqueta de nome (sargento);  P — pala do boné;  G — fivela do cinto

const FARDA_CABECA_FRENTE = [
  '.....KKKKKK.....',
  '...KKOOOOOOKK...',
  '..KOllOZZOOOoK..',
  '..KOlOOZZOOOoK..',
  '.KAAAAAAAAAAaaK.',
  'KPPPPPPPPPPPPPPK',
  '..KNssssssssNK..',
  '..KSSESSSSESSK..',
  '.KsSSESSSSESSsK.',
  '..KsSSSSSSSSsK..',
  '...KsSSssSSsK...',
  '.KZZOKsSSsKOZZK.',
];

const FARDA_CABECA_COSTAS = [
  '.....KKKKKK.....',
  '...KKOOOOOOKK...',
  '..KOllOOOOOOoK..',
  '..KOlOOOOOOOoK..',
  '.KAAAAAAAAAAaaK.',
  '.KooooooooooooK.',
  '..KNNNNNNNNNNK..',
  '..KNNNNNNNNNNK..',
  '.KsNNNNNNNNNNsK.',
  '..KNNNNNNNNNNK..',
  '...KsSSSSSSsK...',
  '.KZZOOOVvOOOZZK.',
];

const FARDA_CABECA_LADO = [
  '......KKKKK.....',
  '....KKOOOOOKK...',
  '...KOllOOOOOoK..',
  '..KOlOOOOOOOoK..',
  '..KAAAAAAAAAaK..',
  '..KooooPPPPPPPPK',
  '..KNNNNsssssK...',
  '..KNNNSSSSESK...',
  '..KNKsKSSSESSK..',
  '..KNNSSSSSSSK...',
  '...KNsSSSssK....',
  '...KOZZOOOOK....',
];

const FARDA_CORPO_FRENTE = [
  'KOlOOOKssKOOOOoK',
  'KOlOOOOKKOOOOOoK',
  'KAAKOZZOOWWWKAAK',
  'KOlKOzzOOOOOKOoK',
  'KYYYYYYYYYYYYYYK',
  'KyyyyyyyyyyyyyyK',
  'KSsKKKKGGKKKKsSK',
  '.KKKOOOOOOOOKKK.',
];

// de costas: sem distintivo, plaqueta nem fivela (ficam no peito); no lugar, o friso V/v
// que desce pelo meio das costas — dourado só no sargento
const FARDA_CORPO_COSTAS = [
  'KOlOOOOVvOOOOOoK',
  'KOlOOOOVvOOOOOoK',
  'KAAKOOOVvOOOKAAK',
  'KOlKOOOVvOOOKOoK',
  'KYYYYYYYYYYYYYYK',
  'KyyyyyyyyyyyyyyK',
  'KSsKKKKKKKKKKsSK',
  '.KKKOOOOOOOOKKK.',
];

const FARDA_CORPO_LADO = [
  '..KOOOOOOOOOK...',
  '..KOOKKKKKOoK...',
  '..KOOKAAAKOoK...',
  '..KYYKYYYKYYK...',
  '..KyyKSSSKyyK...',
  '..KOOKSSsKOOK...',
  '..KOOKKKKKOK....',
  '...KOOOOOOK.....',
];

const FARDA_PERNAS_PARADO = [
  '...KZOoKKOoZK...',
  '...KZOoKKOoZK...',
  '..KBBBK..KBBBK..',
  '..KKKKK..KKKKK..',
];

const FARDA_PERNAS_PASSO_A = [
  '...KZOoKKOoZK...',
  '...KZOoKKBBBK...',
  '..KBBBK.KKKKK...',
  '..KKKKK.........',
];

const FARDA_PERNAS_PASSO_B = [
  '...KZOoKKOoZK...',
  '...KBBBKKOoZK...',
  '...KKKKK.KBBBK..',
  '.........KKKKK..',
];

const FARDA_PERNAS_LADO_PARADO = [
  '....KZOOoK......',
  '....KZOOoK......',
  '....KBBBBBK.....',
  '....KKKKKKK.....',
];

const FARDA_PERNAS_LADO_PASSO = [
  '...KZOKOoK......',
  '..KZOK.KOoK.....',
  '.KBBBK..KBBBK...',
  '.KKKKK..KKKKK...',
];

const FARDA_BASE = {
  K: '#101018', // contorno
  O: '#f07818', // farda laranja
  o: '#b04810', // sombra da farda
  l: '#f8a858', // brilho da farda
  Y: '#f8d030', // faixa refletiva
  y: '#c89818', // sombra da faixa
  S: '#f8c090', // pele
  s: '#d08858', // sombra da pele
  E: '#101018', // olhos
  N: '#583018', // cabelo
  B: '#282838', // coturno
  G: '#a8a8b8', // fivela
};
const DOURADO = { Y: '#f8d030', y: '#c89818' };

// cada patente pinta os detalhes da graduação (as que não estão aqui usam a do sargento)
const FARDA_PALETAS = {
  // farda simples, sem insígnia nenhuma (até a pala do boné é laranja)
  soldado: {
    ...FARDA_BASE, A: '#f07818', a: '#b04810', Z: '#f07818', z: '#f07818', W: '#f07818', P: '#b04810',
    V: '#f07818', v: '#f07818',
  },
  // o meio-termo: faixa dourada no boné, divisas nas mangas e a pala preta
  cabo: {
    ...FARDA_BASE, A: DOURADO.Y, a: DOURADO.y, Z: '#f07818', z: '#f07818', W: '#f07818', P: '#282838',
    V: '#f07818', v: '#f07818',
  },
  // tudo do cabo, mais o emblema, as dragonas, o distintivo, a plaqueta, o galão, a fivela
  // e o friso nas costas, tudo dourado
  sargento: {
    ...FARDA_BASE, A: DOURADO.Y, a: DOURADO.y, Z: DOURADO.Y, z: DOURADO.y, W: '#f8f8f8', P: '#282838', G: DOURADO.Y,
    V: DOURADO.Y, v: DOURADO.y,
  },
};

// Capitão: a farda de gala de oficial, azul-escura — quepe de copa larga com pala preta, camisa
// branca e gravata, platinas, botões e punhos dourados e as barretas de condecorações
const CAPITAO_FARDA = {
  cabecas: {
    frente: [
      '...KKKKKKKKKK...',
      '.KKOOOOOOOOOOKK.',
      'KOllOOOYYOOOOOoK',
      '.KOOOOYYYYOOOoK.',
      '..KYYYYYYYYYyK..',
      '.KPPPPPPPPPPPPK.',
      '..KNssssssssNK..',
      '..KSSESSSSESSK..',
      '..KSSESSSSESSK..',
      '..KsSSSSSSSSsK..',
      '...KsSSssSSsK...',
      '.KYYOKWssWKOYYK.',
    ],
    costas: [
      '...KKKKKKKKKK...',
      '.KKOOOOOOOOOOKK.',
      'KOllOOOOOOOOOOoK',
      '.KOOOOOOOOOOOoK.',
      '..KYYYYYYYYYyK..',
      '..KooooooooooK..',
      '..KNNNNNNNNNNK..',
      '..KNNNNNNNNNNK..',
      '.KsNNNNNNNNNNsK.',
      '..KNNNNNNNNNNK..',
      '...KsSSSSSSsK...',
      '.KYYOOWWWWOOYYK.',
    ],
    lado: [
      '....KKKKKKKK....',
      '..KKOOOOOOOOKK..',
      '..KOllOOOOOYYoK.',
      '...KOOOOOOOYYoK.',
      '...KYYYYYYYYYK..',
      '...KooooPPPPPPPK',
      '..KNNNNsssssK...',
      '..KNNNSSSSESK...',
      '..KNKsKSSSESSK..',
      '..KNNSSSSSSSK...',
      '...KNsSSSssK....',
      '...KOYYOOWTK....',
    ],
  },
  corpos: {
    frente: [
      'KYYOOlWTTWlOOYYK',
      'KOlOOOlTTlOOOOoK',
      'KOlKRUOlTlOOKOoK',
      'KOlKOOOYoOOOKOoK',
      'KOlKOOOYoOOOKOoK',
      'KYYKOOOOOOOOKYYK',
      'KSsKKKKYYKKKKsSK',
      '.KKKOOOOOOOOKKK.',
    ],
    costas: [
      'KYYOOOOooOOOOYYK',
      'KOlOOOOooOOOOOoK',
      'KOlKOOOooOOOKOoK',
      'KOlKOOOooOOOKOoK',
      'KOlKOYooooYOKOoK',
      'KYYKOOOooOOOKYYK',
      'KSsKKKKKKKKKKsSK',
      '.KKKOOOooOOOKKK.',
    ],
    lado: [
      '..KOOOOOOOOTK...',
      '..KOOKKKKKOTK...',
      '..KOOKOOOKOYK...',
      '..KOOKOOOKOOK...',
      '..KOOKOOOKOYK...',
      '..KYYKYYYKOOK...',
      '..KOOKSSsKOOK...',
      '...KOKKKKKOK....',
    ],
  },
};
const FARDA_SERVICO = {
  cabecas: { frente: FARDA_CABECA_FRENTE, costas: FARDA_CABECA_COSTAS, lado: FARDA_CABECA_LADO },
  corpos: { frente: FARDA_CORPO_FRENTE, costas: FARDA_CORPO_COSTAS, lado: FARDA_CORPO_LADO },
};

function montarSpritesFarda(paleta, { cabecas, corpos } = FARDA_SERVICO) {
  const montar = (cabeca, corpo, pernas) => makeSprite([...cabeca, ...corpo, ...pernas], paleta);
  const passosFrente = [FARDA_PERNAS_PARADO, FARDA_PERNAS_PASSO_A, FARDA_PERNAS_PARADO, FARDA_PERNAS_PASSO_B];
  const passosLado = [FARDA_PERNAS_LADO_PARADO, FARDA_PERNAS_LADO_PASSO, FARDA_PERNAS_LADO_PARADO,
    FARDA_PERNAS_LADO_PASSO];
  const right = passosLado.map((p) => montar(cabecas.lado, corpos.lado, p));
  return {
    down: passosFrente.map((p) => montar(cabecas.frente, corpos.frente, p)),
    up: passosFrente.map((p) => montar(cabecas.costas, corpos.costas, p)),
    right,
    left: right.map(flipSprite),
  };
}

const SPRITES_FARDA = Object.fromEntries(
  Object.entries(FARDA_PALETAS).map(([patente, paleta]) => [patente, montarSpritesFarda(paleta)]),
);
// (as pernas são as mesmas da farda de serviço, sem o galão: Z da cor da calça)
SPRITES_FARDA['capitão'] = montarSpritesFarda({
  ...FARDA_BASE,
  O: '#243470', o: '#182250', l: '#4058a0', Z: '#243470', P: '#282838',
  W: '#f8f8f8', T: '#c02830', R: '#e04038', U: '#58a8e8',
}, CAPITAO_FARDA);

// a roupa de quem está sem a de combate ao incêndio, pela patente
function spritesSemCombate(patente) {
  if (!patente || patente === 'recruta') return SPRITES_RECRUTA;
  return SPRITES_FARDA[patente] || SPRITES_FARDA.sargento;
}

// recruta: true enquanto ele não veste a roupa de combate ao incêndio (sem capacete, lanterna nem extintor);
// patente: a de Missoes, que decide a roupa que ele usa fora da de combate
function createBombeiro(x, y) {
  return {
    x, y, w: 10, h: 6, dir: 'up', spraying: false, andando: false, animT: 0, t: 0, golpe: null, recruta: false,
    patente: 'recruta',
  };
}

function moverBombeiro(p, mx, my, solidos) {
  if (!mx && !my) return;
  const nx = clamp(p.x + mx, 0, WORLD_W - p.w);
  const ny = clamp(p.y + my, 0, WORLD_H - p.h);
  const teste = { x: nx, y: ny, w: p.w, h: p.h };
  if (!solidos.some((s) => rectsIntersect(teste, s))) {
    p.x = nx;
    p.y = ny;
  }
}

function updateBombeiro(p, dt, input, solidos) {
  p.t += dt;
  // durante o golpe de machado o bombeiro fica plantado no lugar
  if (p.golpe) {
    p.andando = false;
    p.animT = 0;
    p.spraying = false;
    return;
  }

  let dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
  p.andando = dx !== 0 || dy !== 0;

  if (p.andando) {
    if (dx && dy) {
      // na diagonal, mantém a direção atual se ela for uma das duas
      const h = dx > 0 ? 'right' : 'left';
      const v = dy > 0 ? 'down' : 'up';
      if (p.dir !== h && p.dir !== v) p.dir = v;
      dx *= Math.SQRT1_2;
      dy *= Math.SQRT1_2;
    } else if (dx) {
      p.dir = dx > 0 ? 'right' : 'left';
    } else {
      p.dir = dy > 0 ? 'down' : 'up';
    }
    p.animT += dt;
  } else {
    p.animT = 0;
  }

  // o extintor só anda com a roupa de combate: sem ela, o "A" não segura o passo nem joga água
  // (comExtintor: o recruta no treinamento de fogo, que recebe os extintores sem a roupa)
  const jogando = !!input.a && (!p.recruta || p.comExtintor);
  // p.carga: carregando algo pesado (ex.: a pedra do treinamento, PEDRA_VELOCIDADE), anda mais devagar
  // p.lento: algo prendendo o herói (ex.: os ratos grudados, no esgoto da fase 10)
  const vel = PLAYER_SPEED * (jogando ? 0.6 : 1) * (p.carga || 1) * (p.lento || 1);
  moverBombeiro(p, dx * vel * dt, 0, solidos);
  moverBombeiro(p, 0, dy * vel * dt, solidos);
  p.spraying = jogando;
}

function posSpriteBombeiro(p) {
  return { x: Math.round(p.x) - 3, y: Math.round(p.y) - 18 };
}

function getBocal(p) {
  const s = posSpriteBombeiro(p);
  const b = EXTINTOR_POS[p.dir].bocal;
  return { x: s.x + b.x, y: s.y + b.y };
}

function drawBombeiro(ctx, p) {
  const s = posSpriteBombeiro(p);
  const frame = p.andando ? Math.floor(p.animT * 8) % 4 : 0;

  fillEllipse(ctx, s.x + 8, s.y + 23, 6, 2, COR_SOMBRA);

  // sem a roupa de combate, a roupa da patente; de soldado para cima, ele ainda usa o
  // machado, mas o extintor só anda com a roupa de combate
  const corpo = p.recruta ? spritesSemCombate(p.patente) : SPRITES_BOMBEIRO;

  if (p.golpe) {
    // com o machado na mão, o extintor sai de cena; no impacto o corpo dá um tranco à frente
    const golpe = montarGolpe(p, s.x, s.y);
    const d = DIRS[p.dir];
    const tranco = golpe.pose === 3 ? 1 : 0;
    if (golpe.atras) desenharGolpe(ctx, golpe);
    ctx.drawImage(corpo[p.dir][0], s.x + d.x * tranco, s.y + d.y * tranco);
    return;
  }

  ctx.drawImage(corpo[p.dir][frame], s.x, s.y);
  if (p.recruta && !p.comExtintor) return;

  // pequeno tranco do extintor enquanto joga água
  const tranco = p.spraying && Math.floor(p.t * 30) % 2 ? 1 : 0;
  const d = DIRS[p.dir];
  const e = EXTINTOR_POS[p.dir];
  ctx.drawImage(SPRITES_BOMBEIRO.extintor[p.dir], s.x + e.x - d.x * tranco, s.y + e.y - d.y * tranco);
}

// Lanterna do capacete, acesa só nos lugares escuros (ver lanterna.js). Onde fica a lente
// no sprite, por direção: de frente e de lado ela aparece (2x2 pixels); de costas a lente
// fica escondida atrás do capacete e só se vê o clarão por cima dele.
const LANTERNA_CAPACETE = {
  down: { x: 7, y: 1, lente: true },
  up: { x: 7, y: -1, lente: false },
  right: { x: 13, y: 3, lente: true },
  left: { x: 1, y: 3, lente: true },
};

// Desenhada por cima da escuridão, para a luzinha brilhar de verdade: a lente acesa e um
// clarão em losango em volta, que pulsa de leve
function drawLanternaCapacete(ctx, p) {
  if (p.recruta) return;
  const s = posSpriteBombeiro(p);
  const l = LANTERNA_CAPACETE[p.dir];
  const d = DIRS[p.dir];
  // no impacto do machado o corpo dá um tranco à frente, e a lanterna vai junto
  const tranco = p.golpe && poseDoGolpe(p.golpe) === 3 ? 1 : 0;
  const x = s.x + l.x + d.x * tranco;
  const y = s.y + l.y + d.y * tranco;
  const pulso = Math.floor(p.t * 5) % 2;
  // clarão: dois losangos, do mais fraco (de fora) para o mais forte
  [[3 + pulso, 0.16], [2, 0.3]].forEach(([raio, alfa]) => {
    ctx.globalAlpha = alfa;
    for (let dy = -raio; dy <= raio + 1; dy++) {
      const meio = raio - (dy <= 0 ? -dy : dy - 1);
      if (meio < 0) continue;
      rect(ctx, x - meio, y + dy, 2 + meio * 2, 1, '#fff0a8');
    }
  });
  ctx.globalAlpha = 1;
  if (l.lente) {
    // lente: o lado de onde sai a luz é o mais claro
    rect(ctx, x, y, 2, 2, '#f8e070');
    if (p.dir === 'down') rect(ctx, x, y + 1, 2, 1, '#fffbe0');
    else rect(ctx, x + (p.dir === 'right' ? 1 : 0), y, 1, 2, '#fffbe0');
  } else {
    // de costas: só a beirada do clarão passando por cima do capacete
    rect(ctx, x, y, 2, 1, '#fff0a8');
  }
}

// Machado à frente do corpo: desenhado depois de toda a cena, para a lâmina nunca
// sumir atrás do que está sendo golpeado (a caixa fica logo à frente do bombeiro)
function drawMachadoFrente(ctx, p) {
  if (!p.golpe) return;
  const s = posSpriteBombeiro(p);
  const golpe = montarGolpe(p, s.x, s.y);
  if (!golpe.atras) desenharGolpe(ctx, golpe);
}

function getAlturaBocal(p) {
  return EXTINTOR_POS[p.dir].altura;
}

