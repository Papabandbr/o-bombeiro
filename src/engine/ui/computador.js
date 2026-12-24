// O computador do sargento (escritório do quartel), depois da senha certa: a tela inteira vira
// o "Quartel OS".
//
// - boot: o sistema carregando (o logo, a barrinha andando e "Bem-vindo, Sargento ..."); uns 4 s
//   depois, a área de trabalho.
// - mesa: a janela "Computador do Sargento", com o Sistema de Segurança (o ícone da sirene), a
//   pasta Jogos e o Editor de Texto (por enquanto, só "Não há nada para criar agora.").
//   "A" abre; START (ou "B") pergunta se quer sair do computador.
//   Com o relatório pedido pelo capitão (a quest do relatório), o Editor de Texto pergunta "Fazer
//   o relatório?"; no "Sim", o texto é digitado por 2 s, a tela fica preta 2 s (ainda com o
//   teclado), mais 1 s de escuro em silêncio, e volta com "O relatório está pronto.".
//   O Sistema de Segurança mostra o rádio e a sirene funcionando e os botões Reiniciar e Voltar
//   ("B" também volta); Reiniciar pede "Confirmar" e leva 10 s, com a barra enchendo; nos 100%,
//   "O sistema foi reiniciado com sucesso." e o "A" volta para a tela normal.
//   Em falha (a quest 3 do sargento), o ícone e o nome dele piscam em vermelho na mesa, e a janela
//   avisa das falhas, com um X vermelho no lugar de cada "certo"; o reinício conserta.
// - jogos: a janela da pasta, com o Jogo da Memória e o Jogo da Velha. "B" volta; START pergunta
//   se quer sair do computador.
// - memoria: o jogo da memória da fase 3, com as mesmas regras (cartas-memoria.js): no nível
//   Normal, as 10 caixas e as 5 chances da Fase 3; no Difícil, as 12 caixas (com a uva verde) e
//   as 6 chances da Fase 3 - 2. Em vez do bombeiro andando, um cursor escolhe a caixa.
// - velha: o jogo da velha 3x3; o herói escolhe X ou O e sempre começa.
// Nos jogos, START sai na hora de volta para a pasta Jogos. No fim de cada rodada, a mensagem
// (com a fanfarra, quando ele ganha) e a volta para a pasta.
//
// Sair do computador desliga a máquina: para entrar de novo, é preciso digitar a senha outra vez.

// A senha do computador: 4 algarismos sorteados uma vez por jogo (fica em equip.senhaComputador,
// gravada no save; ver comecarJogo em engine/main.js). O papel com ela está na gaveta do
// arquivo cinza do escritório, que só abre para o sargento.
function gerarSenhaComputador() {
  return String(Math.floor(Math.random() * 10000)).padStart(4, '0');
}

const Computador = (function () {
  const ACESSO_CAPITAO = 'Acesso de Capitão';
  const K = '#101018';
  const COR = {
    texto: '#101018',
    cinza: '#606878',
    corpo: '#d8d8e0',
    corpoClaro: '#f0f0f8',
    corpoEscuro: '#9898a8',
    titulo: '#2848b0',
    tituloClaro: '#4870d8',
    tituloInativo: '#7880a0',
    branco: '#f8f8f8',
    amarelo: '#f8d030',
    barra: '#283048',
    barraClara: '#404868',
    vermelho: '#d82828',
    azul: '#2860d8',
    selecao: '#3858c8',
    feltro: ['#1e6a3a', '#1a5e34', '#16522e'],
  };
  const DURACAO_TRANSICAO = 0.3;
  const DURACAO_BOOT = 4.4; // os ~4 s do sistema carregando (mais o instante de tela preta)
  const DURACAO_DESLIGAR = 1.2;
  const BARRA_Y = WORLD_H - 12; // a barra de tarefas, embaixo

  // ---------- ícones em pixel art ----------

  // a sirene: a cúpula vermelha com o brilho, na base cinza (os raios de luz piscam por cima)
  const ICONE_SIRENE = makeSprite([
    '......KKKK......',
    '....KKhhRRKK....',
    '...KhWhRRRRrK...',
    '..KhWhRRRRRrrK..',
    '..KhhRRRRRRrrK..',
    '.KhRRRRRRRRRrrK.',
    '.KhRRRRRRRRRrrK.',
    '.KRRRRRRRRRRrrK.',
    '.KRRRRRRRRRRrrK.',
    'KKKKKKKKKKKKKKKK',
    'KlgggggggggggssK',
    'KgGGGGGGGGGGGssK',
    'KKKKKKKKKKKKKKKK',
  ], { K, R: '#e82830', r: '#a01820', h: '#f87870', W: '#fff0e8', l: '#e0e0e8', g: '#b0b0c0', G: '#9090a0', s: '#686878' });

  // o mesmo ícone todo em vermelho, para piscar com o sistema em falha
  const ICONE_SIRENE_FALHA = makeCanvas(ICONE_SIRENE.width, ICONE_SIRENE.height, (ctx) => {
    ctx.drawImage(ICONE_SIRENE, 0, 0);
    ctx.globalCompositeOperation = 'source-atop';
    ctx.globalAlpha = 0.7;
    rect(ctx, 0, 0, ICONE_SIRENE.width, ICONE_SIRENE.height, '#ff1818');
  });

  const ICONE_PASTA = makeSprite([
    '.KKKKKK...........',
    'KyyyyyyK..........',
    'KyYYYYYYKKKKKKKKK.',
    'KYYYYYYYYYYYYYYYYK',
    'KKKKKKKKKKKKKKKKKK',
    'KyyyyyyyyyyyyyyyyK',
    'KyYYYYYYYYYYYYYYoK',
    'KyYYYYYYYYYYYYYYoK',
    'KyYYYYYYYYYYYYYYoK',
    'KyYYYYYYYYYYYYYYoK',
    'KyYYYYYYYYYYYYYYoK',
    'KyYYYYYYYYYYYYYYoK',
    'KooooooooooooooooK',
    '.KKKKKKKKKKKKKKKK.',
  ], { K, Y: '#f8c840', y: '#fff0a0', o: '#c08818' });

  // jogo da memória: duas caixinhas-surpresa, uma de "?" e uma já mostrando a banana
  const ICONE_MEMORIA = makeCanvas(22, 18, (ctx) => {
    const caixa = (x, y, aberta) => {
      rect(ctx, x, y, 12, 16, K);
      rect(ctx, x + 1, y + 1, 10, 14, '#f0a020');
      rect(ctx, x + 1, y + 1, 10, 1, '#f8c850');
      rect(ctx, x + 2, y + 3, 8, 10, aberta ? '#f8f0d8' : '#c05808');
      if (!aberta) {
        rect(ctx, x + 4, y + 4, 4, 1, '#fff8e0');
        px(ctx, x + 7, y + 5, '#fff8e0');
        rect(ctx, x + 5, y + 6, 2, 1, '#fff8e0');
        px(ctx, x + 5, y + 7, '#fff8e0');
        px(ctx, x + 5, y + 9, '#fff8e0');
      }
    };
    caixa(0, 2, false);
    caixa(10, 0, true);
    ctx.drawImage(FRUTAS.banana, 0, 0, 14, 14, 12, 3, 8, 8);
  });

  // jogo da velha: o "#" com um X vermelho e um O azul
  const ICONE_VELHA = makeCanvas(18, 18, (ctx) => {
    rect(ctx, 0, 0, 18, 18, K);
    rect(ctx, 1, 1, 16, 16, '#f8f8f8');
    rect(ctx, 6, 2, 1, 14, '#606878');
    rect(ctx, 11, 2, 1, 14, '#606878');
    rect(ctx, 2, 6, 14, 1, '#606878');
    rect(ctx, 2, 11, 14, 1, '#606878');
    [[2, 2], [3, 3], [4, 4], [4, 2], [2, 4]].forEach(([x, y]) => px(ctx, x, y, '#d82828'));
    [[13, 7], [14, 7], [12, 8], [15, 8], [12, 9], [15, 9], [13, 10], [14, 10]].forEach(([x, y]) => px(ctx, x, y, '#2860d8'));
    [[7, 12], [8, 13], [9, 14], [9, 12], [7, 14]].forEach(([x, y]) => px(ctx, x, y, '#d82828'));
  });

  // editor de texto: a folha pautada com a ponta dobrada e o lápis amarelo deitado por cima
  const ICONE_EDITOR = makeSprite([
    'KKKKKKKKKK.....',
    'KWWWWWWWWKK....',
    'KWWWWWWWWKdK...',
    'KWbbbbbWWKKKK..',
    'KWWWWWWWWWWWK..',
    'KWbbbbbbbbWWK..',
    'KWWWWWWWWWWWK..',
    'KWbbbbbbbWWWK.K',
    'KWWWWWWWWWWKKKK',
    'KWbbbbbbWWKYYYK',
    'KWWWWWWWWKYYYK.',
    'KWbbbbWWKYYYK..',
    'KWWWWWWKYYYK...',
    'KWWWWWKpYYK....',
    'KWWWWWKppK.....',
    'KWWWWWWKKWWWK..',
    'KKKKKKKKKKKKK..',
  ], { K, W: '#f8f8f8', d: '#c8c8d8', b: '#7890c8', Y: '#f8c830', p: '#e8a878' });

  // o "certo" verde do Sistema de Segurança
  const CHECK = makeSprite([
    '.......KK',
    '......KGK',
    'KK...KGgK',
    'KGK.KGgK.',
    'KgGKGgK..',
    '.KgGgK...',
    '..KgK....',
    '...K.....',
  ], { K, G: '#58d858', g: '#20a030' });

  // o X vermelho, no lugar do "certo", com o sistema em falha
  const XIS = makeSprite([
    'KKK...KKK',
    'KRRK.KRRK',
    '.KRRKRRK.',
    '..KRRRK..',
    '..KRRrK..',
    '.KRrKrrK.',
    'KRrK.KrrK',
    'KKK...KKK',
  ], { K, R: '#f04038', r: '#b01820' });

  // o sinal de porcentagem, na altura das letras da fonte
  const PORCENTO = makeSprite([
    '#..#.',
    '..#..',
    '.#...',
    '#..#.',
    '.....',
  ].map((l) => l.replace(/#/g, 'K')), { K });

  // a chama do logo do sistema (a mesma ideia do brasão do quartel)
  const CHAMA = makeSprite([
    '.....K......',
    '....KRK.....',
    '....KRRK....',
    '...KRRRK.K..',
    '...KRRORKRK.',
    '..KRROORRRK.',
    '.KRROOYORRK.',
    '.KRROYYOORK.',
    'KRROYYYYORRK',
    'KRROYYWYYORK',
    'KRROYWWYYORK',
    '.KRROYYYORK.',
    '..KKRRRRKK..',
    '....KKKK....',
  ], { K, R: '#e02818', O: '#f88820', Y: '#f8d838', W: '#fff8d0' });

  // o X e o O do jogo da velha, grossos, em pixel
  const TAM_MARCA = 20;
  const MARCA_X = makeCanvas(TAM_MARCA + 2, TAM_MARCA + 2, (ctx) => {
    const tinta = (cor, d) => {
      for (let i = 0; i < TAM_MARCA - 2; i++) {
        rect(ctx, 1 + i + d, 1 + i + d, 3, 3, cor);
        rect(ctx, TAM_MARCA - 4 - i + d, 1 + i + d, 3, 3, cor);
      }
    };
    tinta('#701010', 1);
    tinta('#e03030', 0);
    for (let i = 0; i < TAM_MARCA - 2; i += 3) px(ctx, 2 + i, 2 + i, '#f8a0a0');
  });
  const MARCA_O = makeCanvas(TAM_MARCA + 2, TAM_MARCA + 2, (ctx) => {
    const c = (TAM_MARCA - 1) / 2;
    for (let y = 0; y < TAM_MARCA; y++) {
      for (let x = 0; x < TAM_MARCA; x++) {
        const d = Math.hypot(x - c, y - c);
        if (d <= c + 0.3 && d >= c - 3.2) {
          px(ctx, x + 1, y + 1, '#102870');
          px(ctx, x, y, x + y < TAM_MARCA - 4 && d > c - 1.4 ? '#88b0f8' : '#2860d8');
        }
      }
    }
  });

  // o papel de parede: azul-petróleo em faixas pontilhadas (como as janelas do SNES), desenhado uma vez
  const PAPEL_DE_PAREDE = makeCanvas(WORLD_W, BARRA_Y, (ctx) => {
    const faixas = ['#28788c', '#22687c', '#1c586c', '#18485c', '#143c50', '#103044'];
    const bayer = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
    for (let y = 0; y < BARRA_Y; y++) {
      const pos = (y / (BARRA_Y - 1)) * (faixas.length - 1);
      const base = Math.floor(pos);
      const frac = pos - base;
      for (let x = 0; x < WORLD_W; x++) {
        const i = frac * 16 > bayer[y & 3][x & 3] ? Math.min(faixas.length - 1, base + 1) : base;
        px(ctx, x, y, faixas[i]);
      }
    }
  });

  // o feltro verde da mesa de jogo (memória e velha)
  const FELTRO = makeCanvas(WORLD_W, BARRA_Y - 12, (ctx) => {
    const bayer = [[0, 2], [3, 1]];
    for (let y = 0; y < BARRA_Y - 12; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        const v = (bayer[y & 1][x & 1] + ((x * 7 + y * 13) % 5 === 0 ? 2 : 0)) % 3;
        px(ctx, x, y, COR.feltro[v]);
      }
    }
  });

  // ---------- estado ----------
  let estado = 'fechado'; // fechado | abrindo | aberto | fechando
  let transicao = 0;
  let t = 0;
  let pagina = 'boot'; // boot | mesa | jogos | memoria | velha | desligando
  let tPagina = 0;
  let nome = '???';
  let capitao = false; // entrou com a credencial de Capitão (o computador continua o do sargento)
  let falha = false; // o Sistema de Segurança apresentando falhas (a quest 3 do sargento)
  let aoReiniciar = null; // avisa a fase que o sistema foi reiniciado
  let relatorio = false; // o capitão pediu o relatório (a quest do relatório)
  let aoFazerRelatorio = null; // avisa a fase que o relatório ficou pronto
  let digitacao = null; // o relatório sendo feito: { t, proxima (instante da próxima tecla) }
  let cursorMesa = 0; // 0: Sistema de Segurança, 1: Jogos, 2: Editor de Texto
  let cursorJogos = 0; // 0: Jogo da Memória, 1: Jogo da Velha
  let aviso = null; // uma janelinha de recado (o Editor de Texto): { titulo, icone, linhas }
  // a janela do Sistema de Segurança: etapa 'status' (o rádio e a sirene, com os botões
  // Reiniciar e Voltar), 'reiniciando' (a barra enchendo por DURACAO_REINICIO s) ou 'concluido' (o sucesso)
  let seguranca = null; // { etapa, cursor, t }
  let memoria = null; // { jogo, nivel, colunas, cursor, ps, pisca, fim }
  let velha = null; // { casas, heroi, cpu, cursor, vez, espera, linha, fim }

  function irPara(p) {
    pagina = p;
    tPagina = 0;
  }

  let aoVencer = null; // avisa a vitória num dos jogos: o nome do registro em equip

  function abrir(config = {}) {
    nome = config.nome || '???';
    capitao = !!config.capitao;
    falha = !!config.falha;
    aoReiniciar = config.aoReiniciar || null;
    relatorio = !!config.relatorio;
    aoFazerRelatorio = config.aoFazerRelatorio || null;
    aoVencer = config.aoVencer || null;
    digitacao = null;
    estado = 'abrindo';
    transicao = 0;
    cursorMesa = 0;
    cursorJogos = 0;
    aviso = null;
    seguranca = null;
    memoria = null;
    velha = null;
    irPara('boot');
    Som.menuAbrir();
  }

  function perguntarSaida() {
    Som.menuSelecionar();
    Escolha.abrir({
      pergunta: 'Sair do computador?',
      opcoes: ['Sim', 'Não'],
      aoEscolher(i) {
        if (i !== 0) return;
        Som.menuVoltar();
        irPara('desligando');
      },
    });
  }

  function mover(cursor, n) {
    let novo = cursor;
    if (apertou('left') || apertou('up')) novo = (cursor + n - 1) % n;
    if (apertou('right') || apertou('down')) novo = (cursor + 1) % n;
    if (novo !== cursor) Som.menuCursor();
    return novo;
  }

  // ---------- área de trabalho e pasta ----------
  function atualizarMesa() {
    // sem controle enquanto o relatório é feito
    if (digitacao) {
      atualizarDigitacao();
      return;
    }
    if (aviso) {
      if (apertou('a') || apertou('b') || apertou('start')) {
        aviso = null;
        Som.menuVoltar();
      }
      return;
    }
    if (seguranca) {
      atualizarSeguranca();
      return;
    }
    if (apertou('start') || apertou('b')) {
      perguntarSaida();
      return;
    }
    cursorMesa = mover(cursorMesa, 3);
    if (!apertou('a')) return;
    Som.menuSelecionar();
    if (cursorMesa === 0) seguranca = { etapa: 'status', cursor: 0, t: 0 };
    else if (cursorMesa === 1) irPara('jogos');
    else if (relatorio) perguntarRelatorio();
    else avisoEditor('Não há nada para criar agora.');
  }

  // ---------- Editor de Texto: o relatório ----------
  const DIGITANDO = 2; // o texto aparecendo na tela
  const ESCURO_TECLADO = 2; // tela preta, ainda com o teclado
  const ESCURO_MUDO = 1; // tela preta em silêncio
  // o "texto" do relatório: o comprimento de cada palavra, linha a linha (0: linha em branco)
  const LINHAS_RELATORIO = [
    [30, 4, 46], [], [14, 22, 8, 30, 18], [26, 10, 34, 12, 20], [8, 40, 16, 24], [32, 18, 12], [],
    [20, 28, 10, 36], [12, 16, 44, 22], [38, 8, 26],
  ];
  const LARGURA_RELATORIO = LINHAS_RELATORIO.reduce((s, l) => s + l.reduce((a, b) => a + b + 4, 0), 0);

  function avisoEditor(texto) {
    aviso = { titulo: 'Editor de Texto', icone: ICONE_EDITOR, linhas: [texto] };
  }

  function perguntarRelatorio() {
    Escolha.abrir({
      pergunta: 'Fazer o relatório?',
      opcoes: ['Sim', 'Não'],
      aoEscolher(i) {
        if (i === 0) digitacao = { t: 0, proxima: 0 };
      },
    });
  }

  function atualizarDigitacao() {
    const d = digitacao;
    if (d.t >= DIGITANDO + ESCURO_TECLADO + ESCURO_MUDO) {
      digitacao = null;
      relatorio = false;
      if (aoFazerRelatorio) aoFazerRelatorio();
      avisoEditor('O relatório está pronto.');
      Som.conquista();
      return;
    }
    if (d.t < DIGITANDO + ESCURO_TECLADO && d.t >= d.proxima) {
      Som.tecla();
      d.proxima = d.t + 0.06 + Math.random() * 0.07;
    }
  }

  // a folha sendo preenchida, palavra por palavra, com o cursor piscando
  function desenharEditor(ctx) {
    const x = 34;
    const y = 14;
    janela(ctx, x, y, 188, 150, 'Editor de Texto', true);
    rect(ctx, x + 7, y + 17, 174, 126, K);
    rect(ctx, x + 8, y + 18, 172, 124, '#f8f8f8');
    let resta = LARGURA_RELATORIO * Math.min(1, digitacao.t / DIGITANDO);
    let cx = x + 16;
    let cy = y + 26;
    LINHAS_RELATORIO.forEach((linha, i) => {
      if (resta <= 0) return;
      cx = x + 16;
      cy = y + 26 + i * 11;
      linha.forEach((larg) => {
        if (resta <= 0) return;
        const w = Math.min(larg, Math.floor(resta));
        // o título (1ª linha) em azul; o resto, letrinhas em preto
        for (let xx = 0; xx < w; xx += 3) {
          const alta = (xx * 7 + larg + i) % 5 === 0 ? 2 : 0;
          rect(ctx, cx + xx, cy - alta, 2, 4 + alta, i === 0 ? COR.titulo : '#303040');
        }
        cx += w + 4;
        resta -= larg + 4;
      });
    });
    if (Math.floor(t * 6) % 2 === 0) rect(ctx, cx, cy - 2, 1, 8, K);
  }

  // ---------- Sistema de Segurança ----------
  const DURACAO_REINICIO = 10;

  function atualizarSeguranca() {
    const s = seguranca;
    if (s.etapa === 'reiniciando') {
      // sem controle até acabar o reinício; nos 100%, o recado do sucesso
      if (s.t >= DURACAO_REINICIO) {
        s.etapa = 'concluido';
        falha = false;
        if (aoReiniciar) aoReiniciar();
        Som.conquista();
      }
      return;
    }
    if (s.etapa === 'concluido') {
      // "A" prossegue para a tela normal do sistema
      if (apertou('a')) {
        s.etapa = 'status';
        s.cursor = 0;
        Som.menuSelecionar();
      }
      return;
    }
    if (apertou('b') || apertou('start')) {
      seguranca = null;
      Som.menuVoltar();
      return;
    }
    s.cursor = mover(s.cursor, 2);
    if (!apertou('a')) return;
    if (s.cursor === 1) {
      seguranca = null;
      Som.menuVoltar();
      return;
    }
    Som.menuSelecionar();
    Escolha.abrir({
      pergunta: 'Reiniciar o sistema de segurança?',
      opcoes: ['Confirmar', 'Cancelar'],
      aoEscolher(i) {
        if (i !== 0 || !seguranca) return;
        seguranca.etapa = 'reiniciando';
        seguranca.t = 0;
        Som.menuEquipar();
      },
    });
  }

  function atualizarJogos() {
    if (apertou('start')) {
      perguntarSaida();
      return;
    }
    if (apertou('b')) {
      Som.menuVoltar();
      irPara('mesa');
      return;
    }
    cursorJogos = mover(cursorJogos, 2);
    if (!apertou('a')) return;
    Som.menuSelecionar();
    if (cursorJogos === 0) escolherNivel();
    else escolherMarca();
  }

  // ---------- jogo da memória ----------
  // as mesmas caixas, frutas e chances das fases 3 e 3 - 2 (maps/fase-3-parque.js)
  const NIVEIS_MEMORIA = [
    { nome: 'Normal', registro: 'venceuMemoriaNormal', frutas: FRUTAS_FASE_3, chances: 5, colunas: [52, 90, 128, 166, 204] },
    { nome: 'Difícil', registro: 'venceuMemoriaDificil', frutas: [...FRUTAS_FASE_3, 'uvaVerde'], chances: 6, colunas: [46, 79, 112, 145, 178, 211] },
  ];
  const LINHAS_MEMORIA = [88, 146];
  const MEMORIA_FIM_ESPERA = 1.2; // o mesmo instante da fase, antes da mensagem

  function escolherNivel() {
    Escolha.abrir({
      pergunta: 'Jogo da Memória: escolha o nível.',
      opcoes: NIVEIS_MEMORIA.map((n) => n.nome),
      aoEscolher(i) {
        if (i === null) return;
        const nivel = NIVEIS_MEMORIA[i];
        memoria = {
          nivel,
          colunas: nivel.colunas.length,
          jogo: criarJogoMemoria({
            cartas: LINHAS_MEMORIA.flatMap((y) => nivel.colunas.map((x) => ({ x, y }))),
            figuras: escolherFrutas(nivel.frutas),
            maxErros: nivel.chances,
          }),
          cursor: 0,
          ps: createParticleSystem(),
          pisca: 0,
          fim: 0,
          resultado: null,
        };
        Som.comecar();
        irPara('memoria');
      },
    });
  }

  // o cursor anda só pelas caixas que ainda estão na mesa
  function moverCursorMemoria() {
    const m = memoria;
    const cartas = m.jogo.cartas;
    const col = m.cursor % m.colunas;
    const lin = Math.floor(m.cursor / m.colunas);
    let novo = m.cursor;
    const dx = (apertou('right') ? 1 : 0) - (apertou('left') ? 1 : 0);
    const dy = (apertou('down') ? 1 : 0) - (apertou('up') ? 1 : 0);
    if (dx) {
      for (let p = 1; p < m.colunas; p++) {
        const i = lin * m.colunas + ((col + dx * p + m.colunas * p) % m.colunas);
        if (!cartas[i].fora) {
          novo = i;
          break;
        }
      }
    } else if (dy) {
      const outra = (lin + 1) % LINHAS_MEMORIA.length;
      novo = maisPerto(cartas, m.cursor, (i) => Math.floor(i / m.colunas) === outra, m.cursor);
    }
    if (novo !== m.cursor) {
      m.cursor = novo;
      Som.menuCursor();
    }
  }

  // a caixa que sobrou mais perto de "de" (dentre as que passam no filtro)
  function maisPerto(cartas, de, filtro, senao) {
    const a = cartas[de];
    let melhor = senao;
    let dist = Infinity;
    cartas.forEach((c, i) => {
      if (c.fora || !filtro(i)) return;
      const d = Math.abs(c.x - a.x) * 1.5 + Math.abs(c.y - a.y);
      if (d < dist) {
        dist = d;
        melhor = i;
      }
    });
    return melhor;
  }

  function atualizarMemoria(dt) {
    const m = memoria;
    const jogo = m.jogo;
    if (apertou('start')) {
      Som.menuVoltar();
      memoria = null;
      irPara('jogos');
      return;
    }
    const evento = atualizarJogoMemoria(jogo, dt, m.ps);
    updateParticles(m.ps, dt);
    m.pisca = Math.max(0, m.pisca - dt);
    if (evento === 'errou' || evento === 'perdeu') {
      Som.negado();
      m.pisca = 0.8;
    }
    if (evento === 'acertou') Som.conquista();
    if (evento === 'sumiu') Som.cartaSome();
    if (evento === 'perdeu') {
      m.fim = MEMORIA_FIM_ESPERA;
      m.resultado = 'perdeu';
    }
    if (evento === 'completo') {
      m.fim = MEMORIA_FIM_ESPERA;
      m.resultado = 'venceu';
      if (aoVencer) aoVencer(m.nivel.registro);
    }
    // a caixa sob o cursor sumiu: ele pula para a mais perto
    if (jogo.cartas[m.cursor].fora && !jogo.completo) m.cursor = maisPerto(jogo.cartas, m.cursor, () => true, m.cursor);
    if (m.fim > 0) {
      m.fim -= dt;
      if (m.fim <= 0) terminarRodada(m.resultado === 'venceu'
        ? 'Parabéns! Você venceu!'
        : 'Você esgotou todas as tentativas e perdeu essa rodada.', m.resultado === 'venceu');
      return;
    }
    if (m.resultado) return;
    moverCursorMemoria();
    if (apertou('a') && virarCarta(jogo, jogo.cartas[m.cursor])) Som.virarCarta();
  }

  // a mensagem do fim da rodada; fechada a caixa de texto, volta-se para a pasta Jogos
  let voltarAposTexto = false;
  function terminarRodada(texto, ganhou) {
    if (ganhou) Som.fanfarra();
    CaixaTexto.abrir(texto);
    voltarAposTexto = true;
  }

  // ---------- jogo da velha ----------
  const VELHA = { x: 80, y: 34, casa: 32 }; // o tabuleiro: 3x3 casas de 32 px
  const LINHAS_VELHA = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6],
  ];
  const VELHA_ESPERA_CPU = 0.6; // o computador "pensa" um pouquinho antes de jogar
  const VELHA_FIM_ESPERA = 1.1; // a linha vencedora piscando antes da mensagem

  function escolherMarca() {
    Escolha.abrir({
      pergunta: 'Jogo da Velha: você quer jogar com X ou com O?',
      opcoes: ['X', 'O'],
      aoEscolher(i) {
        if (i === null) return;
        const heroi = i === 0 ? 'X' : 'O';
        velha = {
          casas: Array(9).fill(null),
          heroi,
          cpu: heroi === 'X' ? 'O' : 'X',
          cursor: 4,
          vez: 'heroi', // o herói sempre começa
          espera: 0,
          linha: null, // as 3 casas da vitória
          fim: 0,
          resultado: null, // 'ganhou' | 'perdeu' | 'velha'
        };
        Som.comecar();
        irPara('velha');
      },
    });
  }

  function vencedor(casas) {
    for (const l of LINHAS_VELHA) {
      const [a, b, c] = l;
      if (casas[a] && casas[a] === casas[b] && casas[a] === casas[c]) return l;
    }
    return null;
  }

  // a jogada do computador: ganha se puder; quase sempre bloqueia a vitória do herói (mas nem
  // sempre, para uma criança conseguir ganhar); senão, prefere o meio e depois sorteia
  function jogadaCpu(v) {
    const livres = v.casas.map((c, i) => (c ? null : i)).filter((i) => i !== null);
    const completa = (marca) => livres.find((i) => {
      const teste = v.casas.slice();
      teste[i] = marca;
      return vencedor(teste);
    });
    const ganhar = completa(v.cpu);
    if (ganhar !== undefined) return ganhar;
    const bloquear = completa(v.heroi);
    if (bloquear !== undefined && Math.random() < 0.7) return bloquear;
    if (!v.casas[4] && Math.random() < 0.6) return 4;
    return livres[Math.floor(Math.random() * livres.length)];
  }

  function marcar(v, i, marca) {
    v.casas[i] = marca;
    const linha = vencedor(v.casas);
    if (linha) {
      v.linha = linha;
      v.resultado = marca === v.heroi ? 'ganhou' : 'perdeu';
    } else if (v.casas.every((c) => c)) {
      v.resultado = 'velha';
    }
    if (v.resultado) {
      v.fim = VELHA_FIM_ESPERA;
      if (v.resultado === 'perdeu') Som.negado();
      if (v.resultado === 'ganhou' && aoVencer) aoVencer('venceuVelha');
    }
  }

  function atualizarVelha(dt) {
    const v = velha;
    if (apertou('start')) {
      Som.menuVoltar();
      velha = null;
      irPara('jogos');
      return;
    }
    if (v.resultado) {
      v.fim -= dt;
      if (v.fim <= 0) {
        const textos = { ganhou: 'Parabéns! Você ganhou!', perdeu: 'Você perdeu essa rodada.', velha: 'Deu velha! Empate!' };
        terminarRodada(textos[v.resultado], v.resultado === 'ganhou');
        v.fim = Infinity;
      }
      return;
    }
    if (v.vez === 'cpu') {
      v.espera += dt;
      if (v.espera < VELHA_ESPERA_CPU) return;
      marcar(v, jogadaCpu(v), v.cpu);
      Som.virarCarta();
      v.vez = 'heroi';
      return;
    }
    let { cursor } = v;
    const col = cursor % 3;
    const lin = Math.floor(cursor / 3);
    if (apertou('left')) cursor = lin * 3 + ((col + 2) % 3);
    if (apertou('right')) cursor = lin * 3 + ((col + 1) % 3);
    if (apertou('up')) cursor = ((lin + 2) % 3) * 3 + col;
    if (apertou('down')) cursor = ((lin + 1) % 3) * 3 + col;
    if (cursor !== v.cursor) {
      v.cursor = cursor;
      Som.menuCursor();
    }
    if (!apertou('a')) return;
    if (v.casas[v.cursor]) {
      Som.negado();
      return;
    }
    Som.menuSelecionar();
    marcar(v, v.cursor, v.heroi);
    if (!v.resultado) {
      v.vez = 'cpu';
      v.espera = 0;
    }
  }

  // ---------- atualização ----------
  function atualizar(dt) {
    t += dt;
    tPagina += dt;
    if (estado === 'abrindo') {
      transicao += dt;
      if (transicao >= DURACAO_TRANSICAO) estado = 'aberto';
      return;
    }
    if (estado === 'fechando') {
      transicao += dt;
      if (transicao >= DURACAO_TRANSICAO) estado = 'fechado';
      return;
    }
    // a mensagem do fim da rodada foi lida: de volta para a pasta
    if (voltarAposTexto) {
      voltarAposTexto = false;
      memoria = null;
      velha = null;
      irPara('jogos');
      return;
    }
    if (seguranca) seguranca.t += dt;
    if (digitacao) digitacao.t += dt;
    if (pagina === 'boot') {
      if (tPagina >= DURACAO_BOOT) {
        irPara('mesa');
        Som.comecar();
      }
    } else if (pagina === 'mesa') atualizarMesa();
    else if (pagina === 'jogos') atualizarJogos();
    else if (pagina === 'memoria') atualizarMemoria(dt);
    else if (pagina === 'velha') atualizarVelha(dt);
    else if (pagina === 'desligando' && tPagina >= DURACAO_DESLIGAR) {
      estado = 'fechando';
      transicao = 0;
    }
  }

  // ---------- desenho ----------
  const escrever = (ctx, txt, x, y, cor) => FONTE.escrever(ctx, txt, x, y, cor, { sombra: null });
  const centralizado = (ctx, txt, x, y, w, cor) => escrever(ctx, txt, x + Math.floor((w - FONTE.medir(txt)) / 2), y, cor);

  function moldura(ctx, x, y, w, h, cor) {
    rect(ctx, x - 1, y - 1, w + 2, 1, cor);
    rect(ctx, x - 1, y + h, w + 2, 1, cor);
    rect(ctx, x - 1, y, 1, h, cor);
    rect(ctx, x + w, y, 1, h, cor);
  }

  // o mesmo quadrado brilhante dos menus do jogo
  function quadradoBrilhante(ctx, x, y, w, h) {
    const cor = Math.floor(t * 3) % 2 ? COR.amarelo : COR.branco;
    moldura(ctx, x, y, w, h, K);
    moldura(ctx, x - 1, y - 1, w + 2, h + 2, cor);
    moldura(ctx, x - 2, y - 2, w + 4, h + 4, K);
    const cantos = [[x - 3, y - 3], [x + w + 2, y - 3], [x + w + 2, y + h + 2], [x - 3, y + h + 2]];
    const [bx, by] = cantos[Math.floor(t * 6) % 4];
    rect(ctx, bx - 1, by, 3, 1, '#ffffff');
    rect(ctx, bx, by - 1, 1, 3, '#ffffff');
  }

  // uma janela do sistema: contorno, barra de título azul com o "x", corpo cinza em relevo
  function janela(ctx, x, y, w, h, titulo, ativa = true) {
    rect(ctx, x + 2, y + 2, w, h, 'rgba(0,0,0,0.35)'); // sombra
    rect(ctx, x, y, w, h, K);
    rect(ctx, x + 1, y + 1, w - 2, h - 2, COR.corpo);
    rect(ctx, x + 1, y + 1, w - 2, 1, COR.corpoClaro);
    rect(ctx, x + 1, y + 1, 1, h - 2, COR.corpoClaro);
    rect(ctx, x + 1, y + h - 2, w - 2, 1, COR.corpoEscuro);
    rect(ctx, x + w - 2, y + 1, 1, h - 2, COR.corpoEscuro);
    // barra de título
    rect(ctx, x + 2, y + 2, w - 4, 10, ativa ? COR.titulo : COR.tituloInativo);
    rect(ctx, x + 2, y + 2, w - 4, 1, ativa ? COR.tituloClaro : '#9098b8');
    escrever(ctx, titulo, x + 5, y + 1, COR.branco);
    // o botão de fechar
    const bx = x + w - 12;
    rect(ctx, bx, y + 3, 9, 8, K);
    rect(ctx, bx + 1, y + 4, 7, 6, ativa ? '#d84838' : '#a0a0b0');
    for (let i = 0; i < 4; i++) {
      px(ctx, bx + 3 + i, y + 5 + i, COR.branco);
      px(ctx, bx + 6 - i, y + 5 + i, COR.branco);
    }
  }

  // um ícone com o nome embaixo (em uma ou duas linhas); selecionado, o nome fica em destaque
  // (alerta: o nome em vermelho)
  function icone(ctx, img, linhas, cx, y, selecionado, alerta = false) {
    ctx.drawImage(img, cx - Math.floor(img.width / 2), y + 20 - img.height);
    linhas.forEach((l, i) => {
      const w = FONTE.medir(l) + 4;
      const ly = y + 22 + i * 9;
      if (selecionado) rect(ctx, cx - Math.floor(w / 2), ly + 2, w, 9, alerta ? COR.branco : COR.selecao);
      const cor = alerta ? COR.vermelho : COR.texto;
      centralizado(ctx, l, cx - 30, ly, 60, selecionado && !alerta ? COR.branco : cor);
    });
    if (selecionado) quadradoBrilhante(ctx, cx - 26, y - 4, 52, 26 + linhas.length * 9);
  }

  function desenharRaios(ctx, cx, cy) {
    if (Math.floor(t * 4) % 2) return;
    [[-11, -2], [-10, -7], [10, -2], [9, -7], [-1, -10]].forEach(([dx, dy], i) => {
      const cor = i % 2 ? '#f8d030' : '#fff8c0';
      if (dx === -1) rect(ctx, cx, cy + dy, 1, 3, cor);
      else rect(ctx, cx + dx - (dx < 0 ? 2 : 0), cy + dy, 3, 1, cor);
    });
  }

  function relogio() {
    const d = new Date();
    return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  function desenharBarraDeTarefas(ctx) {
    rect(ctx, 0, BARRA_Y, WORLD_W, 12, COR.barra);
    rect(ctx, 0, BARRA_Y, WORLD_W, 1, COR.barraClara);
    // o botão do sistema, com a chaminha
    rect(ctx, 2, BARRA_Y + 2, 54, 9, '#3a4468');
    moldura(ctx, 2, BARRA_Y + 2, 54, 9, K);
    ctx.drawImage(CHAMA, 0, 0, 12, 14, 4, BARRA_Y + 3, 6, 7);
    escrever(ctx, 'Quartel OS', 12, BARRA_Y - 1, COR.branco);
    // o que está aberto
    const aberto = { mesa: 'Computador', jogos: 'Jogos', memoria: 'Memória', velha: 'Velha' }[pagina];
    if (aberto) {
      rect(ctx, 62, BARRA_Y + 2, 60, 9, '#20283c');
      moldura(ctx, 62, BARRA_Y + 2, 60, 9, K);
      escrever(ctx, aberto, 65, BARRA_Y - 1, '#c8d0e8');
    }
    const hora = relogio();
    escrever(ctx, hora, WORLD_W - FONTE.medir(hora) - 5, BARRA_Y - 1, COR.branco);
  }

  function desenharLogo(ctx, cx, y, escala) {
    ctx.drawImage(CHAMA, cx - 6 * escala, y, 12 * escala, 14 * escala);
  }

  function desenharBoot(ctx) {
    rect(ctx, 0, 0, WORLD_W, WORLD_H, '#000000');
    const tb = tPagina;
    if (tb < 0.4) return;
    // o logo e o nome do sistema
    desenharLogo(ctx, WORLD_W / 2, 36, 3);
    const titulo = 'Quartel OS';
    const w = FONTE.medir(titulo);
    const img = makeCanvasCache(titulo);
    ctx.drawImage(img, Math.floor(WORLD_W / 2 - w), 82, w * 2, img.height * 2);
    // a barrinha: três blocos atravessando o trilho, sem parar
    const bx = 88;
    const by = 112;
    const bw = 80;
    rect(ctx, bx - 2, by - 2, bw + 4, 10, '#606878');
    rect(ctx, bx - 1, by - 1, bw + 2, 8, '#000000');
    const pos = ((tb - 0.4) * 50) % (bw + 24) - 18;
    for (let i = 0; i < 3; i++) {
      const x = Math.round(bx + pos + i * 7);
      const x0 = Math.max(bx, x);
      const x1 = Math.min(bx + bw, x + 5);
      if (x1 > x0) {
        rect(ctx, x0, by, x1 - x0, 6, '#2860d8');
        rect(ctx, x0, by, x1 - x0, 2, '#78a8f8');
      }
    }
    // o login
    if (tb > 1) centralizado(ctx, `Bem-vindo, ${capitao ? 'Capitão' : 'Sargento'} ${nome}`, 0, 128, WORLD_W, COR.branco);
    if (tb > 1.4) {
      const pontos = '.'.repeat(1 + (Math.floor(tb * 3) % 3));
      centralizado(ctx, `Fazendo o login${pontos}`, 0, 142, WORLD_W, '#8890a8');
    }
  }

  // "Quartel OS" escrito uma vez num canvas, para desenhar ampliado
  const cacheTexto = new Map();
  function makeCanvasCache(txt) {
    if (!cacheTexto.has(txt)) {
      cacheTexto.set(txt, makeCanvas(FONTE.medir(txt), FONTE.ALTURA_LINHA, (c) => escrever(c, txt, 0, 0, COR.branco)));
    }
    return cacheTexto.get(txt);
  }

  function desenharMesa(ctx) {
    ctx.drawImage(PAPEL_DE_PAREDE, 0, 0);
    // o logo do quartel, apagadinho, no papel de parede
    ctx.globalAlpha = 0.25;
    desenharLogo(ctx, 206, 118, 3);
    ctx.globalAlpha = 1;
    desenharBarraDeTarefas(ctx);
    if (capitao) {
      rect(ctx, 0, 0, WORLD_W, 11, COR.titulo);
      rect(ctx, 0, 11, WORLD_W, 1, K);
      centralizado(ctx, ACESSO_CAPITAO, 0, 0, WORLD_W, COR.branco);
    }
    const naPasta = pagina === 'jogos';
    // a janela principal
    const jx = 24;
    const jy = 16;
    const ocupada = naPasta || aviso || seguranca || digitacao;
    janela(ctx, jx, jy, 208, 92, 'Computador do Sargento', !ocupada);
    const sel = (i) => !ocupada && cursorMesa === i;
    const alerta = falha && Math.floor(t * 4) % 2 === 0;
    icone(ctx, alerta ? ICONE_SIRENE_FALHA : ICONE_SIRENE, ['Sistema de', 'Segurança'], jx + 38, jy + 24, sel(0), alerta);
    if (!ocupada) desenharRaios(ctx, jx + 38, jy + 34);
    icone(ctx, ICONE_PASTA, ['Jogos'], jx + 104, jy + 24, sel(1));
    icone(ctx, ICONE_EDITOR, ['Editor de', 'Texto'], jx + 170, jy + 24, sel(2));
    if (!ocupada) escrever(ctx, 'A: abrir   START: sair', jx + 6, jy + 78, COR.cinza);
    // a pasta Jogos, aberta por cima
    if (naPasta) {
      const px0 = 70;
      const py0 = 58;
      janela(ctx, px0, py0, 150, 92, 'Jogos', true);
      icone(ctx, ICONE_MEMORIA, ['Jogo da', 'Memória'], px0 + 42, py0 + 24, cursorJogos === 0);
      icone(ctx, ICONE_VELHA, ['Jogo da', 'Velha'], px0 + 108, py0 + 24, cursorJogos === 1);
      escrever(ctx, 'A: abrir  B: voltar', px0 + 6, py0 + 78, COR.cinza);
    }
    if (aviso) desenharAviso(ctx);
    if (seguranca) desenharSeguranca(ctx);
    if (digitacao) desenharEditor(ctx);
    // feito o texto, a tela apaga
    if (digitacao && digitacao.t >= DIGITANDO) rect(ctx, 0, 0, WORLD_W, WORLD_H, '#000000');
  }

  function desenharAviso(ctx) {
    const w = 180;
    const h = 52;
    const x = Math.floor((WORLD_W - w) / 2);
    const y = 56;
    janela(ctx, x, y, w, h, aviso.titulo, true);
    ctx.drawImage(aviso.icone, x + 8, y + 18);
    aviso.linhas.forEach((l, i) => escrever(ctx, l, x + 30, y + 16 + i * 10, COR.texto));
    escrever(ctx, 'A: fechar', x + 30, y + 36, COR.cinza);
  }

  // a janela do Sistema de Segurança: o recado, o rádio e a sirene com o "certo" verde (cada um
  // com a linha pontilhada até ele) e os botões; reiniciando, a barra enchendo em 10 s
  function desenharSeguranca(ctx) {
    const s = seguranca;
    const w = 216;
    const h = 146;
    const x = Math.floor((WORLD_W - w) / 2);
    const y = 18;
    janela(ctx, x, y, w, h, 'Sistema de Segurança', true);
    ctx.drawImage(ICONE_SIRENE, x + 8, y + 18);
    if (s.etapa === 'reiniciando' || Math.floor(t * 2) % 2) desenharRaios(ctx, x + 16, y + 28);
    const tx = x + 30;
    const larg = w - 38;
    if (s.etapa === 'reiniciando' || s.etapa === 'concluido') {
      const linhas = FONTE.quebrar('Reiniciando o sistema de segurança. Aguarde...', larg);
      linhas.forEach((l, i) => escrever(ctx, l, tx, y + 14 + i * 10, COR.texto));
      // nos 100%: a barra cheia, o recado do sucesso com o "certo" e o "A" para prosseguir
      if (s.etapa === 'concluido') {
        ctx.drawImage(CHECK, tx, y + 92);
        escrever(ctx, 'O sistema foi reiniciado com sucesso.', tx + 12, y + 89, COR.texto);
        if (Math.floor(t * 2) % 2 === 0) escrever(ctx, 'A: prosseguir', tx, y + 120, COR.cinza);
      }
      // a barra enchendo, com a porcentagem
      const p = Math.min(1, s.t / DURACAO_REINICIO);
      const bx = tx;
      const by = y + 60;
      const bw = larg - 4;
      rect(ctx, bx - 1, by - 1, bw + 2, 12, K);
      rect(ctx, bx, by, bw, 10, '#f8f8f8');
      const cheio = Math.floor((bw - 2) * p);
      // em blocos, como as barras de carregar dos computadores antigos
      for (let xx = 0; xx + 4 <= cheio; xx += 5) {
        rect(ctx, bx + 1 + xx, by + 1, 4, 8, COR.azul);
        rect(ctx, bx + 1 + xx, by + 1, 4, 2, '#78a8f8');
      }
      // a porcentagem (a fonte não tem o "%": o sinal vem em pixel, logo depois do número)
      const num = String(Math.floor(p * 100));
      const nx = bx + Math.floor((bw - FONTE.medir(num) - 6) / 2);
      escrever(ctx, num, nx, by + 12, COR.texto);
      ctx.drawImage(PORCENTO, nx + FONTE.medir(num) + 1, by + 15);
      return;
    }
    const linhas = FONTE.quebrar(falha
      ? 'O sistema de segurança está apresentando falhas.'
      : 'O sistema de segurança está funcionando normalmente.', larg);
    linhas.forEach((l, i) => escrever(ctx, l, tx, y + 14 + i * 10, falha ? COR.vermelho : COR.texto));
    // o rádio e a sirene: o nome, a linha pontilhada e o "certo"
    const fimLinha = x + w - 22;
    ['Rádio', 'Sirene'].forEach((item, i) => {
      const ly = y + 50 + i * 14;
      escrever(ctx, item, tx, ly, COR.texto);
      for (let xx = tx + FONTE.medir(item) + 4; xx < fimLinha - 3; xx += 3) px(ctx, xx, ly + 7, COR.cinza);
      ctx.drawImage(falha ? XIS : CHECK, fimLinha, ly + 2);
    });
    // os botões
    ['Reiniciar', 'Voltar'].forEach((rot, i) => {
      const bw = 70;
      const bx = tx + i * (bw + 16);
      const by = y + 92;
      rect(ctx, bx, by, bw, 14, i === 0 ? '#f0c848' : '#e8e8f0');
      rect(ctx, bx, by, bw, 1, '#ffffff');
      rect(ctx, bx, by + 13, bw, 1, COR.corpoEscuro);
      moldura(ctx, bx, by, bw, 14, K);
      centralizado(ctx, rot, bx, by + 2, bw, COR.texto);
      if (s.cursor === i) quadradoBrilhante(ctx, bx, by, bw, 14);
    });
    escrever(ctx, 'A: escolher   B: voltar', tx, y + 120, COR.cinza);
  }

  // a tela de um jogo: a janela ocupando tudo (menos a barra de tarefas), com o feltro verde
  function desenharTelaDeJogo(ctx, titulo) {
    rect(ctx, 0, 0, WORLD_W, BARRA_Y, K);
    rect(ctx, 0, 0, WORLD_W, 11, COR.titulo);
    rect(ctx, 0, 0, WORLD_W, 1, COR.tituloClaro);
    rect(ctx, 0, 11, WORLD_W, 1, K);
    escrever(ctx, titulo, 4, 0, COR.branco);
    if (capitao) escrever(ctx, ACESSO_CAPITAO, WORLD_W - FONTE.medir(ACESSO_CAPITAO) - 4, 0, '#f8d030');
    ctx.drawImage(FELTRO, 0, 12);
    desenharBarraDeTarefas(ctx);
  }

  function dica(ctx, txt, y) {
    const w = FONTE.medir(txt) + 8;
    const x = Math.floor((WORLD_W - w) / 2);
    rect(ctx, x, y, w, 10, 'rgba(0,0,0,0.45)');
    escrever(ctx, txt, x + 4, y - 2, '#e0f0e0');
  }

  function desenharCoracoes(ctx, jogo, piscar) {
    const n = jogo.maxErros;
    const w = n * 9 + 6;
    const x = Math.floor((WORLD_W - w) / 2);
    const y = 16;
    rect(ctx, x, y, w, 12, K);
    rect(ctx, x + 1, y + 1, w - 2, 10, '#283048');
    const restam = n - jogo.erros;
    for (let i = 0; i < n; i++) {
      let cheio = i < restam;
      if (i === restam && piscar > 0 && Math.floor(piscar * 10) % 2) cheio = true;
      ctx.drawImage(cheio ? CORACAO_CHEIO : CORACAO_VAZIO, x + 4 + i * 9, y + 3);
    }
  }

  function desenharMemoria(ctx) {
    const m = memoria;
    desenharTelaDeJogo(ctx, `Jogo da Memória - ${m.nivel.nome}`);
    desenharCoracoes(ctx, m.jogo, m.pisca);
    drawJogoMemoriaChao(ctx, m.jogo);
    const cartas = cartasNoJogo(m.jogo);
    cartas.forEach((c) => drawCarta(ctx, c));
    drawParticles(ctx, m.ps);
    const c = m.jogo.cartas[m.cursor];
    if (!c.fora && !m.resultado) quadradoBrilhante(ctx, c.x - 12, c.y - 26, 24, 26);
    dica(ctx, 'A: virar a caixa   START: sair do jogo', 158);
  }

  function desenharVelha(ctx) {
    const v = velha;
    desenharTelaDeJogo(ctx, 'Jogo da Velha');
    const { x, y, casa } = VELHA;
    const lado = casa * 3;
    // o tabuleiro: o papel e as quatro linhas do "#"
    rect(ctx, x - 4, y - 4, lado + 8, lado + 8, K);
    rect(ctx, x - 3, y - 3, lado + 6, lado + 6, '#f0ead8');
    const piscaLinha = v.linha && Math.floor(t * 6) % 2 === 0;
    for (let i = 0; i < 9; i++) {
      const cx = x + (i % 3) * casa;
      const cy = y + Math.floor(i / 3) * casa;
      if (v.linha && v.linha.includes(i) && piscaLinha) rect(ctx, cx, cy, casa, casa, '#f8e070');
      const marca = v.casas[i];
      if (marca) ctx.drawImage(marca === 'X' ? MARCA_X : MARCA_O, cx + 5, cy + 5);
    }
    for (let i = 1; i < 3; i++) {
      rect(ctx, x + i * casa - 1, y, 2, lado, '#484858');
      rect(ctx, x, y + i * casa - 1, lado, 2, '#484858');
    }
    if (!v.resultado && v.vez === 'heroi') {
      quadradoBrilhante(ctx, x + (v.cursor % 3) * casa + 2, y + Math.floor(v.cursor / 3) * casa + 2, casa - 4, casa - 4);
    }
    // quem é quem e de quem é a vez
    const placa = (txt, px0, marca, ativa) => {
      rect(ctx, px0, 50, 60, 36, K);
      rect(ctx, px0 + 1, 51, 58, 34, ativa ? '#304078' : '#283048');
      centralizado(ctx, txt, px0, 49, 60, ativa ? COR.amarelo : '#a8b0c8');
      ctx.drawImage(marca === 'X' ? MARCA_X : MARCA_O, px0 + 19, 61);
    };
    placa('Você', 10, v.heroi, !v.resultado && v.vez === 'heroi');
    placa('Computador', 186, v.cpu, !v.resultado && v.vez === 'cpu');
    dica(ctx, 'A: marcar   START: sair do jogo', 148);
  }

  function desenharDesligando(ctx) {
    rect(ctx, 0, 0, WORLD_W, WORLD_H, '#000000');
    desenharLogo(ctx, WORLD_W / 2, 56, 2);
    centralizado(ctx, 'Desligando...', 0, 92, WORLD_W, COR.branco);
    centralizado(ctx, `Até logo, ${capitao ? 'Capitão' : 'Sargento'} ${nome}!`, 0, 106, WORLD_W, '#8890a8');
  }

  function desenhar(ctx) {
    let p = 1;
    if (estado === 'abrindo') p = Math.min(1, transicao / DURACAO_TRANSICAO);
    if (estado === 'fechando') p = 1 - Math.min(1, transicao / DURACAO_TRANSICAO);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = Math.ceil(p * 5) / 5;
    if (pagina === 'boot') desenharBoot(ctx);
    else if (pagina === 'mesa' || pagina === 'jogos') desenharMesa(ctx);
    else if (pagina === 'memoria' && memoria) desenharMemoria(ctx);
    else if (pagina === 'velha' && velha) desenharVelha(ctx);
    else if (pagina === 'desligando') desenharDesligando(ctx);
    else desenharMesa(ctx);
    ctx.restore();
  }

  return {
    aberto: () => estado !== 'fechado',
    abrir,
    atualizar,
    desenhar,
    // para testes: a página e o estado dos jogos
    retrato: () => ({
      pagina,
      tPagina,
      cursorMesa,
      cursorJogos,
      falha,
      relatorio,
      digitacao: digitacao && digitacao.t,
      aviso: aviso && aviso.titulo,
      avisoTexto: aviso && aviso.linhas.join(' '),
      seguranca: seguranca && { ...seguranca },
      memoria: memoria && {
        nivel: memoria.nivel.nome, cursor: memoria.cursor, erros: memoria.jogo.erros,
        pares: memoria.jogo.pares, resultado: memoria.resultado, figuras: memoria.jogo.cartas.map((c) => c.figura),
      },
      velha: velha && { casas: [...velha.casas], heroi: velha.heroi, vez: velha.vez, resultado: velha.resultado, cursor: velha.cursor },
    }),
  };
}());
