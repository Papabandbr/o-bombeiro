// Moradores do prédio (fase 2), por enquanto só para testes: um homem e uma mulher, de
// pé, de frente para a sala.

// Homem: cabelo castanho curto, camisa verde, calça jeans e cinto de fivela prateada
const HOMEM_PALETA = {
  K: '#101018', // contorno
  N: '#6a4428', // cabelo
  n: '#94683c', // brilho do cabelo
  S: '#f0b484', // pele
  s: '#c88050', // sombra da pele
  E: '#101018', // olhos
  M: '#a83030', // boca
  G: '#3c9c5c', // camisa
  d: '#24683c', // sombra da camisa
  l: '#6cc884', // brilho da camisa
  T: '#c8c8d0', // fivela
  J: '#3c5c9c', // jeans
  j: '#263c6c', // sombra do jeans
  g: '#585868', // solado
};

const HOMEM_CORPO = [
  '.....KKKKKK.....',
  '...KKNNNNNNKK...',
  '..KNNnnNNNNNNK..',
  '..KNnNNNNNNNNK..',
  '..KNNNNNNNNNNK..',
  '..KNNSSSSSSNNK..',
  '..KNSSSSSSSSNK..',
  '..KSSESSSSESSK..',
  '..KSSESSSSESSK..',
  '..KsSSSSSSSSsK..',
  '...KsSSMMSSsK...',
  '.KGGGKsSSsKGGGK.',
  'KGlGGGKssKGGGGdK',
  'KGlGGGGKKGGGGGdK',
  'KGlKGGGGGGGGKGdK',
  'KGlKGGGGGGGGKGdK',
  'KSsKGGGGGGGGKsSK',
  'KSsKGGGGGGGGKsSK',
  '.KKKKKKTTKKKKKK.',
  '..KKJJJJJJJJKK..',
  '...KJJJKKJJJK...',
  '...KJJjKKJJjK...',
  '..KKgKK..KKgKK..',
  '..KKKKK..KKKKK..',
];

NPCS.homem = criarNpcEmPe(HOMEM_CORPO, HOMEM_PALETA, 7);

// Vizinho (fase 2 - B): o mesmo molde do homem, com outra paleta: cabelo preto, pele
// morena, camisa laranja e calça cáqui
const VIZINHO_PALETA = {
  ...HOMEM_PALETA,
  N: '#1c1c28', // cabelo
  n: '#44445c', // brilho do cabelo
  S: '#c08858', // pele
  s: '#8c5c34', // sombra da pele
  G: '#e87830', // camisa
  d: '#a84c18', // sombra da camisa
  l: '#f8a860', // brilho da camisa
  T: '#e0c040', // fivela
  J: '#9c8c5c', // calça
  j: '#6c603c', // sombra da calça
};

NPCS.vizinho = criarNpcEmPe(HOMEM_CORPO, VIZINHO_PALETA, 7);

// Mulher: cabelo loiro na altura dos ombros, blusa branca, saia roxa e sapatilhas vermelhas
const MULHER_PALETA = {
  K: '#101018', // contorno
  H: '#e0a830', // cabelo loiro
  h: '#f8e078', // brilho do cabelo
  S: '#f8c8a0', // pele
  s: '#d09068', // sombra da pele
  E: '#101018', // olhos
  M: '#c83850', // boca
  B: '#f0f0f4', // blusa
  l: '#ffffff', // brilho da blusa
  d: '#b8b8c8', // sombra da blusa
  V: '#7848b0', // saia
  v: '#502c80', // sombra da saia
  L: '#a070d8', // brilho da saia
  R: '#c83028', // sapatilhas
};

const MULHER_CORPO = [
  '.....KKKKKK.....',
  '...KKHhhHHHKK...',
  '..KHhhHHHHHHHK..',
  '..KHhHHHHHHHHK..',
  '..KHHHHHHHHHHK..',
  '..KHHHSSSSSHHK..',
  '..KHSSSSSSSSHK..',
  '..KHSESSSSESHK..',
  '..KHSESSSSESHK..',
  '..KHSSSSSSSSHK..',
  '..KHsSSMMSSsHK..',
  '..KHHKsSSsKHHK..',
  '.KKKBBKssKBBKKK.',
  'KlBBBBBBBBBBBBdK',
  'KSsKBBBBBBBBKsSK',
  'KSsKBBBBBBBBKsSK',
  'KSsKKKKKKKKKKsSK',
  '.KKKLVVVVVVvKKK.',
  '..KLVVVVVVVVvK..',
  '..KLVVVVVVVVvK..',
  '..KKKKKKKKKKKK..',
  '...KSsK..KSsK...',
  '..KKRRK..KRRKK..',
  '..KKKKK..KKKKK..',
];

NPCS.mulher = criarNpcEmPe(MULHER_CORPO, MULHER_PALETA, 7);

// Mulher presa no elevador (fase 2 - A): a mesma moradora, mas aflita. Cabelo desgrenhado, rosto
// manchado de fuligem e riscado de lágrimas, blusa encardida e rasgada, saia suja e arranhões
// nos braços e na perna.
const MULHER_PRESA_PALETA = {
  ...MULHER_PALETA,
  H: '#b88a28', // cabelo sem brilho
  h: '#d8c060',
  B: '#c4c0b8', // blusa encardida
  l: '#e0dcd4',
  d: '#8c8880', // sombra e sujeira da blusa
  V: '#6a4090', // saia suja
  v: '#40285c',
  f: '#5e4e46', // fuligem e arranhões
  t: '#a8d8f8', // lágrimas
  x: '#7a6a54', // mancha de óleo na roupa
};

const MULHER_PRESA_CORPO = [
  '.....KKKKKK.....',
  '...KKHhhHHHKK...',
  '..KHhhHHHHHHHK..',
  '.KHHhHHHHHHHHK..',
  '..KHHHHHHHHHHK..',
  '..KHHHSSfSSHHK..',
  '..KHSSfSSSSSHK..',
  '..KHSESSSSESHK..',
  '..KHSESSSSESHK..',
  '..KHStSSSStSHK..',
  '..KHfSSMMSSfHK..',
  '..KHHKsSSsKHHK..',
  '.KKKBBKssKBBKKK.',
  'KdBBxxBBBBdBBBdK',
  'KSfKBBxBBBdBKsSK',
  'KSsKBdBBBBxBKfSK',
  'KSsKKKKKKKKKKsSK',
  '.KKKLVVvVVVvKKK.',
  '..KLVvVVVxVVvK..',
  '..KLVVxVVVvVvK..',
  '..KKKKKKKKKKKK..',
  '...KSfK..KSsK...',
  '..KKRRK..KRRKK..',
  '..KKKKK..KKKKK..',
];

NPCS.mulherPresa = criarNpcEmPe(MULHER_PRESA_CORPO, MULHER_PRESA_PALETA, 7);
