// O caminhão dos créditos finais: a viatura do menu inicial (data/props-viatura.js) em tamanho
// menor, redesenhada pixel a pixel (reduzir o desenho grande borraria tudo), de lado e com a cabine
// à esquerda. Para quem achou todos os segredos do jogo, ele leva uma cruz dourada no teto, à
// frente do giroflex.
//
// (x, y) é o canto de cima, à esquerda; o chão das rodas fica em y + CHAO.

const ViaturaCreditos = (function () {
  const K = '#101018';
  const { VERMELHO, CROMO } = Viatura;
  const LARGURA = 119;
  const CHAO = 48;
  const TETO = 15;
  const BASE = 43; // a barra de baixo da lataria
  const RODAS = [{ x: 16, y: 41 }, { x: 98, y: 41 }];

  const PINTURA = makeCanvas(LARGURA, CHAO, (ctx) => {
    // ---- cabine, com a frente inclinada ----
    for (let y = TETO; y < BASE; y++) {
      const recuo = y < 26 ? Math.floor((28 - y) / 3) : 0;
      rect(ctx, 2 + recuo, y, 26 - recuo, 1, K);
      if (y === TETO || y === BASE - 1) continue;
      rect(ctx, 3 + recuo, y, 24 - recuo, 1, y > 35 ? VERMELHO.escuro : VERMELHO.base);
      px(ctx, 3 + recuo, y, VERMELHO.claro);
    }
    rect(ctx, 7, TETO + 1, 20, 1, VERMELHO.claro);
    // para-brisa e janela da porta, com o reflexo da noite
    [[7, 7], [16, 9]].forEach(([x, w]) => {
      rect(ctx, x, 18, w, 9, K);
      rect(ctx, x + 1, 19, w - 2, 7, '#24345c');
      rect(ctx, x + 1, 19, w - 2, 2, '#34507c');
    });
    [0, 1, 2].forEach((i) => px(ctx, 23 - i, 19 + i, '#6890b8'));
    // o herói ao volante, de capacete
    rect(ctx, 17, 20, 4, 1, '#f8e878');
    rect(ctx, 16, 21, 5, 1, '#f8d030');
    rect(ctx, 17, 22, 3, 2, '#e8b088');
    px(ctx, 17, 22, K);
    rect(ctx, 17, 24, 4, 2, '#303040');
    rect(ctx, 17, 25, 4, 1, '#f8d030');
    // faixa refletiva, porta e maçaneta
    rect(ctx, 3, 29, 24, 3, '#f0ece4');
    rect(ctx, 3, 30, 24, 1, '#f8d030');
    rect(ctx, 14, 18, 1, 18, VERMELHO.escuro);
    rect(ctx, 26, 18, 1, 18, VERMELHO.escuro);
    rect(ctx, 22, 33, 3, 1, CROMO.claro);
    // farol, seta e para-choque
    rect(ctx, 2, 33, 4, 4, K);
    rect(ctx, 3, 33, 2, 3, '#f8e878');
    px(ctx, 3, 34, '#ffffff');
    rect(ctx, 3, 37, 2, 1, '#f89020');
    rect(ctx, 0, 39, 8, 5, K);
    rect(ctx, 1, 40, 6, 3, CROMO.base);
    rect(ctx, 1, 40, 6, 1, CROMO.claro);

    // ---- baú ----
    rect(ctx, 28, 14, LARGURA - 28, BASE - 14, K);
    rect(ctx, 29, 15, LARGURA - 30, BASE - 16, VERMELHO.base);
    rect(ctx, 29, 15, LARGURA - 30, 1, VERMELHO.claro);
    rect(ctx, 29, 38, LARGURA - 30, 4, VERMELHO.escuro);
    rect(ctx, LARGURA - 2, 16, 1, 26, VERMELHO.escuro);
    // o letreiro
    rect(ctx, 31, 17, 58, 9, K);
    FONTE.escrever(ctx, 'BOMBEIROS', 31 + Math.floor((58 - FONTE.medir('BOMBEIROS')) / 2), 16, '#f8b030', { sombra: null });
    // três portas de aço de enrolar
    [31, 51, 71].forEach((x) => {
      rect(ctx, x, 27, 18, 10, K);
      for (let y = 0; y < 8; y++) rect(ctx, x + 1, 28 + y, 16, 1, ['#6c7490', '#4c546e', '#3a4058'][y % 3]);
      rect(ctx, x + 1, 35, 16, 1, CROMO.claro);
      rect(ctx, x + 7, 34, 4, 1, K);
    });
    // painel da bomba: dois manômetros e os registros
    rect(ctx, 91, 17, 24, 14, K);
    rect(ctx, 92, 18, 22, 12, CROMO.base);
    rect(ctx, 92, 18, 22, 1, CROMO.claro);
    rect(ctx, 92, 29, 22, 1, CROMO.escuro);
    [97, 108].forEach((x, i) => {
      fillEllipse(ctx, x, 22, 3, 3, K);
      fillEllipse(ctx, x, 22, 2, 2, '#f8f8f0');
      px(ctx, x, 22, K);
      px(ctx, x + (i ? 1 : -1), 21, '#d82820');
    });
    [94, 101, 108].forEach((x, i) => {
      rect(ctx, x, 27, 4, 2, K);
      rect(ctx, x + 1, 27, 2, 1, ['#f84838', '#f8d030', '#4878d8'][i]);
    });
    // faixa refletiva e lanterna traseira
    rect(ctx, 91, 32, 26, 3, '#f0ece4');
    rect(ctx, 91, 33, 26, 1, '#f8d030');
    rect(ctx, LARGURA - 4, 36, 3, 4, K);
    rect(ctx, LARGURA - 3, 37, 2, 2, '#f84838');
    // escada deitada no teto, sobre dois apoios
    [54, 102].forEach((x) => rect(ctx, x, 12, 3, 2, K));
    rect(ctx, 48, 8, 64, 5, K);
    rect(ctx, 49, 9, 62, 1, CROMO.claro);
    rect(ctx, 49, 11, 62, 1, CROMO.base);
    for (let x = 52; x < 110; x += 5) rect(ctx, x, 10, 1, 1, CROMO.base);
    // caixas de roda
    RODAS.forEach((r) => {
      fillEllipse(ctx, r.x, r.y - 1, 8, 8, K);
      ctx.clearRect(r.x - 8, BASE, 17, CHAO - BASE);
    });
    // base do giroflex
    rect(ctx, 14, 14, 13, 1, K);
  });

  // rodas em duas posições: os parafusos em cruz e em xis
  const PNEUS = [0, 1].map((giro) => makeCanvas(13, 13, (ctx) => {
    fillEllipse(ctx, 6, 6, 6, 6, K);
    fillEllipse(ctx, 6, 6, 5, 5, '#2c2c38');
    fillEllipse(ctx, 6, 6, 3, 3, CROMO.base);
    px(ctx, 6, 6, '#d83830');
    (giro ? [[-2, -2], [2, -2], [-2, 2], [2, 2]] : [[0, -2], [0, 2], [-2, 0], [2, 0]])
      .forEach(([x, y]) => px(ctx, 6 + x, 6 + y, K));
  }));

  // a cruz dourada, com o brilho no alto e a sombra à direita
  const CRUZ = makeSprite([
    '..KKKK..',
    '..KWYK..',
    'KKKYYKKK',
    'KWYYYYyK',
    'KYyyyyyK',
    'KKKYyKKK',
    '..KYyK..',
    '..KYyK..',
    '..KYyK..',
    '..KYyK..',
    '.KKyyKK.',
  ], { K, Y: '#f8d030', y: '#c09018', W: '#fffce0' });
  const CRUZ_POS = { x: 5, y: TETO - 10 };

  // andou: quanto ele já rodou, em pixels; vermelho: qual luz do giroflex está acesa;
  // cruz: leva a cruz no teto; pulo: o solavanco (as rodas não saem do chão); t: o relógio
  function desenhar(ctx, x, y, { andou, vermelho, cruz, pulo, t }) {
    // sombra e o clarão do giroflex no asfalto
    rect(ctx, x + 4, y + CHAO - 3, LARGURA - 6, 4, '#0c0c14');
    rect(ctx, x + 8, y + CHAO + 1, LARGURA - 14, 1, '#0c0c14');
    ctx.globalAlpha = 0.13;
    fillEllipse(ctx, x + 40, y + CHAO + 1, 58, 5, vermelho ? '#f84838' : '#4888f8');
    // o facho do farol, abrindo e enfraquecendo em degraus
    for (let i = 0; i < 4; i++) {
      ctx.globalAlpha = 0.3 - i * 0.07;
      for (let k = 0; k < 11; k++) {
        const d = i * 11 + k;
        rect(ctx, x + 1 - d, y + 33 - Math.floor(d / 9), 1, Math.min(3 + Math.floor(d / 3), CHAO - 30), '#f8e8a0');
      }
    }
    ctx.globalAlpha = 1;

    const yc = y + pulo;
    if (cruz) {
      // o brilho em volta dela, respirando em degraus
      const forte = Math.floor((Math.sin(t * 2.4) + 1) * 2) / 4;
      [[11, 0.07], [7, 0.11]].forEach(([raio, alfa]) => {
        ctx.globalAlpha = alfa + forte * 0.05;
        fillEllipse(ctx, x + CRUZ_POS.x + 3, yc + CRUZ_POS.y + 4, raio, raio, '#f8e8a0');
      });
      ctx.globalAlpha = 1;
    }
    ctx.drawImage(PINTURA, x, yc);
    if (cruz) ctx.drawImage(CRUZ, x + CRUZ_POS.x, yc + CRUZ_POS.y);
    // giroflex: vermelho e azul se revezando, com o clarão em volta do que está aceso
    ctx.globalAlpha = 0.22;
    fillEllipse(ctx, x + (vermelho ? 17 : 23), yc + 12, 6, 4, vermelho ? '#f84838' : '#4888f8');
    ctx.globalAlpha = 1;
    rect(ctx, x + 14, yc + 10, 13, 5, K);
    rect(ctx, x + 15, yc + 11, 5, 3, vermelho ? '#f84838' : '#701820');
    rect(ctx, x + 21, yc + 11, 5, 3, vermelho ? '#183070' : '#4888f8');
    rect(ctx, x + (vermelho ? 16 : 22), yc + 11, 2, 1, '#ffffff');
    const pneu = PNEUS[Math.abs(Math.floor(andou / 5)) % 2];
    RODAS.forEach((r) => ctx.drawImage(pneu, x + r.x - 6, y + r.y - 6));
  }

  return { LARGURA, CHAO, desenhar };
}());
