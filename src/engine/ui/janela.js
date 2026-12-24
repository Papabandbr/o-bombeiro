// Janela estilo SNES (degradê azul em faixas com pontilhado e moldura branca),
// usada pelo menu e pela caixa de texto. Cada tamanho é desenhado uma vez só.

const janelaSnes = (function () {
  const cache = new Map();
  const faixas = ['#3850c0', '#3046b0', '#283ca0', '#223290', '#1c2a80', '#182270'];
  const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  return function janela(w, h) {
    const chave = `${w}x${h}`;
    if (cache.has(chave)) return cache.get(chave);
    const c = makeCanvas(w, h, (ctx) => {
      for (let y = 3; y < h - 3; y++) {
        const pos = ((y - 3) / Math.max(1, h - 7)) * (faixas.length - 1);
        const base = Math.floor(pos);
        const frac = pos - base;
        for (let x = 3; x < w - 3; x++) {
          const i = frac * 16 > bayer[y & 3][x & 3] ? Math.min(faixas.length - 1, base + 1) : base;
          px(ctx, x, y, faixas[i]);
        }
      }
      // moldura: contorno escuro, borda branca e filete azul-claro
      rect(ctx, 1, 0, w - 2, 1, PAL.contorno);
      rect(ctx, 1, h - 1, w - 2, 1, PAL.contorno);
      rect(ctx, 0, 1, 1, h - 2, PAL.contorno);
      rect(ctx, w - 1, 1, 1, h - 2, PAL.contorno);
      rect(ctx, 2, 1, w - 4, 1, '#f8f8f8');
      rect(ctx, 2, h - 2, w - 4, 1, '#c8c8d8');
      rect(ctx, 1, 2, 1, h - 4, '#f8f8f8');
      rect(ctx, w - 2, 2, 1, h - 4, '#c8c8d8');
      px(ctx, 2, 2, '#f8f8f8');
      px(ctx, w - 3, 2, '#c8c8d8');
      px(ctx, 2, h - 3, '#c8c8d8');
      px(ctx, w - 3, h - 3, '#c8c8d8');
      rect(ctx, 3, 2, w - 6, 1, '#8098e0');
      rect(ctx, 2, 3, 1, h - 6, '#8098e0');
    });
    cache.set(chave, c);
    return c;
  };
}());
