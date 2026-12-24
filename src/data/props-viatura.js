// A viatura do menu inicial: o caminhão dos bombeiros visto de lado (a cabine à esquerda).
// O menu é a própria lateral dela: a pergunta corre no letreiro luminoso, e cada opção é uma
// porta de aço de enrolar, que sobe e acende por dentro quando está escolhida.
//
// Tudo é desenhado no lugar em que ela estaciona; quem a faz andar é a tela inicial, que
// desloca o contexto (ver scenes/titulo.js).

const Viatura = (function () {
  const K = '#101018';
  const VERMELHO = { base: '#c83028', claro: '#f06050', escuro: '#981e1c', fundo: '#5c1018' };
  const CROMO = { base: '#a8acc0', claro: '#e8ecf4', escuro: '#646880' };

  const TETO = 128;
  const BASE = 187;
  const ESQ = 10; // para-choque
  const DIR = 249; // traseira
  const LETREIRO = { x: 54, y: 131, w: 162, h: 11 };
  // as portas: três fileiras; cada uma é inteira ou dividida em duas
  const PORTAS = { x: 54, y: 144, w: 162, h: 13, passo: 14, vao: 2 };
  const RODAS = [{ x: 32, y: 181 }, { x: 233, y: 181 }];

  // ---------- pintura fixa (feita uma vez só) ----------

  function pintarCabine(ctx) {
    // a frente é levemente inclinada em cima
    for (let y = 130; y < BASE; y++) {
      const recuo = y < 150 ? Math.floor((150 - y) / 5) : 0;
      rect(ctx, ESQ + recuo, y, 51 - ESQ - recuo, 1, K);
      if (y > 130 && y < BASE - 1) {
        rect(ctx, ESQ + 1 + recuo, y, 49 - ESQ - recuo, 1, y > 170 ? VERMELHO.escuro : VERMELHO.base);
        px(ctx, ESQ + 1 + recuo, y, VERMELHO.claro);
      }
    }
    rect(ctx, 15, 131, 35, 1, VERMELHO.claro);
    // vidros: para-brisa e janela da porta, com o reflexo da noite
    [[16, 13], [33, 14]].forEach(([x, w]) => {
      rect(ctx, x, 134, w, 15, K);
      rect(ctx, x + 1, 135, w - 2, 13, '#24345c');
      rect(ctx, x + 1, 135, w - 2, 4, '#34507c');
      for (let i = 0; i < 6; i++) rect(ctx, x + 8 - i, 136 + i, 2, 1, '#6890b8');
    });
    // o motorista, de capacete, atrás do para-brisa
    rect(ctx, 20, 140, 6, 2, '#f8d030');
    rect(ctx, 21, 139, 4, 1, '#f8e878');
    rect(ctx, 19, 142, 7, 1, '#c09818');
    rect(ctx, 20, 143, 5, 3, '#d89868');
    px(ctx, 21, 144, K);
    rect(ctx, 19, 146, 8, 2, '#8c5c28');
    // faixa refletiva, porta e maçaneta
    rect(ctx, 11, 154, 39, 5, '#f0ece4');
    rect(ctx, 11, 158, 39, 1, '#b8b0b0');
    rect(ctx, 11, 156, 39, 1, '#f8d030');
    rect(ctx, 30, 133, 1, 36, VERMELHO.escuro);
    rect(ctx, 48, 133, 1, 36, VERMELHO.escuro);
    rect(ctx, 41, 162, 5, 1, CROMO.claro);
    rect(ctx, 41, 163, 5, 1, VERMELHO.fundo);
    // farol, seta e para-choque
    rect(ctx, 11, 163, 5, 6, K);
    rect(ctx, 11, 164, 4, 4, '#f8e878');
    rect(ctx, 11, 165, 2, 2, '#ffffff');
    rect(ctx, 11, 170, 4, 2, '#f89020');
    rect(ctx, 7, 175, 14, 9, K);
    rect(ctx, 8, 176, 12, 7, CROMO.base);
    rect(ctx, 8, 176, 12, 2, CROMO.claro);
    rect(ctx, 8, 181, 12, 2, CROMO.escuro);
  }

  function pintarTraseira(ctx) {
    // painel da bomba: dois manômetros e os registros
    rect(ctx, 220, 131, 26, 21, K);
    rect(ctx, 221, 132, 24, 19, CROMO.base);
    rect(ctx, 221, 132, 24, 1, CROMO.claro);
    rect(ctx, 221, 150, 24, 1, CROMO.escuro);
    [227, 239].forEach((x, i) => {
      fillEllipse(ctx, x, 138, 4, 4, K);
      fillEllipse(ctx, x, 138, 3, 3, '#f8f8f0');
      px(ctx, x, 138, K);
      px(ctx, x + (i ? 1 : -1), 137, '#d82820');
      px(ctx, x + (i ? 2 : -1), 136, '#d82820');
    });
    [224, 231, 238].forEach((x, i) => {
      rect(ctx, x, 145, 5, 4, K);
      rect(ctx, x + 1, 145, 3, 3, ['#d83830', '#f8d030', '#4878d8'][i]);
      px(ctx, x + 1, 145, '#ffffff');
    });
    // o telefone dos bombeiros
    FONTE.escrever(ctx, '193', 226, 154, '#f8f8f8', { sombra: VERMELHO.fundo });
    // lanterna traseira
    rect(ctx, 245, 164, 3, 7, K);
    rect(ctx, 246, 165, 2, 5, '#f84838');
  }

  const PINTURA = makeCanvas(WORLD_W, WORLD_H, (ctx) => {
    // sombra no asfalto
    rect(ctx, 8, 187, 240, 4, '#0c0c14');
    rect(ctx, 14, 191, 228, 1, '#0c0c14');
    // baú
    rect(ctx, 51, TETO, DIR - 51, BASE - TETO, K);
    rect(ctx, 52, TETO + 1, DIR - 53, BASE - TETO - 2, VERMELHO.base);
    rect(ctx, 52, TETO + 1, DIR - 53, 1, VERMELHO.claro);
    rect(ctx, DIR - 2, TETO + 2, 1, BASE - TETO - 3, VERMELHO.escuro);
    // moldura escura em volta do letreiro e das portas
    rect(ctx, 53, 130, 164, 56, VERMELHO.fundo);
    pintarCabine(ctx);
    pintarTraseira(ctx);
    // escada deitada no teto, sobre dois apoios
    [152, 206].forEach((x) => rect(ctx, x, 126, 4, 3, K));
    rect(ctx, 145, 120, 72, 7, K);
    rect(ctx, 146, 121, 70, 5, CROMO.escuro);
    for (let x = 149; x < 214; x += 6) rect(ctx, x, 122, 4, 3, K);
    rect(ctx, 146, 121, 70, 1, CROMO.claro);
    rect(ctx, 146, 125, 70, 1, CROMO.base);
    // caixas de roda
    RODAS.forEach((r) => {
      fillEllipse(ctx, r.x, r.y - 1, 11, 11, K);
      rect(ctx, r.x - 11, r.y, 23, BASE - r.y, K);
    });
    // base do giroflex
    rect(ctx, 21, 128, 24, 2, K);
    // letreiro: vidro preto com os pontinhos apagados
    const L = LETREIRO;
    rect(ctx, L.x, L.y, L.w, L.h, '#0c0a10');
    for (let y = L.y + 1; y < L.y + L.h; y += 2) {
      for (let x = L.x + 1; x < L.x + L.w; x += 2) px(ctx, x, y, '#1e1410');
    }
  });

  // rodas em duas posições: os parafusos em cruz e em xis
  const PNEUS = [0, 1].map((giro) => makeCanvas(19, 19, (ctx) => {
    fillEllipse(ctx, 9, 9, 9, 9, K);
    fillEllipse(ctx, 9, 9, 8, 8, '#2c2c38');
    fillEllipse(ctx, 9, 9, 5, 5, CROMO.escuro);
    fillEllipse(ctx, 9, 9, 4, 4, CROMO.base);
    fillEllipse(ctx, 9, 9, 1, 1, '#d83830');
    (giro ? [[-2, -2], [2, -2], [-2, 2], [2, 2]] : [[0, -3], [0, 3], [-3, 0], [3, 0]])
      .forEach(([x, y]) => px(ctx, 9 + x, 9 + y, K));
  }));

  // ---------- desenho ----------

  // girando: quanto ela já andou (em pixels), para as rodas acompanharem
  function desenhar(ctx, t, girando) {
    ctx.drawImage(PINTURA, 0, 0);
    const pneu = PNEUS[Math.abs(Math.floor(girando / 5)) % 2];
    RODAS.forEach((r) => ctx.drawImage(pneu, r.x - 9, r.y - 9));
    // giroflex: vermelho e azul se revezando, com o clarão em volta do que está aceso
    const vermelho = Math.floor(t * 4) % 2 === 0;
    ctx.globalAlpha = 0.22;
    fillEllipse(ctx, vermelho ? 27 : 38, 126, 9, 6, vermelho ? '#f84838' : '#4888f8');
    ctx.globalAlpha = 1;
    rect(ctx, 21, 123, 24, 6, K);
    rect(ctx, 22, 124, 11, 4, vermelho ? '#f84838' : '#701820');
    rect(ctx, 33, 124, 11, 4, vermelho ? '#183070' : '#4888f8');
    rect(ctx, vermelho ? 25 : 36, 125, 4, 1, '#ffffff');
  }

  function letreiro(ctx, texto) {
    const L = LETREIRO;
    FONTE.escrever(ctx, texto, L.x + Math.floor((L.w - FONTE.medir(texto)) / 2), L.y, '#f8b030', { sombra: null });
  }

  // fileira 0 a 2; coluna 0 ou 1, ou null para a porta inteira; "altura" em fileiras
  function porta(fileira, coluna = null, altura = 1) {
    const P = PORTAS;
    const meia = (P.w - P.vao) / 2;
    return {
      x: P.x + (coluna ? meia + P.vao : 0),
      y: P.y + fileira * P.passo,
      w: coluna === null ? P.w : meia,
      h: P.h + (altura - 1) * P.passo,
    };
  }

  // o compartimento por dentro: escuro ou com a luz acesa no alto
  function interior(ctx, p, aceso) {
    rect(ctx, p.x, p.y, p.w, p.h, aceso ? '#4c2010' : '#1c1824');
    if (aceso) {
      rect(ctx, p.x, p.y, p.w, 1, '#fff0b0');
      rect(ctx, p.x, p.y + 1, p.w, 1, '#b86020');
      rect(ctx, p.x, p.y + 2, p.w, 2, '#7c3c18');
    } else {
      rect(ctx, p.x, p.y, p.w, 1, '#0c0a10');
    }
    rect(ctx, p.x, p.y, 1, p.h, K);
    rect(ctx, p.x + p.w - 1, p.y, 1, p.h, K);
  }

  function chapa(ctx, p) {
    for (let y = 0; y < p.h; y++) {
      rect(ctx, p.x, p.y + y, p.w, 1, ['#5c6480', '#4c546e', '#4c546e', '#3a4058'][y % 4]);
    }
    rect(ctx, p.x, p.y, 1, p.h, '#30364c');
    rect(ctx, p.x + p.w - 1, p.y, 1, p.h, '#30364c');
  }

  function recortar(ctx, x, y, w, h, desenho) {
    if (h <= 0) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(x, y, w, h);
    ctx.clip();
    desenho();
    ctx.restore();
  }

  // aberta: de 0 (fechada) a 1 (toda enrolada em cima); conteudo(aberto) desenha o que vai
  // escrito, na chapa (false) e dentro do compartimento (true)
  function desenharPorta(ctx, p, aberta, aceso, conteudo) {
    const chapaH = Math.round(p.h * (1 - aberta));
    recortar(ctx, p.x, p.y + chapaH, p.w, p.h - chapaH, () => {
      interior(ctx, p, aceso);
      conteudo(true);
    });
    recortar(ctx, p.x, p.y, p.w, chapaH, () => {
      chapa(ctx, p);
      conteudo(false);
      // a barra de baixo da porta, que sobe com ela
      if (aberta > 0) rect(ctx, p.x, p.y + chapaH - 1, p.w, 1, CROMO.claro);
    });
  }

  // a moldura da porta escolhida, nos quatro lados: a linha de fora ocupa o vão entre as
  // portas, e a de dentro, a beirada dela; cinza quando a opção não está liberada
  function moldura(ctx, p, liberada) {
    const contorno = (x, y, w, h, cor) => {
      rect(ctx, x, y, w, 1, cor);
      rect(ctx, x, y + h - 1, w, 1, cor);
      rect(ctx, x, y, 1, h, cor);
      rect(ctx, x + w - 1, y, 1, h, cor);
    };
    contorno(p.x - 1, p.y - 1, p.w + 2, p.h + 2, liberada ? '#f8d030' : '#a8acc0');
    contorno(p.x, p.y, p.w, p.h, liberada ? '#f89020' : '#646880');
  }

  // ---------- a partida para a missão ----------

  // o herói no banco do carona, atrás do vidro da porta
  function pintarPassageiro(ctx) {
    rect(ctx, 37, 140, 6, 2, '#f8d030');
    rect(ctx, 38, 139, 4, 1, '#f8e878');
    rect(ctx, 36, 142, 7, 1, '#c09818');
    rect(ctx, 37, 143, 5, 3, '#e8b088');
    px(ctx, 38, 144, K);
    rect(ctx, 36, 146, 8, 2, '#303040');
    rect(ctx, 36, 147, 8, 1, '#f8d030');
  }

  const SUBIDA = 44; // na estrada ela passa no meio da tela, e não embaixo, como no menu
  const CHAO = 191;
  const ASFALTO = '#14141e';

  // A viatura cruzando a tela preta da direita para a esquerda, com o giroflex ligado e o farol
  // abrindo caminho: p vai de 0 (ainda fora, à direita) a 1 (já fora, à esquerda); t é o
  // relógio, para o giroflex e os solavancos
  function atravessar(ctx, t, p) {
    const x = Math.round(WORLD_W + 8 - p * (WORLD_W * 2 + 8));
    const solavanco = Math.floor(t * 9) % 5 === 0 ? -1 : 0;
    ctx.save();
    ctx.translate(0, -SUBIDA);
    // a rua: some e aparece com a passagem dela
    ctx.globalAlpha = Math.ceil(Math.min(1, p * 8, (1 - p) * 8) * 4) / 4;
    rect(ctx, 0, CHAO - 5, WORLD_W, 20, ASFALTO);
    rect(ctx, 0, CHAO - 5, WORLD_W, 1, '#30303e');
    for (let fx = 4; fx < WORLD_W; fx += 32) rect(ctx, fx, CHAO + 7, 16, 1, '#6a5a20');
    // o clarão do giroflex na rua, na cor que está acesa
    const vermelho = Math.floor(t * 2 * 4) % 2 === 0;
    ctx.globalAlpha *= 0.2;
    fillEllipse(ctx, x + 130, CHAO + 4, 130, 6, vermelho ? '#f84838' : '#4888f8');
    ctx.globalAlpha = 1;
    ctx.translate(x, solavanco);
    // o facho do farol, abrindo e enfraquecendo em degraus
    for (let i = 0; i < 4; i++) {
      ctx.globalAlpha = 0.34 - i * 0.08;
      for (let k = 0; k < 18; k++) {
        const d = i * 18 + k;
        const meia = 2 + Math.floor(d / 5);
        rect(ctx, ESQ - d, 166 - Math.floor(meia / 2), 1, Math.min(meia + 3, CHAO - 166 + 8), '#f8e8a0');
      }
    }
    ctx.globalAlpha = 1;
    desenhar(ctx, t * 2, x);
    pintarPassageiro(ctx);
    // todas as portas fechadas
    [[0, 0], [0, 1], [1, 0], [1, 1], [2, null]].forEach(([f, c]) => chapa(ctx, porta(f, c)));
    letreiro(ctx, 'CORPO DE BOMBEIROS');
    ctx.restore();
  }

  // ---------- ícones das opções e divisas das patentes ----------

  const CORES = {
    K, R: '#d83830', r: '#8c1c18', Y: '#f8d030', y: '#c09818', W: '#f8f8f8', w: '#b0b4c8',
    B: '#4878d8', G: '#48a868', O: '#f89020',
  };
  const ICONES = {
    // capacete de bombeiro
    novo: makeSprite([
      '...KKK...',
      '..KYYYK..',
      '.KYWYYyK.',
      '.KYYRYyK.',
      '.KYRRRyK.',
      'KYYYRYyyK',
      'KyyyyyyyK',
      '.KKKKKKK.',
      '.........',
    ], CORES),
    // mangueira enrolada, com o esguicho
    continuar: makeSprite([
      '..KKKK...',
      '.KWWWWK..',
      'KWKKKKWK.',
      'KWKWWKWK.',
      'KWKWWKWK.',
      'KWKKKKWKK',
      '.KWWWWWRK',
      '..KKKKKRK',
      '.......K.',
    ], CORES),
    // duas fichas iguais
    copiar: makeSprite([
      'KKKKKK...',
      'KWWWWK...',
      'KWKKKKKK.',
      'KWKYYYYK.',
      'KWKYrrYK.',
      'KWKYYYYK.',
      'KKKYrrYK.',
      '..KYYYYK.',
      '..KKKKKK.',
    ], CORES),
    // extintor
    apagar: makeSprite([
      '..KKKK...',
      '.KwwwwK..',
      'KKKRRKwK.',
      'K.KRRK.K.',
      '.KWRRrK..',
      '.KRYYrK..',
      '.KRYYrK..',
      '.KRRRrK..',
      '..KKKK...',
    ], CORES),
  };

  const vazio = '.......';
  const divisas = (n) => {
    const linhas = [];
    for (let i = 0; i < n; i++) linhas.push('...Y...', '..YyY..', 'YYy.yYY');
    while (linhas.length < 9) linhas.unshift(vazio);
    return linhas;
  };
  const DIVISAS = {
    recruta: makeSprite([vazio, vazio, vazio, vazio, '..www..', vazio, vazio, vazio, vazio], CORES),
    soldado: makeSprite([vazio, vazio, vazio, ...divisas(1).slice(6), vazio, vazio, vazio], CORES),
    cabo: makeSprite([vazio, ...divisas(2).slice(3), vazio, vazio], CORES),
    sargento: makeSprite(divisas(3), CORES),
    'capitão': makeSprite([
      vazio, '...Y...', '...Y...', 'YYYWYYY', '.YYYYY.', '..YYY..', '.YY.YY.', '.y...y.', vazio,
    ], CORES),
  };

  return { VERMELHO, CROMO, ESQ, LETREIRO, ICONES, DIVISAS, desenhar, letreiro, porta, desenharPorta, moldura, atravessar };
}());
