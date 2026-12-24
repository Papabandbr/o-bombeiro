// Tileset do prédio (ambiente interno, fase 2): o hall de cada andar, com piso de
// porcelanato, parede clara com sanca, friso de latão e lambri de mármore, as portas dos
// apartamentos e o elevador; e a escadaria, de cimento, com os dois lances lado a lado.
// As medidas e os nomes das cores seguem os do QUARTEL, para aproveitar os mesmos
// pintores de parede (topo, laterais e parede de baixo).

const PREDIO = {
  tampa: 8,
  paredeTopo: 40,
  lado: 12,
  base: 180,

  piso: '#e6dccb',
  pisoAlt: '#dcd0bc',
  pisoClaro: '#f6f0e4',
  pisoEsc: '#bcae96',
  rejunte: '#a4957c',
  veioPiso: '#d2c6b0',
  cabochao: '#2c3c64',
  cabochaoClaro: '#5068a0',

  reboco: '#cdd8e6',
  rebocoClaro: '#e0e8f2',
  rebocoEsc: '#a8b6ca',
  rebocoSombra: '#8c9ab0',
  sanca: '#f4f4f8',
  sancaEsc: '#b4b8c8',

  marmore: '#e4e4ec',
  marmoreClaro: '#f8f8fc',
  marmoreEsc: '#9498ac',
  veio: '#b4b8c8',

  madeira: '#8a4a2c',
  madeiraClara: '#b06a40',
  madeiraEsc: '#5a2c18',
  rodape: '#34343f',

  tampaBase: '#444a62',
  tampaClara: '#5c6480',
  tampaEsc: '#2e3246',

  ouro: '#f0c040',
  ouroClaro: '#fff0a0',
  ouroEsc: '#a87820',

  aco: '#b8c0cc',
  acoClaro: '#e4eaf2',
  acoEsc: '#788094',
  acoSombra: '#505868',

  soleira: '#c8c8d8',
  soleiraEsc: '#8888a0',
};

// A escadaria é mais crua: parede pintada de cinza, com barra azulada, e os batentes
// vermelhos da porta corta-fogo
const ESCADARIA = {
  ...PREDIO,
  reboco: '#d6d6dc',
  rebocoClaro: '#e8e8ee',
  rebocoEsc: '#b0b0bc',
  rebocoSombra: '#9090a0',
  barra: '#6c7c98',
  barraClara: '#8898b4',
  barraEsc: '#505e78',
  madeira: '#c03028',
  madeiraClara: '#e86050',
  // os dois lances, lado a lado, sobem parede adentro; cada um começa em "pe" e tem o
  // fundo (onde o herói para e troca de andar) em "fundo"
  lances: { sobe: { x: 96, w: 36 }, desce: { x: 172, w: 36 } },
  pe: 72,
  fundo: 20,
  emergencia: { x: 26, y: 21 }, // o bloco da luz de emergência, na parede de cima
};

// ---------- pisos ----------

// porcelanato claro, com veios, e um cabochão azul-escuro em cada encontro de quatro peças
function pintarPisoPredio(ctx, x0, y0, tx, ty) {
  const p = PREDIO;
  rect(ctx, x0, y0, 16, 16, (tx + ty) % 2 ? p.pisoAlt : p.piso);
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const gx = x0 + x;
      const gy = y0 + y;
      const n = valueNoise((gx + gy) * 0.16 + 3, (gx - gy) * 0.05 + 11);
      if (Math.abs(n - 0.5) < 0.014) px(ctx, gx, gy, p.veioPiso);
      else if (hash2(gx + 41, gy + 17) > 0.975) px(ctx, gx, gy, p.pisoClaro);
    }
  }
  rect(ctx, x0, y0, 16, 1, p.rejunte);
  rect(ctx, x0, y0, 1, 16, p.rejunte);
  rect(ctx, x0 + 1, y0 + 1, 15, 1, p.pisoClaro);
  rect(ctx, x0 + 1, y0 + 1, 1, 15, p.pisoClaro);
  // brilho de piso polido em algumas peças
  if (hash2(tx * 13 + 5, ty * 7 + 1) > 0.5) {
    px(ctx, x0 + 5, y0 + 4, '#ffffff');
    px(ctx, x0 + 4, y0 + 5, '#ffffff');
    px(ctx, x0 + 6, y0 + 4, p.pisoClaro);
  }
  // cabochões: cada peça pinta o seu quarto dos quatro losangos dos cantos
  [[0, 0], [16, 0], [0, 16], [16, 16]].forEach(([cx, cy]) => {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const d = Math.abs(dx) + Math.abs(dy);
        const x = cx + dx;
        const y = cy + dy;
        if (d > 2 || x < 0 || y < 0 || x > 15 || y > 15) continue;
        px(ctx, x0 + x, y0 + y, d === 2 && (dx < 0 || dy < 0) ? p.cabochaoClaro : p.cabochao);
      }
    }
  });
}

// cimento liso da escadaria, com as juntas de dilatação a cada duas lajotas
function pintarPisoEscada(ctx, x0, y0, tx, ty) {
  rect(ctx, x0, y0, 16, 16, '#a4a4ae');
  salpicar(ctx, x0, y0, 61, '#b8b8c2', '#8c8c98', 0.9, 0.1);
  if (tx % 2 === 0) {
    rect(ctx, x0, y0, 1, 16, '#787884');
    rect(ctx, x0 + 1, y0, 1, 16, '#bcbcc6');
  }
  if (ty % 2 === 0) {
    rect(ctx, x0, y0, 16, 1, '#787884');
    rect(ctx, x0, y0 + 1, 16, 1, '#bcbcc6');
  }
}

const TILESET_PREDIO = {
  m: pintarPisoPredio,
  c: pintarPisoEscada,
};

// ---------- letreiros ----------

// texto na fonte do jogo, ampliado (escala inteira, sem suavizar) e centrado em cx
function pintarLetreiro(ctx, texto, cx, y, escala, cor, sombra) {
  const w = FONTE.medir(texto);
  const x = cx - Math.floor((w * escala) / 2);
  const suave = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = false;
  [[sombra, 1], [cor, 0]].forEach(([tinta, desvio]) => {
    if (!tinta) return;
    const letras = makeCanvas(w, 5, (c) => FONTE.escrever(c, texto, 0, -3, tinta, { sombra: null }));
    ctx.drawImage(letras, x + desvio, y + desvio, w * escala, 5 * escala);
  });
  ctx.imageSmoothingEnabled = suave;
}

// ---------- hall dos andares ----------

// fachada da parede de cima: sanca branca, parede azul-clara com florzinhas miúdas, friso
// de latão, lambri de mármore em almofadas e rodapé de granito
function pintarFachadaPredio(ctx, x, w) {
  const p = PREDIO;
  const K = PAL.contorno;
  const y0 = p.tampa;
  rect(ctx, x, y0, w, 1, K);
  rect(ctx, x, y0 + 1, w, 2, p.sanca);
  rect(ctx, x, y0 + 3, w, 1, p.sancaEsc);
  rect(ctx, x, y0 + 4, w, 14, p.reboco);
  rect(ctx, x, y0 + 4, w, 1, p.rebocoEsc);
  rect(ctx, x, y0 + 21, w, 9, p.marmore);
  for (let xx = 0; xx < w; xx++) {
    const gx = x + xx;
    for (let yy = 6; yy < 17; yy++) {
      const flor = (gx % 8 === 3 && yy % 6 === 1) || (gx % 8 === 7 && yy % 6 === 4);
      if (flor) {
        px(ctx, gx, y0 + yy, p.rebocoClaro);
        px(ctx, gx, y0 + yy + 1, p.rebocoEsc);
      }
    }
    // veios do mármore e as almofadas do lambri
    for (let yy = 22; yy < 29; yy++) {
      const n = valueNoise(gx * 0.2 + yy * 0.3, yy * 0.5 + 7);
      if (Math.abs(n - 0.5) < 0.03) px(ctx, gx, y0 + yy, p.veio);
    }
    const t = (gx - p.lado) % 24;
    if (t === 0) rect(ctx, gx, y0 + 22, 1, 8, p.marmoreEsc);
    else if (t === 1) rect(ctx, gx, y0 + 22, 1, 8, p.marmoreClaro);
  }
  // friso de latão
  rect(ctx, x, y0 + 18, w, 1, p.ouroClaro);
  rect(ctx, x, y0 + 19, w, 1, p.ouro);
  rect(ctx, x, y0 + 20, w, 1, p.ouroEsc);
  rect(ctx, x, y0 + 21, w, 1, p.marmoreClaro);
  rect(ctx, x, y0 + 29, w, 1, p.marmoreEsc);
  rect(ctx, x, y0 + 30, w, 1, p.rodape);
  rect(ctx, x, y0 + 31, w, 1, K);
}

// porta de apartamento (fechada): moldura branca, folha de mogno com duas almofadas,
// olho mágico, maçaneta e a plaquinha de latão com o número; no chão, o capacho
function pintarPortaApto(ctx, cx, numero) {
  const p = PREDIO;
  const K = PAL.contorno;
  const topo = p.paredeTopo - PORTA_H - 2;
  const alt = p.paredeTopo - topo;
  // batente branco em volta do vão (a folha tem PORTA_W x PORTA_H e fica por cima)
  rect(ctx, cx - 9, topo, 18, alt, K);
  rect(ctx, cx - 8, topo + 1, 16, alt - 1, p.sanca);
  rect(ctx, cx + 7, topo + 1, 1, alt - 1, p.sancaEsc);
  rect(ctx, cx - 7, topo + 1, 14, alt - 1, K);
  rect(ctx, cx - 6, topo + 2, PORTA_W, PORTA_H, PORTA_ESCURO);
  // plaquinha de latão com o número, em cima do batente
  const w = FONTE.medir(numero) + 4;
  const px0 = cx - Math.floor(w / 2);
  rect(ctx, px0 - 1, topo - 7, w + 2, 9, K);
  rect(ctx, px0, topo - 6, w, 7, p.ouro);
  rect(ctx, px0, topo - 6, w, 1, p.ouroClaro);
  rect(ctx, px0, topo, w, 1, p.ouroEsc);
  FONTE.escrever(ctx, numero, px0 + 2, topo - 8, '#3a2408', { sombra: null });
  // capacho
  rect(ctx, cx - 9, p.paredeTopo + 2, 18, 7, K);
  rect(ctx, cx - 8, p.paredeTopo + 3, 16, 5, '#7a5030');
  for (let xx = cx - 7; xx < cx + 8; xx += 2) rect(ctx, xx, p.paredeTopo + 4, 1, 3, '#9a6c44');
  rect(ctx, cx - 8, p.paredeTopo + 3, 16, 1, '#5a3820');
}

// a porta de um apartamento deixada aberta: a claridade de dentro no vão e a folha de mogno
// recolhida contra o batente esquerdo, vista de viés
function pintarPortaAberta(ctx, cx) {
  const p = PREDIO;
  const K = PAL.contorno;
  const topo = p.paredeTopo - PORTA_H;
  const x = cx - PORTA_W / 2;
  // o lado de dentro: a parede clara, o lambri e o assoalho
  rect(ctx, x, topo, PORTA_W, PORTA_H, '#f8ecc4');
  rect(ctx, x, topo, PORTA_W, 3, '#d4bc88');
  rect(ctx, x, topo + 11, PORTA_W, 4, '#e0b47c');
  rect(ctx, x, topo + 15, PORTA_W, PORTA_H - 15, '#d8a868');
  rect(ctx, x, topo + 15, PORTA_W, 1, '#8c6034');
  // a folha aberta para dentro
  for (let i = 0; i < 4; i++) {
    rect(ctx, x + i, topo + i, 1, PORTA_H - i * 2, i === 3 ? K : i ? '#7c4428' : '#b06a40');
  }
  px(ctx, x + 2, topo + 12, '#f8d030');
  // a luz que escapa para o capacho
  ctx.globalAlpha = 0.45;
  rect(ctx, x - 1, p.paredeTopo, PORTA_W + 2, 2, '#fff4c0');
  rect(ctx, x - 2, p.paredeTopo + 2, PORTA_W + 4, 7, '#fff4c0');
  ctx.globalAlpha = 1;
}

// ---------- elevador ----------
// A parte fixa (moldura, cabine vista pelo vão, soleira e botoeira) é pintada no cenário;
// as folhas da porta, que deslizam, e o visor, que mostra onde a cabine está, são
// desenhados a cada quadro por cima (desenharElevador).

const ELEVADOR_PREDIO = {
  topo: PREDIO.tampa + 1, // onde começa a moldura
  portaY: PREDIO.tampa + 13, // onde começam as folhas
  folhaW: 16,
};

function pintarElevador(ctx, cx, comEnergia) {
  const p = PREDIO;
  const e = ELEVADOR_PREDIO;
  const K = PAL.contorno;
  const base = p.paredeTopo;
  // moldura
  rect(ctx, cx - 21, e.topo, 43, base - e.topo, K);
  rect(ctx, cx - 20, e.topo + 1, 41, base - e.topo - 1, p.aco);
  rect(ctx, cx - 20, e.topo + 1, 1, base - e.topo - 1, p.acoClaro);
  rect(ctx, cx + 20, e.topo + 1, 1, base - e.topo - 1, p.acoEsc);
  rect(ctx, cx - 17, e.portaY - 1, 35, base - e.portaY + 1, K);
  // a cabine, vista pelo vão: luz no teto, fundo de aço com corrimão, laterais e o piso
  const x = cx - 16;
  const w = 33;
  const h = base - e.portaY - 1;
  rect(ctx, x, e.portaY, w, h, comEnergia ? '#98a0b0' : '#4c5260');
  if (comEnergia) {
    rect(ctx, x, e.portaY, w, 2, '#fff8d0');
    rect(ctx, x, e.portaY + 2, w, 1, '#d8dce8');
    for (let xx = x + 5; xx < x + w - 3; xx += 6) rect(ctx, xx, e.portaY + 3, 1, 9, '#848c9c');
    // corrimão
    rect(ctx, x + 3, e.portaY + 8, w - 6, 1, p.acoClaro);
    rect(ctx, x + 3, e.portaY + 9, w - 6, 1, p.acoSombra);
  }
  // laterais na sombra e o painel de botões na da direita
  rect(ctx, x, e.portaY, 3, h, comEnergia ? '#687084' : '#343844');
  rect(ctx, x + w - 3, e.portaY, 3, h, comEnergia ? '#687084' : '#343844');
  if (comEnergia) {
    px(ctx, x + w - 2, e.portaY + 5, '#f8d030');
    px(ctx, x + w - 2, e.portaY + 7, '#40d858');
  }
  // piso da cabine
  rect(ctx, x, base - 6, w, 5, comEnergia ? '#5c4a54' : '#2c242c');
  rect(ctx, x, base - 6, w, 1, comEnergia ? '#443640' : '#201a20');
  if (comEnergia) for (let xx = x + 1; xx < x + w; xx += 4) px(ctx, xx, base - 3, '#74606c');
  // soleira ranhurada
  rect(ctx, cx - 16, base - 1, 33, 1, p.acoSombra);
  for (let xx = cx - 16; xx < cx + 17; xx += 2) px(ctx, xx, base - 1, p.acoClaro);
  rect(ctx, cx - 16, base, 33, 1, p.soleira);
  // botoeira de chamada (as setinhas só acendem com energia)
  const bx = cx + 25;
  const by = e.topo + 13;
  rect(ctx, bx, by, 7, 13, K);
  rect(ctx, bx + 1, by + 1, 5, 11, p.aco);
  rect(ctx, bx + 1, by + 1, 5, 1, p.acoClaro);
  const seta = comEnergia ? '#f8d030' : p.acoSombra;
  px(ctx, bx + 3, by + 3, seta);
  rect(ctx, bx + 2, by + 4, 3, 1, seta);
  rect(ctx, bx + 2, by + 7, 3, 1, seta);
  px(ctx, bx + 3, by + 8, seta);
  rect(ctx, bx + 1, by + 13, 6, 1, 'rgba(16,16,40,0.25)');
}

// a testeira (a faixa da moldura em cima da porta, com a caixa do visor) e uma folha da
// porta, de aço escovado: prontas, para desenhar a cada quadro
const SPRITES_ELEVADOR = (function () {
  const p = PREDIO;
  const e = ELEVADOR_PREDIO;
  const K = PAL.contorno;
  const alturaTesteira = e.portaY - 1 - e.topo;
  const alturaFolha = p.paredeTopo - e.portaY - 1;
  return {
    testeira: makeCanvas(43, alturaTesteira, (ctx) => {
      rect(ctx, 0, 0, 43, alturaTesteira, K);
      rect(ctx, 1, 1, 41, alturaTesteira - 1, p.aco);
      rect(ctx, 1, 1, 41, 1, p.acoClaro);
      rect(ctx, 1, 1, 1, alturaTesteira - 1, p.acoClaro);
      rect(ctx, 41, 1, 1, alturaTesteira - 1, p.acoEsc);
      rect(ctx, 12, 2, 19, 9, K);
      rect(ctx, 13, 3, 17, 7, '#240c08');
    }),
    folha: makeCanvas(e.folhaW, alturaFolha, (ctx) => {
      rect(ctx, 0, 0, 16, alturaFolha, p.aco);
      rect(ctx, 0, 0, 1, alturaFolha, p.acoClaro);
      rect(ctx, 1, 0, 2, alturaFolha, '#d0d6e0');
      rect(ctx, 13, 0, 3, alturaFolha, p.acoEsc);
      // escovado do aço e um reflexo atravessado
      for (let xx = 4; xx < 13; xx += 3) rect(ctx, xx, 0, 1, alturaFolha, '#aab2c0');
      for (let i = 0; i < 6; i++) {
        px(ctx, 9 - i, 3 + i, p.acoClaro);
        px(ctx, 11 - i, 5 + i, '#d0d6e0');
      }
      rect(ctx, 0, 0, 16, 1, p.acoSombra);
    }),
  };
}());

// A porta e o visor do elevador, como estão agora.
// visor: o texto do andar em que a cabine está ('' = apagado, sem energia); sentido: -1
// (descendo), 0 (parada) ou 1 (subindo); abertura: de 0 (fechada) a 1 (toda aberta)
function desenharElevador(ctx, cx, { visor, sentido, abertura, estrago = 0, tremor = 0 }) {
  const e = ELEVADOR_PREDIO;
  const s = SPRITES_ELEVADOR;
  // as folhas correm para dentro da parede, uma para cada lado
  const some = Math.round(e.folhaW * abertura);
  const sobra = e.folhaW - some;
  // machadadas: a porta treme e vai amassando, até as folhas se arrancarem
  const bate = tremor > 0 ? (Math.floor(tremor * 40) % 2 ? 1 : -1) : 0;
  if (estrago >= ELEVADOR_GOLPES) {
    pintarRestosDoElevador(ctx, cx);
  } else if (sobra > 0) {
    const h = s.folha.height;
    ctx.drawImage(s.folha, some, 0, sobra, h, cx - 16 + bate, e.portaY, sobra, h);
    ctx.drawImage(s.folha, 0, 0, sobra, h, cx + 1 + some + bate, e.portaY, sobra, h);
    if (some === 0) rect(ctx, cx + bate, e.portaY, 1, h, PAL.contorno);
    if (estrago > 0) pintarAmassadosDoElevador(ctx, cx + bate, estrago);
  }
  // a testeira fica por cima da cabeça de quem está dentro da cabine
  ctx.drawImage(s.testeira, cx - 21, e.topo);
  if (!visor) return;
  const w = FONTE.medir(visor);
  FONTE.escrever(ctx, visor, cx + 3 - Math.floor(w / 2), e.topo + 1, '#ff9020', { sombra: null });
  // a setinha verde: para cima, para baixo ou, com a cabine parada, só um tracinho
  const verde = '#40d858';
  const sx = cx - 5;
  const sy = e.topo + 6;
  if (sentido === 0) {
    rect(ctx, sx - 1, sy, 3, 1, verde);
    return;
  }
  rect(ctx, sx - 2, sy + sentido, 5, 1, verde);
  rect(ctx, sx - 1, sy, 3, 1, verde);
  px(ctx, sx, sy - sentido, verde);
}

// placa do andar: azul-marinho com moldura dourada e o número bem grande
function pintarPlacaAndar(ctx, cx, y, andar) {
  const p = PREDIO;
  const w = Math.max(15, FONTE.medir(andar) * 2 + 7);
  const x = cx - Math.floor(w / 2);
  rect(ctx, x, y, w, 16, PAL.contorno);
  rect(ctx, x + 1, y + 1, w - 2, 14, p.ouro);
  rect(ctx, x + 1, y + 1, w - 2, 1, p.ouroClaro);
  rect(ctx, x + 1, y + 14, w - 2, 1, p.ouroEsc);
  rect(ctx, x + 2, y + 2, w - 4, 12, '#24346c');
  rect(ctx, x + 2, y + 2, w - 4, 1, '#16224c');
  pintarLetreiro(ctx, andar, cx + 1, y + 3, 2, '#f8f8f8');
  rect(ctx, x + 1, y + 16, w - 1, 1, 'rgba(16,16,40,0.25)');
}

// arandela de latão: acesa, com a claridade na parede, ou apagada (sem energia)
function pintarArandela(ctx, cx, y, acesa) {
  const p = PREDIO;
  if (acesa) {
    fillEllipse(ctx, cx, y + 3, 8, 6, 'rgba(255,244,180,0.20)');
    fillEllipse(ctx, cx, y + 3, 5, 4, 'rgba(255,250,214,0.30)');
  }
  ctx.drawImage(makeSprite([
    '.KKK.',
    'KwwwK',
    'KwyyK',
    'KyyyK',
    '.KyK.',
    'KGgGK',
    '.KgK.',
    '..K..',
  ], {
    K: PAL.contorno, w: acesa ? '#fffce0' : '#b0b4c0', y: acesa ? '#ffe890' : '#8a8e9c', G: p.ouro, g: p.ouroEsc,
  }), cx - 2, y);
}

// padrão de luz: a caixa de metal do quadro de energia, com o raio amarelo na tampa, a
// fechadura e o eletroduto que sobe até o teto
function pintarQuadroEnergia(ctx, x, y) {
  const p = PREDIO;
  const K = PAL.contorno;
  rect(ctx, x + 5, p.tampa + 1, 3, y - p.tampa, K);
  rect(ctx, x + 6, p.tampa + 1, 1, y - p.tampa, p.aco);
  ctx.drawImage(makeSprite([
    '.KKKKKKKKKKK.',
    'KLLLLLLLLLLLK',
    'KLGGGGGGGGGDK',
    'KLGGGGGKKKGDK',
    'KLGGGGKYYKGDK',
    'KLGGGKYYKGGDK',
    'KLGGKYYKKKGDK',
    'KLGKYYYYYKGDK',
    'KLGKKKYYKGGDK',
    'KLGGKYYKGGGDK',
    'KLGGKYKGGGGDK',
    'KLGGKKGGGGGDK',
    'KLGGGGGGGkGDK',
    'KLGGGGGGGGGDK',
    'KDDDDDDDDDDDK',
    '.KKKKKKKKKKK.',
  ], { K, L: '#c8ced8', G: '#8890a0', D: '#5c6474', Y: '#f8d030', k: '#283040' }), x, y);
  rect(ctx, x + 1, y + 16, 12, 1, 'rgba(16,16,40,0.25)');
}

// Marcadores de rota de fuga no chão: setas fotoluminescentes (brilham no escuro), que
// apontam sempre no sentido de fuga do prédio. dir: 'right', 'left', 'up' ou 'down';
// (x, y) é o canto de cima da seta, de 7x7
const SETAS_ROTA = (function () {
  const cores = { K: '#3c6c1c', G: '#c0f060', g: '#88c838' };
  const direita = [
    '...K...',
    '...KK..',
    'KKKKGK.',
    'KGGGGGK',
    'KKKKgK.',
    '...KK..',
    '...K...',
  ];
  // a de cima é a da direita em pé: troca linhas por colunas, com a ponta para o alto
  const cima = direita.map((_, y) => direita.map((linha) => linha[6 - y]).join(''));
  const espelhar = (linhas) => linhas.map((linha) => linha.split('').reverse().join(''));
  return {
    right: makeSprite(direita, cores),
    left: makeSprite(espelhar(direita), cores),
    up: makeSprite(cima, cores),
    down: makeSprite(cima.slice().reverse(), cores),
  };
}());

function pintarSetasRota(ctx, setas) {
  setas.forEach((s) => ctx.drawImage(SETAS_ROTA[s.dir], s.x, s.y));
}

// no escuro, cada seta aparece como uma manchinha de claridade (para as "luzes" do mapa)
function luzesDasSetas(setas) {
  return setas.map((s) => ({ x: s.x + 3.5, y: s.y + 3.5, rx: 7, ry: 7, forca: 0.8 }));
}

// luz de emergência: o bloco autônomo na parede, com um farolete de cada lado. Com
// energia fica só de prontidão (luzinha verde); sem energia, acende os dois faroletes
function pintarLuzEmergencia(ctx, x, y, acesa) {
  if (acesa) {
    [x + 2, x + 16].forEach((cx) => {
      fillEllipse(ctx, cx, y + 2, 7, 6, 'rgba(255,248,200,0.22)');
      fillEllipse(ctx, cx, y + 2, 4, 4, 'rgba(255,252,224,0.34)');
    });
  }
  ctx.drawImage(makeSprite([
    '.KKK.........KKK.',
    'KlllKKKKKKKKKlllK',
    'KlLlKWWWWWWWKlLlK',
    'KlllKWwwwwrWKlllK',
    '.KKKKWWWWWWWKKKK.',
    '....KKKKKKKKK....',
  ], {
    K: PAL.contorno, W: '#e8e8ee', w: '#c0c0cc',
    l: acesa ? '#fff4b0' : '#8890a0', L: acesa ? '#ffffff' : '#b8c0cc', r: acesa ? '#f04030' : '#40d858',
  }), x, y);
  rect(ctx, x + 5, y + 6, 9, 1, 'rgba(16,16,40,0.25)');
}

// plaquinha verde que aponta a escada: os degraus e a seta para o lado da porta
function pintarPlacaEscada(ctx, x, y) {
  ctx.drawImage(makeSprite([
    'KKKKKKKKKKKKKKKKK',
    'KGGGGGGGGGGGGGGGK',
    'KGGGGGGWWGGGGGGGK',
    'KGGGGWWWWGGGWGGGK',
    'KGGWWWWWWGGGWWGGK',
    'KGWWWWWWWGWWWWWGK',
    'KGWWWWWWWGGGWWGGK',
    'KGWWWWWWWGGGWGGGK',
    'KgggggggggggggggK',
    'KKKKKKKKKKKKKKKKK',
  ], { K: PAL.contorno, G: '#289048', g: '#1a6030', W: '#f8f8f8' }), x, y);
  rect(ctx, x + 1, y + 10, 16, 1, 'rgba(16,16,40,0.25)');
}

// tapete do hall: azul-marinho, com friso dourado e losangos
function pintarTapeteHall(ctx, x, y, w, h) {
  const p = PREDIO;
  rect(ctx, x, y, w, h, '#101838');
  rect(ctx, x + 1, y + 1, w - 2, h - 2, '#1c2c5c');
  rect(ctx, x + 3, y + 3, w - 6, h - 6, p.ouro);
  rect(ctx, x + 4, y + 4, w - 8, h - 8, '#2c4488');
  for (let yy = y + 5; yy < y + h - 5; yy++) {
    for (let xx = x + 5; xx < x + w - 5; xx++) {
      const d = Math.abs(((xx - x) % 16) - 8) + Math.abs(((yy - y) % 16) - 8);
      if (d === 6) px(ctx, xx, yy, '#243a78');
      else if (d === 0) px(ctx, xx, yy, p.ouro);
      else if (d === 1) px(ctx, xx, yy, '#4868b8');
    }
  }
  // franjas nas pontas
  for (let yy = y + 1; yy < y + h - 1; yy += 2) {
    px(ctx, x - 1, yy, '#e8d8b0');
    px(ctx, x + w, yy, '#e8d8b0');
  }
  rect(ctx, x + 1, y + h - 1, w - 2, 1, '#080c20');
}

// O hall de um andar. Na parede de cima, as portas dos dois apartamentos (a oeste e a
// leste) e, entre elas, o elevador; na parede da direita, a porta da escada.
// andar: o que vai no visor e na placa ("T", "1", "2"...); apartamentos: os dois números
// portas: { direita: { y, h }, baixo?: { x, w } } — "baixo" é a porta de vidro da rua (térreo)
// setas: os marcadores de rota de fuga no chão; semEnergia: arandela apagada;
// elevadorParado: cabine e botoeira apagadas (só quando falta a energia geral do prédio)
function pintarAndarPredio(ctx, { andar, apartamentos, portas, setas, semEnergia, elevadorParado }) {
  const p = PREDIO;
  pintarFachadaPredio(ctx, p.lado, WORLD_W - p.lado * 2);
  rect(ctx, p.lado, p.paredeTopo, WORLD_W - p.lado * 2, 2, 'rgba(16,16,40,0.18)');
  pintarTampa(ctx, 0, 0, WORLD_W, p.tampa, p);
  pintarLateral(ctx, 'esquerda', null, p);
  pintarLateral(ctx, 'direita', portas.direita, p);
  rect(ctx, p.lado, p.paredeTopo, 2, p.base - p.paredeTopo, 'rgba(16,16,40,0.14)');
  pintarParedeBaixo(ctx, portas.baixo || { x: WORLD_W, w: 0 }, p);
  if (portas.baixo) pintarPortaVidro(ctx, portas.baixo);
  pintarSetasRota(ctx, setas);

  // o canto de cima à esquerda fica livre: é onde aparece o medidor do extintor
  pintarPortaApto(ctx, HALL_PREDIO.portaOeste, apartamentos[0]);
  pintarPlacaAndar(ctx, 94, 11, andar);
  pintarElevador(ctx, HALL_PREDIO.elevador, !elevadorParado);
  pintarPortaApto(ctx, HALL_PREDIO.portaLeste, apartamentos[1]);
  pintarArandela(ctx, 166, 14, !semEnergia);
  pintarQuadroEnergia(ctx, HALL_PREDIO.quadro.x, HALL_PREDIO.quadro.y);
  pintarPlacaEscada(ctx, 215, 13);
}

// onde ficam (o meio de) as portas e o elevador na parede de cima do hall, e o canto de
// cima do padrão de luz
const HALL_PREDIO = { portaOeste: 68, elevador: 128, portaLeste: 186, quadro: { x: 199, y: 12 } };

// ---------- escadaria ----------

// fachada da parede de cima: pintura cinza-clara, filete amarelo e barra azulada
function pintarFachadaEscada(ctx, x, w) {
  const e = ESCADARIA;
  const K = PAL.contorno;
  const y0 = e.tampa;
  rect(ctx, x, y0, w, 1, K);
  rect(ctx, x, y0 + 1, w, 18, e.reboco);
  rect(ctx, x, y0 + 21, w, 9, e.barra);
  for (let xx = 0; xx < w; xx++) {
    for (let yy = 1; yy < 30; yy++) {
      const n = hash2(x + xx + 5, y0 + yy + 91);
      if (yy < 19 && n > 0.95) px(ctx, x + xx, y0 + yy, e.rebocoClaro);
      else if (yy < 19 && n < 0.04) px(ctx, x + xx, y0 + yy, e.rebocoEsc);
      else if (yy > 21 && n < 0.05) px(ctx, x + xx, y0 + yy, e.barraEsc);
    }
  }
  rect(ctx, x, y0 + 1, w, 2, e.rebocoEsc);
  rect(ctx, x, y0 + 19, w, 1, '#f0c828');
  rect(ctx, x, y0 + 20, w, 1, '#a88010');
  rect(ctx, x, y0 + 21, w, 1, e.barraClara);
  rect(ctx, x, y0 + 29, w, 1, e.barraEsc);
  rect(ctx, x, y0 + 30, w, 1, e.rodape);
  rect(ctx, x, y0 + 31, w, 1, K);
}

// Um lance de escada, que começa no piso (em "pe") e some parede adentro, no alto da tela.
// Subindo, cada degrau mostra o espelho (a frente, escura) embaixo do piso; descendo, só
// se veem os pisos, cada vez mais no escuro. Dos dois lados, a mureta com o corrimão.
function pintarLanceEscada(ctx, lance, sobe) {
  const e = ESCADARIA;
  const K = PAL.contorno;
  const { x, w } = lance;
  const DEGRAU = 6;
  for (let i = 0, y = e.pe - DEGRAU; y > -DEGRAU; i++, y -= DEGRAU) {
    if (sobe) {
      rect(ctx, x, y, w, 3, '#c4c4cc');
      rect(ctx, x, y + 3, w, 1, '#ececf2');
      rect(ctx, x, y + 4, w, 1, '#74748a');
      rect(ctx, x, y + 5, w, 1, '#56566a');
      for (let xx = x + 2; xx < x + w - 1; xx += 3) px(ctx, xx, y + 1, '#a8a8b4');
    } else {
      const v = Math.max(28, 188 - i * 15);
      rect(ctx, x, y, w, DEGRAU, `rgb(${v},${v},${v + 10})`);
      rect(ctx, x, y, w, 1, `rgb(${v + 28},${v + 28},${v + 38})`);
      rect(ctx, x, y + 5, w, 1, `rgb(${v - 24},${v - 24},${v - 10})`);
    }
  }
  // parede adentro, o lance vai ficando na sombra
  ['rgba(16,16,32,0.12)', 'rgba(16,16,32,0.26)', 'rgba(16,16,32,0.40)', 'rgba(16,16,32,0.54)', 'rgba(16,16,32,0.68)']
    .forEach((tom, i) => rect(ctx, x, e.paredeTopo - 8 - i * 8, w, 8, tom));
  rect(ctx, x, 0, 2, e.paredeTopo, 'rgba(16,16,32,0.30)');
  rect(ctx, x + w - 2, 0, 2, e.paredeTopo, 'rgba(16,16,32,0.30)');
  // muretas, com o corrimão amarelo por cima
  [x - 4, x + w].forEach((mx) => {
    rect(ctx, mx, 0, 4, e.pe + 5, K);
    rect(ctx, mx + 1, 0, 2, e.pe + 1, '#c8c8d2');
    rect(ctx, mx + 1, 0, 1, e.pe + 1, '#e4e4ec');
    rect(ctx, mx + 1, e.paredeTopo - 12, 1, e.pe - e.paredeTopo + 12, '#f8d840');
    rect(ctx, mx + 2, e.paredeTopo - 12, 1, e.pe - e.paredeTopo + 12, '#b08810');
    rect(ctx, mx + 1, e.pe + 1, 2, 3, '#8a8a98');
    rect(ctx, mx + 4, e.paredeTopo, 1, e.pe - e.paredeTopo + 4, 'rgba(16,16,40,0.22)');
  });
  // faixa de alerta no pé do lance
  rect(ctx, x, e.pe, w, 1, '#787884');
  for (let xx = x + 1; xx < x + w - 1; xx += 3) {
    rect(ctx, xx, e.pe + 2, 2, 2, '#f0c828');
    px(ctx, xx + 1, e.pe + 3, '#a88010');
  }
}

// plaquinha ao lado de cada lance: "SOBE" (verde) ou "DESCE" (azul)
function pintarPlacaLance(ctx, cx, y, texto, cor, corEsc) {
  const w = FONTE.medir(texto) + 6;
  const x = cx - Math.floor(w / 2);
  rect(ctx, x, y, w, 11, PAL.contorno);
  rect(ctx, x + 1, y + 1, w - 2, 9, cor);
  rect(ctx, x + 1, y + 9, w - 2, 1, corEsc);
  FONTE.escrever(ctx, texto, x + 3, y, '#f8f8f8', { sombra: corEsc });
  rect(ctx, x + 1, y + 11, w - 1, 1, 'rgba(16,16,40,0.25)');
}

// A escadaria de um andar: os lances na parede de cima (o que sobe, à esquerda; o que
// desce, à direita), o número do andar pintado bem grande entre eles e, na parede da
// esquerda, a porta que dá no hall daquele andar.
// lances: { sobe: bool, desce: bool } — o térreo não desce e o último andar não sobe
// setas: os marcadores de rota de fuga no chão; semEnergia: a luz de emergência acende
function pintarEscadaria(ctx, { andar, lances, portas, setas, semEnergia }) {
  const e = ESCADARIA;
  pintarFachadaEscada(ctx, e.lado, WORLD_W - e.lado * 2);
  rect(ctx, e.lado, e.paredeTopo, WORLD_W - e.lado * 2, 2, 'rgba(16,16,40,0.20)');
  pintarTampa(ctx, 0, 0, WORLD_W, e.tampa, e);
  pintarLateral(ctx, 'esquerda', portas.esquerda, e);
  pintarLateral(ctx, 'direita', null, e);
  rect(ctx, e.lado, e.paredeTopo, 2, e.base - e.paredeTopo, 'rgba(16,16,40,0.14)');
  pintarParedeBaixo(ctx, { x: WORLD_W, w: 0 }, e);
  pintarSetasRota(ctx, setas);
  pintarLuzEmergencia(ctx, e.emergencia.x, e.emergencia.y, semEnergia);

  if (lances.sobe) {
    pintarLanceEscada(ctx, e.lances.sobe, true);
    pintarPlacaLance(ctx, 74, 21, 'SOBE', '#289048', '#1a6030');
  }
  if (lances.desce) {
    pintarLanceEscada(ctx, e.lances.desce, false);
    pintarPlacaLance(ctx, 228, 21, 'DESCE', '#3060b8', '#1c3c80');
  }
  // o número do andar, bem grande, numa placa vermelha entre os dois lances
  const w = FONTE.medir(andar) * 3 + 8;
  const x = 152 - Math.floor(w / 2);
  rect(ctx, x, 10, w, 21, PAL.contorno);
  rect(ctx, x + 1, 11, w - 2, 19, '#c83028');
  rect(ctx, x + 1, 11, w - 2, 1, '#e85848');
  rect(ctx, x + 1, 29, w - 2, 1, '#8c1c18');
  pintarLetreiro(ctx, andar, 152, 13, 3, '#f8f8f8');
  rect(ctx, x + 1, 31, w - 1, 1, 'rgba(16,16,40,0.25)');
}

// ---------- elevador a machadadas (fase 2 - A) ----------
// A porta de aço aguenta dois golpes de machado, amassando; no terceiro, as folhas se
// arrancam dos trilhos e só sobram uns restos retorcidos, com o poço escuro atrás.

const ELEVADOR_GOLPES = 3;
const ELEVADOR_POCO = '#0c0a12';

function pintarAmassadosDoElevador(ctx, cx, estrago) {
  const p = PREDIO;
  const K = PAL.contorno;
  const y = ELEVADOR_PREDIO.portaY;
  // 1º golpe: um amassado fundo na folha da esquerda, com o aço torcido em volta, e riscos
  rect(ctx, cx - 11, y + 5, 6, 4, p.acoSombra);
  rect(ctx, cx - 10, y + 6, 4, 2, K);
  rect(ctx, cx - 12, y + 4, 8, 1, p.acoClaro);
  px(ctx, cx - 5, y + 6, p.acoClaro);
  px(ctx, cx - 12, y + 7, p.acoEsc);
  for (let i = 0; i < 4; i++) px(ctx, cx - 9 + i, y + 11 + i, p.acoEsc);
  px(ctx, cx - 4, y + 14, p.acoSombra);
  if (estrago < 2) return;
  // 2º golpe: a junta das folhas arrebenta numa fresta escura em zigue-zague, a folha da
  // direita entorta no canto e o aço racha de cima a baixo
  const zig = [0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, -1, 0, 1, 1, 0, -1, -1];
  zig.forEach((o, i) => {
    rect(ctx, cx + o - 1, y + i, 2, 1, ELEVADOR_POCO);
    px(ctx, cx + o - 2, y + i, K);
    px(ctx, cx + o + 1, y + i, K);
  });
  rect(ctx, cx + 7, y, 8, 3, K);
  rect(ctx, cx + 8, y, 6, 2, p.acoClaro);
  rect(ctx, cx + 11, y + 2, 3, 3, p.acoSombra);
  rect(ctx, cx + 7, y + 7, 6, 4, p.acoSombra);
  rect(ctx, cx + 8, y + 8, 4, 2, K);
  px(ctx, cx + 13, y + 7, p.acoClaro);
  [[7, 12], [8, 13], [8, 14], [9, 15], [9, 16]].forEach(([ox, oy]) => px(ctx, cx + ox, y + oy, K));
}

// só uns restos das folhas, presos nos trilhos dos dois lados, com a borda serrilhada
function pintarRestosDoElevador(ctx, cx) {
  const s = SPRITES_ELEVADOR;
  const K = PAL.contorno;
  const y = ELEVADOR_PREDIO.portaY;
  const esquerda = [3, 3, 2, 3, 3, 2, 1, 2, 3, 3, 2, 2, 3, 1, 2, 3, 3, 2];
  const direita = [2, 3, 3, 1, 2, 3, 2, 2, 3, 1, 2, 3, 3, 2, 2, 1, 3, 3];
  esquerda.forEach((w, i) => {
    ctx.drawImage(s.folha, 0, i, w, 1, cx - 16, y + i, w, 1);
    px(ctx, cx - 16 + w, y + i, K);
  });
  direita.forEach((w, i) => {
    ctx.drawImage(s.folha, 16 - w, i, w, 1, cx + 17 - w, y + i, w, 1);
    px(ctx, cx + 16 - w, y + i, K);
  });
  // uma lasca de aço torcida, pendurada na ponta de cima da esquerda
  rect(ctx, cx - 13, y, 3, 1, PREDIO.acoClaro);
  px(ctx, cx - 11, y + 1, PREDIO.acoSombra);
}

// o poço escuro que aparece com a porta arrancada (pintado por baixo do herói)
function desenharPocoElevador(ctx, cx) {
  const e = ELEVADOR_PREDIO;
  const h = PREDIO.paredeTopo - e.portaY - 1;
  rect(ctx, cx - 16, e.portaY, 33, h, ELEVADOR_POCO);
  [cx - 7, cx + 7].forEach((x) => rect(ctx, x, e.portaY, 1, h, '#2c2a38'));
  rect(ctx, cx - 16, e.portaY, 33, 1, '#000000');
}
