// Letreiro de "MISSÃO CONCLUÍDA": aparece por cima da fase (que fica congelada e um pouco
// escurecida), em letras grandes com faixas coloridas correndo, um reflexo branco passando
// e estrelinhas piscando em volta. Passado um tempo, vem embaixo o "Aperte um botão".

const MissaoConcluida = (function () {
  const TEXTO = 'MISSÃO CONCLUÍDA';
  const AVISO = 'Aperte um botão para prosseguir.';
  const ESCALA = 3;
  const ALTURA = 8; // linhas da fonte usadas: 2 do acento, 1 de folga e 5 da letra
  const Y = 52;
  const Y_AVISO = 126;
  const DURACAO_ACENDER = 0.4;
  const VEU = 0.4; // quanto a fase escurece por trás do letreiro
  const CORES = ['#f83838', '#f89020', '#f8d030', '#58d858', '#38c8f8', '#6878f8', '#d858f8'];
  const LARGURA_FAIXA = 5;
  const CICLO_REFLEXO = 1.5;

  const w = FONTE.medir(TEXTO);
  const letras = makeCanvas(w, ALTURA, (ctx) => FONTE.escrever(ctx, TEXTO, 0, 0, '#ffffff', { sombra: null }));
  const pintado = (cor) => makeCanvas(w, ALTURA, (ctx) => {
    ctx.drawImage(letras, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    rect(ctx, 0, 0, w, ALTURA, cor);
  });

  // contorno escuro de 1px em volta das letras, com a sombra para baixo e para a direita
  const base = makeCanvas(w + 3, ALTURA + 3, (ctx) => {
    ctx.drawImage(pintado('#281048'), 2, 2);
    const silhueta = pintado('#101018');
    [[0, -1], [-1, 0], [1, 0], [0, 1], [1, 1], [-1, -1], [1, -1], [-1, 1]].forEach(([ox, oy]) => {
      ctx.drawImage(silhueta, 1 + ox, 1 + oy);
    });
  });

  // as letras coloridas são repintadas a cada quadro neste canvas
  const tinta = makeCanvas(w, ALTURA, () => {});
  const tintaCtx = tinta.getContext('2d');

  // estrelinhas em volta do letreiro (posições na tela), cada uma piscando no seu tempo
  const ESTRELAS = [
    [10, 46], [38, 86], [66, 44], [97, 88], [128, 42], [158, 87], [187, 45], [215, 86], [244, 48],
    [22, 70], [236, 72], [112, 40],
  ];

  function pintarLetras(t) {
    const c = tintaCtx;
    c.globalCompositeOperation = 'source-over';
    c.clearRect(0, 0, w, ALTURA);
    c.drawImage(letras, 0, 0);
    c.globalCompositeOperation = 'source-atop';
    // faixas inclinadas de cor, correndo para a direita
    const passo = Math.floor(t * 14);
    for (let y = 0; y < ALTURA; y++) {
      for (let x = 0; x < w; x++) {
        const faixa = Math.floor((x + y - passo + 1000 * LARGURA_FAIXA) / LARGURA_FAIXA);
        rect(c, x, y, 1, 1, CORES[faixa % CORES.length]);
      }
    }
    // o alto de cada letra mais claro, como metal polido
    c.globalAlpha = 0.45;
    rect(c, 0, 3, w, 1, '#ffffff');
    c.globalAlpha = 1;
    // reflexo branco que atravessa o letreiro de tempos em tempos
    const rx = Math.floor(((t % CICLO_REFLEXO) / CICLO_REFLEXO) * (w + 60)) - 10;
    for (let y = 0; y < ALTURA; y++) rect(c, rx - y, y, 3, 1, '#ffffff');
  }

  function desenharEstrelas(ctx, t) {
    ESTRELAS.forEach(([x, y], i) => {
      const fase = (t * 1.6 + i * 0.37) % 1;
      if (fase > 0.55) return;
      const cor = CORES[(i + Math.floor(t * 6)) % CORES.length];
      const grande = fase > 0.15 && fase < 0.4;
      px(ctx, x, y, '#ffffff');
      [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([ox, oy]) => px(ctx, x + ox, y + oy, cor));
      if (grande) [[-2, 0], [2, 0], [0, -2], [0, 2]].forEach(([ox, oy]) => px(ctx, x + ox, y + oy, cor));
    });
  }

  // t: segundos desde que o letreiro apareceu; comAviso: já dá para apertar o botão
  function desenhar(ctx, t, comAviso) {
    // tudo acende em degraus, como uma TV velha ligando
    const alfa = Math.min(1, Math.ceil((t / DURACAO_ACENDER) * 4) / 4);
    ctx.globalAlpha = VEU * alfa;
    rect(ctx, 0, 0, WORLD_W, WORLD_H, '#000000');
    ctx.globalAlpha = alfa;

    pintarLetras(t);
    const x = Math.floor((WORLD_W - base.width * ESCALA) / 2);
    ctx.drawImage(base, x, Y, base.width * ESCALA, base.height * ESCALA);
    ctx.drawImage(tinta, x + ESCALA, Y + ESCALA, w * ESCALA, ALTURA * ESCALA);
    ctx.globalAlpha = 1;
    if (alfa >= 1) desenharEstrelas(ctx, t);

    if (comAviso) FONTE.escrever(ctx, AVISO, Math.floor((WORLD_W - FONTE.medir(AVISO)) / 2), Y_AVISO, '#f8f8f8');
  }

  return { desenhar };
}());
