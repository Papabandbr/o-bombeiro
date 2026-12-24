// Objetos do cenário urbano: casas, árvore, arbusto, poste e hidrante

const COPA_CORES = {
  contorno: '#123a1c',
  escura: '#1f5e2a',
  media: '#2f8a34',
  clara: '#52b048',
  brilho: '#8ad860',
};

function pintarCopa(ctx, blobs, w, h) {
  const dentro = (x, y) => blobs.some((b) => (x - b.x) ** 2 + (y - b.y) ** 2 <= b.r * b.r);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!dentro(x, y)) continue;
      const borda = !dentro(x - 1, y) || !dentro(x + 1, y) || !dentro(x, y - 1) || !dentro(x, y + 1);
      if (borda) {
        px(ctx, x, y, COPA_CORES.contorno);
        continue;
      }
      const dist = Math.hypot(x - w * 0.35, y - h * 0.2) / Math.max(w, h);
      const tufos = valueNoise(x * 0.45, y * 0.45);
      const l = 1.05 - dist * 1.3 + (tufos - 0.5) * 0.6 + (hash2(x, y) - 0.5) * 0.15;
      let cor = COPA_CORES.escura;
      if (l > 0.78) cor = COPA_CORES.brilho;
      else if (l > 0.55) cor = COPA_CORES.clara;
      else if (l > 0.3) cor = COPA_CORES.media;
      px(ctx, x, y, cor);
    }
  }
}

function criarSpriteArvore() {
  return makeCanvas(30, 40, (ctx) => {
    rect(ctx, 11, 22, 8, 18, PAL.contorno);
    rect(ctx, 12, 22, 6, 17, '#7a4a24');
    rect(ctx, 12, 22, 2, 17, '#9a6634');
    rect(ctx, 16, 22, 2, 17, '#58341a');
    rect(ctx, 9, 38, 2, 2, PAL.contorno);
    rect(ctx, 19, 38, 2, 2, PAL.contorno);
    pintarCopa(ctx, [
      { x: 15, y: 13, r: 12 },
      { x: 8, y: 17, r: 6 },
      { x: 22, y: 17, r: 6 },
      { x: 15, y: 6, r: 6 },
    ], 30, 32);
  });
}

function criarSpriteArbusto() {
  return makeCanvas(20, 14, (ctx) => {
    pintarCopa(ctx, [
      { x: 6, y: 8, r: 5 },
      { x: 13, y: 7, r: 6 },
      { x: 10, y: 5, r: 4 },
    ], 20, 14);
    [[6, 6], [12, 4], [15, 9]].forEach(([x, y]) => {
      px(ctx, x, y, '#f84868');
      px(ctx, x + 1, y, '#f898a8');
    });
  });
}

function criarSpritePoste() {
  return makeCanvas(12, 48, (ctx) => {
    const K = PAL.contorno;
    const D = '#384050';
    const M = '#606878';
    const L = '#98a0b0';
    rect(ctx, 2, 0, 8, 1, K);
    rect(ctx, 1, 1, 10, 6, K);
    rect(ctx, 2, 1, 8, 3, D);
    rect(ctx, 3, 1, 5, 1, M);
    rect(ctx, 2, 4, 8, 2, '#f8e070');
    rect(ctx, 3, 4, 6, 1, '#fff8c8');
    rect(ctx, 4, 7, 4, 34, K);
    rect(ctx, 5, 7, 1, 34, L);
    rect(ctx, 6, 7, 1, 34, D);
    rect(ctx, 3, 20, 6, 2, K);
    rect(ctx, 4, 20, 4, 1, M);
    rect(ctx, 2, 40, 8, 8, K);
    rect(ctx, 3, 41, 6, 6, D);
    rect(ctx, 3, 41, 6, 1, M);
    rect(ctx, 3, 41, 1, 6, M);
  });
}

// Poste derrubado pelo vento: tombou de lado e ficou escorado no telhado da casa vizinha.
// É pintado linha a linha ao longo do eixo inclinado, com as mesmas cores e peças do poste
// em pé (luminária, haste, anel e pé). dx/dy: do pé, no chão, até a ponta da luminária.
const POSTE_CAIDO = { dx: 38, dy: 72, margemX: 8, margemY: 4 };

// meio do poste na linha r (0 = ponta da luminária, dy = pé), a partir do pé
function eixoPosteCaido(r) {
  return Math.round((POSTE_CAIDO.dx * (POSTE_CAIDO.dy - r)) / POSTE_CAIDO.dy);
}

function criarSpritePosteCaido() {
  const P = POSTE_CAIDO;
  return makeCanvas(P.dx + P.margemX * 2, P.dy + P.margemY * 2, (ctx) => {
    const K = PAL.contorno;
    const D = '#384050';
    const M = '#606878';
    const L = '#98a0b0';
    for (let r = 0; r <= P.dy; r++) {
      const cx = P.margemX + eixoPosteCaido(r);
      const y = P.margemY + r;
      if (r === 0) {
        rect(ctx, cx - 4, y, 9, 1, K);
      } else if (r <= 6) {
        // luminária: a lâmpada apagou e o vidro estilhaçou na queda
        rect(ctx, cx - 5, y, 11, 1, K);
        if (r <= 3) {
          rect(ctx, cx - 4, y, 9, 1, D);
          if (r === 1) rect(ctx, cx - 3, y, 6, 1, M);
        } else if (r === 4) {
          rect(ctx, cx - 4, y, 9, 1, '#8a8468');
          px(ctx, cx - 3, y, '#f8e070');
          px(ctx, cx - 1, y, K);
          px(ctx, cx + 3, y, '#fff8c8');
        } else if (r === 5) {
          rect(ctx, cx - 4, y, 9, 1, '#5a5644');
          px(ctx, cx, y, K);
          px(ctx, cx + 1, y, '#8a8468');
        }
      } else if (r >= P.dy - 7) {
        // pé arrancado da calçada
        rect(ctx, cx - 4, y, 9, 1, K);
        if (r > P.dy - 7 && r < P.dy) {
          rect(ctx, cx - 3, y, 7, 1, D);
          px(ctx, cx - 3, y, M);
          if (r === P.dy - 6) rect(ctx, cx - 3, y, 7, 1, M);
        }
      } else {
        // haste
        rect(ctx, cx - 2, y, 5, 1, K);
        px(ctx, cx - 1, y, L);
        px(ctx, cx, y, M);
        px(ctx, cx + 1, y, D);
        // anel
        if (r === 20 || r === 21) {
          rect(ctx, cx - 3, y, 7, 1, K);
          if (r === 20) rect(ctx, cx - 2, y, 5, 1, M);
        }
      }
    }
    // torrões de concreto ainda presos embaixo do pé
    const by = P.margemY + P.dy + 1;
    [[-3, 0, PAL.calcadaEsc], [-2, 0, PAL.calcada], [1, 0, PAL.calcadaEsc], [2, 0, K], [-1, 1, PAL.calcadaEsc], [0, 1, K]]
      .forEach(([ox, oy, cor]) => px(ctx, P.margemX + ox, by + oy, cor));
  });
}

// Sombra que o poste caído (com o pé em x, y) joga na parede e no chão
function pintarSombraPosteCaido(ctx, x, y) {
  const P = POSTE_CAIDO;
  for (let r = 7; r <= P.dy; r++) {
    const yy = y - P.dy + r + 2;
    // no telhado o poste está deitado: a sombra fica colada nele
    rect(ctx, x + eixoPosteCaido(r) + (yy < 28 ? 1 : 3), yy, 3, 1, PAL.sombra);
  }
}

// Buraco aberto no telhado pela pancada, com as ripas aparecendo
function pintarRomboNoTelhado(ctx, x, y) {
  ctx.drawImage(makeSprite([
    '..KKKK.....',
    '.KddddKKK..',
    'KdDDwwDddK.',
    'KDDwDDDDddK',
    'KdwDDDDwdK.',
    '.KdDDdwdK..',
    '..KKdddK...',
    '....KKK....',
  ], { K: PAL.contorno, d: '#3a2018', D: '#140c10', w: '#8a5428' }), x, y);
}

// Telhas soltas (no telhado ou caídas no chão): cada ponto é [x, y]
function pintarTelhasSoltas(ctx, pontos, cor) {
  pontos.forEach(([x, y], i) => {
    // telha torta: a fileira de baixo sai 1px de lado, com a sombra por baixo
    const w = i % 2 ? 3 : 4;
    const lado = i % 2 ? -1 : 1;
    rect(ctx, x + lado, y + 2, w, 1, PAL.contorno);
    px(ctx, x + (lado > 0 ? w : -1), y + 1, PAL.contorno);
    rect(ctx, x, y, w, 1, cor.clara);
    rect(ctx, x + lado, y + 1, w, 1, cor.base);
    px(ctx, x + (lado > 0 ? w : 0), y + 1, cor.esc);
  });
}

// Calçada arrebentada de onde o poste foi arrancado: cova de terra, rachaduras e cacos
function pintarCalcadaQuebrada(ctx, cx, cy) {
  fillEllipse(ctx, cx, cy, 8, 4, PAL.calcadaEsc);
  fillEllipse(ctx, cx, cy, 6, 3, PAL.terraEsc);
  fillEllipse(ctx, cx, cy + 1, 4, 1, PAL.terra);
  px(ctx, cx - 2, cy + 1, PAL.terraClara);
  px(ctx, cx + 3, cy, PAL.terraClara);
  // rachaduras saindo da cova
  [[-1, -0.5], [1, -0.4], [-1, 0.5], [1, 0.6], [0.2, 1]].forEach(([vx, vy], i) => {
    let x = cx + vx * 8;
    let y = cy + vy * 4;
    for (let n = 0; n < 5 + (i % 3) * 2; n++) {
      px(ctx, Math.round(x), Math.round(y), PAL.calcadaEsc);
      x += vx + (hash2(n + i * 7, i) - 0.5);
      y += vy * 0.8 + (hash2(i, n + i * 5) - 0.5) * 0.8;
    }
  });
  // cacos de concreto espalhados
  [[-11, 2], [10, -3], [7, 5], [-8, -4], [-4, 6], [13, 2]].forEach(([ox, oy], i) => {
    const w = i % 2 ? 2 : 3;
    rect(ctx, cx + ox, cy + oy, w, 2, PAL.calcadaEsc);
    rect(ctx, cx + ox, cy + oy, w, 1, PAL.calcadaClara);
  });
}

// Folhas arrancadas pela ventania, espalhadas no chão: cada ponto é [x, y]
function pintarFolhasCaidas(ctx, pontos) {
  const cores = [COPA_CORES.clara, COPA_CORES.media, '#c89030', COPA_CORES.brilho];
  pontos.forEach(([x, y], i) => {
    const cor = cores[i % cores.length];
    px(ctx, x, y, cor);
    px(ctx, x + 1, y + (i % 2 ? 1 : 0), cor);
    px(ctx, x + (i % 3 ? 2 : -1), y + 1, COPA_CORES.contorno);
  });
}

function criarSpriteHidrante() {
  return makeSprite([
    '...KKKK...',
    '..KRwRRK..',
    '..KKKKKK..',
    '.KKRwRrKK.',
    'KgKRwRrKgK',
    'KgKRwRrKgK',
    '.KKRwRrKK.',
    '..KRwRrK..',
    '..KRwRrK..',
    '.KKKKKKKK.',
    '.KrrrrrrK.',
    '..KKKKKK..',
  ], { K: PAL.contorno, R: '#e02818', r: '#901010', w: '#f88870', g: '#c8c8d0' });
}

// Árvore frondosa: a copa larga e baixa cobre o chão em volta do tronco
function criarSpriteArvoreGrande() {
  return makeCanvas(58, 52, (ctx) => {
    const K = PAL.contorno;
    // raízes saindo do pé do tronco
    rect(ctx, 20, 48, 18, 4, K);
    rect(ctx, 21, 48, 16, 3, '#58341a');
    rect(ctx, 22, 48, 4, 1, '#7a4a24');
    rect(ctx, 23, 28, 12, 22, K);
    rect(ctx, 24, 28, 10, 21, '#7a4a24');
    rect(ctx, 24, 28, 3, 21, '#9a6634');
    rect(ctx, 31, 28, 3, 21, '#58341a');
    // nós e veios da casca
    [[28, 36], [29, 42], [27, 31]].forEach(([x, y]) => {
      px(ctx, x, y, '#58341a');
      px(ctx, x + 1, y + 1, '#58341a');
    });
    rect(ctx, 26, 45, 2, 2, '#58341a');
    pintarCopa(ctx, [
      { x: 29, y: 17, r: 16 },
      { x: 13, y: 23, r: 11 },
      { x: 45, y: 23, r: 11 },
      { x: 20, y: 10, r: 9 },
      { x: 39, y: 10, r: 9 },
      { x: 29, y: 29, r: 9 },
    ], 58, 40);
  });
}

// Cavalete de obra visto de frente: a tábua listrada de vermelho e branco sobre dois pés
function criarSpriteCavalete() {
  return makeSprite([
    'KKKKKKKKKKKKKKKK',
    'KwwwRRRwwwRRRwwK',
    'KwwRRRwwwRRRwwwK',
    'KwRRRwwwRRRwwwRK',
    'KrrrsssrrrsssrrK',
    'KKKKKKKKKKKKKKKK',
    '..KgK......KgK..',
    '..KgK......KgK..',
    '.KgK........KgK.',
    '.KgK........KgK.',
    'KgK..........KgK',
    'KK............KK',
  ], { K: PAL.contorno, w: '#f8f8f8', s: '#c8c8d0', R: '#e02818', r: '#901010', g: '#c8c8d0', G: '#888898' });
}

// Barreira plástica de obra, em fila na vertical: o bloco visto de cima (listrado de
// vermelho e branco) e, embaixo, a face da frente, mais escura. Na fila, o bloco de baixo
// cobre a face da frente do de cima e a barreira parece uma só.
function criarSpriteBarreiraLado() {
  return makeCanvas(10, 22, (ctx) => {
    const K = PAL.contorno;
    rect(ctx, 0, 0, 10, 22, K);
    for (let y = 1; y < 21; y++) {
      for (let x = 1; x < 9; x++) {
        const listra = Math.floor((x + y) / 4) % 2;
        const frente = y >= 16;
        let cor = listra ? '#e02818' : '#f8f8f8';
        if (frente) cor = listra ? '#901010' : '#b8b8c4';
        else if (x === 1) cor = listra ? '#f86848' : '#ffffff';
        else if (x === 8) cor = listra ? '#b01c10' : '#d0d0d8';
        px(ctx, x, y, cor);
      }
    }
    // a quina entre o tampo e a frente
    rect(ctx, 1, 15, 8, 1, '#5a1010');
    // tampinha do bocal de enchimento
    rect(ctx, 4, 3, 2, 2, '#f8d030');
    px(ctx, 4, 3, '#fff8d0');
  });
}

// ancora: pixel do sprite que fica sobre (x, y) do mapa; solido: relativo a (x, y)
// baixo: o herói não passa, mas o jato do extintor passa por cima
// copa: o chão debaixo da copa (relativo a (x, y)) e a altura (z) em que as folhas começam:
// o jato alto bate nelas e se desfaz
const PROPS = {
  arvore: {
    sprite: criarSpriteArvore(),
    ancora: { x: 15, y: 39 },
    solido: { ox: -4, oy: -5, w: 8, h: 5 },
    sombra: { rx: 11, ry: 4 },
  },
  arvoreGrande: {
    sprite: criarSpriteArvoreGrande(),
    ancora: { x: 29, y: 50 },
    solido: { ox: -6, oy: -5, w: 12, h: 5 },
    sombra: { rx: 22, ry: 5 },
    copa: { ox: -26, oy: -26, w: 54, h: 34, z: 10 },
  },
  cavalete: {
    sprite: criarSpriteCavalete(),
    ancora: { x: 8, y: 11 },
    solido: { ox: -8, oy: -5, w: 16, h: 5 },
    sombra: { rx: 8, ry: 2 },
    baixo: true,
  },
  barreiraLado: {
    sprite: criarSpriteBarreiraLado(),
    ancora: { x: 5, y: 21 },
    solido: { ox: -4, oy: -16, w: 8, h: 16 },
    sombra: { rx: 5, ry: 2 },
    baixo: true,
  },
  arbusto: {
    sprite: criarSpriteArbusto(),
    ancora: { x: 10, y: 13 },
    solido: { ox: -8, oy: -5, w: 16, h: 5 },
    sombra: { rx: 9, ry: 3 },
  },
  poste: {
    sprite: criarSpritePoste(),
    ancora: { x: 6, y: 47 },
    solido: { ox: -4, oy: -5, w: 8, h: 5 },
    sombra: { rx: 6, ry: 2 },
  },
  // (x, y) é o pé do poste; quem passa entre o pé e a casa fica por baixo dele
  posteCaido: {
    sprite: criarSpritePosteCaido(),
    ancora: { x: POSTE_CAIDO.margemX, y: POSTE_CAIDO.margemY + POSTE_CAIDO.dy },
    solido: { ox: -5, oy: -5, w: 10, h: 6 },
    sombra: { rx: 6, ry: 2 },
  },
  hidrante: {
    sprite: criarSpriteHidrante(),
    recarrega: 'agua', // o posto de recarga da água (ver props-recarga.js)
    ancora: { x: 5, y: 11 },
    solido: { ox: -4, oy: -4, w: 8, h: 4 },
    sombra: { rx: 5, ry: 2 },
  },
};

// ---------- Casas ----------

function pintarTelhado(ctx, x, y, w, h, cor) {
  const K = PAL.contorno;
  rect(ctx, x, y, w, h, cor.base);
  for (let fila = 0, fy = y + 3; fy < y + h - 3; fila++, fy += 4) {
    rect(ctx, x, fy, w, 1, cor.clara);
    rect(ctx, x, fy + 3, w, 1, cor.esc);
    for (let sx = x + (fila % 2) * 4; sx < x + w; sx += 8) rect(ctx, sx, fy + 1, 1, 2, cor.esc);
  }
  rect(ctx, x, y, w, 3, cor.esc);
  rect(ctx, x, y + 1, w, 1, cor.base);
  rect(ctx, x, y + h - 3, w, 2, cor.esc);
  rect(ctx, x, y + h - 1, w, 1, K);
  rect(ctx, x, y, 1, h, K);
  rect(ctx, x + w - 1, y, 1, h, K);
}

function pintarChamine(ctx, x, y) {
  const K = PAL.contorno;
  rect(ctx, x - 1, y, 12, 15, K);
  rect(ctx, x, y + 1, 10, 13, '#b05038');
  for (let r = 0; r < 13; r += 3) {
    rect(ctx, x, y + 1 + r, 10, 1, '#783020');
    for (let b = ((r / 3) % 2) * 2; b < 10; b += 5) px(ctx, x + b, y + 2 + r, '#783020');
  }
  rect(ctx, x - 2, y, 14, 3, K);
  rect(ctx, x - 1, y, 12, 2, '#585868');
  rect(ctx, x - 1, y, 12, 1, '#7a7a88');
}

function pintarJanela(ctx, x, y) {
  const K = PAL.contorno;
  const moldura = '#f0f0f4';
  const reflexo = '#d8f0ff';
  rect(ctx, x - 1, y - 1, 16, 15, K);
  rect(ctx, x, y, 14, 13, moldura);
  rect(ctx, x + 1, y + 1, 12, 11, '#4a80c8');
  rect(ctx, x + 1, y + 1, 12, 4, '#78b0e8');
  px(ctx, x + 2, y + 4, reflexo);
  px(ctx, x + 3, y + 3, reflexo);
  px(ctx, x + 4, y + 2, reflexo);
  px(ctx, x + 9, y + 4, reflexo);
  px(ctx, x + 10, y + 3, reflexo);
  rect(ctx, x + 6, y + 1, 2, 11, moldura);
  rect(ctx, x + 1, y + 6, 12, 1, moldura);
  rect(ctx, x - 1, y + 12, 16, 3, '#7a4424');
  rect(ctx, x - 1, y + 12, 16, 1, '#a0643a');
  rect(ctx, x - 1, y + 14, 16, 1, K);
  for (let i = 0; i < 5; i++) {
    const fx = x + 1 + i * 3;
    px(ctx, fx, y + 11, i % 2 ? '#f8d030' : '#f84848');
    px(ctx, fx + 1, y + 11, '#2f7a2c');
  }
}

function pintarPorta(ctx, dx, dy, c) {
  const K = PAL.contorno;
  rect(ctx, dx - 4, dy - 6, 20, 1, K);
  rect(ctx, dx - 4, dy - 5, 20, 3, c.telhado.base);
  rect(ctx, dx - 4, dy - 5, 20, 1, c.telhado.clara);
  rect(ctx, dx - 4, dy - 2, 20, 1, K);

  rect(ctx, dx - 1, dy - 1, 14, 24, K);
  if (c.portaAberta) {
    // só o vão, com o escuro de dentro da casa: a folha é um objeto à parte (porta.js)
    rect(ctx, dx, dy, 12, 23, '#1c1420');
    rect(ctx, dx, dy, 12, 9, '#100c14');
    rect(ctx, dx, dy + 19, 12, 4, '#4a3428');
    rect(ctx, dx, dy + 19, 12, 1, '#2c2024');
    rect(ctx, dx + 11, dy, 1, 23, '#2c2024');
  } else {
    rect(ctx, dx, dy, 12, 23, c.portaCor.base);
    rect(ctx, dx + 2, dy + 2, 8, 7, c.portaCor.esc);
    rect(ctx, dx + 2, dy + 11, 8, 10, c.portaCor.esc);
    px(ctx, dx + 9, dy + 12, '#f8d030');
    px(ctx, dx + 9, dy + 13, '#c09818');
  }

  rect(ctx, dx - 3, dy + 23, 18, 3, PAL.pedra);
  rect(ctx, dx - 3, dy + 23, 18, 1, PAL.pedraClara);
  rect(ctx, dx - 3, dy + 25, 18, 1, PAL.pedraEsc);
}

// Casa com telhado (visto de cima) e fachada. Ocupa do topo da tela até y = 64.
function pintarCasa(ctx, c) {
  const K = PAL.contorno;
  const alturaTelhado = 28;
  const base = 64;
  const x0 = c.x + 2;
  const largura = c.w - 4;
  const altura = base - alturaTelhado;

  rect(ctx, x0, alturaTelhado, largura, altura, c.parede.base);
  for (let y = alturaTelhado + 4; y < base - 4; y += 4) {
    rect(ctx, x0, y, largura, 1, c.parede.esc);
    rect(ctx, x0, y + 1, largura, 1, c.parede.clara);
  }
  rect(ctx, x0, alturaTelhado, 1, altura, K);
  rect(ctx, x0 + largura - 1, alturaTelhado, 1, altura, K);
  rect(ctx, x0 + 1, alturaTelhado, 2, altura, c.parede.clara);
  rect(ctx, x0 + largura - 3, alturaTelhado, 2, altura, c.parede.esc);

  rect(ctx, x0, base - 4, largura, 4, PAL.pedraEsc);
  rect(ctx, x0, base - 4, largura, 1, PAL.pedra);
  rect(ctx, x0, base - 1, largura, 1, K);

  rect(ctx, c.x + 1, base, c.w - 2, 2, PAL.sombra);

  c.janelas.forEach((jx) => pintarJanela(ctx, c.x + jx, alturaTelhado + 6));
  pintarPorta(ctx, c.x + c.porta - 6, base - 23, c);
  pintarTelhado(ctx, c.x, 0, c.w, alturaTelhado, c.telhado);
  if (c.chamine) pintarChamine(ctx, c.x + 52, 2);

  rect(ctx, x0 + 1, alturaTelhado, largura - 2, 2, PAL.sombra);
}
