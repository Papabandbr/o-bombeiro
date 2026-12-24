// Gato: o bichinho que o herói resgata. Fica escondido dentro de uma caixa (a cena
// sorteia qual); quando a caixa quebra, ele pula para fora e senta, balançando o rabo.
// Basta o herói encostar nele para resgatá-lo. Aqui ficam só os desenhos: o gato
// sentado (com piscada e rabo) e o rostinho que aparece no topo da tela depois do resgate.

const GATO_PALETA = {
  K: '#101018', // contorno
  O: '#e8963c', // pelo laranja
  o: '#b86a20', // listras
  W: '#f8f0e0', // peito, focinho e patas
  G: '#58d858', // olhos
  p: '#f08098', // nariz e orelhas
};

const GATO_CABECA = [
  '.KK.....KK...',
  'KpOK...KOpK..',
  'KOOOKKKOOOK..',
  'KOOoOoOoOOK..',
  'KOGKOOOGKOK..',
  'KOOOOpOOOOK..',
  'KWOOWWWOOWK..',
  '.KWWWWWWWK...',
];

const GATO_CORPO_A = [
  '.KOOWWWOOK.KK',
  'KOOOWWWOOoKOK',
  'KOoOWWWOOOKoK',
  'KOOOWWWOoOKOK',
  'KWWKWWWKWWKK.',
  '.KK.KKK.KK...',
];

// o rabo abaixa
const GATO_CORPO_B = [
  '.KOOWWWOOK...',
  'KOOOWWWOOoK..',
  'KOoOWWWOOOKKK',
  'KOOOWWWOoOKOK',
  'KWWKWWWKWWKoK',
  '.KK.KKK.KKKK.',
];

const SPRITES_GATO = (function () {
  // piscando: os olhos viram um risquinho
  const piscar = (linhas) => linhas.map((l, y) => (y === 4 ? l.replace(/GK/g, 'oo') : l));
  const montar = (cabeca, corpo) => makeSprite([...cabeca, ...corpo], GATO_PALETA);
  return {
    sentado: [montar(GATO_CABECA, GATO_CORPO_A), montar(GATO_CABECA, GATO_CORPO_B)],
    piscando: [montar(piscar(GATO_CABECA), GATO_CORPO_A), montar(piscar(GATO_CABECA), GATO_CORPO_B)],
    rosto: makeSprite(GATO_CABECA.map((l) => l.slice(0, 11)), GATO_PALETA),
  };
}());

const GATO_ANCORA = { x: 5, y: 13 };
const GATO_PULO_S = 0.45; // o pulo para fora da caixa
// depois de sair, ele continua dando pulinhos, para ser mais fácil achá-lo no escuro
const GATO_PULINHO = { cada: 1.1, dura: 0.38, altura: 5 };

// área em que encostar no gato já vale como resgate
function areaGato(g) {
  return { x: g.x - 7, y: g.y - 8, w: 14, h: 10 };
}

// g: { x, y, t, pulo } — pulo: tempo que resta do salto para fora da caixa
function drawGato(ctx, g) {
  let altura = 0;
  if (g.pulo > 0) altura = Math.round(Math.sin((1 - g.pulo / GATO_PULO_S) * Math.PI) * 9);
  else {
    const fase = g.t % GATO_PULINHO.cada;
    if (fase < GATO_PULINHO.dura) altura = Math.round(Math.sin((fase / GATO_PULINHO.dura) * Math.PI) * GATO_PULINHO.altura);
  }
  fillEllipse(ctx, g.x, g.y - 1, altura > 3 ? 4 : 6, 2, COR_SOMBRA);
  const rabo = Math.floor(g.t * 2.5) % 2;
  const pisca = (g.t % 2.8) < 0.14;
  const img = (pisca ? SPRITES_GATO.piscando : SPRITES_GATO.sentado)[rabo];
  ctx.drawImage(img, g.x - GATO_ANCORA.x, g.y - GATO_ANCORA.y - altura);
}

// HUD: o rostinho do gato no topo da tela, no meio, depois do resgate.
// brilho: logo depois do resgate o quadro pisca em branco (como ao equipar um item)
function desenharGatoHud(ctx, brilho) {
  const img = SPRITES_GATO.rosto;
  const altura = 13; // igual ao medidor, para ficarem alinhados
  const x = Math.floor((WORLD_W - img.width) / 2);
  const y = 5;
  molduraHud(ctx, x, y, img.width, altura);
  ctx.drawImage(img, x, y + Math.floor((altura - img.height) / 2));
  if (brilho > 0 && Math.floor(brilho * 22) % 2 === 0) {
    ctx.globalAlpha = 0.7;
    rect(ctx, x - 1, y - 1, img.width + 2, altura + 2, '#ffffff');
    ctx.globalAlpha = 1;
  }
}
