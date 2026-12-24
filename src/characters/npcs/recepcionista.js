// Recepcionista do Quartel: sentada na cadeira de escritório, atrás do balcão, de frente
// para quem chega. Cabelo preso em coque, farda vermelha com gola branca e distintivo.
// Só a cabeça e os ombros aparecem acima do balcão; de vez em quando ela pisca.

const RECEPCIONISTA_PALETA = {
  K: '#101018', // contorno
  H: '#6a3a1c', // cabelo
  h: '#40200c', // sombra do cabelo
  L: '#9a5a2c', // brilho do cabelo
  S: '#f8c090', // pele
  s: '#d08858', // sombra da pele
  E: '#101018', // olhos
  P: '#f89888', // bochechas
  M: '#c04040', // boca
  R: '#c83028', // farda
  r: '#8c1c18', // sombra da farda
  l: '#e85848', // brilho da farda
  W: '#f8f8f8', // gola
  w: '#c8c8d8', // sombra da gola
  Y: '#f8d030', // distintivo
  T: '#e02818', // prendedor do coque
};

const RECEPCIONISTA_CORPO = [
  '......KKKKKK......',
  '.....KHLLHHhK.....',
  '.....KhHHHhhK.....',
  '....KKKTTTTKKK....',
  '...KHLLHHHHHHhK...',
  '...KLHHHHHHHhhK...',
  '...KHHHSSSSHHhK...',
  '...KHSSSSSSSShK...',
  '...KHSESSSSEShK...',
  '...KHSESSSSEShK...',
  '...KHPSSSSSSPhK...',
  '...KHsSSMMSSshK...',
  '...KhKsSSSSsKhK...',
  '..KKhhKKssKKhhKK..',
  '..KlRRWWssWWRRrK..',
  '..KlRRRWWWWRRRrK..',
  '..KlRYRRWWRRRRrK..',
  '..KlRRRRKRRRRRrK..',
  '..KlRRRRRRRRRRrK..',
  '..KKlRRRKRRRRrKK..',
  '..KSsKrRRRRrKsSK..',
  '..KKKKrrrrrrKKKK..',
  '...KRRRRRRRRRRK...',
  '...KKKKKKKKKKKK...',
];

// olhos fechados: a linha de cima vira pele e fica só o risquinho de baixo
const RECEPCIONISTA_PISCANDO = RECEPCIONISTA_CORPO.map((linha, y) => (
  y === 8 ? linha.replace(/E/g, 'S') : linha
));

// encosto da cadeira de escritório, atrás dela (aparece dos lados da cabeça e dos ombros)
const CADEIRA_ESCRITORIO = [
  '.KKKKKKKKKKKKKKKK.',
  'KCeeeeeeeeeeeeeecK',
  'KeCCCCCCCCCCCCCCcK',
  'KeCCCCCCCCCCCCCCcK',
  'KeCCCCCCCCCCCCCCcK',
  'KeCCCCCCCCCCCCCCcK',
  'KeCCCCCCCCCCCCCCcK',
  'KeCCCCCCCCCCCCCCcK',
  'KeCCCCCCCCCCCCCCcK',
  'KccccccccccccccccK',
  '.KKKKKKKKKKKKKKKK.',
];

const SPRITES_RECEPCIONISTA = {
  normal: makeSprite(RECEPCIONISTA_CORPO, RECEPCIONISTA_PALETA),
  piscando: makeSprite(RECEPCIONISTA_PISCANDO, RECEPCIONISTA_PALETA),
  cadeira: makeSprite(CADEIRA_ESCRITORIO, { K: '#101018', C: '#304080', c: '#1c2450', e: '#5068b0' }),
};

// x, y do NPC = ponto do chão logo abaixo do sprite (atrás do balcão, que o cobre da cintura para baixo)
NPCS.recepcionista = {
  ancora: { x: 9, y: 24 },
  solido: { ox: -10, oy: -10, w: 20, h: 10 },
  // área em que o herói, olhando para ela, consegue puxar conversa (inclui a frente do balcão)
  areaFala: { ox: -18, oy: -14, w: 36, h: 42 },
  desenhar(ctx, n) {
    const x = n.x - this.ancora.x;
    const y = n.y - this.ancora.y;
    ctx.drawImage(SPRITES_RECEPCIONISTA.cadeira, x, y + 9);
    // pisca rapidinho a cada ~3,5 segundos
    const piscando = (n.t % 3.5) < 0.14;
    ctx.drawImage(piscando ? SPRITES_RECEPCIONISTA.piscando : SPRITES_RECEPCIONISTA.normal, x, y);
  },
};
