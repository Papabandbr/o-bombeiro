// Guarda do parque (fases 3 e 12): chapéu de guarda-florestal (copa alta, aba reta), camisa
// verde com o distintivo dourado e calça cáqui. Fica na entrada do parque.

const GUARDA_PARQUE_PALETA = {
  K: '#101018', // contorno
  T: '#d8b878', // chapéu
  t: '#f0dca8', // brilho do chapéu
  G: '#4c8c3c', // camisa
  l: '#78b860', // brilho da camisa
  d: '#2c5c24', // sombra da camisa
  Y: '#f8d030', // distintivo
  S: '#d89868', // pele
  s: '#a86838', // sombra da pele
  N: '#2a1c14', // cabelo
  E: '#101018', // olhos
  M: '#a83030', // boca
  b: '#5a3a1c', // cinto
  C: '#8a7048', // calça
  c: '#5e4a2c', // sombra da calça
  g: '#585868', // solado
};

const GUARDA_PARQUE_CORPO = [
  // o chapéu de guarda-florestal: copa alta com o vinco no alto, faixa marrom e aba reta,
  // acima dos olhos (o rosto fica à mostra, com o sorriso)
  '......KKKK......',
  '.....KTtKTK.....',
  '....KTttTTTK....',
  '....KTtTTTTK....',
  '...KbbbbbbbbK...',
  '.KKTTTTTTTTTTKK.',
  '.KttTTTTTTTTTTK.',
  '..KKNNNNNNNNKK..',
  '..KNSSSSSSSSNK..',
  '..KSSESSSSESSK..',
  '..KSSESSSSESSK..',
  '..KsSSSSSSSSsK..',
  '...KsSSSSSSsK...',
  '...KsSSMMSSsK...',
  '.KGGGKsSSsKGGGK.',
  'KGlGGGKssKGGGGdK',
  'KGlGGGGKKGGGGGdK',
  'KGlKGGYGGGGGKGdK',
  'KGlKGGGGGGGGKGdK',
  'KGlKGGGGGGGGKGdK',
  'KSsKGGGGGGGGKsSK',
  'KSsKGGGGGGGGKsSK',
  '.KKKKKKbbKKKKKK.',
  '..KKCCCCCCCCKK..',
  '...KCCCKKCCCK...',
  '...KCCcKKCCcK...',
  '..KKgKK..KKgKK..',
  '..KKKKK..KKKKK..',
];

NPCS.guardaParque = criarNpcEmPe(GUARDA_PARQUE_CORPO, GUARDA_PARQUE_PALETA, 9);
// o chapéu de copa alta deixa o boneco 4 px mais alto: os pés continuam no ponto dele
NPCS.guardaParque.ancora = { x: 8, y: GUARDA_PARQUE_CORPO.length };
