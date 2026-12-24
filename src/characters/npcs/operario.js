// Trabalhadores da fábrica (fase 6): capacete de segurança, colete com a faixa refletiva e o
// macacão. O da porta (operario) usa capacete amarelo e colete laranja; o que ficou preso na
// caixa (operarioPreso), capacete branco e colete verde.

const OPERARIO_CORPO = [
  '.....KKKKKK.....',
  '...KKYYYYYYKK...',
  '..KYYyYYYYYYYK..',
  '..KYyYYYYYYYYK..',
  '..KYYYYYYYYYYK..',
  '.KKKKKKKKKKKKKK.',
  '..KSSSSSSSSSSK..',
  '..KSSESSSSESSK..',
  '..KSSESSSSESSK..',
  '..KsSSSSSSSSsK..',
  '...KsSSMMSSsK...',
  '.KOOOKsSSsKOOOK.',
  'KOOOOKBKKBKOOOoK',
  'KOWWWWWWWWWWWWoK',
  'KSsKOOOOOOOOKsSK',
  'KSsKOBOOOOBOKsSK',
  '.KKKBBBBBBBBKKK.',
  '...KBBBBBBBBK...',
  '...KBBBKKBBBK...',
  '...KBBbKKBBbK...',
  '...KBBbKKBBbK...',
  '...KbbbKKbbbK...',
  '..KKgKK..KKgKK..',
  '..KKKKK..KKKKK..',
];

const OPERARIO_PALETA_BASE = {
  K: '#101018', // contorno
  S: '#e0a878', // pele
  s: '#b07850', // sombra da pele
  E: '#101018', // olhos
  M: '#a83030', // boca
  W: '#e8eef4', // faixa refletiva
  B: '#3c5c9c', // macacão
  b: '#28406c', // sombra do macacão
  g: '#585868', // solado
};

NPCS.operario = criarNpcEmPe(OPERARIO_CORPO, {
  ...OPERARIO_PALETA_BASE,
  Y: '#f8c820', // capacete
  y: '#fff0a0',
  O: '#f87818', // colete
  o: '#b85010',
}, 7);

NPCS.operarioPreso = criarNpcEmPe(OPERARIO_CORPO, {
  ...OPERARIO_PALETA_BASE,
  S: '#c88858',
  s: '#966040',
  Y: '#f0f0f0',
  y: '#ffffff',
  O: '#48a858',
  o: '#2c7038',
}, 7);
