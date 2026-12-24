// Sargento do Quartel: farda laranja com os detalhes amarelos da graduação — faixa e
// emblema dourados no boné de pala preta, dragonas nos ombros, divisas nas mangas,
// distintivo no peito, plaqueta de nome, fivela dourada e o galão na lateral da calça.
// E o bigode de quem já viu muito incêndio.

const SARGENTO_PALETA = {
  K: '#101018', // contorno
  O: '#e86c14', // farda laranja
  o: '#a8440c', // sombra da farda
  l: '#f8a050', // brilho da farda
  Y: '#f8d030', // dourado das insígnias
  y: '#c89818', // sombra do dourado
  P: '#282838', // pala do boné
  S: '#f0b484', // pele
  s: '#c88050', // sombra da pele
  E: '#101018', // olhos
  N: '#4a2c18', // cabelo e bigode
  W: '#f8f8f8', // plaqueta de nome
  g: '#585868', // solado
};

const SARGENTO_CORPO = [
  '.....KKKKKK.....',
  '...KKOOOOOOKK...',
  '..KOllOYYOOOoK..',
  '..KOlOOYYOOOoK..',
  '.KYYYYYYYYYYyyK.',
  'KPPPPPPPPPPPPPPK',
  '..KNssssssssNK..',
  '..KSSESSSSESSK..',
  '..KSSESSSSESSK..',
  '..KsSSSSSSSSsK..',
  '...KsNNNNNNsK...',
  '.KYYOKsSSsKOYYK.',
  'KYYOOOKssKOOOYYK',
  'KOlOOOOKKOOOOOoK',
  'KYYKOYYOOWWWKYYK',
  'KOlKOyyOOOOOKOoK',
  'KYYKOOOOOOOOKYYK',
  'KOlKOOOOOOOOKOoK',
  'KSsKKKKYYKKKKsSK',
  '.KKKOOOOOOOOKKK.',
  '...KYOOKKOOYK...',
  '...KYOoKKOoYK...',
  '..KKgKK..KKgKK..',
  '..KKKKK..KKKKK..',
];

NPCS.sargento = criarNpcEmPe(SARGENTO_CORPO, SARGENTO_PALETA, 7);

// Promovido a Capitão (quando o herói vira sargento): farda de oficial azul-escura, quepe de
// copa larga com pala preta, camisa branca e gravata, platinas e botões dourados
const CAPITAO_PALETA = {
  ...SARGENTO_PALETA,
  O: '#243470', // farda azul-escura
  o: '#182250', // sombra da farda
  l: '#4058a0', // brilho da farda
  T: '#c02830', // gravata
  R: '#e04038', // barretas de condecorações
  B: '#58a8e8',
};

const CAPITAO_CORPO = [
  '...KKKKKKKKKK...',
  '.KKOOOOOOOOOOKK.',
  'KOllOOOYYOOOOOoK',
  '.KOOOOYYYYOOOoK.',
  '..KYYYYYYYYYyK..',
  '.KPPPPPPPPPPPPK.',
  '..KNssssssssNK..',
  '..KSSESSSSESSK..',
  '..KSSESSSSESSK..',
  '..KsSSSSSSSSsK..',
  '...KsNNNNNNsK...',
  '.KYYOKWssWKOYYK.',
  'KYYOOlWTTWlOOYYK',
  'KOlOOOlTTlOOOOoK',
  'KOlKRBOlTlOOKOoK',
  'KOlKOOOYoOOOKOoK',
  'KOlKOOOYoOOOKOoK',
  'KYYKOOOOOOOOKYYK',
  'KSsKKKKYYKKKKsSK',
  '.KKKOOOOOOOOKKK.',
  '...KOOOKKOOOK...',
  '...KOOoKKoOOK...',
  '..KKgKK..KKgKK..',
  '..KKKKK..KKKKK..',
];

const capitao = criarNpcEmPe(CAPITAO_CORPO, CAPITAO_PALETA, 7);

// Com o herói Capitão, o quartel tem um sargento novo: a mesma farda de sargento, mas outra
// pessoa — pele morena, cabelo preto, sobrancelhas grossas, sorriso aberto e cavanhaque
const NOVO_SARGENTO_CORPO = SARGENTO_CORPO.map((linha, y) => ({
  6: '..KNNNssssNNNK..',
  7: '..KSNNNSSNNNSK..',
  8: '..KSSESSSSESSK..',
  9: '..KsSSSssSSSsK..',
  10: '...KsMWWWWMsK...',
  11: '.KYYOKsNNsKOYYK.',
}[y] || linha));

const novoSargento = criarNpcEmPe(NOVO_SARGENTO_CORPO, {
  ...SARGENTO_PALETA, S: '#a86838', s: '#784420', N: '#18100c', M: '#60241c',
}, 8);

// o soldado que o Capitão encontra ao lado do computador, no escritório
NPCS.soldadoEmPe = criarNpcEmPe(
  [...FARDA_CABECA_FRENTE, ...FARDA_CORPO_FRENTE, ...FARDA_PERNAS_PARADO],
  { ...FARDA_PALETAS.soldado, N: '#a86c20' },
  7,
);

// andando (n.andar, como na marcha para o vestiário), o sargento usa os sprites da farda de
// sargento do herói, que têm costas, lados e os passos; parado, o desenho dele, de frente
const desenharSargentoParado = NPCS.sargento.desenhar;
NPCS.sargento.desenhar = function (ctx, n) {
  if (Missoes.patente() === 'capitão') {
    novoSargento.desenhar.call(this, ctx, n);
    return;
  }
  if (Missoes.patente() === 'sargento') {
    capitao.desenhar.call(this, ctx, n);
    return;
  }
  if (!n.andar) {
    desenharSargentoParado.call(this, ctx, n);
    return;
  }
  fillEllipse(ctx, n.x, n.y - 1, 6, 2, COR_SOMBRA);
  const passo = Math.floor(n.t * 8) % 4;
  ctx.drawImage(SPRITES_FARDA.sargento[n.andar][passo], n.x - this.ancora.x, n.y - this.ancora.y);
};
