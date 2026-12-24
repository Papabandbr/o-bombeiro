// Porteiro do prédio (fase 2): uniforme azul-marinho com botões dourados, camisa branca,
// gravata vermelha e o quepe com o emblema dourado e a pala preta. Fica de pé ao lado da
// porta de entrada, cumprimentando quem chega.

const PORTEIRO_PALETA = {
  K: '#101018', // contorno
  B: '#2c4480', // uniforme azul-marinho
  b: '#1c2c58', // sombra do uniforme
  l: '#5070b8', // brilho do uniforme
  Y: '#f8d030', // dourado do emblema e dos botões
  P: '#181828', // pala do quepe
  S: '#e8a878', // pele
  s: '#b87848', // sombra da pele
  E: '#101018', // olhos
  M: '#a83030', // boca
  N: '#3a2a20', // cabelo
  W: '#f8f8f8', // camisa
  R: '#c83028', // gravata
  C: '#30303c', // calça
  c: '#1c1c28', // sombra da calça
  g: '#585868', // solado
};

const PORTEIRO_CORPO = [
  '.....KKKKKK.....',
  '...KKBBBBBBKK...',
  '..KBllBYYBBBbK..',
  '..KBlBBYYBBBbK..',
  '.KBBBBBBBBBBbbK.',
  'KPPPPPPPPPPPPPPK',
  '..KNssssssssNK..',
  '..KSSESSSSESSK..',
  '..KSSESSSSESSK..',
  '..KsSSSSSSSSsK..',
  '...KsSSMMSSsK...',
  '.KBBBKsSSsKBBBK.',
  'KBlBBBKWWKBBBBbK',
  'KBlBBBWRRWBBBBbK',
  'KBlKBBBRRBBBKBbK',
  'KBlKBYBRRBYBKBbK',
  'KBlKBBBBBBBBKBbK',
  'KBlKBYBBBBYBKBbK',
  'KSsKKKKYYKKKKsSK',
  '.KKKCCCCCCCCKKK.',
  '...KCCCKKCCCK...',
  '...KCCcKKCCcK...',
  '..KKgKK..KKgKK..',
  '..KKKKK..KKKKK..',
];

NPCS.porteiro = criarNpcEmPe(PORTEIRO_CORPO, PORTEIRO_PALETA, 7);
