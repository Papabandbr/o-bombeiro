// Gente do cinema (fase 11): o funcionário da frente, o molde do barista com o uniforme
// vermelho de lanterninha (colete vermelho com acabamento dourado e camisa branca).

NPCS.funcionarioCinema = criarNpcEmPe(BARISTA_CORPO, {
  ...BARISTA_PALETA,
  N: '#3a2418', // cabelo castanho-escuro
  n: '#664430',
  S: '#e8b088',
  s: '#b8805c',
  W: '#f8f8f8', // camisa branca
  w: '#c0c4d0',
  A: '#c02028', // o uniforme vermelho
  a: '#801018',
  L: '#f8c838', // o acabamento dourado
  P: '#c02028', // (o pano do barista some no uniforme)
  p: '#f8c838',
}, 7);
