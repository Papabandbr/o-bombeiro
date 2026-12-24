// Gente da fábrica de eletrônicos (fase 8): o gerente, na frente (o encarregado da fábrica:
// capacete azul, colete verde-limão com a faixa refletiva, a camisa de trabalho, a caneta no
// bolso, o bigode grisalho e a calça jeans), e os trabalhadores feridos lá dentro, sentados no
// chão entre as máquinas (o capacete branco, o jaleco azul antiestático, os olhos apertados de
// dor e o sangue no braço e na perna).

const GERENTE_CORPO = [
  '.....KKKKKK.....',
  '...KKYYYYYYKK...',
  '..KYYyYYYYYYYK..',
  '..KYyYYYYYYYYK..',
  '..KYYYYYYYYYYK..',
  '.KKKKKKKKKKKKKK.',
  '..KNSSSSSSSSNK..',
  '..KSSESSSSESSK..',
  '..KSSESSSSESSK..',
  '..KsSNNNNNNSsK..',
  '...KsSSMMSSsK...',
  '.KOOOKsSSsKOOOK.',
  'KOOOOKGKKGKOOOoK',
  'KOWWWWWWWWWWWWoK',
  'KSsKOOOOOOOOKsSK',
  'KSsKOPOOOOOOKsSK',
  '.KKKBBBBBBBBKKK.',
  '...KBBBBBBBBK...',
  '...KBBBKKBBBK...',
  '...KBBbKKBBbK...',
  '...KBBbKKBBbK...',
  '...KbbbKKbbbK...',
  '..KKgKK..KKgKK..',
  '..KKKKK..KKKKK..',
];

NPCS.gerenteFabrica = criarNpcEmPe(GERENTE_CORPO, {
  ...OPERARIO_PALETA_BASE,
  Y: '#3878d8', // capacete azul
  y: '#88b8f8',
  N: '#a8a8b4', // costeletas e bigode grisalhos
  O: '#b8e030', // colete verde-limão
  o: '#78a018',
  G: '#8c96a8', // a gola da camisa de trabalho
  P: '#d82818', // a caneta no bolso
}, 7);

// sentado no chão, as pernas esticadas para a frente
const OPERARIO_FERIDO_CORPO = [
  '.....KKKKKK.....',
  '...KKWWWWWWKK...',
  '..KWWwWWWWWWWK..',
  '..KWwWWWWWWWWK..',
  '.KKKKKKKKKKKKKK.',
  '..KSSSSSSSSSSK..',
  '..KSKKSSSSKKSK..',
  '..KsSSSSSSSSsK..',
  '...KsSKKKKSsK...',
  '.KAAAKsSSsKAAAK.',
  'KAAAAKAKKAKAAAaK',
  'KAWWWWWWWWWWWWaK',
  'KSsKAAAAAAAAKRRK',
  'KSsKAAAAAAAAKRsK',
  '.KKBBBBBBBBBBKK.',
  '.KBBBbBBBBRRbBK.',
  '.KBBBbKKKBRRbBK.',
  '.KggggK..KggggK.',
  '.KKKKKK..KKKKKK.',
];

const OPERARIO_FERIDO_PALETA = {
  ...OPERARIO_PALETA_BASE,
  W: '#f0f0f0', // capacete branco (e a faixa refletiva)
  w: '#ffffff',
  A: '#3878c8', // o jaleco azul antiestático
  a: '#24508c',
  R: '#c01818', // o sangue
};

// Os olhos apertados e, de vez em quando, um tremor de dor (um pixel para o lado)
NPCS.operarioFerido = (function () {
  const sprite = makeSprite(OPERARIO_FERIDO_CORPO, OPERARIO_FERIDO_PALETA);
  return {
    ancora: { x: 8, y: 19 },
    solido: { ox: -6, oy: -6, w: 12, h: 6 },
    areaFala: { ox: -12, oy: -16, w: 24, h: 28 },
    desenhar(ctx, n) {
      fillEllipse(ctx, n.x, n.y - 1, 8, 2, COR_SOMBRA);
      const tremendo = (n.t % 2.6) < 0.4;
      const dx = tremendo ? (Math.floor(n.t * 16) % 2 ? 1 : 0) : 0;
      ctx.drawImage(sprite, n.x - this.ancora.x + dx, n.y - this.ancora.y);
    },
  };
}());
