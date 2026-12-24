// Caixa de madeira: quebra com dois golpes de machado.
// No primeiro ela racha e amassa; no segundo se desfaz em tábuas que voam, quicam no
// chão e somem, deixando só umas lascas. Bloqueia a passagem e o jato enquanto inteira.

const CAIXA_COR = {
  K: '#101018',
  brilho: '#f8d898',
  claro: '#e0a860',
  medio: '#c08040',
  escuro: '#8a5428',
  sombra: '#5e3418',
  fibra: '#f8e8c0', // madeira exposta nas rachaduras
  prego: '#9aa0b0',
  pregoClaro: '#e0e4ec',
};

// a caixa ocupa 18x20 a partir de (1, 1); a margem guarda espaço para os amassados
const CAIXA_ANCORA = { x: 10, y: 20 };

function pintarCaixa(ctx, rachada) {
  const C = CAIXA_COR;
  const K = C.K;
  const o = { x: 1, y: 1 };
  const r = (x, y, w, h, cor) => rect(ctx, o.x + x, o.y + y, w, h, cor);
  const p = (x, y, cor) => px(ctx, o.x + x, o.y + y, cor);

  // silhueta
  r(1, 0, 16, 20, K);
  r(0, 1, 18, 18, K);

  // tampo, visto de cima: três tábuas
  r(1, 1, 16, 6, C.claro);
  r(1, 1, 16, 1, C.brilho);
  r(1, 3, 16, 1, C.medio);
  r(1, 5, 16, 1, C.medio);
  for (let x = 1; x < 17; x++) {
    for (let y = 2; y < 7; y += 2) {
      if (hash2(x * 3, y * 7) > 0.8) p(x, y, C.medio);
    }
  }
  r(1, 6, 16, 1, C.escuro);

  // frente: moldura de tábuas grossas
  r(1, 7, 16, 11, C.claro);
  r(1, 7, 16, 1, C.brilho);
  r(1, 9, 16, 1, C.escuro);
  r(1, 16, 16, 1, C.brilho);
  r(1, 18, 16, 1, C.escuro);
  r(1, 7, 1, 12, C.brilho);
  r(16, 7, 1, 12, C.escuro);

  // painel interno: tábuas verticais na sombra da moldura
  r(4, 10, 10, 6, C.medio);
  r(4, 10, 10, 1, C.sombra);
  [6, 9, 12].forEach((x) => r(x, 11, 1, 5, C.escuro));
  r(3, 10, 1, 6, C.escuro);
  r(14, 10, 1, 6, C.brilho);

  // travessa diagonal
  for (let x = 4; x <= 13; x++) {
    const y = Math.round(15 - ((x - 4) * 5) / 9);
    p(x, y, C.claro);
    p(x, y - 1, C.brilho);
    if (y + 1 <= 15) p(x, y + 1, C.escuro);
  }

  // pregos nos cantos da moldura
  [[2, 8], [15, 8], [2, 17], [15, 17]].forEach(([x, y]) => {
    p(x, y, C.prego);
    p(x, y - 1, C.pregoClaro);
  });

  if (!rachada) return;

  // --- estragos do primeiro golpe ---

  // a tábua de baixo solta do lado direito: desce 1px, deixando uma fresta escura
  ctx.drawImage(ctx.canvas, o.x + 10, o.y + 16, 8, 4, o.x + 10, o.y + 17, 8, 4);
  r(10, 16, 7, 1, C.sombra);
  p(10, 17, C.escuro);

  // amassado no tampo: a borda de cima afunda e a madeira em volta escurece
  ctx.clearRect(o.x + 6, o.y, 5, 1);
  r(6, 1, 5, 1, K);
  r(6, 2, 5, 1, C.medio);
  r(7, 3, 3, 1, C.escuro);
  p(5, 2, C.medio);
  p(11, 2, C.medio);

  // lasca arrancada no canto de cima, à esquerda
  ctx.clearRect(o.x, o.y, 2, 2);
  ctx.clearRect(o.x, o.y + 2, 1, 1);
  p(2, 0, K);
  p(1, 1, K);
  p(2, 1, K);
  p(0, 2, K);
  p(1, 2, K);
  p(2, 2, C.fibra);
  p(1, 3, C.fibra);

  // rachadura fina: sai do amassado, cruza a moldura e desce pelo painel
  const racha = [[9, 3], [10, 4], [10, 5], [11, 6], [11, 7], [10, 8], [10, 9], [9, 10], [9, 11], [10, 12], [10, 13], [9, 14]];
  racha.forEach(([x, y], i) => {
    p(x, y, i < 3 ? C.sombra : K);
    if (i % 3 === 1) p(x + 1, y, C.fibra);
  });
  p(8, 11, C.sombra);
  p(12, 8, C.sombra);

  // a travessa partiu no meio: a ponta de baixo cedeu 1px
  for (let x = 4; x <= 8; x++) {
    const y = Math.round(15 - ((x - 4) * 5) / 9);
    p(x, y - 1, C.escuro);
    p(x, y, C.brilho);
    p(x, y + 1, C.claro);
  }
  p(8, 12, C.fibra);

  // prego saltado para fora
  p(15, 8, C.escuro);
  p(15, 7, C.escuro);
  p(18, 7, C.pregoClaro);
  p(18, 8, C.prego);
}

function silhuetaBranca(src) {
  return makeCanvas(src.width, src.height, (ctx) => {
    ctx.drawImage(src, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    rect(ctx, 0, 0, src.width, src.height, '#ffffff');
  });
}

function girarSprite(src, q) {
  const w = q % 2 ? src.height : src.width;
  const h = q % 2 ? src.width : src.height;
  // translação inteira para cada quarto de volta, sem meio pixel
  const desloc = [[0, 0], [src.height, 0], [src.width, src.height], [0, src.width]][q];
  return makeCanvas(w, h, (ctx) => {
    ctx.translate(desloc[0], desloc[1]);
    ctx.rotate(q * Math.PI / 2);
    ctx.drawImage(src, 0, 0);
  });
}

const SPRITES_CAIXA = (function () {
  const inteira = makeCanvas(20, 22, (ctx) => pintarCaixa(ctx, false));
  const rachada = makeCanvas(20, 22, (ctx) => pintarCaixa(ctx, true));

  // pedaços que voam quando a caixa se desfaz
  const C = CAIXA_COR;
  const pal = { K: C.K, L: C.brilho, C: C.claro, M: C.medio, E: C.escuro, F: C.fibra, N: C.prego };
  const pedacos = [
    ['KKKKKKKK.', 'KLLLLLLCK', 'KCCCCCCEK', '.KKKKKKK.'],
    ['.KKKKK', 'KLLCCK', 'KCCMEK', 'KKKKK.'],
    ['KKK...', 'KLCK..', 'KCMKKK', 'KCCLLK', '.KKKKK'],
    ['KK...', 'KFK..', '.KCK.', '..KEK', '...KK'],
    ['.KKK', 'KLNK', 'KCEK', '.KKK'],
    ['KKKKKK', 'KFCCMK', '.KKKK.'],
    ['.KK.', 'KLCK', 'KMEK', 'KCMK', '.KK.'],
  ].map((linhas) => {
    const s = makeSprite(linhas, pal);
    return [0, 1, 2, 3].map((q) => (q ? girarSprite(s, q) : s));
  });

  // partes grandes em que a caixa rachada se desmonta; as bordas cortadas ganham contorno
  const recortar = (x, y, w, h, bordas) => makeCanvas(w, h, (ctx) => {
    ctx.drawImage(rachada, x, y, w, h, 0, 0, w, h);
    ctx.globalCompositeOperation = 'source-atop';
    if (bordas.includes('cima')) rect(ctx, 0, 0, w, 1, C.K);
    if (bordas.includes('baixo')) rect(ctx, 0, h - 1, w, 1, C.K);
    if (bordas.includes('esq')) rect(ctx, 0, 0, 1, h, C.K);
    if (bordas.includes('dir')) rect(ctx, w - 1, 0, 1, h, C.K);
  });
  const partes = {
    tampa: recortar(0, 0, 20, 9, ['baixo']),
    esquerda: recortar(0, 8, 11, 13, ['cima', 'dir']),
    direita: recortar(10, 8, 10, 14, ['cima', 'esq']),
  };

  return {
    inteira,
    rachada,
    brancas: [silhuetaBranca(inteira), silhuetaBranca(rachada)],
    pedacos,
    partes,
  };
}());

function createCaixa(x, y) {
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
  };
}

// pegada no chão (colisão) e corpo inteiro (para o machado acertar)
function solidoCaixa(c) {
  return { x: c.x - 9, y: c.y - 7, w: 18, h: 7 };
}

function corpoCaixa(c) {
  return { x: c.x - 9, y: c.y - 20, w: 18, h: 20 };
}

function caixaInteira(c) {
  return !c.quebrada;
}

function lancarPedaco(c, tipo, dir, forca) {
  const lado = rand(-1, 1);
  c.pedacos.push({
    x: c.x + lado * 7,
    y: c.y - rand(0, 5),
    z: rand(4, 14),
    vx: lado * rand(20, 50) * forca + dir.x * rand(25, 55),
    vy: rand(-25, 25) * forca + dir.y * rand(20, 45),
    vz: rand(70, 130) * forca,
    imgs: SPRITES_CAIXA.pedacos[tipo],
    gira: true,
    giro: Math.floor(rand(0, 4)),
    giroT: 0,
    parado: false,
  });
}

// Parte grande (tampa ou painel): sai exatamente de onde estava na caixa, sem girar.
// dx: onde fica o centro da parte em relação ao centro da caixa; alto: altura da base dela.
function lancarParte(c, img, dx, alto, vx, vy, vz) {
  c.pedacos.push({
    x: c.x + dx,
    y: c.y,
    z: alto,
    vx,
    vy,
    vz,
    imgs: [img],
    gira: false,
    giro: 0,
    giroT: 0,
    parado: false,
  });
}

function emitirLascas(c, ps, qtd, dir) {
  for (let i = 0; i < qtd; i++) {
    emit(ps, {
      x: c.x + rand(-7, 7),
      y: c.y - rand(4, 16),
      vx: rand(-45, 45) + dir.x * 30,
      vy: rand(-80, -35) + dir.y * 20,
      ay: 260,
      life: rand(0.35, 0.6),
      size: Math.random() < 0.3 ? 2 : 1,
      colors: [CAIXA_COR.fibra, CAIXA_COR.claro, CAIXA_COR.medio, CAIXA_COR.escuro],
      fade: false,
    });
  }
}

function emitirPoeira(c, ps, qtd, espalha) {
  for (let i = 0; i < qtd; i++) {
    const ang = rand(0, Math.PI * 2);
    const v = rand(8, 26) * espalha;
    emit(ps, {
      x: c.x + Math.cos(ang) * rand(2, 8),
      y: c.y - 3 + Math.sin(ang) * rand(1, 4) - rand(0, 8),
      vx: Math.cos(ang) * v,
      vy: Math.sin(ang) * v * 0.5 - rand(4, 12),
      drag: 3,
      life: rand(0.5, 0.9),
      size: 2,
      grow: 4,
      colors: ['#eee4d0', '#d0c4ac', '#a89c88'],
      alpha: 0.75,
    });
  }
}

const CAIXA_GOLPES = 2;

// um golpe de machado na caixa; dir: para onde o golpe empurra
function baterNaCaixa(c, ps, dir) {
  if (c.quebrada) return;
  c.golpes += 1;
  c.tremor = 0.22;
  c.flash = 0.07;

  if (c.golpes < CAIXA_GOLPES) {
    Som.machadoAcerto();
    emitirLascas(c, ps, 10, dir);
    emitirPoeira(c, ps, 4, 0.6);
    lancarPedaco(c, 3, dir, 0.6);
    return;
  }

  c.quebrada = true;
  Som.caixaQuebra();
  emitirLascas(c, ps, 22, dir);
  emitirPoeira(c, ps, 16, 1.2);
  // a caixa se desmonta: a tampa pula, os painéis tombam para os lados e as tábuas voam
  const partes = SPRITES_CAIXA.partes;
  lancarParte(c, partes.tampa, 0, 12, rand(-15, 15) + dir.x * 30, dir.y * 25 - 6, 115);
  lancarParte(c, partes.esquerda, -5, 0, -38 + dir.x * 20, rand(-6, 6) + dir.y * 15, 55);
  lancarParte(c, partes.direita, 5, 0, 38 + dir.x * 20, rand(-6, 6) + dir.y * 15, 55);
  const tipos = [0, 0, 1, 2, 4, 5, 6, 3];
  tipos.forEach((t) => lancarPedaco(c, t, dir, 1));

  // lascas miúdas que ficam no chão para sempre
  const cores = [CAIXA_COR.claro, CAIXA_COR.medio, CAIXA_COR.escuro, CAIXA_COR.fibra];
  for (let i = 0; i < 14; i++) {
    c.lascas.push({
      x: Math.round(c.x + rand(-11, 11)),
      y: Math.round(c.y - rand(0, 8)),
      w: Math.random() < 0.4 ? 2 : 1,
      cor: cores[i % cores.length],
    });
  }
}

const CAIXA_GRAVIDADE = 420;
const CAIXA_PEDACO_VIDA = 2.4; // depois de parados, os pedaços piscam e somem

function updateCaixa(c, dt) {
  c.tremor = Math.max(0, c.tremor - dt);
  c.flash = Math.max(0, c.flash - dt);

  let todosParados = true;
  for (const p of c.pedacos) {
    if (p.parado) continue;
    todosParados = false;
    p.vz -= CAIXA_GRAVIDADE * dt;
    p.z += p.vz * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.giroT += dt;
    if (p.gira && p.giroT >= 0.07) {
      p.giroT = 0;
      p.giro = (p.giro + (p.vx >= 0 ? 1 : 3)) % 4;
    }
    if (p.z <= 0) {
      p.z = 0;
      if (p.vz < -45) {
        // quica, perdendo força
        Som.tabuaQuica(p.imgs[0].width, clamp(-p.vz / 140, 0.25, 1));
        p.vz = -p.vz * 0.38;
        p.vx *= 0.55;
        p.vy *= 0.55;
      } else {
        p.parado = true;
        // deita no chão: de pé ou deitado conforme o giro, sempre na horizontal
        if (p.giro % 2) p.giro = (p.giro + 1) % 4;
      }
    }
  }

  if (c.quebrada && todosParados && c.pedacos.length) {
    c.fimT += dt;
    if (c.fimT >= CAIXA_PEDACO_VIDA) c.pedacos = [];
  } else if (!c.quebrada && todosParados && c.pedacos.length) {
    // a farpa do primeiro golpe some sozinha depois de um tempo
    c.fimT += dt;
    if (c.fimT >= CAIXA_PEDACO_VIDA) {
      c.pedacos = [];
      c.fimT = 0;
    }
  }
}

// Camada do chão: sombra da caixa ou lascas que sobraram
function drawCaixaChao(ctx, c) {
  if (!c.quebrada) {
    fillEllipse(ctx, c.x, c.y - 1, 10, 3, COR_SOMBRA);
    return;
  }
  c.lascas.forEach((l) => rect(ctx, l.x, l.y, l.w, 1, l.cor));
}

function drawPedacoCaixa(ctx, c, p) {
  // perto do fim, os pedaços parados piscam antes de sumir
  if (p.parado && c.fimT > CAIXA_PEDACO_VIDA - 0.8 && Math.floor(c.fimT * 16) % 2) return;
  const img = p.imgs[p.giro];
  const sx = Math.round(p.x);
  const sy = Math.round(p.y);
  const rx = Math.max(1, Math.round(img.width / 2 - p.z * 0.08));
  fillEllipse(ctx, sx, sy, rx, 1, COR_SOMBRA);
  ctx.drawImage(img, sx - Math.floor(img.width / 2), sy - Math.round(p.z) - img.height + 1);
}

// Entradas para a ordenação por profundidade (caixa e cada pedaço solto)
function camadasCaixa(ctx, c) {
  const camadas = c.pedacos.map((p) => ({ y: p.y, draw: () => drawPedacoCaixa(ctx, c, p) }));
  if (!c.quebrada) {
    camadas.push({
      y: c.y,
      draw: () => {
        const i = c.golpes > 0 ? 1 : 0;
        const img = i ? SPRITES_CAIXA.rachada : SPRITES_CAIXA.inteira;
        const balanco = c.tremor > 0 ? (Math.floor(c.tremor * 40) % 2 ? 1 : -1) : 0;
        const x = c.x - CAIXA_ANCORA.x + balanco;
        const y = c.y - CAIXA_ANCORA.y;
        ctx.drawImage(img, x, y);
        if (c.flash > 0) ctx.drawImage(SPRITES_CAIXA.brancas[i], x, y);
      },
    });
  }
  return camadas;
}
