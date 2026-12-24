// Tileset do Quartel dos Bombeiros (ambiente interno): piso de cerâmica, paredes com
// faixa vermelha e lambri de madeira, portas e os enfeites pendurados na parede.
// A sala é vista de cima, como nos castelos do Zelda: a parede de cima mostra a fachada,
// as dos lados e a de baixo mostram só o topo.

const QUARTEL = {
  tampa: 8, // topo das paredes (a "grossura" vista de cima)
  paredeTopo: 40, // onde termina a fachada da parede de cima e começa o piso
  lado: 12, // grossura das paredes da esquerda e da direita
  base: 180, // onde começa a parede de baixo

  piso: '#e0d0b0',
  pisoAlt: '#d6c29e',
  pisoClaro: '#f0e4cc',
  pisoEsc: '#b8a07c',
  rejunte: '#a08868',

  reboco: '#ece0c4',
  rebocoClaro: '#f8f0dc',
  rebocoEsc: '#d0c0a0',

  faixa: '#c83028',
  faixaClara: '#e85848',
  faixaEsc: '#8c1c18',

  madeira: '#9a6440',
  madeiraClara: '#b88058',
  madeiraEsc: '#6a3c20',
  rodape: '#4a2c1c',

  tampaBase: '#50506a',
  tampaClara: '#6a6a86',
  tampaEsc: '#383850',

  ouro: '#f8d030',
  ouroClaro: '#fff0a0',
  ouroEsc: '#b07818',

  rebocoSombra: '#b8a47c', // face das paredes laterais, na sombra
  soleira: '#c8c8d8',
  soleiraEsc: '#8888a0',
};

// ---------- piso ----------

function pintarPisoQuartel(ctx, x0, y0, tx, ty) {
  const q = QUARTEL;
  const base = (tx + ty) % 2 ? q.pisoAlt : q.piso;
  rect(ctx, x0, y0, 16, 16, base);
  salpicar(ctx, x0, y0, 19, q.pisoClaro, q.pisoEsc, 0.96, 0.04);
  // rejunte em cima e à esquerda, chanfro claro logo dentro
  rect(ctx, x0, y0, 16, 1, q.rejunte);
  rect(ctx, x0, y0, 1, 16, q.rejunte);
  rect(ctx, x0 + 1, y0 + 1, 15, 1, q.pisoClaro);
  rect(ctx, x0 + 1, y0 + 1, 1, 15, q.pisoClaro);
  rect(ctx, x0 + 1, y0 + 15, 15, 1, q.pisoEsc);
  rect(ctx, x0 + 15, y0 + 1, 1, 15, q.pisoEsc);
  // brilho de piso encerado em algumas peças
  if (hash2(tx * 13 + 5, ty * 7 + 1) > 0.55) {
    px(ctx, x0 + 4, y0 + 3, '#fffaf0');
    px(ctx, x0 + 3, y0 + 4, '#fffaf0');
    px(ctx, x0 + 5, y0 + 3, q.pisoClaro);
    px(ctx, x0 + 3, y0 + 5, q.pisoClaro);
  }
}

const TILESET_QUARTEL = {
  p: pintarPisoQuartel,
};

// ---------- paredes ----------

// topo de parede em tijolinhos (visto de cima), dentro do retângulo dado
function pintarTampa(ctx, x, y, w, h, q = QUARTEL) {
  rect(ctx, x, y, w, h, q.tampaBase);
  for (let yy = 0; yy < h; yy++) {
    const fila = Math.floor((y + yy) / 4);
    for (let xx = 0; xx < w; xx++) {
      const gx = x + xx;
      const gy = y + yy;
      if (gy % 4 === 3 || (gx + (fila % 2) * 4) % 8 === 7) px(ctx, gx, gy, q.tampaEsc);
      else if (gy % 4 === 0) px(ctx, gx, gy, q.tampaClara);
      else if (hash2(gx, gy) < 0.05) px(ctx, gx, gy, q.tampaEsc);
    }
  }
}

// fachada da parede de cima: reboco, faixa vermelha, lambri de madeira e rodapé
function pintarFachada(ctx, x, w) {
  const q = QUARTEL;
  const K = PAL.contorno;
  const y0 = q.tampa;
  rect(ctx, x, y0, w, 1, K);
  rect(ctx, x, y0 + 1, w, 16, q.reboco);
  for (let xx = 0; xx < w; xx++) {
    for (let yy = 1; yy < 17; yy++) {
      const n = hash2(x + xx, y0 + yy + 77);
      if (n > 0.95) px(ctx, x + xx, y0 + yy, q.rebocoClaro);
      else if (n < 0.04) px(ctx, x + xx, y0 + yy, q.rebocoEsc);
    }
  }
  // sombra do topo da parede
  rect(ctx, x, y0 + 1, w, 2, q.rebocoEsc);
  // faixa vermelha
  rect(ctx, x, y0 + 17, w, 1, q.faixaClara);
  rect(ctx, x, y0 + 18, w, 2, q.faixa);
  rect(ctx, x, y0 + 20, w, 1, q.faixaEsc);
  // lambri: tábuas com chanfro
  rect(ctx, x, y0 + 21, w, 9, q.madeira);
  rect(ctx, x, y0 + 21, w, 1, q.madeiraClara);
  for (let tx = x; tx < x + w; tx++) {
    const t = (tx - 4) % 16;
    if (t === 0) rect(ctx, tx, y0 + 22, 1, 8, q.madeiraEsc);
    else if (t === 1) rect(ctx, tx, y0 + 22, 1, 8, q.madeiraClara);
    else if (hash2(tx, 5) < 0.12) rect(ctx, tx, y0 + 23, 1, 5, q.madeiraEsc);
  }
  rect(ctx, x, y0 + 29, w, 1, q.madeiraEsc);
  // rodapé
  rect(ctx, x, y0 + 30, w, 1, q.rodape);
  rect(ctx, x, y0 + 31, w, 1, K);
}

// parede lateral: topo em tijolinhos e um filete da face interna, voltada para a sala.
// porta (opcional): { y, h } — vão na parede que leva para a sala do lado
function pintarLateral(ctx, lado, porta, q = QUARTEL) {
  const trechos = porta ? [[0, porta.y], [porta.y + porta.h, q.base]] : [[0, q.base]];
  trechos.forEach(([y1, y2]) => pintarTrechoLateral(ctx, lado, y1, y2, q));
  if (porta) pintarPortaLateral(ctx, lado, porta, q);
}

function pintarTrechoLateral(ctx, lado, y1, y2, q = QUARTEL) {
  const K = PAL.contorno;
  const esquerda = lado === 'esquerda';
  const x = esquerda ? 0 : WORLD_W - q.lado;
  const tampaX = esquerda ? 0 : x + 4;
  const faceX = esquerda ? 8 : x;
  const faceY = Math.max(y1, q.tampa);
  const filete = Math.max(y1, q.paredeTopo);
  pintarTampa(ctx, tampaX, y1, 8, y2 - y1, q);
  rect(ctx, faceX, faceY, 4, y2 - faceY, q.rebocoEsc);
  rect(ctx, faceX + (esquerda ? 0 : 3), faceY, 1, y2 - faceY, K);
  rect(ctx, faceX + (esquerda ? 1 : 2), faceY, 1, y2 - faceY, esquerda ? q.reboco : q.rebocoSombra);
  rect(ctx, faceX + (esquerda ? 3 : 0), filete, 1, y2 - filete, q.rebocoSombra);
  // o rodapé continua na parede lateral
  if (y2 === q.base) rect(ctx, faceX + (esquerda ? 1 : 0), q.base - 3, 3, 3, q.rodape);
}

// vão aberto na parede lateral, visto de cima: batentes de madeira nas duas pontas,
// soleira de metal e o corredor escurecendo para fora da sala
function pintarPortaLateral(ctx, lado, porta, q = QUARTEL) {
  const K = PAL.contorno;
  const esquerda = lado === 'esquerda';
  const x = esquerda ? 0 : WORLD_W - q.lado;
  // o corredor lá fora fica na sombra: escurece em direção à borda da tela
  const tons = ['rgba(16,16,24,0.10)', 'rgba(16,16,24,0.22)', 'rgba(16,16,24,0.36)',
    'rgba(16,16,24,0.52)', 'rgba(16,16,24,0.68)', 'rgba(16,16,24,0.84)'];
  for (let i = 0; i < q.lado; i++) {
    const cx = esquerda ? q.lado - 1 - i : x + i;
    rect(ctx, cx, porta.y, 1, porta.h, tons[Math.min(tons.length - 1, Math.floor(i / 2))]);
  }
  // sombra da verga no chão, logo abaixo do batente de cima
  rect(ctx, x, porta.y, q.lado, 2, 'rgba(16,16,40,0.30)');
  // batentes (em cima e embaixo do vão)
  [porta.y - 4, porta.y + porta.h].forEach((by, i) => {
    rect(ctx, x, by, q.lado, 4, K);
    rect(ctx, x, by + 1, q.lado, 2, q.madeira);
    rect(ctx, x, by + (i ? 1 : 2), q.lado, 1, q.madeiraClara);
  });
  // soleira de metal, rente à sala
  const sx = esquerda ? q.lado - 2 : x;
  rect(ctx, sx, porta.y, 1, porta.h, esquerda ? q.soleiraEsc : q.soleira);
  rect(ctx, sx + 1, porta.y, 1, porta.h, esquerda ? q.soleira : q.soleiraEsc);
}

// parede de baixo: só o topo, com um vão para a porta
function pintarParedeBaixo(ctx, porta, q = QUARTEL) {
  const K = PAL.contorno;
  const h = WORLD_H - q.base;
  pintarTampa(ctx, 0, q.base, porta.x, h, q);
  pintarTampa(ctx, porta.x + porta.w, q.base, WORLD_W - porta.x - porta.w, h, q);
  rect(ctx, 0, q.base, porta.x, 1, K);
  rect(ctx, porta.x + porta.w, q.base, WORLD_W - porta.x - porta.w, 1, K);
}

// ---------- portas ----------

const BAYER_QUARTEL = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

// degradê pontilhado de cima (i = 0) para baixo (último tom)
function pintarDegrade(ctx, x, y, w, h, tons) {
  for (let yy = 0; yy < h; yy++) {
    const pos = (yy / Math.max(1, h - 1)) * (tons.length - 1);
    const base = Math.floor(pos);
    const frac = pos - base;
    for (let xx = 0; xx < w; xx++) {
      const i = frac * 16 > BAYER_QUARTEL[(y + yy) & 3][(x + xx) & 3] ? Math.min(tons.length - 1, base + 1) : base;
      px(ctx, x + xx, y + yy, tons[i]);
    }
  }
}

// porta de cima: um vão aberto, com batentes de madeira, que dá num corredor escuro.
// Com "passagem", o corredor vai até a borda da tela (sem o topo da parede por cima),
// para emendar com a sala de cima durante a rolagem.
function pintarPortaAberta(ctx, porta) {
  const q = QUARTEL;
  const K = PAL.contorno;
  const topo = porta.passagem ? 0 : q.tampa;
  const alt = q.paredeTopo - topo;
  // corredor escurecendo ao longe
  pintarDegrade(ctx, porta.x, topo, porta.w, alt,
    ['#101018', '#16141e', '#201c24', '#2c262a', '#3a3230', '#4a4038', '#5c5044']);
  // o tapete vermelho continua corredor adentro
  const tx = porta.x + Math.floor((porta.w - 20) / 2);
  pintarDegrade(ctx, tx + 2, topo + 10, 16, alt - 10, ['#1c0c0c', '#3a1410', '#5a1c14', '#781e16']);
  // batentes
  [porta.x - 4, porta.x + porta.w].forEach((bx, i) => {
    rect(ctx, bx, topo, 4, alt, K);
    rect(ctx, bx + 1, topo, 2, alt - 1, q.madeira);
    rect(ctx, bx + (i ? 1 : 2), topo, 1, alt - 1, q.madeiraClara);
  });
  // verga (a madeira em cima do vão)
  rect(ctx, porta.x - 4, topo, porta.w + 8, 5, K);
  rect(ctx, porta.x - 3, topo + 1, porta.w + 6, 3, q.madeira);
  rect(ctx, porta.x - 3, topo + 1, porta.w + 6, 1, q.madeiraClara);
  rect(ctx, porta.x, topo + 5, porta.w, 2, 'rgba(0,0,0,0.35)');
  // soleira de metal
  rect(ctx, porta.x, q.paredeTopo - 1, porta.w, 1, '#8888a0');
  rect(ctx, porta.x, q.paredeTopo, porta.w, 1, '#c8c8d8');
}

// porta de cima que dá para o pátio, ao ar livre (o vestiário, para a área de
// treinamento): pelo vão aberto aparece a grama no sol e o caminho de concreto, e a
// claridade de fora se espalha no piso logo abaixo da soleira. A folha de metal fica
// aberta, encostada na parede. Não emenda com a sala de cima: a saída é com o fade.
function pintarPortaPatio(ctx, porta) {
  const q = QUARTEL;
  const K = PAL.contorno;
  const topo = q.tampa;
  const alt = q.paredeTopo - topo;
  // lá fora: a grama e o caminho de concreto, mais claros perto da porta
  rect(ctx, porta.x, topo, porta.w, alt, PAL.grama);
  for (let yy = 0; yy < alt; yy++) {
    for (let xx = 0; xx < porta.w; xx++) {
      const n = hash2(porta.x + xx, topo + yy + 13);
      if (n > 0.9) px(ctx, porta.x + xx, topo + yy, PAL.gramaClara);
      else if (n < 0.07) px(ctx, porta.x + xx, topo + yy, PAL.gramaEsc);
    }
  }
  const cw = porta.w - 12;
  const cx = porta.x + 6;
  rect(ctx, cx, topo, cw, alt, PAL.calcada);
  for (let yy = topo; yy < q.paredeTopo; yy++) {
    if (yy % 8 === 0) rect(ctx, cx, yy, cw, 1, PAL.calcadaEsc);
    for (let xx = cx; xx < cx + cw; xx++) if (hash2(xx, yy) > 0.93) px(ctx, xx, yy, PAL.calcadaClara);
  }
  rect(ctx, cx, topo, 1, alt, PAL.calcadaEsc);
  rect(ctx, cx + cw - 1, topo, 1, alt, PAL.calcadaEsc);
  // o sol lá fora
  rect(ctx, porta.x, topo, porta.w, alt, 'rgba(255,248,210,0.18)');
  // a folha da porta, de metal vermelho, aberta para fora e encostada no batente esquerdo
  rect(ctx, porta.x, topo + 5, 5, alt - 5, K);
  rect(ctx, porta.x + 1, topo + 6, 3, alt - 7, q.faixa);
  rect(ctx, porta.x + 1, topo + 6, 1, alt - 7, q.faixaClara);
  rect(ctx, porta.x + 3, topo + 14, 1, 4, '#d8d8e0');
  // batentes
  [porta.x - 4, porta.x + porta.w].forEach((bx, i) => {
    rect(ctx, bx, topo, 4, alt, K);
    rect(ctx, bx + 1, topo, 2, alt - 1, q.madeira);
    rect(ctx, bx + (i ? 1 : 2), topo, 1, alt - 1, q.madeiraClara);
  });
  // verga
  rect(ctx, porta.x - 4, topo, porta.w + 8, 5, K);
  rect(ctx, porta.x - 3, topo + 1, porta.w + 6, 3, q.madeira);
  rect(ctx, porta.x - 3, topo + 1, porta.w + 6, 1, q.madeiraClara);
  rect(ctx, porta.x, topo + 5, porta.w, 1, 'rgba(0,0,0,0.25)');
  // soleira de metal e a claridade que entra pelo piso, em degraus
  rect(ctx, porta.x, q.paredeTopo - 1, porta.w, 1, '#8888a0');
  rect(ctx, porta.x, q.paredeTopo, porta.w, 1, '#c8c8d8');
  [0.2, 0.14, 0.08].forEach((a, i) => {
    rect(ctx, porta.x - i * 2, q.paredeTopo + 1 + i * 4, porta.w + i * 4, 4, `rgba(255,248,210,${a})`);
  });
}

// porta de baixo: porta dupla de vidro, fechada, com a calçada iluminada lá fora
function pintarPortaVidro(ctx, porta) {
  const q = QUARTEL;
  const K = PAL.contorno;
  const y = q.base;
  // soleira
  rect(ctx, porta.x, y, porta.w, 1, '#8888a0');
  rect(ctx, porta.x, y + 1, porta.w, 1, '#c8c8d8');
  // as duas folhas de vidro
  const folha = porta.w / 2;
  for (let i = 0; i < 2; i++) {
    const fx = porta.x + i * folha;
    rect(ctx, fx, y + 2, folha, 6, K);
    rect(ctx, fx + 1, y + 3, folha - 2, 4, '#707888');
    rect(ctx, fx + 2, y + 4, folha - 4, 2, '#90c8e8');
    px(ctx, fx + 4, y + 4, '#e0f8ff');
    px(ctx, fx + 5, y + 4, '#e0f8ff');
    px(ctx, fx + 3, y + 5, '#d0f0ff');
    // puxador dourado perto do meio
    const pxo = i ? fx + 2 : fx + folha - 4;
    rect(ctx, pxo, y + 3, 2, 4, q.ouro);
    px(ctx, pxo, y + 3, q.ouroClaro);
  }
  // lá fora: a calçada no sol
  rect(ctx, porta.x, y + 8, porta.w, WORLD_H - y - 8, PAL.calcadaClara);
  for (let xx = porta.x; xx < porta.x + porta.w; xx++) {
    if (hash2(xx, 9) < 0.15) px(ctx, xx, y + 9 + Math.floor(hash2(xx, 3) * 3), PAL.calcada);
  }
  // batentes escuros
  rect(ctx, porta.x - 1, y, 1, WORLD_H - y, K);
  rect(ctx, porta.x + porta.w, y, 1, WORLD_H - y, K);
}

// porta de baixo aberta: o piso segue pelo vão e escurece rumo à sala de baixo
// (lá, o corredor da porta de cima também começa no escuro, e as duas emendam)
function pintarPassagemBaixo(ctx, porta) {
  const q = QUARTEL;
  const K = PAL.contorno;
  const y = q.base;
  const h = WORLD_H - y;
  pintarDegrade(ctx, porta.x, y + 1, porta.w, h - 1,
    [q.pisoEsc, '#8a7658', '#5c5044', '#3a3230', '#201c24', '#101018']);
  // soleira de metal
  rect(ctx, porta.x, y - 1, porta.w, 1, '#c8c8d8');
  rect(ctx, porta.x, y, porta.w, 1, '#8888a0');
  // batentes de madeira, vistos de cima, nas pontas da parede
  [porta.x - 4, porta.x + porta.w].forEach((bx, i) => {
    rect(ctx, bx, y, 4, h, K);
    rect(ctx, bx + 1, y + 1, 2, h - 1, q.madeira);
    rect(ctx, bx + (i ? 1 : 2), y + 1, 1, h - 1, q.madeiraClara);
  });
}

// ---------- tapete e capacho ----------

function pintarTapete(ctx, x, y1, y2) {
  const q = QUARTEL;
  rect(ctx, x, y1, 20, y2 - y1, '#601008');
  rect(ctx, x + 1, y1, 18, y2 - y1, q.ouro);
  rect(ctx, x + 2, y1, 16, y2 - y1, '#b02820');
  // losangos
  for (let yy = y1; yy < y2; yy++) {
    const d = Math.abs(((yy - y1) % 12) - 6);
    px(ctx, x + 10 - d, yy, '#801810');
    px(ctx, x + 9 + d, yy, '#801810');
    if (d === 0) {
      px(ctx, x + 9, yy, q.ouroEsc);
      px(ctx, x + 10, yy, q.ouroEsc);
    }
  }
  rect(ctx, x + 2, y1, 1, y2 - y1, '#d04838');
}

function pintarCapacho(ctx, x, y, w, h) {
  const K = PAL.contorno;
  rect(ctx, x, y, w, h, K);
  rect(ctx, x + 1, y + 1, w - 2, h - 2, '#404050');
  for (let yy = y + 2; yy < y + h - 2; yy += 2) rect(ctx, x + 2, yy, w - 4, 1, '#565668');
  rect(ctx, x + 1, y + 1, w - 2, 1, '#606074');
  // listra amarela de bombeiro
  rect(ctx, x + 2, y + Math.floor(h / 2) - 1, w - 4, 2, '#c8a020');
}

// ---------- enfeites da parede ----------

// brasão do quartel: escudo vermelho com moldura dourada e uma chama no meio
function pintarBrasao(ctx, cx, y) {
  const q = QUARTEL;
  const s = makeSprite([
    '..KKKKKKKKKKKK..',
    '.KYYYYYYYYYYYYK.',
    'KYyKKKKKKKKKKyYK',
    'KYKRRRRRRRRRRKYK',
    'KYKRRRRWRRRRRKYK',
    'KYKRRRRWWRRRRKYK',
    'KYKRRRWWOWRRRKYK',
    'KYKRRWWOOWWRRKYK',
    'KYKRRWOOOOWRRKYK',
    'KYKRRWOOYOWRRKYK',
    'KYKrRWOYYOWRrKYK',
    '.KYKrRWYYWRrKYK.',
    '.KYKrrRWWRrrKYK.',
    '..KYKKrrrrKKYK..',
    '...KYYKKKKYYK...',
    '....KKYYYYKK....',
    '......KKKK......',
  ], { K: PAL.contorno, Y: q.ouro, y: q.ouroEsc, R: q.faixa, r: q.faixaEsc, W: '#f8f8f8', O: '#f89020' });
  ctx.drawImage(s, cx - 8, y);
  // sombrinha na parede
  rect(ctx, cx - 6, y + 17, 12, 1, 'rgba(16,16,40,0.25)');
}

function pintarRelogio(ctx, cx, cy) {
  fillEllipse(ctx, cx, cy + 1, 7, 7, 'rgba(16,16,40,0.25)');
  fillEllipse(ctx, cx, cy, 7, 7, PAL.contorno);
  fillEllipse(ctx, cx, cy, 6, 6, '#a8a8b8');
  fillEllipse(ctx, cx, cy, 5, 5, '#f8f8f8');
  // marcas das horas
  px(ctx, cx, cy - 4, '#606070');
  px(ctx, cx, cy + 4, '#606070');
  px(ctx, cx - 4, cy, '#606070');
  px(ctx, cx + 4, cy, '#606070');
  // ponteiros: oito horas... da manhã (bom dia!)
  rect(ctx, cx, cy - 3, 1, 3, PAL.contorno);
  px(ctx, cx - 1, cy + 1, PAL.contorno);
  px(ctx, cx - 2, cy + 2, PAL.contorno);
  px(ctx, cx + 1, cy + 1, '#e02818');
  px(ctx, cx + 2, cy + 2, '#e02818');
  px(ctx, cx + 3, cy + 3, '#e02818');
  px(ctx, cx, cy, PAL.contorno);
  px(ctx, cx - 2, cy - 4, '#ffffff');
}

function pintarCrucifixo(ctx, x, y) {
  const s = makeSprite([
    '..KKK..',
    '..KLK..',
    'KKKLKKK',
    'KLLMMdK',
    'KKKMKKK',
    '..KMK..',
    '..KMK..',
    '..KdK..',
    '..KdK..',
    '..KKK..',
  ], { K: PAL.contorno, L: '#c89060', M: '#9a6440', d: '#6a3c20' });
  ctx.drawImage(s, x, y);
  rect(ctx, x + 3, y + 10, 2, 1, 'rgba(16,16,40,0.25)');
}

// quadro com a foto de um caminhão de bombeiros
function pintarQuadroCaminhao(ctx, x, y) {
  const q = QUARTEL;
  const K = PAL.contorno;
  rect(ctx, x, y, 24, 14, K);
  rect(ctx, x + 1, y + 1, 22, 12, q.madeiraClara);
  rect(ctx, x + 2, y + 2, 20, 10, q.madeira);
  rect(ctx, x + 3, y + 3, 18, 8, '#88c8f0');
  rect(ctx, x + 3, y + 9, 18, 2, '#58a048');
  // caminhão
  rect(ctx, x + 5, y + 5, 11, 4, '#e02818');
  rect(ctx, x + 15, y + 6, 4, 3, '#e02818');
  px(ctx, x + 17, y + 6, '#b8e0ff');
  rect(ctx, x + 5, y + 4, 9, 1, '#e8e8f0');
  px(ctx, x + 7, y + 4, '#909098');
  px(ctx, x + 10, y + 4, '#909098');
  px(ctx, x + 6, y + 9, K);
  px(ctx, x + 7, y + 9, K);
  px(ctx, x + 16, y + 9, K);
  px(ctx, x + 17, y + 9, K);
  px(ctx, x + 15, y + 5, '#40a0f8');
  rect(ctx, x + 1, y + 14, 22, 1, 'rgba(16,16,40,0.25)');
}

// quadro de avisos de cortiça com papéis pregados
function pintarQuadroAvisos(ctx, x, y) {
  const q = QUARTEL;
  const K = PAL.contorno;
  rect(ctx, x, y, 30, 16, K);
  rect(ctx, x + 1, y + 1, 28, 14, q.madeiraClara);
  rect(ctx, x + 2, y + 2, 26, 12, '#c89858');
  for (let yy = 2; yy < 14; yy++) {
    for (let xx = 2; xx < 28; xx++) {
      if (hash2(x + xx, y + yy) < 0.12) px(ctx, x + xx, y + yy, '#a87838');
    }
  }
  const papeis = [
    { x: 3, y: 3, w: 7, h: 8, cor: '#f8f8f8', pino: '#e02818' },
    { x: 11, y: 5, w: 6, h: 7, cor: '#f8e878', pino: '#3868c0' },
    { x: 19, y: 3, w: 7, h: 6, cor: '#b8e0ff', pino: '#e02818' },
    { x: 18, y: 10, w: 6, h: 3, cor: '#f8c0d0', pino: '#58a048' },
  ];
  papeis.forEach((p) => {
    rect(ctx, x + p.x + 1, y + p.y + 1, p.w, p.h, 'rgba(16,16,40,0.25)');
    rect(ctx, x + p.x, y + p.y, p.w, p.h, p.cor);
    for (let ly = p.y + 2; ly < p.y + p.h - 1; ly += 2) rect(ctx, x + p.x + 1, y + ly, p.w - 2, 1, '#9898b0');
    px(ctx, x + p.x + Math.floor(p.w / 2), y + p.y, p.pino);
  });
  rect(ctx, x + 1, y + 16, 28, 1, 'rgba(16,16,40,0.25)');
}

// extintor pendurado na parede, com a plaquinha vermelha em cima
function pintarExtintorParede(ctx, x, y) {
  const K = PAL.contorno;
  // placa
  rect(ctx, x, y, 10, 9, K);
  rect(ctx, x + 1, y + 1, 8, 7, '#e02818');
  rect(ctx, x + 4, y + 2, 2, 5, '#f8f8f8');
  rect(ctx, x + 3, y + 3, 1, 4, '#f8f8f8');
  rect(ctx, x + 6, y + 3, 1, 1, '#f8f8f8');
  // suporte e extintor
  rect(ctx, x + 2, y + 13, 6, 1, '#707080');
  const e = makeSprite([
    '.KKK..',
    '.KgKKG',
    'KRRRK.',
    'KwRrK.',
    'KwRrK.',
    'KwRrK.',
    'KRRrK.',
    'KRRrK.',
    'KRRrK.',
    '.KKK..',
  ], { K, R: '#e02818', r: '#901010', w: '#f89888', g: '#585868', G: '#c8c8d0' });
  ctx.drawImage(e, x + 2, y + 12);
  rect(ctx, x + 3, y + 22, 4, 1, 'rgba(16,16,40,0.3)');
}

// ---------- a sala inteira ----------

// portas: { cima?: { x, w, passagem? }, baixo?: { x, w, passagem? }, esquerda?: { y, h }, direita?: { y, h } }
// "passagem" = vão que leva para outra sala; embaixo, sem ela, fica a porta de vidro da rua.
// Sem "cima" (ou sem "baixo"), a parede é inteira, sem porta nenhuma.
function pintarSalaQuartel(ctx, portas) {
  const q = QUARTEL;
  const cima = portas.cima;
  // fachada de cima (menos o vão da porta) e a sombra que ela joga no piso
  if (cima) {
    pintarFachada(ctx, q.lado, cima.x - q.lado);
    pintarFachada(ctx, cima.x + cima.w, WORLD_W - q.lado - cima.x - cima.w);
  } else pintarFachada(ctx, q.lado, WORLD_W - q.lado * 2);
  rect(ctx, q.lado, q.paredeTopo, WORLD_W - q.lado * 2, 2, 'rgba(16,16,40,0.18)');
  if (cima && cima.passagem) {
    pintarTampa(ctx, 0, 0, cima.x, q.tampa);
    pintarTampa(ctx, cima.x + cima.w, 0, WORLD_W - cima.x - cima.w, q.tampa);
  } else pintarTampa(ctx, 0, 0, WORLD_W, q.tampa);
  if (cima) (cima.patio ? pintarPortaPatio : pintarPortaAberta)(ctx, cima);
  pintarLateral(ctx, 'esquerda', portas.esquerda);
  pintarLateral(ctx, 'direita', portas.direita);
  rect(ctx, q.lado, q.paredeTopo, 2, q.base - q.paredeTopo, 'rgba(16,16,40,0.14)');
  const baixo = portas.baixo;
  pintarParedeBaixo(ctx, baixo || { x: WORLD_W, w: 0 });
  if (!baixo) return;
  if (baixo.passagem) pintarPassagemBaixo(ctx, baixo);
  else pintarPortaVidro(ctx, baixo);
}

// ---------- biblioteca ----------

const MADEIRA_PISO = {
  base: '#b07848',
  alt: '#a46c40',
  clara: '#c89060',
  esc: '#7c4c2c',
  junta: '#5c3420',
};

// piso de tacos de madeira em espinha: cada lajota de 16x16 tem quatro tacos, que
// alternam deitados e em pé, como nos assoalhos antigos
function pintarPisoTacos(ctx, x0, y0, tx, ty) {
  const m = MADEIRA_PISO;
  for (let i = 0; i < 4; i++) {
    const qx = x0 + (i % 2) * 8;
    const qy = y0 + Math.floor(i / 2) * 8;
    const deitado = (i + tx + ty) % 2 === 0;
    const tom = hash2(tx * 4 + i, ty * 3 + 7) > 0.5 ? m.base : m.alt;
    rect(ctx, qx, qy, 8, 8, tom);
    // as duas réguas do taco, com veios
    for (let r = 0; r < 2; r++) {
      for (let k = 0; k < 8; k++) {
        for (let j = 0; j < 4; j++) {
          const gx = deitado ? qx + k : qx + r * 4 + j;
          const gy = deitado ? qy + r * 4 + j : qy + k;
          const n = valueNoise((deitado ? k : j) * 0.6 + tx * 3, (deitado ? j : k) * 2.2 + ty * 5 + r * 9);
          if (n > 0.74) px(ctx, gx, gy, m.esc);
          else if (n < 0.16) px(ctx, gx, gy, m.clara);
        }
      }
      // junta entre as réguas
      if (deitado) rect(ctx, qx, qy + r * 4 + 3, 8, 1, m.esc);
      else rect(ctx, qx + r * 4 + 3, qy, 1, 8, m.esc);
    }
    // contorno do taco: luz em cima e à esquerda, junta escura no resto
    rect(ctx, qx, qy, 8, 1, m.clara);
    rect(ctx, qx, qy, 1, 8, m.clara);
    rect(ctx, qx, qy + 7, 8, 1, m.junta);
    rect(ctx, qx + 7, qy, 1, 8, m.junta);
  }
  // brilho de cera em alguns tacos
  if (hash2(tx * 11 + 3, ty * 5 + 2) > 0.6) {
    px(ctx, x0 + 3, y0 + 2, '#e8b888');
    px(ctx, x0 + 2, y0 + 3, '#e8b888');
  }
}

TILESET_QUARTEL.t = pintarPisoTacos;

// janela alta com cortina vermelha dos dois lados e o céu azul com nuvens lá fora
function pintarJanelaCortina(ctx, x, y) {
  const q = QUARTEL;
  const K = PAL.contorno;
  const w = 26;
  const h = 26;
  // vidro com o céu
  rect(ctx, x, y, w, h, K);
  pintarDegrade(ctx, x + 2, y + 2, w - 4, h - 4, ['#68a8f0', '#80bcf8', '#a0d0f8', '#c0e4f8']);
  [[x + 5, y + 7], [x + 14, y + 14]].forEach(([nx, ny]) => {
    rect(ctx, nx, ny, 6, 2, '#f8f8f8');
    rect(ctx, nx + 1, ny - 1, 3, 1, '#f8f8f8');
    rect(ctx, nx + 1, ny + 2, 5, 1, '#d0e4f0');
  });
  // caixilho de madeira em cruz
  rect(ctx, x + 1, y + 1, w - 2, 1, q.madeiraClara);
  rect(ctx, x + 1, y + h - 2, w - 2, 1, q.madeira);
  rect(ctx, x + 1, y + 1, 1, h - 2, q.madeiraClara);
  rect(ctx, x + w - 2, y + 1, 1, h - 2, q.madeira);
  rect(ctx, x + 12, y + 2, 2, h - 4, q.madeira);
  rect(ctx, x + 2, y + 11, w - 4, 2, q.madeira);
  px(ctx, x + 12, y + 11, q.madeiraClara);
  // peitoril
  rect(ctx, x - 2, y + h - 1, w + 4, 3, K);
  rect(ctx, x - 1, y + h - 1, w + 2, 1, q.madeiraClara);
  rect(ctx, x - 1, y + h, w + 2, 1, q.madeira);
  // cortinas presas com laço dourado
  [x - 4, x + w - 3].forEach((cx, lado) => {
    rect(ctx, cx, y - 2, 7, h + 1, K);
    rect(ctx, cx + 1, y - 1, 5, h - 1, q.faixa);
    for (let yy = y; yy < y + h - 1; yy++) {
      px(ctx, cx + (lado ? 4 : 2), yy, q.faixaEsc);
      px(ctx, cx + (lado ? 2 : 4), yy, q.faixaClara);
    }
    rect(ctx, cx, y + 13, 7, 2, K);
    rect(ctx, cx + 1, y + 13, 5, 1, q.ouro);
  });
  // varão
  rect(ctx, x - 6, y - 3, w + 12, 2, K);
  rect(ctx, x - 5, y - 3, w + 10, 1, q.ouroEsc);
  px(ctx, x - 6, y - 3, q.ouro);
  px(ctx, x + w + 5, y - 3, q.ouro);
}

// quadro com o retrato de um santo: moldura dourada, fundo azul e o rapaz de
// camisa vermelha com a auréola sobre a cabeça (o Carlo Acutis da estante)
function pintarQuadroSanto(ctx, x, y) {
  const q = QUARTEL;
  const s = makeSprite([
    'KKKKKKKKKKKKKKKK',
    'KYYYYYYYYYYYYYyK',
    'KYKKKKKKKKKKKKyK',
    'KYKbbbbbbbbbbKyK',
    'KYKbbbHHHHbbbKyK',
    'KYKbbHbbbbHbbKyK',
    'KYKbbbHHHHbbbKyK',
    'KYKbbbccccbbbKyK',
    'KYKbbcccccCbbKyK',
    'KYKbbcSSSScbbKyK',
    'KYKbbcEESEcbbKyK',
    'KYKbbbSSSSbbbKyK',
    'KYKbbbSssSbbbKyK',
    'KYKbbbbSSbbbbKyK',
    'KYKbbRRWWRRbbKyK',
    'KYKbRRRWWRRRbKyK',
    'KYKRRRRRRRRRrKyK',
    'KYKRRRRRRRRRrKyK',
    'KYKKKKKKKKKKKKyK',
    'KyyyyyyyyyyyyyyK',
    'KKKKKKKKKKKKKKKK',
  ], {
    K: PAL.contorno, Y: q.ouro, y: q.ouroEsc, b: '#5878c8', H: '#fff0a0',
    c: '#4a2c1c', C: '#6a4430', S: '#f8c090', s: '#d08858', E: '#101018',
    R: '#d83828', r: '#981c14', W: '#f8f8f8',
  });
  ctx.drawImage(s, x, y);
  rect(ctx, x + 1, y + 21, 15, 1, 'rgba(16,16,40,0.25)');
}

// tapete verde de leitura, com borda dourada e losangos
function pintarTapeteLeitura(ctx, x, y, w, h) {
  const q = QUARTEL;
  rect(ctx, x, y, w, h, '#0c2c18');
  rect(ctx, x + 1, y + 1, w - 2, h - 2, '#1c5030');
  rect(ctx, x + 3, y + 3, w - 6, h - 6, q.ouroEsc);
  rect(ctx, x + 4, y + 4, w - 8, h - 8, '#2c7040');
  for (let yy = y + 5; yy < y + h - 5; yy++) {
    for (let xx = x + 5; xx < x + w - 5; xx++) {
      const d = Math.abs(((xx - x) % 12) - 6) + Math.abs(((yy - y) % 12) - 6);
      if (d === 5) px(ctx, xx, yy, '#24603a');
      else if (d === 0) px(ctx, xx, yy, q.ouroEsc);
    }
  }
  // franjas
  for (let yy = y + 1; yy < y + h - 1; yy += 2) {
    px(ctx, x - 1, yy, '#e8d8b0');
    px(ctx, x + w, yy, '#e8d8b0');
  }
  rect(ctx, x + 1, y + h - 1, w - 2, 1, '#081c10');
}

// tapete grande do salão: borda vermelho-escura, friso dourado e, no meio, a chama
// do brasão bordada em dourado
function pintarTapeteSalao(ctx, x, y, w, h) {
  const q = QUARTEL;
  rect(ctx, x, y, w, h, '#601008');
  rect(ctx, x + 1, y + 1, w - 2, h - 2, '#901c14');
  rect(ctx, x + 3, y + 3, w - 6, h - 6, q.ouro);
  rect(ctx, x + 4, y + 4, w - 8, h - 8, '#b02820');
  // tramado: pontinhos mais escuros em xadrez miúdo
  for (let yy = y + 5; yy < y + h - 5; yy++) {
    for (let xx = x + 5; xx < x + w - 5; xx++) {
      if ((xx + yy) % 4 === 0 && (yy % 2 === 0)) px(ctx, xx, yy, '#9c2018');
    }
  }
  // franjas nas pontas
  for (let xx = x + 1; xx < x + w - 1; xx += 2) {
    px(ctx, xx, y - 1, '#e8d8b0');
    px(ctx, xx, y + h, '#e8d8b0');
  }
  // cantoneiras douradas
  [[x + 6, y + 6], [x + w - 9, y + 6], [x + 6, y + h - 9], [x + w - 9, y + h - 9]].forEach(([cx, cy]) => {
    rect(ctx, cx, cy, 3, 3, q.ouro);
    px(ctx, cx + 1, cy + 1, q.ouroEsc);
  });
  // chama no meio
  const chama = makeSprite([
    '....Y....',
    '...YY....',
    '...YYY...',
    '..YYoY...',
    '..YooYY..',
    '.YYooYY..',
    '.YooOooY.',
    'YYoOOOoYY',
    'YooOOOooY',
    'YoOOOOOoY',
    '.YoOOOoY.',
    '..YYYYY..',
  ], { Y: q.ouro, o: q.ouroEsc, O: '#f8a040' });
  ctx.drawImage(chama, x + Math.floor(w / 2) - 4, y + Math.floor(h / 2) - 6);
  rect(ctx, x + 1, y + h - 1, w - 2, 1, '#400804');
}

// sirene de alarme presa na parede: giroflex vermelho em cima, a corneta redonda com
// grade e o suporte de metal
function pintarSirene(ctx, cx, y) {
  const K = PAL.contorno;
  // sombra na parede
  fillEllipse(ctx, cx + 1, y + 16, 8, 8, 'rgba(16,16,40,0.22)');
  // giroflex
  fillEllipse(ctx, cx, y + 5, 4, 4, K);
  fillEllipse(ctx, cx, y + 5, 3, 3, '#e02818');
  rect(ctx, cx - 3, y + 6, 7, 3, '#e02818');
  px(ctx, cx - 1, y + 3, '#ffc0b0');
  px(ctx, cx - 2, y + 4, '#f87060');
  px(ctx, cx - 1, y + 4, '#f87060');
  rect(ctx, cx + 1, y + 5, 2, 3, '#a01810');
  rect(ctx, cx - 5, y + 8, 11, 2, K);
  rect(ctx, cx - 4, y + 8, 9, 1, '#a8a8b8');
  // corneta: aro de metal e o cone vermelho afunilando até o miolo escuro
  fillEllipse(ctx, cx, y + 15, 7, 6, K);
  fillEllipse(ctx, cx, y + 15, 6, 5, '#a8a8b8');
  fillEllipse(ctx, cx, y + 15, 5, 4, '#e02818');
  fillEllipse(ctx, cx, y + 15, 3, 2, '#a01810');
  fillEllipse(ctx, cx, y + 15, 1, 1, '#400804');
  px(ctx, cx - 4, y + 11, '#e8e8f0');
  px(ctx, cx - 5, y + 12, '#e8e8f0');
  px(ctx, cx - 5, y + 13, '#e8e8f0');
  px(ctx, cx - 3, y + 13, '#f87060');
  px(ctx, cx - 3, y + 14, '#f87060');
  rect(ctx, cx + 3, y + 18, 3, 1, '#707080');
  // suporte
  rect(ctx, cx - 1, y + 21, 3, 3, K);
  px(ctx, cx, y + 21, '#a8a8b8');
  rect(ctx, cx - 4, y + 24, 9, 2, K);
  rect(ctx, cx - 3, y + 24, 7, 1, '#a8a8b8');
}

// giroflex aceso, pintado por cima da sirene enquanto ela toca. giro: ângulo do espelho
// que roda lá dentro — de frente para a tela, a cúpula estoura de brilho e solta um halo
// e raios; de costas, fica só o vermelho aceso com a faixa de luz passando pelo lado.
function pintarGiroflexAceso(ctx, cx, y, giro) {
  const frente = Math.cos(giro); // 1 = espelho virado para a tela
  const faixa = Math.round(Math.sin(giro) * 3);
  const cy = y + 6;
  if (frente > 0.2) {
    // halo em anéis, mais forte quanto mais de frente
    const forca = frente > 0.7 ? 1 : 0.55;
    fillEllipse(ctx, cx, cy, 13, 10, `rgba(255,48,24,${0.14 * forca})`);
    fillEllipse(ctx, cx, cy, 9, 7, `rgba(255,72,40,${0.22 * forca})`);
    fillEllipse(ctx, cx, cy, 6, 5, `rgba(255,120,90,${0.3 * forca})`);
    if (frente > 0.7) {
      // raios curtinhos em cruz e nas diagonais
      const raio = '#ff9070';
      [[-1, 0], [1, 0], [0, -1]].forEach(([dx, dy]) => {
        for (let d = 7; d <= 10; d++) px(ctx, cx + dx * d, cy + dy * d, raio);
      });
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([dx, dy]) => {
        for (let d = 5; d <= 7; d++) px(ctx, cx + dx * d, cy + dy * d, raio);
      });
    }
  }
  // cúpula acesa
  fillEllipse(ctx, cx, y + 5, 3, 3, frente > 0.2 ? '#ff5838' : '#f03820');
  rect(ctx, cx - 3, y + 6, 7, 3, frente > 0.2 ? '#ff5838' : '#f03820');
  // a faixa de luz do espelho atravessando a cúpula
  rect(ctx, cx + faixa, y + 3, 1, 6, frente > 0.2 ? '#fff0d8' : '#ffa080');
  if (frente > 0.7) {
    rect(ctx, cx - 1, y + 4, 3, 3, '#fff0d8');
    px(ctx, cx, y + 5, '#ffffff');
  }
}

// botoeira de alarme: caixinha com listras amarelas e pretas e o botão vermelho
function pintarBotaoAlarme(ctx, x, y) {
  const s = makeSprite([
    'KKKKKKKK',
    'KYKYKKYK',
    'KKYKKYKK',
    'KYKRRKYK',
    'KKRrrRKK',
    'KYRrrRYK',
    'KKKRRKKK',
    'KYKKYKYK',
    'KKKKKKKK',
  ], { K: PAL.contorno, Y: '#f8d030', R: '#e02818', r: '#ff8070' });
  ctx.drawImage(s, x, y);
  rect(ctx, x + 1, y + 9, 7, 1, 'rgba(16,16,40,0.25)');
}
