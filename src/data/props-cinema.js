// Móveis do cinema (fase 11): a fileira de poltronas vermelhas, vista por trás (o telão fica
// lá em cima, na parede do fundo). É baixa: o herói não passa, mas o jato passa por cima.

const CINE = {
  K: PAL.contorno,
  vermelho: '#c82830',
  vermelhoClaro: '#f05850',
  vermelhoEsc: '#8c1820',
  vermelhoSombra: '#5c1018',
  braco: '#2c2028',
  bracoClaro: '#4c3c48',
  dourado: '#f8c838',
};

// uma fileira de "n" poltronas de 12 px, lado a lado
function criarSpriteFileiraCinema(n) {
  const c = CINE;
  const w = n * 12 + 2;
  return makeCanvas(w, 17, (ctx) => {
    // a barra de metal que segura a fileira no degrau
    rect(ctx, 0, 13, w, 4, c.K);
    rect(ctx, 1, 14, w - 2, 2, c.braco);
    for (let i = 0; i < n; i++) {
      const x = 1 + i * 12;
      // o assento, que aparece por cima do encosto (virado para o telão)
      rect(ctx, x + 1, 0, 10, 5, c.K);
      rect(ctx, x + 2, 1, 8, 3, c.vermelhoEsc);
      rect(ctx, x + 2, 1, 8, 1, c.vermelho);
      // o encosto, de costas para o herói: estofado arredondado
      rect(ctx, x + 1, 3, 10, 11, c.K);
      rect(ctx, x + 2, 4, 8, 9, c.vermelho);
      rect(ctx, x + 2, 4, 8, 1, c.vermelhoClaro);
      rect(ctx, x + 2, 5, 1, 7, c.vermelhoClaro);
      rect(ctx, x + 9, 5, 1, 8, c.vermelhoEsc);
      rect(ctx, x + 2, 12, 8, 1, c.vermelhoSombra);
      // a costura do meio do encosto
      rect(ctx, x + 5, 6, 2, 1, c.vermelhoEsc);
      rect(ctx, x + 5, 9, 2, 1, c.vermelhoEsc);
      // o numerozinho dourado nas costas
      px(ctx, x + 6, 11, c.dourado);
      // os cantos arredondados
      ctx.clearRect(x + 1, 3, 1, 1);
      ctx.clearRect(x + 10, 3, 1, 1);
      // o braço entre uma poltrona e a outra
      rect(ctx, x - 1, 6, 3, 8, c.K);
      rect(ctx, x, 6, 1, 7, c.bracoClaro);
    }
    // o braço da ponta
    rect(ctx, w - 2, 6, 2, 8, c.K);
  });
}

Object.assign(PROPS, {
  // fileira de 6 poltronas (74 px)
  fileiraCinema: {
    sprite: criarSpriteFileiraCinema(6),
    ancora: { x: 37, y: 16 },
    solido: { ox: -37, oy: -11, w: 74, h: 11 },
    sombra: { rx: 37, ry: 3 },
    baixo: true,
  },
});
