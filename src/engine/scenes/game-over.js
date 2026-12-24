// Tela de Game Over: a fase escurece devagar até o preto, surge "GAME OVER" em letras
// grandes e, piscando embaixo, "Aperte o botão". Ao apertar, pergunta "Tentar novamente?".
// tomarResultado() devolve (uma vez só) 'sim' ou 'nao'.

const GameOver = (function () {
  const DURACAO_ESCURECER = 2.4;
  const DURACAO_LETREIRO = 1.2; // as letras surgem e só depois vem o "Aperte o botão"
  const DURACAO_SAIDA = 0.6;
  const ESCALA = 4;
  const COR_TEXTO = '#f8f8f8';

  // "GAME OVER" desenhado uma vez: letras da fonte em degradê de fogo (amarelo no alto,
  // vermelho embaixo) com contorno escuro, para depois ser ampliado sem suavização
  const LETREIRO = (function () {
    const texto = 'GAME OVER';
    const w = FONTE.medir(texto);
    const cores = ['#fff0a0', '#f8d030', '#f89020', '#e05018', '#b82810'];
    const letras = makeCanvas(w, FONTE.ALTURA_LINHA, (ctx) => {
      FONTE.escrever(ctx, texto, 0, 0, '#ffffff', { sombra: null });
      ctx.globalCompositeOperation = 'source-atop';
      cores.forEach((cor, i) => rect(ctx, 0, 3 + i, w, 1, cor));
    });
    const silhueta = makeCanvas(w, FONTE.ALTURA_LINHA, (ctx) => {
      ctx.drawImage(letras, 0, 0);
      ctx.globalCompositeOperation = 'source-in';
      rect(ctx, 0, 0, w, FONTE.ALTURA_LINHA, '#101018');
    });
    const sombra = makeCanvas(w, FONTE.ALTURA_LINHA, (ctx) => {
      ctx.drawImage(letras, 0, 0);
      ctx.globalCompositeOperation = 'source-in';
      rect(ctx, 0, 0, w, FONTE.ALTURA_LINHA, '#581008');
    });
    return makeCanvas(w + 3, 4 + 3, (ctx) => {
      // só as linhas das letras (3 a 7), com 1px de contorno em volta e a sombra embaixo
      const recorte = (img, x, y) => ctx.drawImage(img, 0, 2, w, 7, x, y, w, 7);
      recorte(sombra, 2, 1);
      [[0, -1], [-1, 0], [1, 0], [0, 1], [1, 1], [-1, -1], [1, -1], [-1, 1]].forEach(([ox, oy]) => {
        recorte(silhueta, 1 + ox, oy);
      });
      recorte(letras, 1, 0);
    });
  }());

  let fase = 'escurecendo'; // escurecendo | letreiro | aguardando | perguntando | saindo | pronta
  let tempo = 0;
  let t = 0;
  let resultado = null;
  let escolhido = null;

  function iniciar() {
    fase = 'escurecendo';
    tempo = 0;
    t = 0;
    resultado = null;
    escolhido = null;
  }

  function perguntar() {
    fase = 'perguntando';
    Escolha.abrir({
      pergunta: 'Tentar novamente?',
      opcoes: ['Sim', 'Não'],
      cursor: 0,
      y: 132,
      aoEscolher(i) {
        if (i === null) {
          fase = 'aguardando';
          return;
        }
        escolhido = i === 0 ? 'sim' : 'nao';
        if (escolhido === 'sim') Som.comecar();
        fase = 'saindo';
        tempo = 0;
      },
    });
  }

  function atualizar(dt) {
    t += dt;
    tempo += dt;
    if (fase === 'escurecendo' && tempo >= DURACAO_ESCURECER) {
      fase = 'letreiro';
      tempo = 0;
      Som.gameOver();
    } else if (fase === 'letreiro' && tempo >= DURACAO_LETREIRO) {
      fase = 'aguardando';
    } else if (fase === 'aguardando' && (apertou('a') || apertou('b') || apertou('start'))) {
      perguntar();
    } else if (fase === 'perguntando') {
      Escolha.atualizar(dt);
    } else if (fase === 'saindo' && tempo >= DURACAO_SAIDA) {
      fase = 'pronta';
      resultado = escolhido;
    }
  }

  // desenharFundo: desenha a fase congelada, que vai sumindo no escuro
  function desenhar(ctx, desenharFundo) {
    if (fase === 'escurecendo') {
      desenharFundo();
      // escurece suave, mas em degraus bem finos (sem virar um degradê "liso")
      const p = Math.min(1, tempo / DURACAO_ESCURECER);
      ctx.globalAlpha = Math.ceil(p * p * (3 - 2 * p) * 24) / 24;
      rect(ctx, 0, 0, WORLD_W, WORLD_H, '#000000');
      ctx.globalAlpha = 1;
      return;
    }

    rect(ctx, 0, 0, WORLD_W, WORLD_H, '#000000');

    // as letras acendem em degraus, como uma TV velha ligando
    let alfa = 1;
    if (fase === 'letreiro') alfa = Math.min(1, Math.ceil((tempo / 0.6) * 4) / 4);
    if (fase === 'saindo' || fase === 'pronta') alfa = Math.max(0, 1 - Math.ceil((tempo / DURACAO_SAIDA) * 4) / 4);
    const w = LETREIRO.width * ESCALA;
    const h = LETREIRO.height * ESCALA;
    ctx.globalAlpha = alfa;
    ctx.drawImage(LETREIRO, Math.floor((WORLD_W - w) / 2), 64, w, h);
    ctx.globalAlpha = 1;

    if (fase === 'aguardando' && Math.floor(t * 2) % 2 === 0) {
      const texto = 'Aperte o botão';
      FONTE.escrever(ctx, texto, Math.floor((WORLD_W - FONTE.medir(texto)) / 2), 124, COR_TEXTO);
    }
    if (fase === 'perguntando') Escolha.desenhar(ctx);
  }

  return {
    iniciar,
    atualizar,
    desenhar,
    tomarResultado() {
      const r = resultado;
      resultado = null;
      return r;
    },
  };
}());
