// Objetos e pinturas do Parque Florestal (fase 12): a mata castigada pela seca.
//
// - arvoreSeca: a árvore de copa rala, de folhas amareladas e galhos à mostra;
// - pinheiro / pinheiroSeco: o pinheiro em camadas (o seco, amarronzado);
// - troncoCaido e pedra: baixos, seguram o herói, mas o jato reto passa por cima;
// - toco: o toco de árvore cortada (baixo também);
// - chafariz: a fonte do jardim da entrada (só enfeite: a água se enche no hidrante da rua);
// - portaoParque: o portão de ferro da entrada, com corrente e cadeado (três machadadas,
//   como o portão de tela da fase 4).
//
// E as pinturas de fundo: o capim seco, a trilha de terra, a mata fechada das beiradas, as
// manchas de queimado e o calçamento de pedra do jardim.

const FLORESTA_COR = {
  // capim seco
  capim: '#b8a456',
  capimEsc: '#98843e',
  capimClaro: '#d4c278',
  capimVerde: '#8c9a48',
  // terra da trilha
  terra: '#9c7a52',
  terraEsc: '#7c5c3c',
  terraClara: '#b8966a',
  // casca e cerne da madeira
  casca: '#6a4426',
  cascaEsc: '#48301a',
  cascaClara: '#8c6034',
  cerne: '#d8b47c',
  anel: '#a8804c',
};

// a copa da mata, de verde cansado a amarelo de seca
const COPA_SECA = { contorno: '#2a2410', escura: '#5c5020', media: '#8a7a2c', clara: '#b4a040', brilho: '#d8c464' };
const COPA_MATA = { contorno: '#10281a', escura: '#24502a', media: '#3e7232', clara: '#6c9440', brilho: '#a8b452' };
const COPA_PINHO = { contorno: '#0c2418', escura: '#1a4428', media: '#2a6034', clara: '#46803e', brilho: '#7aa04c' };
const COPA_PINHO_SECO = { contorno: '#2a1c0c', escura: '#5a3c18', media: '#7c5a24', clara: '#a07c34', brilho: '#c4a04c' };

// a mesma copa em tufos de pintarCopa (props-urbanos.js), com outras cores e, se "ralo", com
// buracos onde aparecem os galhos
function pintarCopaCores(ctx, blobs, w, h, cores, ralo = 0) {
  const dentro = (x, y) => blobs.some((b) => (x - b.x) ** 2 + (y - b.y) ** 2 <= b.r * b.r)
    && !(ralo && valueNoise(x * 0.5 + 7, y * 0.5 + 3) < ralo);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (!dentro(x, y)) continue;
      const borda = !dentro(x - 1, y) || !dentro(x + 1, y) || !dentro(x, y - 1) || !dentro(x, y + 1);
      if (borda) {
        px(ctx, x, y, cores.contorno);
        continue;
      }
      const dist = Math.hypot(x - w * 0.35, y - h * 0.2) / Math.max(w, h);
      const tufos = valueNoise(x * 0.45, y * 0.45);
      const l = 1.05 - dist * 1.3 + (tufos - 0.5) * 0.6 + (hash2(x, y) - 0.5) * 0.15;
      let cor = cores.escura;
      if (l > 0.78) cor = cores.brilho;
      else if (l > 0.55) cor = cores.clara;
      else if (l > 0.3) cor = cores.media;
      px(ctx, x, y, cor);
    }
  }
}

// um galho (linha de 1 px com contorno embaixo)
function pintarGalho(ctx, pontos) {
  for (let i = 0; i < pontos.length - 1; i++) {
    const [x0, y0] = pontos[i];
    const [x1, y1] = pontos[i + 1];
    const passos = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
    for (let s = 0; s <= passos; s++) {
      const x = Math.round(x0 + ((x1 - x0) * s) / passos);
      const y = Math.round(y0 + ((y1 - y0) * s) / passos);
      px(ctx, x, y + 1, PAL.contorno);
      px(ctx, x, y, FLORESTA_COR.casca);
    }
  }
}

// ---------- árvore seca ----------
function criarSpriteArvoreSeca() {
  return makeCanvas(30, 40, (ctx) => {
    const F = FLORESTA_COR;
    rect(ctx, 11, 20, 8, 20, PAL.contorno);
    rect(ctx, 12, 20, 6, 19, F.casca);
    rect(ctx, 12, 20, 2, 19, F.cascaClara);
    rect(ctx, 16, 20, 2, 19, F.cascaEsc);
    rect(ctx, 9, 38, 2, 2, PAL.contorno);
    rect(ctx, 19, 38, 2, 2, PAL.contorno);
    // os galhos abertos, que aparecem pelos buracos da copa
    pintarGalho(ctx, [[14, 21], [9, 14], [4, 12]]);
    pintarGalho(ctx, [[16, 21], [21, 13], [26, 11]]);
    pintarGalho(ctx, [[15, 20], [15, 8], [13, 3]]);
    pintarGalho(ctx, [[10, 15], [7, 19]]);
    pintarGalho(ctx, [[21, 14], [24, 19]]);
    pintarCopaCores(ctx, [
      { x: 15, y: 12, r: 11 },
      { x: 7, y: 15, r: 6 },
      { x: 23, y: 15, r: 6 },
      { x: 15, y: 5, r: 5 },
    ], 30, 30, COPA_SECA, 0.3);
    // umas folhas mortas, cor de ferrugem
    [[6, 10], [20, 6], [24, 17], [11, 19], [17, 14]].forEach(([x, y]) => {
      px(ctx, x, y, '#c86a2c');
      px(ctx, x + 1, y, '#8c3c18');
    });
  });
}

// ---------- pinheiro, em camadas ----------
function criarSpritePinheiro(cores) {
  const W = 26;
  const C = 13;
  const camadas = [[0, 12, 0, 6], [7, 21, 3, 9], [15, 30, 4, 11], [24, 38, 5, 12]];
  return makeCanvas(W, 48, (ctx) => {
    const K = PAL.contorno;
    const F = FLORESTA_COR;
    rect(ctx, C - 3, 34, 6, 14, K);
    rect(ctx, C - 2, 34, 4, 13, F.casca);
    rect(ctx, C - 2, 34, 1, 13, F.cascaClara);
    rect(ctx, C + 1, 34, 1, 13, F.cascaEsc);
    const meia = (y) => {
      let m = -1;
      let camada = -1;
      camadas.forEach(([y0, y1, a, b], i) => {
        if (y < y0 || y > y1) return;
        const v = Math.round(a + ((b - a) * (y - y0)) / (y1 - y0) + (hash2(i, y) > 0.6 ? 1 : 0));
        if (v >= m) { m = v; camada = i; }
      });
      return { m, camada };
    };
    for (let y = 0; y < 40; y++) {
      const { m, camada } = meia(y);
      if (m < 0) continue;
      const ultimaDaCamada = y === camadas[camada][1];
      for (let x = C - m; x <= C + m; x++) {
        const borda = x === C - m || x === C + m || ultimaDaCamada || y === 0;
        if (borda) { px(ctx, x, y, cores.contorno); continue; }
        const l = 0.75 - (x - (C - m)) / (2 * m + 1) * 0.7 + (valueNoise(x * 0.6, y * 0.6) - 0.5) * 0.5
          - ((y - camadas[camada][0]) / 20) * 0.2;
        let cor = cores.escura;
        if (l > 0.62) cor = cores.brilho;
        else if (l > 0.42) cor = cores.clara;
        else if (l > 0.2) cor = cores.media;
        px(ctx, x, y, cor);
      }
    }
  });
}

// ---------- tronco caído (deitado na horizontal) ----------
function criarSpriteTroncoCaido() {
  return makeCanvas(36, 13, (ctx) => {
    const K = PAL.contorno;
    const F = FLORESTA_COR;
    rect(ctx, 1, 1, 30, 11, K);
    rect(ctx, 2, 2, 28, 9, F.casca);
    rect(ctx, 2, 2, 28, 2, F.cascaClara);
    rect(ctx, 2, 9, 28, 2, F.cascaEsc);
    // os sulcos da casca
    for (let x = 4; x < 29; x += 5) {
      const y = 4 + Math.floor(hash2(x, 3) * 3);
      rect(ctx, x, y, 3, 1, F.cascaEsc);
      px(ctx, x + 1, y - 1, F.cascaClara);
    }
    // um galho quebrado espetado
    rect(ctx, 9, 0, 2, 2, K);
    px(ctx, 9, 1, F.cascaClara);
    // a ponta cortada: os anéis do cerne
    fillEllipse(ctx, 30, 6, 4, 5, K);
    fillEllipse(ctx, 30, 6, 3, 4, F.cerne);
    fillEllipse(ctx, 30, 6, 1, 2, F.anel);
    px(ctx, 30, 6, F.cascaEsc);
    px(ctx, 28, 3, '#f0d8a8');
  });
}

// ---------- pedra ----------
function criarSpritePedra() {
  return makeCanvas(18, 13, (ctx) => {
    const blobs = [{ x: 8, y: 7, r: 6 }, { x: 12, y: 8, r: 5 }, { x: 5, y: 9, r: 4 }];
    const dentro = (x, y) => blobs.some((b) => (x - b.x) ** 2 + ((y - b.y) * 1.2) ** 2 <= b.r * b.r);
    for (let y = 0; y < 13; y++) {
      for (let x = 0; x < 18; x++) {
        if (!dentro(x, y)) continue;
        const borda = !dentro(x - 1, y) || !dentro(x + 1, y) || !dentro(x, y - 1) || !dentro(x, y + 1);
        if (borda) { px(ctx, x, y, PAL.contorno); continue; }
        const l = 1 - (x + y * 1.4) / 26 + (hash2(x * 3, y * 7) - 0.5) * 0.2;
        px(ctx, x, y, l > 0.62 ? PAL.pedraClara : l > 0.3 ? PAL.pedra : PAL.pedraEsc);
      }
    }
    // uma rachadura e um tufo de capim seco no pé
    px(ctx, 9, 6, PAL.pedraEsc);
    px(ctx, 10, 7, PAL.pedraEsc);
    px(ctx, 2, 11, FLORESTA_COR.capimEsc);
    px(ctx, 1, 10, FLORESTA_COR.capimClaro);
  });
}

// ---------- toco ----------
function criarSpriteToco() {
  return makeCanvas(14, 12, (ctx) => {
    const K = PAL.contorno;
    const F = FLORESTA_COR;
    rect(ctx, 2, 3, 10, 8, K);
    rect(ctx, 3, 4, 8, 6, F.casca);
    rect(ctx, 3, 4, 2, 6, F.cascaClara);
    rect(ctx, 9, 4, 2, 6, F.cascaEsc);
    rect(ctx, 0, 9, 3, 3, K);
    rect(ctx, 11, 9, 3, 3, K);
    px(ctx, 1, 10, F.cascaEsc);
    px(ctx, 12, 10, F.cascaEsc);
    fillEllipse(ctx, 7, 3, 5, 2, K);
    fillEllipse(ctx, 7, 3, 4, 1, F.cerne);
    px(ctx, 7, 3, F.anel);
  });
}

// ---------- chafariz ----------
function criarSpriteChafariz() {
  return makeCanvas(40, 34, (ctx) => {
    const K = PAL.contorno;
    // a bacia de pedra, redonda (vista de cima, achatada)
    fillEllipse(ctx, 20, 24, 19, 9, K);
    fillEllipse(ctx, 20, 24, 18, 8, PAL.pedra);
    fillEllipse(ctx, 20, 23, 18, 7, PAL.pedraClara);
    fillEllipse(ctx, 20, 23, 15, 5, K);
    fillEllipse(ctx, 20, 23, 14, 4, '#3c88d0');
    fillEllipse(ctx, 18, 22, 9, 2, '#68b0f0');
    rect(ctx, 10, 22, 3, 1, '#c8e8f8');
    rect(ctx, 26, 24, 4, 1, '#c8e8f8');
    // a frente da bacia, mais escura
    for (let x = 2; x < 39; x++) {
      const y = 24 + Math.round(8 * Math.sqrt(Math.max(0, 1 - ((x - 20) / 18) ** 2)));
      px(ctx, x, y, PAL.pedraEsc);
      px(ctx, x, y + 1, K);
    }
    // a coluna do meio, com a tacinha e o esguicho
    rect(ctx, 18, 8, 5, 16, K);
    rect(ctx, 19, 8, 3, 15, PAL.pedra);
    px(ctx, 19, 9, PAL.pedraClara);
    fillEllipse(ctx, 20, 9, 6, 2, K);
    fillEllipse(ctx, 20, 9, 5, 1, PAL.pedraClara);
    rect(ctx, 19, 1, 3, 8, '#a8e0f8');
    px(ctx, 20, 0, '#f8f8f8');
    px(ctx, 20, 2, '#f8f8f8');
    [[14, 6], [26, 6], [12, 10], [28, 10]].forEach(([x, y]) => px(ctx, x, y, '#a8e0f8'));
    [[15, 4], [25, 4]].forEach(([x, y]) => px(ctx, x, y, '#f8f8f8'));
  });
}

Object.assign(PROPS, {
  arvoreSeca: {
    sprite: criarSpriteArvoreSeca(),
    ancora: { x: 15, y: 39 },
    solido: { ox: -4, oy: -5, w: 8, h: 5 },
    sombra: { rx: 10, ry: 3 },
  },
  pinheiro: {
    sprite: criarSpritePinheiro(COPA_PINHO),
    ancora: { x: 13, y: 47 },
    solido: { ox: -3, oy: -5, w: 6, h: 5 },
    sombra: { rx: 9, ry: 3 },
  },
  pinheiroSeco: {
    sprite: criarSpritePinheiro(COPA_PINHO_SECO),
    ancora: { x: 13, y: 47 },
    solido: { ox: -3, oy: -5, w: 6, h: 5 },
    sombra: { rx: 9, ry: 3 },
  },
  troncoCaido: {
    sprite: criarSpriteTroncoCaido(),
    ancora: { x: 16, y: 11 },
    solido: { ox: -15, oy: -7, w: 32, h: 7 },
    sombra: { rx: 16, ry: 2 },
    baixo: true,
  },
  pedra: {
    sprite: criarSpritePedra(),
    ancora: { x: 9, y: 12 },
    solido: { ox: -8, oy: -5, w: 16, h: 5 },
    sombra: { rx: 8, ry: 2 },
    baixo: true,
  },
  toco: {
    sprite: criarSpriteToco(),
    ancora: { x: 7, y: 11 },
    solido: { ox: -5, oy: -4, w: 10, h: 4 },
    sombra: { rx: 6, ry: 2 },
    baixo: true,
  },
  chafariz: {
    sprite: criarSpriteChafariz(),
    ancora: { x: 20, y: 33 },
    solido: { ox: -18, oy: -14, w: 36, h: 13 },
    sombra: { rx: 19, ry: 3 },
  },
});

// ---------- pinturas de fundo ----------

// o chão de capim seco, com tufos e uns restos de verde
function pintarCapimSeco(ctx, x0, y0, w, h) {
  const F = FLORESTA_COR;
  for (let y = y0; y < y0 + h; y++) {
    for (let x = x0; x < x0 + w; x++) {
      const n = valueNoise(x * 0.08, y * 0.08);
      const r = hash2(x * 7, y * 13);
      let cor = n > 0.72 ? F.capimVerde : F.capim;
      if (r > 0.93) cor = F.capimClaro;
      else if (r < 0.06) cor = F.capimEsc;
      px(ctx, x, y, cor);
    }
  }
  // tufos de capim alto, ressecado
  for (let y = y0 + 4; y < y0 + h; y += 9) {
    for (let x = x0 + 3; x < x0 + w; x += 11) {
      const tx = x + Math.floor(hash2(x, y) * 7);
      const ty = y + Math.floor(hash2(y, x) * 5);
      if (hash2(tx * 3, ty) > 0.55) continue;
      px(ctx, tx, ty, F.capimEsc);
      px(ctx, tx - 1, ty - 1, F.capimClaro);
      px(ctx, tx + 1, ty - 2, F.capimClaro);
      px(ctx, tx, ty - 2, F.capimEsc);
    }
  }
}

// a trilha de terra batida: "dentro(x, y)" diz onde ela passa; a beirada fica irregular
function pintarTrilhaTerra(ctx, dentro) {
  const F = FLORESTA_COR;
  for (let y = 0; y < WORLD_H; y++) {
    for (let x = 0; x < WORLD_W; x++) {
      const d = dentro(x, y, (hash2(x * 5, y * 3) - 0.5) * 4);
      if (!d) continue;
      const r = hash2(x * 11, y * 17);
      let cor = F.terra;
      if (r > 0.92) cor = F.terraClara;
      else if (r < 0.08) cor = F.terraEsc;
      px(ctx, x, y, cor);
    }
  }
  // pedrinhas e marcas de pegadas na terra
  for (let i = 0; i < 90; i++) {
    const x = Math.floor(hash2(i, 41) * WORLD_W);
    const y = Math.floor(hash2(41, i) * WORLD_H);
    if (!dentro(x, y, -3)) continue;
    px(ctx, x, y, i % 3 ? F.terraEsc : PAL.pedraClara);
  }
}

// a mata fechada das beiradas: tufos de copa grudados uns nos outros, alguns já secos.
// mascara(x, y): onde fica a mata (os tufos nascem dentro dela e transbordam um pouco, para a
// beirada não sair reta). troncos: [{ x0, x1, base }]: logo acima de "base" (o pé da mata de
// cima), a sombra e os troncos por baixo das copas
function pintarMataFechada(ctx, mascara, semente = 0, troncos = []) {
  const naFaixa = (x, y) => troncos.some((s) => x >= s.x0 && x < s.x1 && y >= s.base - 9 && y < s.base);
  troncos.forEach(({ x0, x1, base }) => {
    rect(ctx, x0, base - 9, x1 - x0, 9, '#2e3018'); // a sombra debaixo das copas
    for (let x = x0 + 3; x < x1; x += 13) {
      const tx = x + Math.floor(hash2(x, semente) * 6);
      rect(ctx, tx - 1, base - 9, 5, 9, PAL.contorno);
      rect(ctx, tx, base - 9, 3, 8, FLORESTA_COR.cascaEsc);
      px(ctx, tx, base - 6, FLORESTA_COR.casca);
      px(ctx, tx + 2, base - 4, PAL.contorno);
    }
  });
  const tufos = [];
  for (let y = -6; y < WORLD_H + 8; y += 7) {
    for (let x = -8; x < WORLD_W + 10; x += 8) {
      const h = hash2(x + semente * 31, y + semente * 17);
      const t = {
        x: x + Math.floor(h * 6) - 3,
        y: y + Math.floor(hash2(y + semente, x) * 6) - 3,
        r: 6 + Math.floor(h * 5),
        seco: hash2(x * 3 + semente, y * 5) > 0.72,
      };
      const cx = Math.min(WORLD_W - 1, Math.max(0, t.x));
      const cy = Math.min(WORLD_H - 1, Math.max(0, t.y));
      if (!mascara(cx, cy)) continue;
      // na faixa dos troncos, a copa fica por cima deles
      if (troncos.some((s) => t.x >= s.x0 - 4 && t.x < s.x1 + 4 && t.y > s.base - 14 && t.y < s.base + 8)) continue;
      tufos.push(t);
    }
  }
  // o tufo da frente em cada pixel (o de mais embaixo), calculado uma vez só
  const dono = new Array(WORLD_W * WORLD_H).fill(null);
  tufos.forEach((t) => {
    for (let y = Math.max(0, t.y - t.r); y <= Math.min(WORLD_H - 1, t.y + t.r); y++) {
      for (let x = Math.max(0, t.x - t.r); x <= Math.min(WORLD_W - 1, t.x + t.r); x++) {
        if ((x - t.x) ** 2 + (y - t.y) ** 2 > t.r * t.r) continue;
        const i = y * WORLD_W + x;
        const m = dono[i];
        if (!m || t.y > m.y || (t.y === m.y && t.x > m.x)) dono[i] = t;
      }
    }
  });
  const quem = (x, y) => (x < 0 || y < 0 || x >= WORLD_W || y >= WORLD_H ? undefined : dono[y * WORLD_W + x]);
  for (let y = 0; y < WORLD_H; y++) {
    for (let x = 0; x < WORLD_W; x++) {
      const t = quem(x, y);
      if (!t) {
        // sem tufo por cima: a sombra verde do meio da mata (nunca o preto)
        if (mascara(x, y) && !naFaixa(x, y)) {
          const n = valueNoise(x * 0.35 + semente, y * 0.35);
          px(ctx, x, y, n > 0.62 ? COPA_MATA.media : n > 0.3 ? COPA_MATA.escura : COPA_MATA.contorno);
        }
        continue;
      }
      const cores = t.seco ? COPA_SECA : COPA_MATA;
      // o contorno de cada tufo: onde, embaixo ou do lado, começa outro tufo (ou nenhum);
      // fora da tela, a mata continua
      const b1 = quem(x, y + 1);
      const b2 = quem(x + 1, y);
      const b3 = quem(x - 1, y);
      const borda = (b) => b !== undefined && b !== t;
      if (borda(b1) || borda(b2) || (borda(b3) && (!b3 || b3.y < t.y))) {
        px(ctx, x, y, cores.contorno);
        continue;
      }
      const l = 1 - Math.hypot(x - (t.x - t.r * 0.35), y - (t.y - t.r * 0.4)) / (t.r * 1.5)
        + (valueNoise(x * 0.4, y * 0.4) - 0.5) * 0.4;
      let cor = cores.escura;
      if (l > 0.72) cor = cores.brilho;
      else if (l > 0.5) cor = cores.clara;
      else if (l > 0.25) cor = cores.media;
      px(ctx, x, y, cor);
    }
  }
}

// mancha de chão queimado: cinza e capim torrado em volta
function pintarQueimado(ctx, cx, cy, rx, ry) {
  for (let y = cy - ry; y <= cy + ry; y++) {
    for (let x = cx - rx; x <= cx + rx; x++) {
      const d = Math.hypot((x - cx) / rx, (y - cy) / ry);
      const h = hash2(x * 5, y * 9);
      if (d > 1 || h < d * 0.7) continue;
      px(ctx, x, y, d < 0.5 ? (h > 0.6 ? '#3c3634' : '#2a2422') : (h > 0.5 ? '#6c5a3c' : '#4c3c2a'));
    }
  }
}

// o calçamento de pedras do jardim: "dentro(x, y)" diz onde ele passa
function pintarCalcamento(ctx, dentro) {
  for (let y = 0; y < WORLD_H; y++) {
    for (let x = 0; x < WORLD_W; x++) {
      if (!dentro(x, y)) continue;
      // pedras de 6x5, em fiadas desencontradas
      const fy = Math.floor(y / 5);
      const xx = x + (fy % 2) * 3;
      const junta = y % 5 === 4 || xx % 6 === 5;
      const tom = hash2(Math.floor(xx / 6), fy);
      let cor = tom > 0.66 ? '#c8bca8' : tom > 0.33 ? '#b4a894' : '#a09480';
      if (junta) cor = '#7c7264';
      else if (y % 5 === 0 || xx % 6 === 0) cor = '#d8ccb8';
      px(ctx, x, y, cor);
    }
  }
}

// ---------- o portão de ferro do parque ----------
// Duas folhas de grade de ferro verde-escuro, com pontas de lança, fechadas por corrente e
// cadeado (o desenho da corrente e do cadeado é o do portão de tela, de portao-tela.js).
const FERRO = { K: PAL.contorno, base: '#2c4a38', claro: '#4c7a5a', esc: '#18281e', ponta: '#c8a040' };

function pintarFolhaPortaoParque(ctx, estrago) {
  const o = PORTAO_MARGEM;
  const r = (x, y, w, h, cor) => rect(ctx, x, y + o, w, h, cor);
  const p = (x, y, cor) => px(ctx, x, y + o, cor);
  [0, 16].forEach((x0) => {
    // as barras verticais, com a ponta de lança dourada
    for (let bx = x0 + 2; bx < x0 + 15; bx += 4) {
      r(bx - 1, 2, 3, PORTAO_H - 2, FERRO.K);
      r(bx, 3, 1, PORTAO_H - 4, FERRO.claro);
      p(bx - 1, 1, FERRO.K);
      p(bx + 1, 1, FERRO.K);
      p(bx, 0, FERRO.K);
      p(bx, 1, FERRO.ponta);
      p(bx, 2, FERRO.ponta);
    }
    // as travessas e o quadro
    [[5, 3], [20, 3], [PORTAO_H - 5, 3]].forEach(([y, h]) => {
      r(x0, y, 16, h, FERRO.K);
      r(x0 + 1, y + 1, 14, 1, FERRO.base);
    });
    r(x0, 5, 1, PORTAO_H - 5, FERRO.K);
    r(x0 + 15, 5, 1, PORTAO_H - 5, FERRO.K);
    // o arabesco entre as travessas de baixo
    [[x0 + 4, 26], [x0 + 11, 26]].forEach(([cx, cy]) => {
      p(cx, cy, FERRO.K);
      p(cx + 1, cy + 1, FERRO.K);
      p(cx, cy + 2, FERRO.K);
      p(cx - 1, cy + 1, FERRO.K);
    });
  });
  pintarCorrenteECadeado(r, p, estrago);
}

// aberto: as folhas viradas para dentro do parque, de lado, junto dos pilares
function pintarPortaoParqueAberto(ctx) {
  const L = 6;
  [-1, 1].forEach((lado) => {
    for (let c = 0; c < L; c++) {
      const x = lado < 0 ? c : PORTAO_W - 1 - c;
      const topo = PORTAO_MARGEM - c;
      for (let y = 0; y < PORTAO_H; y++) {
        let cor = y % 4 === 1 ? FERRO.claro : FERRO.base;
        if (y === 0 || y === PORTAO_H - 1 || y === 6 || y === 21) cor = FERRO.K;
        if (c === 0 || c === L - 1) cor = y < 3 ? FERRO.ponta : FERRO.K;
        px(ctx, x, topo + y, cor);
      }
    }
  });
}

SPRITES_PORTA.portaoParque = (function () {
  const folhas = [0, 1, 2].map((e) => makeCanvas(PORTAO_W, PORTAO_H + PORTAO_MARGEM,
    (ctx) => pintarFolhaPortaoParque(ctx, e)));
  return {
    w: PORTAO_W,
    h: PORTAO_H,
    margem: PORTAO_MARGEM,
    bater: baterNoPortao,
    folhas,
    brancas: folhas.map(silhuetaBranca),
    restos: makeCanvas(PORTAO_W, PORTAO_H + PORTAO_MARGEM, pintarPortaoParqueAberto),
    partes: { cadeado: criarCadeadoSolto(), corrente: criarCorrenteSolta() },
  };
}());
