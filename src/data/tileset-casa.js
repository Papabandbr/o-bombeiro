// Tileset da casa (ambiente interno, fase 1): assoalho de tábuas escuras, papel de
// parede desbotado e lambri velho. As cores são sombrias de propósito: a casa está às
// escuras depois da ventania. As medidas e os nomes das cores seguem os do QUARTEL, para
// aproveitar os mesmos pintores de parede (topo, laterais e parede de baixo).

const CASA = {
  tampa: 8,
  paredeTopo: 40,
  lado: 12,
  base: 180,

  piso: '#584234',
  pisoAlt: '#4e3a2e',
  pisoClaro: '#6a5242',
  pisoEsc: '#3c2c24',
  junta: '#2a1c18',

  // papel de parede
  reboco: '#5a6258',
  rebocoClaro: '#6a7266',
  rebocoEsc: '#464c46',
  rebocoSombra: '#3c423e',
  listra: '#4e5650',
  mancha: '#3e4440',

  madeira: '#4c3628',
  madeiraClara: '#644a38',
  madeiraEsc: '#30201a',
  rodape: '#20140f',

  tampaBase: '#2e2c3a',
  tampaClara: '#3e3c4c',
  tampaEsc: '#1c1a26',

  soleira: '#6c6c7c',
  soleiraEsc: '#44444e',

  // luz fria que entra de fora (pela porta arrombada, pelo rombo do telhado e pelas janelas)
  luzDeFora: '#c4d0e0',
  // tom que cobre tudo dentro da casa: a penumbra
  penumbra: '#b4b0cc',
};

// assoalho: quatro tábuas deitadas por lajota, com emendas desencontradas e veios
// (c: a paleta; a da casa da fase 1 ou a do apartamento padrão)
const criarPisoCasa = (c) => function pintarPisoCasa(ctx, x0, y0, tx, ty) {
  for (let r = 0; r < 4; r++) {
    const y = y0 + r * 4;
    const fila = ty * 4 + r;
    rect(ctx, x0, y, 16, 3, hash2(tx * 3 + r, ty * 7 + r * 5) > 0.5 ? c.piso : c.pisoAlt);
    rect(ctx, x0, y + 3, 16, 1, c.junta);
    for (let x = 0; x < 16; x++) {
      const n = valueNoise((x0 + x) * 0.3, fila * 3.1);
      if (n > 0.7) px(ctx, x0 + x, y + 1, c.pisoEsc);
      else if (n < 0.2) px(ctx, x0 + x, y, c.pisoClaro);
    }
    // emenda entre duas tábuas, com o preguinho
    if (hash2(tx * 5 + 2, fila * 3) > 0.45) {
      const jx = x0 + Math.floor(hash2(tx, fila) * 14) + 1;
      rect(ctx, jx, y, 1, 3, c.junta);
      px(ctx, jx + 1, y + 1, c.pisoEsc);
    }
  }
};

const TILESET_CASA = {
  t: criarPisoCasa(CASA),
};

// fachada da parede de cima: papel de parede listrado e manchado, friso, lambri e rodapé
function pintarFachadaCasa(ctx, x, w, c = CASA) {
  const K = PAL.contorno;
  const y0 = c.tampa;
  rect(ctx, x, y0, w, 1, K);
  rect(ctx, x, y0 + 1, w, 17, c.reboco);
  for (let xx = 0; xx < w; xx++) {
    const gx = x + xx;
    // listras do papel e um florzinha miúda entre elas
    if (gx % 8 === 2) rect(ctx, gx, y0 + 1, 1, 17, c.listra);
    if (gx % 8 === 6) {
      for (let yy = y0 + 4 + (Math.floor(gx / 8) % 2) * 3; yy < y0 + 17; yy += 6) px(ctx, gx, yy, c.rebocoClaro);
    }
    for (let yy = 1; yy < 18; yy++) {
      // manchas de umidade, que descem do teto
      const n = valueNoise(gx * 0.11 + 9, (y0 + yy) * 0.2);
      if (n > 0.66 + yy * 0.012) px(ctx, gx, y0 + yy, c.mancha);
      else if (hash2(gx, yy + 31) < 0.03) px(ctx, gx, y0 + yy, c.rebocoEsc);
    }
  }
  rect(ctx, x, y0 + 1, w, 2, c.rebocoEsc);
  // friso de madeira
  rect(ctx, x, y0 + 18, w, 1, c.madeiraClara);
  rect(ctx, x, y0 + 19, w, 1, c.madeira);
  rect(ctx, x, y0 + 20, w, 1, c.madeiraEsc);
  // lambri de tábuas em pé
  rect(ctx, x, y0 + 21, w, 9, c.madeira);
  for (let tx = x; tx < x + w; tx++) {
    const t = (tx - 4) % 8;
    if (t === 0) rect(ctx, tx, y0 + 21, 1, 9, c.madeiraEsc);
    else if (t === 1) rect(ctx, tx, y0 + 21, 1, 9, c.madeiraClara);
    else if (hash2(tx, 5) < 0.14) rect(ctx, tx, y0 + 23, 1, 5, c.madeiraEsc);
  }
  rect(ctx, x, y0 + 29, w, 1, c.madeiraEsc);
  rect(ctx, x, y0 + 30, w, 1, c.rodape);
  rect(ctx, x, y0 + 31, w, 1, K);
}

// porta da rua, na parede de baixo: a folha foi arrombada, só sobrou o vão. A claridade
// cinzenta de fora entra pelo chão, e ficaram umas lascas da porta espalhadas.
function pintarEntradaCasa(ctx, porta, c = CASA) {
  const K = PAL.contorno;
  const y = c.base;
  const h = WORLD_H - y;
  // a luz de fora se espalha pelo assoalho, mais fraca quanto mais longe
  ctx.fillStyle = c.luzDeFora;
  [[0, 30, 0.07], [2, 22, 0.08], [4, 14, 0.1], [5, 7, 0.12]].forEach(([dentro, alto, alfa]) => {
    ctx.globalAlpha = alfa;
    for (let i = 0; i < alto; i++) {
      // o facho abre para os lados conforme se afasta da porta
      const abre = Math.floor((i * 6) / alto);
      ctx.fillRect(porta.x + dentro - abre, y - 1 - i, porta.w - dentro * 2 + abre * 2, 1);
    }
  });
  ctx.globalAlpha = 1;
  // lá fora: a calçada sob o céu fechado (ou o que "porta.fora" disser, ex.: o hall do prédio)
  pintarDegrade(ctx, porta.x, y + 2, porta.w, h - 2, porta.fora || ['#7c7888', '#9a96a4', '#b0acb8']);
  // soleira
  rect(ctx, porta.x, y, porta.w, 1, c.soleiraEsc);
  rect(ctx, porta.x, y + 1, porta.w, 1, c.soleira);
  // batentes de madeira, vistos de cima, nas pontas da parede
  [porta.x - 4, porta.x + porta.w].forEach((bx, i) => {
    rect(ctx, bx, y, 4, h, K);
    rect(ctx, bx + 1, y + 1, 2, h - 1, c.madeira);
    rect(ctx, bx + (i ? 1 : 2), y + 1, 1, h - 1, c.madeiraClara);
  });
  // farpas que sobraram da folha, presas no batente das dobradiças
  [[0, 3], [1, 5], [0, 8]].forEach(([dx, dy]) => rect(ctx, porta.x + dx, y + dy, 2, 1, CAIXA_COR.medio));
  // lascas da porta que voaram para dentro
  const cores = [CAIXA_COR.medio, CAIXA_COR.escuro, CAIXA_COR.claro, CAIXA_COR.sombra];
  for (let i = 0; i < 16; i++) {
    const lx = porta.x - 4 + Math.floor(hash2(i * 7, 3) * (porta.w + 8));
    const ly = y - 3 - Math.floor(hash2(i * 5, 11) * hash2(i, 2) * 26);
    rect(ctx, lx, ly, hash2(i, 9) > 0.6 ? 3 : 2, 1, cores[i % cores.length]);
    if (i % 4 === 0) px(ctx, lx, ly + 1, K);
  }
}

// Realce da passagem entre os cômodos (vão na parede lateral): batentes de madeira mais
// clara, que avançam um pouco para dentro da sala, soleira polida e uma claridade fraca
// no assoalho em frente — sem isso o vão some no meio da parede escura.
function pintarPassagemCasa(ctx, lado, porta) {
  const c = CASA;
  const K = PAL.contorno;
  const esquerda = lado === 'esquerda';
  const x = esquerda ? 0 : WORLD_W - c.lado;
  const dentro = esquerda ? c.lado : x - 1; // primeira coluna do assoalho, rente à parede
  const sentido = esquerda ? 1 : -1;
  // claridade no assoalho, abrindo em leque a partir do vão
  ctx.fillStyle = c.luzDeFora;
  [[26, 0.05], [18, 0.06], [10, 0.08]].forEach(([fundo, alfa]) => {
    ctx.globalAlpha = alfa;
    for (let i = 0; i < fundo; i++) {
      const abre = Math.floor((i * 5) / fundo);
      ctx.fillRect(dentro + sentido * i, porta.y - abre, 1, porta.h + abre * 2);
    }
  });
  ctx.globalAlpha = 1;
  // batentes (em cima e embaixo do vão), 3px para dentro da sala
  const bx = esquerda ? x : x - 3;
  [porta.y - 5, porta.y + porta.h].forEach((by, i) => {
    rect(ctx, bx, by, c.lado + 3, 5, K);
    rect(ctx, bx + (esquerda ? 0 : 1), by + 1, c.lado + 2, 3, '#8a6a4c');
    rect(ctx, bx + (esquerda ? 0 : 1), by + (i ? 1 : 3), c.lado + 2, 1, '#b48e66');
    rect(ctx, bx + (esquerda ? 0 : 1), by + (i ? 3 : 1), c.lado + 2, 1, '#5e4634');
  });
  // soleira polida, rente à sala
  const sx = esquerda ? c.lado - 2 : x;
  rect(ctx, sx, porta.y, 2, porta.h, '#a8a8b8');
  rect(ctx, sx + (esquerda ? 1 : 0), porta.y, 1, porta.h, '#d0d0dc');
}

// portas: { baixo?: { x, w }, esquerda?: { y, h }, direita?: { y, h } }
// "baixo" é a porta da rua; as dos lados são vãos que levam ao cômodo vizinho.
// c: a paleta (a da casa da fase 1, sombria, ou outra, como a do apartamento padrão)
function pintarSalaCasa(ctx, portas, c = CASA) {
  pintarFachadaCasa(ctx, c.lado, WORLD_W - c.lado * 2, c);
  // sombra da parede de cima e das laterais no assoalho
  rect(ctx, c.lado, c.paredeTopo, WORLD_W - c.lado * 2, 3, 'rgba(8,8,20,0.30)');
  rect(ctx, c.lado, c.paredeTopo + 3, WORLD_W - c.lado * 2, 2, 'rgba(8,8,20,0.14)');
  pintarTampa(ctx, 0, 0, WORLD_W, c.tampa, c);
  pintarLateral(ctx, 'esquerda', portas.esquerda, c);
  pintarLateral(ctx, 'direita', portas.direita, c);
  rect(ctx, c.lado, c.paredeTopo, 3, c.base - c.paredeTopo, 'rgba(8,8,20,0.22)');
  rect(ctx, WORLD_W - c.lado - 2, c.paredeTopo, 2, c.base - c.paredeTopo, 'rgba(8,8,20,0.14)');
  pintarParedeBaixo(ctx, portas.baixo || { x: WORLD_W, w: 0 }, c);
  if (portas.baixo) pintarEntradaCasa(ctx, portas.baixo, c);
  if (portas.esquerda) pintarPassagemCasa(ctx, 'esquerda', portas.esquerda);
  if (portas.direita) pintarPassagemCasa(ctx, 'direita', portas.direita);
}

// Cantos mais escuros que o meio do cômodo: degraus de sombra em volta, à moda retrô
function pintarCantosEscuros(ctx) {
  const c = CASA;
  const x1 = c.lado;
  const x2 = WORLD_W - c.lado;
  const y1 = c.paredeTopo;
  const y2 = c.base;
  [[0, 0.1], [10, 0.08], [22, 0.06]].forEach(([d, alfa]) => {
    const cor = `rgba(8,6,20,${alfa})`;
    const lado = 34 - d;
    // quatro cantos, cortados em escadinha
    for (let i = 0; i < lado; i += 2) {
      const w = lado - i;
      rect(ctx, x1, y1 + i, w, 2, cor);
      rect(ctx, x2 - w, y1 + i, w, 2, cor);
      rect(ctx, x1, y2 - i - 2, w, 2, cor);
      rect(ctx, x2 - w, y2 - i - 2, w, 2, cor);
    }
  });
}

// ---------- enfeites da parede ----------

// janela com a noite de temporal lá fora e cortinas escuras, meio rasgadas
function pintarJanelaCasa(ctx, x, y) {
  const c = CASA;
  const K = PAL.contorno;
  const w = 22;
  const h = 20;
  rect(ctx, x, y, w, h, K);
  pintarDegrade(ctx, x + 2, y + 2, w - 4, h - 4, ['#1c2438', '#28324a', '#38445c', '#4a5870']);
  // nuvens pesadas e a chuva riscando o vidro
  rect(ctx, x + 3, y + 4, 8, 2, '#566078');
  rect(ctx, x + 10, y + 8, 7, 2, '#4a546c');
  [[5, 9], [9, 12], [14, 5], [16, 13], [7, 15]].forEach(([dx, dy]) => {
    px(ctx, x + dx, y + dy, '#8c9cb8');
    px(ctx, x + dx - 1, y + dy + 1, '#8c9cb8');
  });
  // caixilho em cruz
  rect(ctx, x + 1, y + 1, w - 2, 1, c.madeiraClara);
  rect(ctx, x + 1, y + h - 2, w - 2, 1, c.madeira);
  rect(ctx, x + 1, y + 1, 1, h - 2, c.madeiraClara);
  rect(ctx, x + w - 2, y + 1, 1, h - 2, c.madeira);
  rect(ctx, x + 10, y + 2, 2, h - 4, c.madeira);
  rect(ctx, x + 2, y + 9, w - 4, 2, c.madeira);
  // peitoril
  rect(ctx, x - 2, y + h - 1, w + 4, 3, K);
  rect(ctx, x - 1, y + h - 1, w + 2, 1, c.madeiraClara);
  rect(ctx, x - 1, y + h, w + 2, 1, c.madeira);
  // cortinas: a da direita perdeu um pedaço
  [[x - 4, h + 1], [x + w - 3, h - 6]].forEach(([cx, alt], lado) => {
    rect(ctx, cx, y - 2, 7, alt, K);
    rect(ctx, cx + 1, y - 1, 5, alt - 2, '#3a2c44');
    for (let yy = y; yy < y + alt - 3; yy++) {
      px(ctx, cx + (lado ? 4 : 2), yy, '#261c30');
      px(ctx, cx + (lado ? 2 : 4), yy, '#4e3e5a');
    }
    if (lado) {
      // barra rasgada
      px(ctx, cx + 2, y + alt - 3, K);
      px(ctx, cx + 4, y + alt - 4, K);
      px(ctx, cx + 3, y + alt - 2, '#3a2c44');
    }
  });
  // varão
  rect(ctx, x - 6, y - 3, w + 12, 2, K);
  rect(ctx, x - 5, y - 3, w + 10, 1, '#6a6a7a');
}

// retrato da família numa moldura velha, pendurado torto
function pintarQuadroTorto(ctx, x, y) {
  const s = makeSprite([
    '.....KKKK.......',
    '..KKKMMmKKKK....',
    'KKMMMmKKKmmmKKK.',
    'KMmKKKbbbKKKmmmK',
    'KMKbbbbccbbbKKmK',
    '.KMKbbcSScbbbbKK',
    '.KMKbbbSSbbccbKK',
    '.KMKbvvvvbcSScK.',
    '..KMKvvvvbbSSbKK',
    '..KMKKKvvbggggmK',
    '..KMmmmKKKKgggmK',
    '...KKKmmmmmKKKmK',
    '......KKKKmmmmK.',
    '..........KKKK..',
  ], {
    K: PAL.contorno, M: '#6a5438', m: '#4a3826', b: '#3c4658', c: '#2a1c18',
    S: '#a88468', v: '#5a2830', g: '#4a5a48',
  });
  ctx.drawImage(s, x, y);
  // o prego, lá em cima, e a sombra na parede
  px(ctx, x + 9, y - 1, '#8a8a98');
  rect(ctx, x + 4, y + 14, 10, 1, 'rgba(8,8,20,0.3)');
}

// lareira de tijolos, apagada: só cinzas e um resto de lenha queimada
function pintarLareira(ctx, x) {
  const c = CASA;
  const K = PAL.contorno;
  const w = 40;
  const y = 14;
  const h = c.paredeTopo - y;
  // corpo de tijolos
  rect(ctx, x, y, w, h, K);
  rect(ctx, x + 1, y + 1, w - 2, h - 1, '#5c3a30');
  for (let yy = 1; yy < h; yy++) {
    for (let xx = 1; xx < w - 1; xx++) {
      const fila = Math.floor(yy / 3);
      if (yy % 3 === 0 || (xx + (fila % 2) * 3) % 6 === 0) px(ctx, x + xx, y + yy, '#38221c');
      else if (hash2(x + xx, yy * 3) < 0.1) px(ctx, x + xx, y + yy, '#6e483a');
    }
  }
  // console de madeira em cima, com um castiçal e um porta-retrato tombado
  rect(ctx, x - 3, y - 3, w + 6, 4, K);
  rect(ctx, x - 2, y - 2, w + 4, 2, c.madeira);
  rect(ctx, x - 2, y - 2, w + 4, 1, c.madeiraClara);
  rect(ctx, x + 5, y - 9, 3, 6, K);
  px(ctx, x + 6, y - 8, '#c8c0a0');
  rect(ctx, x + 6, y - 7, 1, 3, '#a8a088');
  rect(ctx, x + 4, y - 4, 5, 1, '#8a7c50');
  rect(ctx, x + 26, y - 5, 8, 2, K);
  rect(ctx, x + 27, y - 5, 6, 1, '#6a5438');
  // boca da lareira, em arco
  rect(ctx, x + 8, y + 9, w - 16, h - 9, K);
  rect(ctx, x + 10, y + 7, w - 20, 2, K);
  rect(ctx, x + 9, y + 10, w - 18, h - 10, '#120c10');
  rect(ctx, x + 11, y + 8, w - 22, 2, '#120c10');
  rect(ctx, x + 9, y + 10, 1, h - 10, '#241418');
  // lenha queimada e cinzas
  rect(ctx, x + 12, y + h - 5, 14, 3, K);
  rect(ctx, x + 13, y + h - 4, 12, 1, '#3a2c28');
  px(ctx, x + 15, y + h - 4, '#5a4a44');
  px(ctx, x + 22, y + h - 4, '#5a4a44');
  for (let xx = 10; xx < w - 10; xx++) {
    if (hash2(xx, 71) > 0.3) px(ctx, x + xx, y + h - 2, hash2(xx, 5) > 0.5 ? '#6a6670' : '#4a4650');
  }
  rect(ctx, x + 9, y + h - 1, w - 18, 1, '#58545e');
  // cinza espirrada no assoalho, na frente
  for (let i = 0; i < 12; i++) {
    px(ctx, x + 6 + Math.floor(hash2(i, 40) * (w - 12)), c.paredeTopo + 1 + Math.floor(hash2(i, 41) * 4), '#4a4650');
  }
}

// teia de aranha num canto de cima da parede (lado: 1 = canto esquerdo, -1 = direito)
function pintarTeia(ctx, x, y, lado) {
  const fio = '#8a90a0';
  for (let i = 0; i < 9; i++) {
    px(ctx, x + lado * i, y + i, fio);
    if (i < 7) px(ctx, x + lado * i, y, fio);
    if (i < 7) px(ctx, x, y + i, fio);
  }
  [[3, 1], [1, 3], [5, 2], [2, 5], [6, 4], [4, 6], [5, 5]].forEach(([dx, dy]) => px(ctx, x + lado * dx, y + dy, fio));
}

// rachadura no papel de parede, descendo do teto
function pintarRachadura(ctx, x, y, tamanho) {
  let cx = x;
  for (let i = 0; i < tamanho; i++) {
    px(ctx, cx, y + i, PAL.contorno);
    if (hash2(x + i, y) > 0.7) px(ctx, cx + 1, y + i, CASA.rebocoClaro);
    cx += hash2(x, i * 3 + y) > 0.6 ? 1 : (hash2(x * 2, i) > 0.7 ? -1 : 0);
  }
}

// tapete velho e desbotado, com a trama puída em alguns pontos
function pintarTapeteGasto(ctx, x, y, w, h, cor) {
  rect(ctx, x, y, w, h, cor.borda);
  rect(ctx, x + 1, y + 1, w - 2, h - 2, cor.esc);
  rect(ctx, x + 3, y + 3, w - 6, h - 6, cor.friso);
  rect(ctx, x + 4, y + 4, w - 8, h - 8, cor.base);
  for (let yy = y + 5; yy < y + h - 5; yy++) {
    for (let xx = x + 5; xx < x + w - 5; xx++) {
      const d = Math.abs(((xx - x) % 12) - 6) + Math.abs(((yy - y) % 12) - 6);
      if (d === 5) px(ctx, xx, yy, cor.esc);
      else if (d === 0) px(ctx, xx, yy, cor.friso);
    }
  }
  // partes puídas, onde aparece o assoalho (um tapete novo, com "cor.novo", não tem)
  for (let yy = y; yy < y + h && !cor.novo; yy++) {
    for (let xx = x; xx < x + w; xx++) {
      if (valueNoise(xx * 0.16 + x, yy * 0.2 + y) > 0.78 && hash2(xx, yy) > 0.35) px(ctx, xx, yy, CASA.pisoAlt);
    }
  }
  // franjas
  for (let yy = y + 1; yy < y + h - 1; yy += 2) {
    px(ctx, x - 1, yy, cor.franja);
    px(ctx, x + w, yy, cor.franja);
  }
}

// claridade que cai pelo rombo do telhado: uma mancha de luz fria no assoalho
function pintarLuzDoRombo(ctx, cx, cy) {
  [[30, 15, 0.05], [22, 11, 0.07], [14, 7, 0.09]].forEach(([rx, ry, alfa]) => {
    ctx.globalAlpha = alfa;
    fillEllipse(ctx, cx, cy, rx, ry, CASA.luzDeFora);
  });
  ctx.globalAlpha = 1;
}

// ---------- apartamento padrão (claro e alegre) ----------

// Mesmas medidas e nomes de cor da casa, mas de dia e bem cuidado: assoalho de madeira
// clara encerada, papel de parede creme com listrinhas, lambri claro e sem manchas
const APARTAMENTO_COR = {
  ...CASA,
  piso: '#d8a868',
  pisoAlt: '#cc9c5c',
  pisoClaro: '#ecc488',
  pisoEsc: '#b4844c',
  junta: '#8c6034',

  reboco: '#f8ecc4',
  rebocoClaro: '#fffadc',
  rebocoEsc: '#e8d4a0',
  rebocoSombra: '#d4bc88',
  listra: '#f0dca8',
  mancha: '#f8ecc4', // sem umidade: a mancha some no papel

  madeira: '#e0b47c',
  madeiraClara: '#f4d09c',
  madeiraEsc: '#b0804c',
  rodape: '#8c6034',

  tampaBase: '#9c7c64',
  tampaClara: '#bc9c80',
  tampaEsc: '#6c5040',

  soleira: '#d0d0dc',
  soleiraEsc: '#a0a0b0',

  luzDeFora: '#fff8e0',
};

const TILESET_APARTAMENTO = {
  t: criarPisoCasa(APARTAMENTO_COR),
};

// sol entrando pela janela: um retângulo de luz quente, em degraus, no assoalho
function pintarSolNoChao(ctx, x, y, w, h) {
  [[0, 0.1], [2, 0.08], [4, 0.08]].forEach(([d, alfa]) => {
    ctx.globalAlpha = alfa;
    for (let i = 0; i < h - d * 2; i++) {
      // a mancha "escorrega" para a direita conforme desce, como a luz entrando de viés
      const dx = Math.floor(i / 3);
      rect(ctx, x + d + dx, y + d + i, w - d * 2, 1, '#fff4c0');
    }
  });
  ctx.globalAlpha = 1;
}

// janela de dia: céu azul, nuvem e sol, caixilho branco e cortinas amarelas abertas
function pintarJanelaEnsolarada(ctx, x, y) {
  const K = PAL.contorno;
  const w = 22;
  const h = 20;
  rect(ctx, x, y, w, h, K);
  pintarDegrade(ctx, x + 2, y + 2, w - 4, h - 4, ['#58a8f0', '#70b8f8', '#90ccf8', '#b0dcf8']);
  // o sol num canto e uma nuvem gorducha
  rect(ctx, x + 14, y + 3, 4, 4, '#f8d030');
  rect(ctx, x + 15, y + 2, 2, 6, '#f8d030');
  rect(ctx, x + 13, y + 4, 6, 2, '#f8d030');
  px(ctx, x + 15, y + 4, '#fff8b0');
  rect(ctx, x + 3, y + 11, 7, 2, '#f8f8f8');
  rect(ctx, x + 4, y + 10, 4, 1, '#f8f8f8');
  rect(ctx, x + 4, y + 13, 6, 1, '#d8e8f8');
  // brilho no vidro
  px(ctx, x + 4, y + 4, '#e8f4ff');
  px(ctx, x + 5, y + 3, '#e8f4ff');
  // caixilho em cruz, pintado de branco
  rect(ctx, x + 1, y + 1, w - 2, 1, '#f8f8f8');
  rect(ctx, x + 1, y + h - 2, w - 2, 1, '#c8ccd8');
  rect(ctx, x + 1, y + 1, 1, h - 2, '#f8f8f8');
  rect(ctx, x + w - 2, y + 1, 1, h - 2, '#c8ccd8');
  rect(ctx, x + 10, y + 2, 2, h - 4, '#e8e8f0');
  rect(ctx, x + 2, y + 9, w - 4, 2, '#e8e8f0');
  // peitoril
  rect(ctx, x - 2, y + h - 1, w + 4, 3, K);
  rect(ctx, x - 1, y + h - 1, w + 2, 1, '#f8f8f8');
  rect(ctx, x - 1, y + h, w + 2, 1, '#c8ccd8');
  // cortinas presas para os lados, com as dobras
  [x - 4, x + w - 3].forEach((cx) => {
    rect(ctx, cx, y - 2, 7, h + 1, K);
    rect(ctx, cx + 1, y - 1, 5, h - 1, '#f8c848');
    for (let yy = y; yy < y + h - 2; yy++) {
      px(ctx, cx + 2, yy, '#e0a020');
      px(ctx, cx + 4, yy, '#fce890');
    }
    // a faixa que prende a cortina
    rect(ctx, cx + 1, y + 10, 5, 1, '#d84838');
  });
  // varão
  rect(ctx, x - 6, y - 3, w + 12, 2, K);
  rect(ctx, x - 5, y - 3, w + 10, 1, '#c8a060');
}

// quadro alegre: um vaso de flores coloridas numa moldura dourada
function pintarQuadroFlores(ctx, x, y) {
  const s = makeSprite([
    'KKKKKKKKKKKKKK',
    'KOooooooooooOK',
    'KoWWWWWWWWWWoK',
    'KoWWRWWYWWBWoK',
    'KoWRrRWYyWBboK',
    'KoWWRWWYWWBWoK',
    'KoWWGWWGWWGWoK',
    'KoWWWGWGWGWWoK',
    'KoWWWWVVVWWWoK',
    'KoWWWWVvVWWWoK',
    'KoWWWWVVVWWWoK',
    'KOooooooooooOK',
    'KKKKKKKKKKKKKK',
  ], {
    K: PAL.contorno, O: '#f8e070', o: '#d0a030', W: '#f8f4e8',
    R: '#e84858', r: '#f8a0a8', Y: '#f8c830', y: '#fff0a0', B: '#5890e8', b: '#a8c8f8',
    G: '#48a848', V: '#c86838', v: '#e89058',
  });
  ctx.drawImage(s, x, y);
  px(ctx, x + 7, y - 1, '#8a8a98');
  rect(ctx, x + 2, y + 13, 11, 1, 'rgba(60,40,20,0.2)');
}
