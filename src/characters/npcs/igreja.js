// Gente da Igreja: o padre (de costas para a tela, voltado para o povo, atrás do altar), os
// dois coroinhas e, em pé nos bancos, quem no quartel só aparece sentado ou muda conforme a
// patente do herói (o plantonista, a recepcionista, o sargento novo e o antigo, hoje capitão).

// Padre: cabelos brancos e casula branca com a cruz dourada nas costas, sobre a alva
NPCS.padre = criarNpcEmPe([
  '.....KKKKKK.....',
  '...KKHHhhHHKK...',
  '..KHHhhHHHHHHK..',
  '..KHhHHHHHHHHK..',
  '..KHHHHHHHHHgK..',
  '..KHHHHHHHHHgK..',
  '..KHHHHHHHHggK..',
  '.KsHHHHHHHHggsK.',
  '.KsHgHHgHHgggsK.',
  '..KggHggHgggK...',
  '...KsSSSSSSsK...',
  '.KKWWYYYYYYWWKK.',
  'KWWWWWWYyWWWWWwK',
  'KWWWWWWYyWWWWWwK',
  'KWWYYYYYyYYYYWwK',
  'KWWyyyyYyyyyyWwK',
  'KWWWWWWYyWWWWwwK',
  'KwWWWWWYyWWWWwwK',
  '.KwWWWWYyWWWwwK.',
  '.KwWWWWYyWWWwwK.',
  '..KYYYYYyYYYYK..',
  '..KAAaAAAAaAAK..',
  '..KAAaAAAAaAAK..',
  '..KKKKKKKKKKKK..',
], {
  K: '#101018', // contorno
  H: '#e8ecf4', // cabelos brancos
  h: '#ffffff',
  g: '#a8b0c4', // sombra do cabelo
  S: '#f0b484', // pele
  s: '#c88050',
  W: '#f4ecd8', // casula
  w: '#c8b890',
  Y: '#f0c030', // cruz e galões dourados
  y: '#b07818',
  A: '#ffffff', // alva
  a: '#b8bccc',
}, -1);

// Coroinhas: meninos de batina vermelha e sobrepeliz branca, de perfil e de mãos postas.
// No mapa: { tipo: 'coroinha', variante: 0 ou 1, olhar: 'right' ou 'left' }.
const COROINHA_CORPO = [
  ...RECRUTA_CABECA_LADO.slice(1),
  '..KCCCCCCCCK....',
  '..KCCCKKKKKSSK..',
  '..KCCKCCCCCSSK..',
  '..KCCCKKKKKSsK..',
  '..KCCCCCCCcKK...',
  '..KcCcCcCccK....',
  '..KRRRRRRRrK....',
  '..KRRRRRRRrK....',
  '..KRRRRRRRrK....',
  '...KTTTTTTK.....',
  '...KKKKKKKK.....',
];

const SPRITES_COROINHA = [
  { N: '#583018', L: '#9a6034', S: '#f8c8a0', s: '#d09068' },
  { N: '#201818', L: '#483838', S: '#b87848', s: '#84502c' },
].map((v) => {
  const right = makeSprite(COROINHA_CORPO, {
    K: '#101018', E: '#101018', C: '#f8f8f8', c: '#b8bccc', R: '#c82830', r: '#8c1820', T: '#282838', ...v,
  });
  return { right, left: flipSprite(right) };
});

NPCS.coroinha = {
  ancora: { x: 8, y: COROINHA_CORPO.length },
  solido: { ox: -5, oy: -6, w: 10, h: 6 },
  areaFala: { ox: -12, oy: -14, w: 24, h: 26 },
  desenhar(ctx, n) {
    fillEllipse(ctx, n.x, n.y - 1, 6, 2, COR_SOMBRA);
    ctx.drawImage(SPRITES_COROINHA[n.variante || 0][n.olhar || 'right'], n.x - this.ancora.x, n.y - this.ancora.y);
  },
};

// o soldado plantonista, agora de pé
NPCS.plantonistaEmPe = criarNpcEmPe([
  ...SOLDADO_CORPO.slice(0, 20),
  '...KOOoKKOoOK...',
  '...KOOoKKOoOK...',
  '..KNNNK..KNNNK..',
  '..KKKKK..KKKKK..',
], SOLDADO_PALETA, 7);

// a recepcionista de pé: a mesma farda vermelha, com a saia
const RECEPCIONISTA_EM_PE = [
  ...RECEPCIONISTA_CORPO.slice(0, 22),
  '...KlRRRRRRRRrK...',
  '...KlRRRRRRRRrK...',
  '...KKKKKKKKKKKK...',
  '....KSsK..KSsK....',
  '...KKTTK..KTTKK...',
  '...KKKKK..KKKKK...',
];
NPCS.recepcionistaEmPe = criarNpcEmPe(RECEPCIONISTA_EM_PE, RECEPCIONISTA_PALETA, 8);
NPCS.recepcionistaEmPe.ancora = { x: 9, y: RECEPCIONISTA_EM_PE.length };

// o sargento novo e o antigo, juntos (no quartel, NPCS.sargento é um ou outro, pela patente)
NPCS.novoSargento = novoSargento;
NPCS.capitaoAntigo = capitao;
