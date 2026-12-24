// Postos de recarga do extintor do herói: de frente para um deles, segurando "A", o tanque do
// agente certo enche (ver "recarrega" e postoDeRecargaEmFrente, em fase.js). O hidrante da rua
// (props-urbanos.js) recarrega a água; o extintor de pó químico pendurado na parede, este aqui,
// recarrega o pó químico.
//
// O de parede fica na borda de dentro da parede da direita (visto de cima, a parede é a faixa
// escura): a placa vermelha de sinalização em cima e, embaixo, o cilindro vermelho no suporte,
// com a faixa branca do "PQS", o gatilho preto e a mangueira.

const EXTINTOR_PAREDE_PALETA = {
  K: '#101018', // contorno
  P: '#e02818', // a placa de sinalização
  p: '#901010',
  W: '#f8f8f8', // o desenho do extintor na placa e a faixa do rótulo
  w: '#c8c8d0',
  R: '#e02818', // o cilindro
  r: '#901010',
  l: '#f88870', // o brilho do cilindro
  B: '#3878d8', // as letras do rótulo (pó químico: azul)
  M: '#282830', // o gatilho e a mangueira
  g: '#c8c8d0', // o suporte de metal
};

const EXTINTOR_PAREDE = [
  'KKKKKKKKK',
  'KPPPPPPPK',
  'KPPPWPPPK',
  'KPPWWWPPK',
  'KPPWWWPPK',
  'KPPWWWPPK',
  'KpppppppK',
  'KKKKKKKKK',
  '.........',
  '...KKK...',
  '..KMMMKK.',
  '..KKMKKMK',
  '.KKRRKKMK',
  '.KRlRRrKM',
  '.KRlRRrKM',
  'KgKWWWKgM',
  'KgKBBBKgM',
  '.KKWWWKKM',
  '.KRlRRrKM',
  '.KRlRRrK.',
  '.KRlRRrK.',
  '.KrrrrrK.',
  '..KKKKK..',
];

Object.assign(PROPS, {
  extintorParedePo: {
    sprite: makeSprite(EXTINTOR_PAREDE, EXTINTOR_PAREDE_PALETA),
    ancora: { x: 1, y: 22 },
    recarrega: 'po',
  },
});
