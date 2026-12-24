// Gente do pet shop (fase 7): o balconista da frente (o molde do barista, de camisa amarela e
// avental verde com a pata no bolso) e a trabalhadora ferida lá dentro (o molde da mulher
// aflita, com o uniforme verde do pet shop, a calça jeans e os machucados).

NPCS.balconistaPet = criarNpcEmPe(BARISTA_CORPO, {
  ...BARISTA_PALETA,
  N: '#5a3820', // cabelo castanho
  n: '#86603c',
  S: '#f0b484',
  s: '#c88050',
  W: '#f8d848', // camisa amarela
  w: '#c8a828',
  A: '#2c9c6c', // avental verde
  a: '#1c6c48',
  L: '#58c890',
  P: '#f8f0e0', // a toalhinha de banho e tosa
  p: '#38a8d8',
}, 7);

// O gato solto de um gatil (n.gato: o estado dele em OCORRENCIA_FASE_7). Sentado ou saindo da
// caixa, é o gato da fase 1 (com os pulinhos); correndo, vai aos saltinhos curtos e rápidos,
// virado para o lado em que corre. Não conversa nem ocupa lugar: basta encostar para pegá-lo.
NPCS.gatoPet = {
  ancora: GATO_ANCORA,
  areaFala: { ox: -7, oy: -8, w: 14, h: 10 },
  desenhar(ctx, n) {
    const g = n.gato;
    if (!g.correndo) {
      drawGato(ctx, g);
      return;
    }
    const altura = Math.round(Math.abs(Math.sin(g.t * 18)) * 3);
    fillEllipse(ctx, g.x, g.y - 1, 5, 2, COR_SOMBRA);
    const img = SPRITES_GATO.sentado[Math.floor(g.t * 10) % 2];
    ctx.save();
    if (g.esquerda) {
      ctx.translate(Math.round(g.x) * 2, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(img, Math.round(g.x) - GATO_ANCORA.x, Math.round(g.y) - GATO_ANCORA.y - altura);
    ctx.restore();
  },
};

NPCS.atendentePet =criarNpcEmPe(MULHER_PRESA_CORPO, {
  ...MULHER_PRESA_PALETA,
  H: '#5a3014', // cabelo castanho, desgrenhado
  h: '#8a5228',
  B: '#48b088', // o uniforme verde, sujo de fuligem
  l: '#78d0a8',
  d: '#2c7858',
  V: '#4c6ca8', // calça jeans
  v: '#30487c',
  L: '#7090c8',
  x: '#a82828', // os machucados
}, 7);
