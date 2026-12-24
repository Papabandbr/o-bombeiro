// Porta de madeira que pode ser arrombada: três golpes de machado.
// No primeiro ela racha; no segundo abre um rombo e a folha cede; no terceiro se desfaz
// em tábuas que voam para a rua, deixando o vão aberto com uns restos presos na dobradiça.
// Aproveita a madeira, os pedaços e a física da caixa (caixa.js).

const PORTA_GOLPES = 3;
const PORTA_W = 12;
const PORTA_H = 23;
const PORTA_ESCURO = '#100c14'; // o interior da casa, visto pelo rombo

function pintarFolhaDaPorta(ctx, estrago, C = CAIXA_COR) {
  const K = C.K;
  const r = (x, y, w, h, cor) => rect(ctx, x, y, w, h, cor);
  const p = (x, y, cor) => px(ctx, x, y, cor);

  // folha: luz em cima e à esquerda, sombra à direita e embaixo
  r(0, 0, PORTA_W, PORTA_H, C.claro);
  r(0, 0, PORTA_W, 1, C.brilho);
  r(0, 0, 1, PORTA_H, C.brilho);
  r(11, 0, 1, PORTA_H, C.escuro);
  r(0, 22, PORTA_W, 1, C.escuro);

  // almofadas rebaixadas, com os veios da madeira
  const almofada = (x, y, w, h) => {
    r(x, y, w, h, C.medio);
    for (let yy = y + 1; yy < y + h - 1; yy++) {
      for (let xx = x + 1; xx < x + w - 1; xx++) {
        if (hash2(xx * 5 + 1, yy * 3 + y) > 0.82) p(xx, yy, C.escuro);
      }
    }
    r(x, y, w, 1, C.sombra);
    r(x, y, 1, h, C.escuro);
    r(x + w - 1, y, 1, h, C.claro);
    r(x, y + h - 1, w, 1, C.brilho);
  };
  almofada(2, 2, 8, 7);
  almofada(2, 11, 8, 10);

  // dobradiças e maçaneta
  [4, 18].forEach((y) => {
    p(0, y, C.pregoClaro);
    p(0, y + 1, C.prego);
  });
  p(10, 11, '#f8d030');
  p(10, 12, '#c09818');

  if (estrago < 1) return;

  // --- primeiro golpe: amassado na almofada de cima e uma rachadura descendo ---
  r(4, 4, 4, 2, C.sombra);
  r(5, 4, 2, 1, K);
  p(4, 3, C.escuro);
  p(8, 5, C.escuro);
  p(7, 3, C.fibra);
  const racha = [[6, 6], [6, 7], [5, 8], [5, 9], [6, 10], [6, 11], [5, 12], [5, 13], [6, 14]];
  racha.forEach(([x, y], i) => {
    p(x, y, K);
    if (i % 3 === 1) p(x + 1, y, C.fibra);
  });
  // lasca arrancada no canto de cima
  r(9, 0, 3, 1, K);
  p(11, 1, K);
  p(10, 1, C.fibra);

  if (estrago < 2) return;

  // --- segundo golpe ---

  // a metade direita de baixo solta e desce 1px, abrindo uma fresta escura
  ctx.drawImage(ctx.canvas, 7, 11, 5, 12, 7, 12, 5, 12);
  r(7, 11, 5, 1, PORTA_ESCURO);
  p(7, 12, C.fibra);

  // rombo na almofada de cima: dá para ver o escuro lá de dentro
  const rombo = [[4, 4], [3, 6], [3, 6], [2, 7], [3, 6], [4, 3]];
  rombo.forEach(([x, w], i) => {
    r(x - 1, 3 + i, w + 2, 1, K);
    r(x, 3 + i, w, 1, PORTA_ESCURO);
  });
  // farpas claras na beira do rombo
  [[3, 3], [8, 2], [9, 5], [2, 7], [7, 8]].forEach(([x, y]) => p(x, y, C.fibra));
  p(5, 5, C.escuro);
  p(6, 4, C.escuro);

  // a rachadura chega até embaixo
  [[6, 15], [5, 16], [5, 17], [6, 18], [6, 19], [5, 20], [5, 21], [6, 22]].forEach(([x, y], i) => {
    p(x, y, K);
    if (i % 3 === 0) p(x - 1, y, C.fibra);
  });

  // a maçaneta ficou pendurada
  p(10, 12, C.claro);
  p(10, 13, '#f8d030');
  p(10, 14, '#c09818');
}

// o que sobra no batente depois de arrombada: farpas presas do lado das dobradiças
function pintarRestosDaPorta(ctx) {
  const C = CAIXA_COR;
  const farpas = [2, 1, 3, 2, 1, 1, 2, 4, 2, 1, 0, 0, 1, 2, 1, 3, 2, 1, 1, 3, 2, 1, 2];
  farpas.forEach((w, y) => {
    if (!w) return;
    rect(ctx, 0, y, w, 1, C.claro);
    px(ctx, 0, y, C.brilho);
    px(ctx, w - 1, y, w > 2 ? C.fibra : C.escuro);
  });
  [4, 18].forEach((y) => {
    px(ctx, 0, y, CAIXA_COR.pregoClaro);
    px(ctx, 0, y + 1, CAIXA_COR.prego);
  });
  // um toco no canto de cima, do outro lado
  rect(ctx, 9, 0, 3, 1, C.escuro);
  px(ctx, 11, 1, C.escuro);
  px(ctx, 10, 1, C.fibra);
}

// Porta pintada de vermelho (a da casa azul da fase 1): os mesmos nomes de cor da madeira
const PORTA_VERMELHA = {
  ...CAIXA_COR,
  brilho: '#e87060',
  claro: '#c84838',
  medio: '#b03828',
  escuro: '#7c2418',
  sombra: '#541810',
};

// cor: paleta da folha (a madeira crua da caixa ou uma tinta, como PORTA_VERMELHA)
function criarSpritesPorta(cor) {
  const folhas = [0, 1, 2].map((e) => makeCanvas(PORTA_W, PORTA_H, (ctx) => pintarFolhaDaPorta(ctx, e, cor)));

  // partes grandes em que a folha se desmonta (recortadas da porta já arrebentada)
  const recortar = (x, y, w, h) => makeCanvas(w + 2, h + 2, (ctx) => {
    rect(ctx, 0, 0, w + 2, h + 2, CAIXA_COR.K);
    ctx.drawImage(folhas[2], x, y, w, h, 1, 1, w, h);
  });

  return {
    folhas,
    brancas: folhas.map(silhuetaBranca),
    restos: makeCanvas(PORTA_W, PORTA_H, pintarRestosDaPorta),
    partes: {
      cima: recortar(0, 0, 12, 11),
      esquerda: recortar(2, 11, 5, 12),
      direita: recortar(7, 11, 5, 12),
    },
  };
}

// Porta de mogno envernizado (as dos apartamentos do prédio da fase 2)
const PORTA_MOGNO = {
  ...CAIXA_COR,
  brilho: '#c88458',
  claro: '#b06a40',
  medio: '#8a4a2c',
  escuro: '#5a2c18',
  sombra: '#3c1c10',
};

const SPRITES_PORTA = {
  madeira: criarSpritesPorta(CAIXA_COR),
  vermelha: criarSpritesPorta(PORTA_VERMELHA),
  mogno: criarSpritesPorta(PORTA_MOGNO),
};

// x: meio da porta; y: soleira (o pé da parede)
function createPorta(x, y, cor = 'madeira') {
  return {
    x,
    y,
    golpes: 0,
    quebrada: false,
    tremor: 0,
    flash: 0,
    pedacos: [],
    lascas: [],
    fimT: 0,
    sprites: SPRITES_PORTA[cor],
  };
}

// Outros tipos de porta (ex.: o portão de tela da fase 4, em portao-tela.js) entram em
// SPRITES_PORTA com o próprio tamanho (w, h; margem: pixels a mais no alto do sprite) e o
// próprio jeito de apanhar (bater)
const larguraPorta = (p) => p.sprites.w || PORTA_W;
const alturaPorta = (p) => p.sprites.h || PORTA_H;

// a folha inteira, para o machado acertar
function corpoPorta(p) {
  return { x: p.x - larguraPorta(p) / 2, y: p.y - alturaPorta(p), w: larguraPorta(p), h: alturaPorta(p) };
}

function portaInteira(p) {
  return !p.quebrada;
}

// um golpe de machado na porta; dir: para onde o golpe empurra
function baterNaPorta(p, ps, dir) {
  if (p.quebrada) return;
  if (p.sprites.bater) {
    p.sprites.bater(p, ps, dir);
    return;
  }
  p.golpes += 1;
  p.tremor = 0.22;
  p.flash = 0.07;
  // a parede segura tudo: lascas e tábuas saltam de volta, para o lado da rua
  const fora = { x: dir.x * 0.5, y: 1 };

  if (p.golpes < PORTA_GOLPES) {
    Som.machadoAcerto();
    emitirLascas(p, ps, 8 + p.golpes * 4, fora);
    emitirPoeira(p, ps, 4, 0.6);
    lancarPedaco(p, 3, fora, 0.6);
    if (p.golpes === 2) lancarPedaco(p, 5, fora, 0.7);
    return;
  }

  p.quebrada = true;
  Som.caixaQuebra();
  emitirLascas(p, ps, 24, fora);
  emitirPoeira(p, ps, 16, 1.2);
  const partes = p.sprites.partes;
  lancarParte(p, partes.cima, 0, 12, rand(-12, 12) + dir.x * 20, rand(26, 40), 110);
  lancarParte(p, partes.esquerda, -3, 0, -30 + dir.x * 15, rand(18, 32), 60);
  lancarParte(p, partes.direita, 3, 0, 30 + dir.x * 15, rand(18, 32), 60);
  [0, 0, 1, 2, 4, 5, 6, 3].forEach((t) => lancarPedaco(p, t, fora, 1));

  // lascas miúdas que ficam na soleira para sempre
  const cores = [CAIXA_COR.claro, CAIXA_COR.medio, CAIXA_COR.escuro, CAIXA_COR.fibra];
  for (let i = 0; i < 14; i++) {
    p.lascas.push({
      x: Math.round(p.x + rand(-11, 11)),
      y: Math.round(p.y + rand(0, 9)),
      w: Math.random() < 0.4 ? 2 : 1,
      cor: cores[i % cores.length],
    });
  }
}

// tremor, clarão e tábuas voando: a mesma física dos pedaços da caixa
function updatePorta(p, dt) {
  updateCaixa(p, dt);
}

// Camada do chão: lascas que sobraram na soleira
function drawPortaChao(ctx, p) {
  p.lascas.forEach((l) => rect(ctx, l.x, l.y, l.w, 1, l.cor));
}

// Entradas para a ordenação por profundidade (a folha, ou seus restos, e cada pedaço solto)
function camadasPorta(ctx, p) {
  const camadas = p.pedacos.map((pd) => ({ y: pd.y, draw: () => drawPedacoCaixa(ctx, p, pd) }));
  const x = p.x - larguraPorta(p) / 2;
  const y = p.y - alturaPorta(p) - (p.sprites.margem || 0);
  camadas.push({
    y: p.y,
    draw: () => {
      if (p.quebrada) {
        ctx.drawImage(p.sprites.restos, x, y);
        return;
      }
      const balanco = p.tremor > 0 ? (Math.floor(p.tremor * 40) % 2 ? 1 : -1) : 0;
      ctx.drawImage(p.sprites.folhas[p.golpes], x + balanco, y);
      if (p.flash > 0) ctx.drawImage(p.sprites.brancas[p.golpes], x + balanco, y);
    },
  });
  return camadas;
}
