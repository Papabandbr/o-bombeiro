// Moradora da casa atingida pelo poste (fase 1): morena, de cabelo preto, longo e liso,
// caindo pelos ombros até a cintura, e vestido rosa. Está aflita com o gatinho preso lá
// dentro: não para quieta, dando pulinhos no lugar (até receber o gato). Se ninguém isolar a casa, ela corre
// para lá (n.andar = 'right' | 'left' | 'up' | 'down' enquanto ela se desloca).

const MORADORA_PALETA = {
  K: '#101018', // contorno
  H: '#1c1c2c', // cabelo preto
  h: '#4a4a78', // brilho do cabelo liso
  S: '#c88858', // pele morena
  s: '#9c5c34', // sombra da pele
  E: '#101018', // olhos
  M: '#a83030', // boca
  D: '#d83878', // vestido
  d: '#981850', // sombra do vestido
  l: '#f478a8', // brilho do vestido
  R: '#f8f8f8', // sapatilhas
};

const MORADORA_SAIA = [
  '.KKKlDDDDDDdKKK.',
  '..KlDDDDDDDDdK..',
  '..KlDDDDDDDDdK..',
  '..KKKKKKKKKKKK..',
];

const MORADORA_FRENTE = [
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
  '.KKHHDKssKDHHKK.',
  'KlDHHDDDDDDHHDdK',
  'KSsHHDDDDDDHHsSK',
  'KSsHhDDDDDDhHsSK',
  'KSsKHDDDDDDHKsSK',
  ...MORADORA_SAIA,
  '...KSsK..KSsK...',
  '..KKRRK..KRRKK..',
  '..KKKKK..KKKKK..',
];

// de costas (indo para o fundo da cena): o cabelão cobre tudo até a cintura
const MORADORA_COSTAS = [
  '.....KKKKKK.....',
  '...KKHHhhHHKK...',
  '..KHHHhhHHHHHK..',
  '..KHHhHHHHHHHK..',
  '..KHHhHHHHHHHK..',
  '..KHHhHHHHHhHK..',
  '..KHHhHHHHHhHK..',
  '..KHHhHHHHHhHK..',
  '..KHHhHHHHHhHK..',
  '..KHHhHHHHHhHK..',
  '..KHHhHHHHHhHK..',
  '..KHHhHHHHHhHK..',
  '.KKHHhHHHHHhHKK.',
  'KlDHHhHHHHHhHDdK',
  'KSsHHhHHHHHhHsSK',
  'KSsHHHHHHHHHHsSK',
  'KSsKHHHHHHHHKsSK',
  ...MORADORA_SAIA,
];

// de lado, olhando para a direita: o cabelo escorre pelas costas
const MORADORA_LADO = [
  '.....KKKKKK.....',
  '...KKHHhhHHKK...',
  '..KHHHHHhhHHHK..',
  '..KHHHHHHhHHHK..',
  '..KHHHHHHHHSSK..',
  '..KHhHHHHSSSSK..',
  '..KHhHHHSSSSSK..',
  '..KHhHHHSSSESK..',
  '..KHhHHHSSSESK..',
  '..KHhHHHSSSSSSK.',
  '..KHhHHHsSSSMK..',
  '..KHhHHHKsSSK...',
  '..KHhHHHDKsK....',
  '..KHhHHDDDDK....',
  '..KHhHHDlSDK....',
  '..KHHHHDlSDK....',
  '..KHHHKDDSDK....',
  '...KKKlDDDDK....',
  '...KlDDDDDDdK...',
  '...KlDDDDDDdK...',
  '...KKKKKKKKKK...',
];

// pernas de cada passo (as 3 últimas linhas do sprite)
const MORADORA_PERNAS = {
  costas: [
    ['...KSsK..KSsK...', '...KKKK..KRRK...', '.........KKKK...'],
    ['...KSsK..KSsK...', '...KRRK..KKKK...', '...KKKK.........'],
  ],
  lado: [
    ['...KSsK.KSsK....', '..KRRK...KRRK...', '..KKKK...KKKK...'],
    ['.....KSsSK......', '.....KRRRRK.....', '.....KKKKKK.....'],
  ],
};

const SPRITES_MORADORA = (function () {
  const sprite = (linhas) => makeSprite(linhas, MORADORA_PALETA);
  const passos = (corpo, pernas) => pernas.map((p) => sprite([...corpo, ...p]));
  const lado = passos(MORADORA_LADO, MORADORA_PERNAS.lado);
  return {
    frente: sprite(MORADORA_FRENTE),
    // olhos fechados: a linha de cima vira pele e fica só o risquinho de baixo
    piscando: sprite(MORADORA_FRENTE.map((linha, y) => (y === 7 ? linha.replace(/E/g, 'S') : linha))),
    up: passos(MORADORA_COSTAS, MORADORA_PERNAS.costas),
    right: lado,
    left: lado.map(flipSprite),
  };
}());

const MORADORA_PULO_CICLO = 0.95; // dois pulinhos seguidos e uma pausa curta, sem parar
const MORADORA_PULO_S = 0.22; // duração de cada pulinho
const MORADORA_PULO_ALTURA = 3;
const MORADORA_PASSO_S = 0.12; // tempo de cada quadro da corrida

// x, y do NPC = ponto do chão entre os pés
NPCS.moradora = {
  ancora: { x: 8, y: 24 },
  solido: { ox: -5, oy: -6, w: 10, h: 6 },
  areaFala: { ox: -12, oy: -14, w: 24, h: 26 },
  desenhar(ctx, n) {
    const x = Math.round(n.x);
    const y = Math.round(n.y);
    if (n.andar) {
      fillEllipse(ctx, x, y - 1, 6, 2, COR_SOMBRA);
      const quadro = Math.floor(n.t / MORADORA_PASSO_S) % 2;
      // de frente (descendo) não há quadros de corrida: ela vai aos pulinhos
      const sprite = SPRITES_MORADORA[n.andar] ? SPRITES_MORADORA[n.andar][quadro] : SPRITES_MORADORA.frente;
      ctx.drawImage(sprite, x - this.ancora.x, y - this.ancora.y - quadro);
      return;
    }
    const fase = n.t % MORADORA_PULO_CICLO;
    // com o gatinho de volta (n.parada), ela sossega
    const noAr = !n.parada && fase < MORADORA_PULO_S * 2;
    const altura = noAr
      ? Math.round(MORADORA_PULO_ALTURA * Math.sin(Math.PI * ((fase % MORADORA_PULO_S) / MORADORA_PULO_S)))
      : 0;
    // no alto do pulo, a sombra encolhe
    fillEllipse(ctx, x, y - 1, altura >= 2 ? 5 : 6, 2, COR_SOMBRA);
    const pisca = (n.t % 2.7) < 0.14;
    ctx.drawImage(pisca ? SPRITES_MORADORA.piscando : SPRITES_MORADORA.frente,
      x - this.ancora.x, y - this.ancora.y - altura);
  },
};
