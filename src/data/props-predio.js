// Fachada do prédio da fase 2 (cenário externo): tijolinho, lajes de concreto, janelas,
// o térreo de granito e a entrada com toldo

const FACHADA_PREDIO = {
  tijolo: '#b4583c',
  tijoloClaro: '#cc7450',
  tijoloEsc: '#8a3c28',
  junta: '#6e2c1e',
  concreto: '#d4ccbc',
  concretoClaro: '#ece6d8',
  concretoEsc: '#a89c88',
  granito: '#74748a',
  granitoClaro: '#9494a8',
  granitoEsc: '#505064',
  toldo: '#2c8050',
  toldoClaro: '#48a870',
  toldoEsc: '#1c5838',
  andar: 20, // altura de cada andar na fachada
  terreo: 32, // altura do térreo, com a cornija
};

function pintarTijolos(ctx, x, y, w, h) {
  const f = FACHADA_PREDIO;
  rect(ctx, x, y, w, h, f.tijolo);
  for (let gy = Math.max(0, y); gy < y + h; gy++) {
    const fila = Math.floor(gy / 4);
    for (let gx = x; gx < x + w; gx++) {
      if (gy % 4 === 3 || (gx + (fila % 2) * 4) % 8 === 7) px(ctx, gx, gy, f.junta);
      else if (gy % 4 === 0 && hash2(gx, gy) > 0.4) px(ctx, gx, gy, f.tijoloClaro);
      else if (hash2(gx + 9, gy + 3) < 0.07) px(ctx, gx, gy, f.tijoloEsc);
    }
  }
}

// janela de apartamento; tipo: 0 = vidro limpo, 1 = cortina, 2 = persiana, 3 = floreira
function pintarJanelaPredio(ctx, x, y, tipo) {
  const K = PAL.contorno;
  const f = FACHADA_PREDIO;
  const moldura = '#f0f0f4';
  rect(ctx, x, y, 16, 13, K);
  rect(ctx, x + 1, y + 1, 14, 11, moldura);
  rect(ctx, x + 2, y + 2, 12, 9, '#3c6cb0');
  rect(ctx, x + 2, y + 2, 12, 4, '#6c9ce0');
  [[3, 5], [4, 4], [5, 3], [10, 5], [11, 4]].forEach(([dx, dy]) => px(ctx, x + dx, y + dy, '#d8f0ff'));
  if (tipo === 1) {
    rect(ctx, x + 2, y + 2, 4, 9, '#f0e0c0');
    rect(ctx, x + 10, y + 2, 4, 9, '#f0e0c0');
    rect(ctx, x + 4, y + 2, 1, 9, '#c8b088');
    rect(ctx, x + 11, y + 2, 1, 9, '#c8b088');
  } else if (tipo === 2) {
    for (let yy = 2; yy < 8; yy += 2) rect(ctx, x + 2, y + yy, 12, 1, '#e0e0e8');
  }
  rect(ctx, x + 7, y + 2, 2, 9, moldura);
  // peitoril
  rect(ctx, x - 1, y + 12, 18, 3, K);
  rect(ctx, x, y + 12, 16, 1, f.concretoClaro);
  rect(ctx, x, y + 13, 16, 1, f.concretoEsc);
  if (tipo === 3) {
    for (let i = 0; i < 5; i++) {
      px(ctx, x + 1 + i * 3, y + 11, i % 2 ? '#f8d030' : '#f84848');
      px(ctx, x + 2 + i * 3, y + 11, '#2f7a2c');
    }
  }
}

// janelão da escadaria, no meio do prédio: vidro fosco de alto a baixo do andar
function pintarJanelaEscadaria(ctx, x, y, h) {
  const K = PAL.contorno;
  const caixilho = '#e0e4ec';
  rect(ctx, x, y, 14, h, K);
  rect(ctx, x + 1, y, 12, h, caixilho);
  rect(ctx, x + 2, y + 1, 10, h - 2, '#88b8d0');
  rect(ctx, x + 2, y + 1, 10, Math.floor(h / 3), '#a8d0e4');
  for (let i = 0; i < 7; i++) px(ctx, x + 10 - i, y + 3 + i, '#d8f0f8');
  rect(ctx, x + 6, y + 1, 2, h - 2, caixilho);
  rect(ctx, x + 2, y + Math.floor(h / 2), 10, 1, caixilho);
}

// janela larga do térreo, com grade de ferro e floreira
function pintarJanelaTerreo(ctx, x, y) {
  const K = PAL.contorno;
  const f = FACHADA_PREDIO;
  const ferro = '#28283a';
  rect(ctx, x, y, 34, 15, K);
  rect(ctx, x + 1, y + 1, 32, 13, '#f0f0f4');
  rect(ctx, x + 2, y + 2, 30, 11, '#34609c');
  rect(ctx, x + 2, y + 2, 30, 4, '#5c8cd0');
  for (let i = 0; i < 5; i++) {
    px(ctx, x + 9 - i, y + 3 + i, '#d8f0ff');
    px(ctx, x + 25 - i, y + 3 + i, '#d8f0ff');
  }
  for (let xx = x + 5; xx < x + 31; xx += 4) rect(ctx, xx, y + 2, 1, 11, ferro);
  rect(ctx, x + 2, y + 7, 30, 1, ferro);
  // floreira
  rect(ctx, x - 1, y + 14, 36, 5, K);
  rect(ctx, x, y + 15, 34, 3, '#7a4424');
  rect(ctx, x, y + 15, 34, 1, '#a0643a');
  for (let i = 0; i < 11; i++) {
    px(ctx, x + 1 + i * 3, y + 13, PAL.flores[i % PAL.flores.length]);
    px(ctx, x + 2 + i * 3, y + 13, PAL.gramaEsc);
    px(ctx, x + 1 + i * 3, y + 14, PAL.gramaEsc);
    px(ctx, x + 2 + i * 3, y + 14, f.toldo);
  }
}

// entrada: porta dupla de vidro, o toldo listrado por cima, uma lanterna de cada lado e
// o degrau de pedra na calçada. cx: meio da porta; base: a soleira
function pintarEntradaPredio(ctx, cx, base) {
  const K = PAL.contorno;
  const f = FACHADA_PREDIO;
  const y = base - 24;
  // caixilho de aço e as duas folhas de vidro
  rect(ctx, cx - 15, y - 1, 30, 25, K);
  rect(ctx, cx - 14, y, 28, 24, '#c8c8d4');
  rect(ctx, cx - 14, y, 28, 1, '#f0f0f4');
  rect(ctx, cx - 13, y + 1, 26, 23, K);
  [cx - 13, cx + 1].forEach((fx, i) => {
    rect(ctx, fx, y + 2, 12, 21, '#24486c');
    rect(ctx, fx, y + 2, 12, 8, '#3c6c98');
    for (let k = 0; k < 7; k++) {
      px(ctx, fx + 8 - k, y + 4 + k, '#a8d0e8');
      px(ctx, fx + 10 - k, y + 7 + k, '#6c9cc0');
    }
    // puxador de latão, perto do meio
    const hx = i ? fx + 1 : fx + 10;
    rect(ctx, hx, y + 10, 1, 6, '#f8d030');
    px(ctx, hx, y + 10, '#fff0a0');
    // chapa de aço embaixo
    rect(ctx, fx, y + 20, 12, 3, '#9098a8');
    rect(ctx, fx, y + 20, 12, 1, '#c8d0dc');
  });
  // toldo listrado de verde e branco, com a barra recortada
  rect(ctx, cx - 21, y - 11, 42, 9, K);
  for (let xx = 0; xx < 40; xx++) {
    const gx = cx - 20 + xx;
    const verde = Math.floor(xx / 4) % 2 === 0;
    rect(ctx, gx, y - 10, 1, 7, verde ? f.toldo : '#f0f0f0');
    px(ctx, gx, y - 10, verde ? f.toldoClaro : '#ffffff');
    px(ctx, gx, y - 4, verde ? f.toldoEsc : '#c0c0c8');
    if (xx % 4 !== 3) {
      rect(ctx, gx, y - 3, 1, 2, verde ? f.toldoEsc : '#c0c0c8');
      px(ctx, gx, y - 1, K);
    }
  }
  rect(ctx, cx - 14, y, 28, 2, 'rgba(16,16,40,0.35)');
  // lanternas
  [cx - 22, cx + 17].forEach((lx) => {
    fillEllipse(ctx, lx + 2, y + 9, 5, 5, 'rgba(255,240,160,0.22)');
    ctx.drawImage(makeSprite([
      '.KKK.',
      'KKKKK',
      'KwyyK',
      'KyyyK',
      'KyyYK',
      '.KKK.',
    ], { K, w: '#fffce0', y: '#ffe890', Y: '#e8b840' }), lx, y + 6);
  });
  // degrau de pedra
  rect(ctx, cx - 17, base, 34, 3, PAL.pedra);
  rect(ctx, cx - 17, base, 34, 1, PAL.pedraClara);
  rect(ctx, cx - 17, base + 2, 34, 1, PAL.pedraEsc);
}

// Prédio alto, de tijolinho: vai do chão (p.base) até passar do alto da tela, sem topo à
// vista. Térreo revestido de granito, com a entrada no meio (p.porta: meio da porta, a
// partir de p.x); em cima, os andares se repetem, com o janelão da escadaria no centro.
function pintarPredio(ctx, p) {
  const K = PAL.contorno;
  const f = FACHADA_PREDIO;
  const cx = p.x + p.porta;
  const cornija = p.base - f.terreo;
  const colunas = [12, 40, p.w - 56, p.w - 28];

  // andares: laje de concreto em cima, tijolinho e as janelas
  pintarTijolos(ctx, p.x, 0, p.w, cornija);
  for (let k = 0, yt = cornija - f.andar; yt > -f.andar; k++, yt -= f.andar) {
    rect(ctx, p.x, yt, p.w, 1, f.concretoClaro);
    rect(ctx, p.x, yt + 1, p.w, 1, f.concreto);
    rect(ctx, p.x, yt + 2, p.w, 1, f.concretoEsc);
    rect(ctx, p.x, yt + 3, p.w, 1, f.junta);
    colunas.forEach((jx, col) => {
      pintarJanelaPredio(ctx, p.x + jx, yt + 5, Math.floor(hash2(col * 7 + k * 13 + 2, k * 5 + col) * 4));
    });
    pintarJanelaEscadaria(ctx, cx - 7, yt + 4, f.andar - 4);
  }

  // cornija entre os andares e o térreo
  rect(ctx, p.x, cornija, p.w, 5, K);
  rect(ctx, p.x, cornija + 1, p.w, 1, f.concretoClaro);
  rect(ctx, p.x, cornija + 2, p.w, 1, f.concreto);
  rect(ctx, p.x, cornija + 3, p.w, 1, f.concretoEsc);

  // térreo: placas de granito
  const ty = cornija + 5;
  rect(ctx, p.x, ty, p.w, p.base - ty, f.granito);
  for (let gy = ty; gy < p.base; gy++) {
    const m = (gy - ty) % 7;
    const fila = Math.floor((gy - ty) / 7);
    for (let gx = p.x; gx < p.x + p.w; gx++) {
      if (m === 6 || (gx - p.x + (fila % 2) * 8) % 16 === 15) px(ctx, gx, gy, f.granitoEsc);
      else if (m === 0 || hash2(gx + 3, gy + 7) > 0.9) px(ctx, gx, gy, f.granitoClaro);
      else if (hash2(gx + 5, gy + 1) < 0.08) px(ctx, gx, gy, f.granitoEsc);
    }
  }
  rect(ctx, p.x, ty, p.w, 2, PAL.sombra);
  rect(ctx, p.x, p.base - 3, p.w, 2, f.granitoEsc);
  rect(ctx, p.x, p.base - 1, p.w, 1, K);

  pintarJanelaTerreo(ctx, p.x + 13, ty + 4);
  pintarJanelaTerreo(ctx, p.x + p.w - 47, ty + 4);
  pintarEntradaPredio(ctx, cx, p.base);

  // pilastras de concreto nas duas quinas, de alto a baixo
  [p.x, p.x + p.w - 6].forEach((qx) => {
    rect(ctx, qx, 0, 6, p.base, K);
    rect(ctx, qx + 1, 0, 4, p.base - 1, f.concreto);
    rect(ctx, qx + 1, 0, 1, p.base - 1, f.concretoClaro);
    rect(ctx, qx + 4, 0, 1, p.base - 1, f.concretoEsc);
    for (let yy = 6; yy < p.base - 2; yy += 10) rect(ctx, qx + 1, yy, 4, 1, f.concretoEsc);
  });

  rect(ctx, p.x + 1, p.base, p.w - 2, 2, PAL.sombra);
}
