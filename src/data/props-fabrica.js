// Objetos da fábrica de produtos inflamáveis (fase 6): a lata (um tambor de metal marrom
// avermelhado, enferrujado, com o losango amarelo de perigo e a chama preta) e a placa de
// "perigo: inflamável" das paredes.
//
// A lata é perigosa: com o machado, ela explode (fim de jogo). Não sai do lugar: de frente para
// ela, o "A" só dá o aviso de perigo (ver "inflamavel" em fase.js).

const LATA_INFLAMAVEL_PALETA = {
  K: '#101018', // contorno
  R: '#d07a50', // aro da tampa, no claro
  r: '#8a3820', // aro da tampa, na sombra
  L: '#b8603c', // tampa
  c: '#3c3440', // o bujão da tampa
  b: '#c06a44', // corpo, no claro
  B: '#9a4028', // corpo
  d: '#6a2818', // corpo, na sombra
  h: '#5a2014', // os frisos do tambor
  x: '#7a3018', // manchas de ferrugem
  Y: '#f8c020', // o losango de perigo
};

const LATA_INFLAMAVEL = [
  '...KKKKKKKK...',
  '.KKRRRRRRRRKK.',
  'KRrLLLLLLLLrRK',
  'KRLLLLLLLcLLRK',
  'KrRLLLLLLLLRrK',
  'KKrrRRRRRRrrKK',
  'KbBBBBBBBBBBdK',
  'KbBxBBBBBBBBdK',
  'KhhhhhhhhhhhhK',
  'KbBBBBKBBBBBdK',
  'KbBBBKYKBBBBdK',
  'KbBBKYKYKBBBdK',
  'KbBKYKKKYKBBdK',
  'KbBBKKKKKBxBdK',
  'KbBBBKYKBBBBdK',
  'KbBBBBKBBBBBdK',
  'KhhhhhhhhhhhhK',
  'KbBBBBBBBxBBdK',
  'KbbBBBBBBBBddK',
  '.KKKKKKKKKKKK.',
];

Object.assign(PROPS, {
  lataInflamavel: {
    sprite: makeSprite(LATA_INFLAMAVEL, LATA_INFLAMAVEL_PALETA),
    ancora: { x: 7, y: 19 },
    solido: { ox: -7, oy: -7, w: 14, h: 7 },
    sombra: { rx: 7, ry: 2 },
    interacao: 'lataInflamavel',
    inflamavel: true,
    fala: FALAS_FASE_6.lataPerigo,
  },
});

// a placa de "perigo: inflamável" das paredes: o losango vermelho com a chama branca e, por
// baixo, a plaquinha com a palavra. (cx, cy): o meio do losango
function pintarPlacaInflamavel(ctx, cx, cy, comTexto = true) {
  const K = PAL.contorno;
  for (let i = 0; i <= 10; i++) {
    const w = i <= 5 ? i : 10 - i;
    rect(ctx, cx - w - 1, cy - 5 + i, w * 2 + 3, 1, K);
  }
  for (let i = 1; i <= 9; i++) {
    const w = i <= 5 ? i - 1 : 9 - i;
    rect(ctx, cx - w, cy - 5 + i, w * 2 + 1, 1, '#d82818');
  }
  // a chama
  [[0, -3], [0, -2], [1, -2], [-1, -1], [0, -1], [1, -1], [-1, 0], [0, 0], [1, 0], [2, 0], [-2, 1], [-1, 1],
    [0, 1], [1, 1], [2, 1]].forEach(([x, y]) => px(ctx, cx + x, cy + y, '#f8f8f8'));
  px(ctx, cx, cy + 1, '#f8c020');
  rect(ctx, cx - 3, cy + 3, 7, 1, '#f8f8f8');
  if (!comTexto) return;
  const texto = 'INFLAMÁVEL';
  const w = FONTE.medir(texto) + 6;
  const x = cx - Math.floor(w / 2);
  const y = cy + 8;
  rect(ctx, x - 1, y - 1, w + 2, FONTE.ALTURA_LINHA + 1, K);
  rect(ctx, x, y, w, FONTE.ALTURA_LINHA - 1, '#f8c020');
  FONTE.escrever(ctx, texto, x + 3, y, '#201010');
}
