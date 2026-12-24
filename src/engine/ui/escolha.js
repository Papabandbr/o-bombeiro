// Janela de escolha: uma pergunta e as opções lado a lado (On/Off, Sim/Não...) ou, com
// "vertical", uma embaixo da outra (para perguntas e opções compridas, como as estantes
// da biblioteca; aí a pergunta pode ter várias linhas).
// Na vertical, opção comprida demais quebra em mais de uma linha (ex.: as alternativas da
// prova de promoção).
// Direcionais movem a seta; "A" ou START escolhe; "B" desiste (menos com "obrigatoria"). Ao terminar de fechar,
// chama aoEscolher(índice da opção), ou aoEscolher(null) se o jogador desistiu.

const Escolha = (function () {
  const COR_TEXTO = '#f8f8f8';
  const COR_DESTAQUE = '#f8d030';
  const DURACAO_TRANSICAO = 0.12;
  const ESPACO_OPCOES = 26;
  const ALTURA = 32;
  const LARGURA_MAX = WORLD_W - 12;

  const SETA = makeSprite([
    'K....',
    'KYK..',
    'KYYK.',
    'KYYYK',
    'KYYK.',
    'KYK..',
    'K....',
  ], { K: '#101018', Y: '#f8d030' });

  let estado = 'fechada'; // fechada | abrindo | aberta | fechando
  let transicao = 0;
  let t = 0;
  let pergunta = '';
  let opcoes = [];
  let cursor = 0;
  let escolha = null;
  let aoEscolher = null;
  let caixa = null;
  let vertical = false;
  let linhasPergunta = [];
  let linhasOpcoes = []; // na vertical, cada opção quebrada em linhas
  let obrigatoria = false; // sem desistir: o "B" não fecha a janela

  // y: onde fica a janela (por padrão, embaixo, no lugar da caixa de texto)
  function abrir(config) {
    pergunta = config.pergunta;
    opcoes = config.opcoes;
    cursor = config.cursor || 0;
    aoEscolher = config.aoEscolher || null;
    escolha = null;
    vertical = !!config.vertical;
    obrigatoria = !!config.obrigatoria;
    if (vertical) {
      abrirVertical(config);
      return;
    }
    // pergunta comprida demais para uma linha (ex.: "Ir para o local da ocorrência..."): quebra
    // em linhas do mesmo tamanho, e a janela cresce para cima, sem passar da largura da tela
    const larguraOpcoes = opcoes.reduce((s, o) => s + FONTE.medir(o), 0) + ESPACO_OPCOES * (opcoes.length - 1);
    linhasPergunta = FONTE.medir(pergunta) + 24 <= LARGURA_MAX ? [pergunta] : quebrarEquilibrado(pergunta);
    const w = Math.max(...linhasPergunta.map((l) => FONTE.medir(l)), larguraOpcoes + 8) + 24;
    const h = ALTURA + (linhasPergunta.length - 1) * FONTE.ALTURA_LINHA;
    caixa = {
      x: Math.floor((WORLD_W - w) / 2),
      y: config.y === undefined ? WORLD_H - h - 14 : config.y,
      w,
      h,
      larguraOpcoes,
    };
    estado = 'abrindo';
    transicao = 0;
    Som.avancar();
  }

  // quebra a pergunta no menor número de linhas que cabem na tela, mas com as linhas de
  // tamanhos parecidos (estreitando a largura até onde não precisar de mais uma linha)
  function quebrarEquilibrado(texto) {
    const maximo = LARGURA_MAX - 24;
    const n = FONTE.quebrar(texto, maximo).length;
    let melhor = FONTE.quebrar(texto, maximo);
    for (let largura = maximo - 4; largura > 40; largura -= 4) {
      const linhas = FONTE.quebrar(texto, largura);
      if (linhas.length > n) break;
      melhor = linhas;
    }
    return melhor;
  }

  // pergunta em cima (quebrada em linhas) e as opções em lista, recuadas para caber a seta
  function abrirVertical(config) {
    linhasPergunta = FONTE.quebrar(pergunta, LARGURA_MAX - 18);
    linhasOpcoes = opcoes.map((o) => FONTE.quebrar(o, LARGURA_MAX - 18 - 12));
    const largura = Math.max(...linhasPergunta.map((l) => FONTE.medir(l)),
      ...linhasOpcoes.flat().map((l) => FONTE.medir(l) + 14));
    const w = Math.min(LARGURA_MAX, largura + 18);
    const h = 9 + (linhasPergunta.length + linhasOpcoes.flat().length) * FONTE.ALTURA_LINHA;
    caixa = {
      x: Math.floor((WORLD_W - w) / 2),
      y: config.y === undefined ? WORLD_H - h - 6 : config.y,
      w,
      h,
    };
    estado = 'abrindo';
    transicao = 0;
    Som.avancar();
  }

  function fechar(resultado) {
    escolha = resultado;
    estado = 'fechando';
    transicao = 0;
  }

  function atualizar(dt) {
    t += dt;
    if (estado === 'abrindo' || estado === 'fechando') {
      transicao += dt;
      if (transicao < DURACAO_TRANSICAO) return;
      if (estado === 'abrindo') {
        estado = 'aberta';
      } else {
        estado = 'fechada';
        if (aoEscolher) aoEscolher(escolha);
      }
      return;
    }
    if (estado !== 'aberta') return;

    const antes = cursor;
    if (apertou('left') || apertou('up')) cursor = (cursor + opcoes.length - 1) % opcoes.length;
    if (apertou('right') || apertou('down')) cursor = (cursor + 1) % opcoes.length;
    if (cursor !== antes) Som.menuCursor();

    if (apertou('a') || apertou('start')) {
      Som.menuSelecionar();
      fechar(cursor);
    } else if (apertou('b') && !obrigatoria) {
      Som.menuVoltar();
      fechar(null);
    }
  }

  function progresso() {
    if (estado === 'aberta') return 1;
    const p = Math.min(1, transicao / DURACAO_TRANSICAO);
    return estado === 'abrindo' ? p : 1 - p;
  }

  function desenhar(ctx) {
    if (estado === 'fechada') return;
    const h = Math.max(8, Math.round(caixa.h * progresso()));
    ctx.drawImage(janelaSnes(caixa.w, h), caixa.x, caixa.y + Math.floor((caixa.h - h) / 2));
    if (estado !== 'aberta') return;
    if (vertical) {
      desenharVertical(ctx);
      return;
    }

    linhasPergunta.forEach((l, i) => {
      FONTE.escrever(ctx, l, caixa.x + Math.floor((caixa.w - FONTE.medir(l)) / 2), caixa.y + 3 + i * FONTE.ALTURA_LINHA, COR_TEXTO);
    });
    let x = caixa.x + Math.floor((caixa.w - caixa.larguraOpcoes) / 2) + 4;
    const y = caixa.y + 16 + (linhasPergunta.length - 1) * FONTE.ALTURA_LINHA;
    opcoes.forEach((o, i) => {
      const selecionada = i === cursor;
      if (selecionada) ctx.drawImage(SETA, x - 8 + (Math.floor(t * 4) % 2), y + 2);
      FONTE.escrever(ctx, o, x, y, selecionada ? COR_DESTAQUE : COR_TEXTO);
      x += FONTE.medir(o) + ESPACO_OPCOES;
    });
  }

  function desenharVertical(ctx) {
    const x = caixa.x + 9;
    let y = caixa.y + 3;
    linhasPergunta.forEach((l) => {
      FONTE.escrever(ctx, l, x, y, COR_TEXTO);
      y += FONTE.ALTURA_LINHA;
    });
    y += 2;
    linhasOpcoes.forEach((linhas, i) => {
      const selecionada = i === cursor;
      if (selecionada) ctx.drawImage(SETA, x + 2 + (Math.floor(t * 4) % 2), y + 2);
      linhas.forEach((l) => {
        FONTE.escrever(ctx, l, x + 12, y, selecionada ? COR_DESTAQUE : COR_TEXTO);
        y += FONTE.ALTURA_LINHA;
      });
    });
  }

  return {
    aberta: () => estado !== 'fechada',
    abrir,
    atualizar,
    desenhar,
  };
}());
