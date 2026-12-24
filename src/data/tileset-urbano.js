// Tileset urbano: cada tile é pintado pixel a pixel em 16x16

function salpicar(ctx, x0, y0, semente, claro, escuro, limClaro, limEscuro) {
  for (let y = 0; y < 16; y++) {
    for (let x = 0; x < 16; x++) {
      const h = hash2(x0 + x + semente, y0 + y + semente * 3);
      if (h > limClaro) px(ctx, x0 + x, y0 + y, claro);
      else if (h < limEscuro) px(ctx, x0 + x, y0 + y, escuro);
    }
  }
}

function pintarFlor(ctx, x, y, cor) {
  px(ctx, x, y - 1, cor);
  px(ctx, x - 1, y, cor);
  px(ctx, x + 1, y, cor);
  px(ctx, x, y + 1, cor);
  px(ctx, x, y, PAL.miolo);
}

function pintarCalcada(ctx, x0, y0, tx, ty) {
  rect(ctx, x0, y0, 16, 16, PAL.calcada);
  salpicar(ctx, x0, y0, 7, PAL.calcadaClara, PAL.calcadaEsc, 0.95, 0.06);
  rect(ctx, x0, y0, 16, 1, PAL.calcadaEsc);
  rect(ctx, x0, y0, 1, 16, PAL.calcadaEsc);
  rect(ctx, x0 + 1, y0 + 1, 15, 1, PAL.calcadaClara);
  rect(ctx, x0 + 1, y0 + 1, 1, 15, PAL.calcadaClara);

  if (hash2(tx * 7 + 1, ty * 13 + 3) > 0.78) {
    let cx = x0 + 4 + Math.floor(hash2(tx, ty) * 7);
    let cy = y0 + 4;
    for (let i = 0; i < 8; i++) {
      px(ctx, cx, cy, PAL.calcadaEsc);
      cy += 1;
      cx = clamp(cx + (hash2(cx, cy) > 0.5 ? 1 : -1), x0 + 3, x0 + 13);
    }
  }
}

function pintarGramaBase(ctx, x0, y0) {
  rect(ctx, x0, y0, 16, 16, PAL.grama);
  salpicar(ctx, x0, y0, 101, PAL.gramaClara, PAL.gramaEsc, 0.92, 0.07);
}

function pintarGrama(ctx, x0, y0, tx, ty) {
  pintarGramaBase(ctx, x0, y0);
  for (let i = 0; i < 2; i++) {
    const hx = x0 + 2 + Math.floor(hash2(tx * 5 + i, ty * 3) * 11);
    const hy = y0 + 3 + Math.floor(hash2(tx * 3, ty * 5 + i) * 10);
    px(ctx, hx, hy, PAL.gramaClara);
    px(ctx, hx + 2, hy, PAL.gramaClara);
    px(ctx, hx + 1, hy + 1, PAL.gramaClara);
    px(ctx, hx, hy + 1, PAL.gramaEsc);
    px(ctx, hx + 2, hy + 1, PAL.gramaEsc);
    px(ctx, hx + 1, hy + 2, PAL.gramaEsc);
  }
  if (hash2(tx * 11, ty * 17) > 0.72) {
    const cor = PAL.flores[Math.floor(hash2(tx * 9, ty * 9) * PAL.flores.length)];
    const fx = x0 + 4 + Math.floor(hash2(tx, ty * 2) * 8);
    const fy = y0 + 4 + Math.floor(hash2(tx * 2, ty) * 8);
    pintarFlor(ctx, fx, fy, cor);
    px(ctx, fx, fy + 2, PAL.gramaEsc);
  }
}

function pintarCanteiro(ctx, x0, y0, tx, ty) {
  rect(ctx, x0, y0, 16, 16, PAL.terra);
  salpicar(ctx, x0, y0, 33, PAL.terraClara, PAL.terraEsc, 0.9, 0.12);
  for (let row = 0; row < 2; row++) {
    for (let col = 0; col < 3; col++) {
      const fx = x0 + 3 + col * 4 + (row % 2) * 2;
      const fy = y0 + 3 + row * 6;
      px(ctx, fx - 1, fy + 2, PAL.gramaEsc);
      px(ctx, fx + 1, fy + 2, PAL.gramaEsc);
      px(ctx, fx, fy + 2, PAL.grama);
      px(ctx, fx, fy + 3, PAL.gramaEsc);
      pintarFlor(ctx, fx, fy, PAL.flores[Math.floor(hash2(tx * 4 + col, ty * 7 + row) * PAL.flores.length)]);
    }
  }
  for (let x = 0; x < 16; x += 4) {
    rect(ctx, x0 + x, y0 + 14, 3, 2, PAL.pedra);
    px(ctx, x0 + x, y0 + 14, PAL.pedraClara);
  }
}

function pintarPedra(ctx, x, y, w, h) {
  rect(ctx, x + 1, y, w - 2, h, PAL.pedra);
  rect(ctx, x, y + 1, w, h - 2, PAL.pedra);
  rect(ctx, x + 1, y, w - 2, 1, PAL.pedraClara);
  rect(ctx, x, y + 1, 1, h - 2, PAL.pedraClara);
  rect(ctx, x + 1, y + h - 1, w - 2, 1, PAL.pedraEsc);
  rect(ctx, x + w - 1, y + 1, 1, h - 2, PAL.pedraEsc);
}

function pintarCaminho(ctx, x0, y0) {
  pintarGramaBase(ctx, x0, y0);
  pintarPedra(ctx, x0 + 3, y0 + 2, 10, 5);
  pintarPedra(ctx, x0 + 2, y0 + 9, 11, 6);
}

function pintarAsfalto(ctx, x0, y0) {
  rect(ctx, x0, y0, 16, 16, PAL.asfalto);
  salpicar(ctx, x0, y0, 55, PAL.asfaltoClaro, PAL.asfaltoEsc, 0.9, 0.1);
}

function pintarMeioFioTopo(ctx, x0, y0) {
  pintarAsfalto(ctx, x0, y0);
  rect(ctx, x0, y0, 16, 1, PAL.meioFioTopo);
  rect(ctx, x0, y0 + 1, 16, 3, PAL.meioFio);
  rect(ctx, x0, y0 + 4, 16, 1, PAL.meioFioEsc);
  rect(ctx, x0, y0 + 5, 16, 1, PAL.asfaltoEsc);
  rect(ctx, x0 + 7, y0 + 1, 1, 3, PAL.meioFioEsc);
  rect(ctx, x0 + 15, y0 + 1, 1, 3, PAL.meioFioEsc);
}

function pintarFaixaCentral(ctx, x0, y0) {
  pintarAsfalto(ctx, x0, y0);
  rect(ctx, x0 + 3, y0, 10, 2, PAL.faixa);
  rect(ctx, x0 + 3, y0 + 2, 10, 1, PAL.faixaEsc);
}

function pintarMeioFioBase(ctx, x0, y0) {
  pintarAsfalto(ctx, x0, y0);
  rect(ctx, x0, y0 + 13, 16, 1, PAL.asfaltoEsc);
  rect(ctx, x0, y0 + 14, 16, 1, PAL.meioFioEsc);
  rect(ctx, x0, y0 + 15, 16, 1, PAL.meioFioTopo);
}

function pintarFaixaPedestre(ctx, x, y, w, h) {
  for (let yy = 0; yy < h; yy++) {
    if (yy % 6 >= 3) continue;
    for (let xx = 0; xx < w; xx++) {
      const gasto = hash2(x + xx, y + yy) < 0.08;
      px(ctx, x + xx, y + yy, gasto ? PAL.calcadaEsc : PAL.faixaBranca);
    }
  }
}

function pintarBueiro(ctx, cx, cy) {
  fillEllipse(ctx, cx, cy, 7, 4, '#6a6a78');
  fillEllipse(ctx, cx, cy, 6, 3, '#2a2a36');
  for (let y = -2; y <= 2; y++) {
    for (let x = -5; x <= 5; x += 2) {
      if ((x * x) / 36 + (y * y) / 9 < 1) px(ctx, cx + x, cy + y, '#4a4a58');
    }
  }
}

const TILESET_URBANO = {
  s: pintarCalcada,
  g: pintarGrama,
  f: pintarCanteiro,
  p: pintarCaminho,
  r: pintarAsfalto,
  c: pintarMeioFioTopo,
  d: pintarFaixaCentral,
  b: pintarMeioFioBase,
};
