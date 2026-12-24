// Trabalhador da cafeteria (fase 5): cabelo preto, camisa branca de manga curta e o
// avental marrom comprido, com o bolso da frente e o pano de prato pendurado no cós.

const BARISTA_PALETA = {
  K: '#101018', // contorno
  N: '#20181c', // cabelo
  n: '#4a3c44', // brilho do cabelo
  S: '#d89c6c', // pele
  s: '#a86c44', // sombra da pele
  E: '#101018', // olhos
  M: '#a83030', // boca
  W: '#f0f0f0', // camisa
  w: '#b8bcc8', // sombra da camisa
  A: '#7c4a2c', // avental
  a: '#5a321c', // sombra do avental
  L: '#a06a44', // brilho do avental
  P: '#e8e0d0', // pano de prato
  p: '#c84838', // listra do pano
  C: '#2c2c38', // calça
  c: '#1c1c26', // sombra da calça
  g: '#585868', // solado
};

const BARISTA_CORPO = [
  '.....KKKKKK.....',
  '...KKNNNNNNKK...',
  '..KNNnNNnNNNNK..',
  '..KNnNNNNNNnNK..',
  '..KNNNNNNNNNNK..',
  '..KNNSSSSSSNNK..',
  '..KNSSSSSSSSNK..',
  '..KSSESSSSESSK..',
  '..KSSESSSSESSK..',
  '..KsSSSSSSSSsK..',
  '...KsSSMMSSsK...',
  '.KWWWKsSSsKWWWK.',
  'KWWWWKAKKAKWWWwK',
  'KWWWKAAAAAAKWWwK',
  'KSsKALAAAAaAKsSK',
  'KSsKALAAAAaAKsSK',
  '.KKKAAAAAAaPPKK.',
  '...KALKKKKaPpK..',
  '...KALAAAAaPPK..',
  '...KAAAAAAaaK...',
  '...KCCCKKCCCK...',
  '...KCCcKKCCcK...',
  '..KKgKK..KKgKK..',
  '..KKKKK..KKKKK..',
];

NPCS.barista = criarNpcEmPe(BARISTA_CORPO, BARISTA_PALETA, 7);
