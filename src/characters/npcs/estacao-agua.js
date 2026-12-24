// Gente da estação de tratamento de água (fase 9): o trabalhador da estação, na calçada (o
// mesmo corpo dos operários da fase 6, com o capacete branco e o colete azul-água com a
// faixa refletiva, e o macacão cinza).

NPCS.trabalhadorEstacao = criarNpcEmPe(OPERARIO_CORPO, {
  ...OPERARIO_PALETA_BASE,
  Y: '#f0f4f8', // capacete branco
  y: '#ffffff',
  O: '#2a98d8', // colete azul-água
  o: '#1c6ca8',
  B: '#6c7480', // macacão cinza
  b: '#4a505c',
}, 7);

// a ampulheta (o relógio que o trabalhador entrega): aparece no alto da tela
const AMPULHETA_HUD = makeSprite([
  'KKKKKKK',
  'KMMMMMK',
  '.KGGGK.',
  '.KsssK.',
  '..KsK..',
  '..KsK..',
  '.KGsGK.',
  '.KsssK.',
  'KMMMMMK',
  'KKKKKKK',
], { K: '#101018', M: '#b87838', G: '#c8e8f8', s: '#f8d070' });
