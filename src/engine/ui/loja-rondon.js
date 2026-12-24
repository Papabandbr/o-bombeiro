// Loja Rondon (quest 2 do cabo): a tela do "site" onde o cabo compra os enfeites de Natal do
// quartel com os FUNDOS_QUARTEL (catálogo e regras em data/loja-rondon.js).
//
// Três páginas, como numa loja de verdade:
// - vitrine: a barra do navegador, o cabeçalho com o logo "rondon" (o sorriso laranja) e o
//   botão da sacola, a faixa com a conta (sacola e quanto resta) e os 10 produtos em cartões.
//   "A" põe na sacola (ou tira, se já está nela); START (ou o botão da sacola, subindo) abre a
//   sacola; "B" pergunta se quer sair sem finalizar.
// - sacola: a lista, com o total, os fundos e o saldo; "A" num item o tira; "Finalizar compra"
//   pede a confirmação (e recusa se o saldo não dá: "Saldo insuficiente!").
// - confirmado: "Pedido confirmado!"; qualquer botão fecha.
// No fim, aoConcluir(ids comprados), ou aoConcluir(null) se saiu sem comprar.

const LojaRondon = (function () {
  const DURACAO_TRANSICAO = 0.3;
  const COR = {
    chrome: '#d0d0d8',
    chromeEscuro: '#9898a8',
    url: '#f8f8f8',
    cabecalho: '#18202c',
    cabecalho2: '#232f3e',
    laranja: '#ff9900',
    fundo: '#e8eaea',
    cartao: '#ffffff',
    bordaCartao: '#b8bcc4',
    texto: '#101018',
    cinza: '#606878',
    preco: '#b12704',
    verde: '#1f8a3c',
    faixa: '#37475a',
    branco: '#f8f8f8',
    amarelo: '#f8d030',
  };

  // ---------- os produtos em pixel art ----------
  const K = '#101018';

  // árvore de Natal: 3 camadas de galhos, bolinhas, estrela no topo, tronco e vaso
  function spriteArvore(alt, maxMeio) {
    const W = 2 * maxMeio + 5;
    return makeCanvas(W, alt, (ctx) => {
      const cx = Math.floor(W / 2);
      // estrela
      px(ctx, cx, 0, '#f8d030');
      rect(ctx, cx - 1, 1, 3, 1, '#f8d030');
      px(ctx, cx, 1, '#ffffff');
      px(ctx, cx, 2, '#f8d030');
      const topo = 3;
      const H = alt - topo - 5;
      const faixa = H / 3;
      const enfeites = ['#e83838', '#f8d030', '#3878f0', '#f070c0'];
      for (let r = 0; r < H; r++) {
        const camada = Math.min(2, Math.floor(r / faixa));
        const dentro = (r - camada * faixa) / faixa;
        const meio = Math.round(1 + camada * (maxMeio / 4) + dentro * (maxMeio / 2));
        const ultimaDaCamada = Math.floor((r + 1) / faixa) > camada || r === H - 1;
        const y = topo + r;
        for (let x = cx - meio; x <= cx + meio; x++) {
          let cor;
          if (x === cx - meio || x === cx + meio || r === H - 1) cor = K;
          else if (ultimaDaCamada) cor = '#185a2c';
          else if (x < cx - meio / 3) cor = '#48b050';
          else if (x > cx + meio / 2) cor = '#1e6e34';
          else cor = '#2e8c40';
          // as bolinhas, em diagonal
          if (cor !== K && !ultimaDaCamada && r % 3 === 1 && (x + r * 2) % 5 === 0) {
            cor = enfeites[(x + r) % enfeites.length];
          }
          px(ctx, x, y, cor);
        }
        if (r === 0) px(ctx, cx, y, K);
      }
      // tronco e vaso
      const yt = topo + H;
      rect(ctx, cx - 2, yt, 5, 2, K);
      rect(ctx, cx - 1, yt, 3, 2, '#7a4a24');
      rect(ctx, cx - 4, yt + 2, 9, 3, K);
      rect(ctx, cx - 3, yt + 2, 7, 2, '#c83028');
      rect(ctx, cx - 3, yt + 2, 7, 1, '#e85848');
    });
  }

  // o presépio é o mesmo que vai para a recepção (data/natal-quartel.js)
  const SPRITE_PRESEPIO = Natal.PRESEPIO;

  const SPRITE_ESTRELA = makeSprite([
    '.......K.......',
    '......KYK......',
    '......KYK......',
    '.....KYWYK.....',
    'KKKKKKYWYKKKKKK',
    'KYYYYYYWYYYYYOK',
    '.KYYYYYYYYYYOK.',
    '..KYYYYYYYYOK..',
    '...KYYYYYYOK...',
    '...KYYYYYYOK...',
    '..KYYYYKYYYOK..',
    '..KYYYK.KYYOK..',
    '.KYYK.....KYOK.',
    '.KYK.......KOK.',
    '.KK.........KK.',
  ], { K, Y: '#f8d030', W: '#fff8c0', O: '#d09018' });

  const SPRITE_LACO = makeSprite([
    '.KKKK........KKKK.',
    'KRRrRKK....KKRrRRK',
    'KRrrRRRK..KRRRrrRK',
    'KRRrRRRRKKRRRRrRRK',
    'KRRRRRRKddKRRRRRRK',
    'KRRRRRKKddKKRRRRRK',
    '.KKKK.KRRRRK.KKKK.',
    '......KRKKRK......',
    '.....KRK..KRK.....',
    '.....KRK..KRK.....',
    '....KRRK..KRRK....',
    '....KKKK..KKKK....',
  ], { K, R: '#d82830', r: '#f86868', d: '#901820' });

  const BOLA = [
    '....K....',
    '..KgggK..',
    '..KKKKK..',
    '.KCCCCCK.',
    'KCWWCCCcK',
    'KCWCCCCcK',
    'KCCCCCCcK',
    'KCCCCCccK',
    '.KCCCccK.',
    '..KKKKK..',
  ];
  const bola = (C, c) => makeSprite(BOLA, { K, g: '#a8a8b8', W: '#ffffff', C, c });
  const SPRITE_BOLAS = (function () {
    const v = bola('#d82828', '#901818');
    const g = bola('#30a040', '#186828');
    const o = bola('#f0c030', '#b08018');
    return makeCanvas(24, 19, (ctx) => {
      ctx.drawImage(g, 0, 9);
      ctx.drawImage(o, 15, 9);
      ctx.drawImage(v, 7, 2);
    });
  }());

  // bengala listrada (os "canudos"): o gancho em cima e a haste; listras na diagonal
  const SPRITE_CANUDOS = (function () {
    const linhas = [
      '..KKKKK..',
      '.KiiiiiK.',
      'KiiKKKiiK',
      'KiiK.KiiK',
      'KiiK.KiiK',
      'KiiK..KK.',
    ];
    for (let i = 0; i < 12; i++) linhas.push('KiiK.....');
    linhas.push('KKKK.....');
    const bengala = makeCanvas(9, linhas.length, (ctx) => {
      linhas.forEach((l, y) => {
        for (let x = 0; x < l.length; x++) {
          if (l[x] === 'K') px(ctx, x, y, K);
          else if (l[x] === 'i') px(ctx, x, y, (x + y) % 4 < 2 ? '#e02830' : '#f8f8f8');
        }
      });
    });
    return makeCanvas(20, linhas.length + 2, (ctx) => {
      ctx.drawImage(bengala, 0, 0);
      ctx.drawImage(flipSprite(bengala), 10, 2);
    });
  }());

  // pisca-pisca: o fio caído e as lâmpadas coloridas penduradas
  const SPRITE_PISCA = makeCanvas(32, 16, (ctx) => {
    const fio = (x) => 2 + Math.round(5 * Math.sin((Math.PI * x) / 31));
    for (let x = 0; x < 32; x++) px(ctx, x, fio(x), '#1e5a2a');
    const cores = ['#e83838', '#f8d030', '#40c048', '#3878f0', '#f070c0'];
    [3, 9, 15, 21, 27].forEach((x, i) => {
      const y = fio(x) + 1;
      rect(ctx, x, y, 3, 1, '#606870');
      rect(ctx, x - 1, y + 1, 5, 5, K);
      rect(ctx, x, y + 1, 3, 4, cores[i]);
      rect(ctx, x + 1, y + 5, 1, 1, K);
      px(ctx, x, y + 2, '#ffffff');
    });
  });

  // festão dourado: a guirlanda felpuda caindo em arco
  const SPRITE_FESTAO = makeCanvas(32, 14, (ctx) => {
    const fio = (x) => 4 + Math.round(5 * Math.sin((Math.PI * x) / 31));
    const tons = ['#fff0a0', '#f0c838', '#c89018', '#906010'];
    for (let x = 0; x < 32; x++) {
      const y = fio(x);
      const felpa = (x * 7) % 3;
      for (let dy = -2 - (felpa === 0 ? 1 : 0); dy <= 2 + (felpa === 2 ? 1 : 0); dy++) {
        const tom = dy < -1 ? 0 : dy < 1 ? 1 + ((x + dy) & 1) : 3;
        px(ctx, x, y + dy, tons[tom]);
      }
    }
  });

  const SPRITE_SACOLA = makeSprite([
    '...KKKKK...',
    '..K.....K..',
    '..K.....K..',
    'KKKKKKKKKKK',
    'KOoOOOOOOOK',
    'KOoOOOOOOOK',
    'KOoOOOOOOOK',
    'KOoOOOOOOOK',
    'KOoOOOOOOOK',
    'KdddddddddK',
    'KKKKKKKKKKK',
  ], { K, O: '#f0a030', o: '#f8d090', d: '#b87010' });

  const SPRITE_NA_SACOLA = makeSprite([
    '.KKKKKKK.',
    'KGGGGGGKK',
    'KGGGGGKWK',
    'KWGGGKWGK',
    'KGWGKWGGK',
    'KGGWWGGGK',
    'KGGGGGGGK',
    '.KKKKKKK.',
  ], { K, G: '#2a9a48', W: '#f8f8f8' });

  // a capa do Rei e Rainha 3: a imagem do jogo, reduzida, numa caixinha de video game
  const ARQUIVO_JOGO = '../assets/sprites/props/rei-e-rainha-3.png';
  let capaJogo = null;
  const SPRITE_JOGO = makeCanvas(24, 28, (ctx) => {
    rect(ctx, 0, 0, 24, 28, K);
    rect(ctx, 1, 1, 22, 26, '#2a2a3a');
    rect(ctx, 1, 23, 22, 4, '#c82828');
    rect(ctx, 3, 24, 18, 1, '#f8d030');
    rect(ctx, 3, 26, 10, 0, '#f8f8f8');
  });
  try {
    const img = new Image();
    img.onload = () => {
      capaJogo = makeCanvas(24, 28, (ctx) => {
        ctx.drawImage(SPRITE_JOGO, 0, 0);
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, 2, 2, 20, 20);
      });
    };
    img.src = ARQUIVO_JOGO;
  } catch (e) {
    // sem a imagem, fica a caixinha
  }

  const ARVORE_GRANDE = spriteArvore(26, 10);
  const ARVORE_PEQUENA = spriteArvore(20, 7);
  const IMAGENS = {
    arvoreGrande: () => ARVORE_GRANDE,
    arvorePequena: () => ARVORE_PEQUENA,
    presepio: () => SPRITE_PRESEPIO,
    jogo: () => capaJogo || SPRITE_JOGO,
    pisca: () => SPRITE_PISCA,
    estrela: () => SPRITE_ESTRELA,
    festao: () => SPRITE_FESTAO,
    bolas: () => SPRITE_BOLAS,
    lacos: () => SPRITE_LACO,
    canudos: () => SPRITE_CANUDOS,
  };

  // o logo: "rondon" em letras grandes e o sorriso laranja com a setinha, de "r" a "n"
  let logo = null;
  function desenharLogo(ctx, x, y) {
    if (!logo) {
      const w = FONTE.medir('rondon');
      logo = makeCanvas(w, FONTE.ALTURA_LINHA, (c) => FONTE.escrever(c, 'rondon', 0, 0, COR.branco, { sombra: null }));
    }
    ctx.drawImage(logo, x, y, logo.width * 2, logo.height * 2);
    // o sorriso: começa sob o "r", desce e sobe até o último "n", com a ponta da seta
    const x0 = x + 2;
    const x1 = x + logo.width * 2 - 3;
    const base = y + 17;
    let fimY = base;
    for (let xx = x0; xx <= x1; xx++) {
      const u = (xx - x0) / (x1 - x0);
      const yy = base + Math.round(Math.sin(Math.PI * Math.min(1, u * 1.15)) * 3);
      rect(ctx, xx, yy, 1, 2, COR.laranja);
      fimY = yy;
    }
    rect(ctx, x1 - 2, fimY - 2, 4, 1, COR.laranja);
    rect(ctx, x1 + 1, fimY - 2, 1, 4, COR.laranja);
  }

  // ---------- estado ----------
  const CARTAO = { w: 48, h: 50, x0: 4, y0: 48, passoX: 50, passoY: 52 };
  const COLUNAS = 5;
  const SACOLA_BOTAO = -1; // o cursor no botão da sacola, no cabeçalho

  let estado = 'fechado'; // fechado | abrindo | aberto | fechando
  let transicao = 0;
  let t = 0;
  let pagina = 'vitrine'; // vitrine | sacola | confirmado
  let cursor = 0;
  let cursorSacola = 0;
  let sacola = []; // ids, na ordem em que entraram
  let contas = []; // os "+ $ 550" / "- $ 75" que sobem ao lado da conta
  let aviso = 0;
  let avisoTexto = '';
  let aoConcluir = null;
  let resultado = null;
  let tConfirmado = 0;

  function abrir(config = {}) {
    estado = 'abrindo';
    transicao = 0;
    pagina = 'vitrine';
    cursor = 0;
    cursorSacola = 0;
    sacola = [];
    contas = [];
    aviso = 0;
    aoConcluir = config.aoConcluir || null;
    resultado = null;
    Som.menuAbrir();
  }

  const total = () => totalRondon(sacola);
  const resta = () => FUNDOS_QUARTEL - total();

  function avisar(msg) {
    aviso = 1.8;
    avisoTexto = msg;
    Som.negado();
  }

  function fecharCom(r) {
    resultado = r;
    estado = 'fechando';
    transicao = 0;
  }

  function mostrarConta(valor) {
    contas = [{ texto: valor > 0 ? `+ ${dinheiro(valor)}` : `- ${dinheiro(-valor)}`, cor: valor > 0 ? COR.preco : COR.verde, t: 0 }];
  }

  function alternarProduto(p) {
    const i = sacola.indexOf(p.id);
    if (i >= 0) {
      sacola.splice(i, 1);
      mostrarConta(-p.preco);
      Som.menuVoltar();
    } else {
      sacola.push(p.id);
      mostrarConta(p.preco);
      Som.item();
    }
  }

  function perguntarSaida() {
    Escolha.abrir({
      pergunta: 'Sair da rondon sem finalizar a compra?',
      opcoes: ['Sim', 'Não'],
      aoEscolher(i) {
        if (i === 0) fecharCom(null);
      },
    });
  }

  function finalizar() {
    if (!sacola.length) {
      avisar('Sua sacola está vazia.');
      return;
    }
    if (resta() < 0) {
      avisar('Saldo insuficiente! Tire algum item.');
      return;
    }
    Som.menuSelecionar();
    const n = sacola.length;
    Escolha.abrir({
      pergunta: `Finalizar a compra de ${n} ${n === 1 ? 'item' : 'itens'} por ${dinheiro(total())}?`,
      opcoes: ['Sim', 'Não'],
      aoEscolher(i) {
        if (i !== 0) return;
        pagina = 'confirmado';
        tConfirmado = 0;
        Som.conquista();
      },
    });
  }

  function atualizarVitrine() {
    if (apertou('start')) {
      pagina = 'sacola';
      cursorSacola = 0;
      Som.menuSelecionar();
      return;
    }
    if (apertou('b')) {
      perguntarSaida();
      return;
    }
    let novo = cursor;
    if (cursor === SACOLA_BOTAO) {
      if (apertou('down')) novo = COLUNAS - 1;
    } else {
      const col = cursor % COLUNAS;
      const lin = Math.floor(cursor / COLUNAS);
      if (apertou('left')) novo = lin * COLUNAS + ((col + COLUNAS - 1) % COLUNAS);
      if (apertou('right')) novo = lin * COLUNAS + ((col + 1) % COLUNAS);
      if (apertou('up')) novo = lin === 0 ? SACOLA_BOTAO : cursor - COLUNAS;
      if (apertou('down') && lin === 0) novo = cursor + COLUNAS;
    }
    if (novo !== cursor) {
      cursor = novo;
      Som.menuCursor();
    }
    if (apertou('a')) {
      if (cursor === SACOLA_BOTAO) {
        pagina = 'sacola';
        cursorSacola = 0;
        Som.menuSelecionar();
      } else {
        alternarProduto(PRODUTOS_RONDON[cursor]);
      }
    }
  }

  // na sacola, o cursor anda pelos itens e depois pelos botões "Finalizar" e "Continuar";
  // ► salta da lista direto para "Finalizar compra" e ◄ volta ao item em que estava
  let ultimoItem = 0;
  function atualizarSacola() {
    const opcoes = sacola.length + 2;
    cursorSacola = Math.min(cursorSacola, opcoes - 1);
    if (apertou('up') || apertou('down')) {
      cursorSacola = (cursorSacola + (apertou('up') ? opcoes - 1 : 1)) % opcoes;
      Som.menuCursor();
    } else if (apertou('right') && cursorSacola < sacola.length) {
      ultimoItem = cursorSacola;
      cursorSacola = sacola.length;
      Som.menuCursor();
    } else if (apertou('left') && cursorSacola >= sacola.length && sacola.length) {
      cursorSacola = Math.min(ultimoItem, sacola.length - 1);
      Som.menuCursor();
    }
    if (apertou('b')) {
      pagina = 'vitrine';
      Som.menuVoltar();
      return;
    }
    if (apertou('start')) {
      finalizar();
      return;
    }
    if (!apertou('a')) return;
    if (cursorSacola < sacola.length) {
      alternarProduto(produtoRondon(sacola[cursorSacola]));
    } else if (cursorSacola === sacola.length) {
      finalizar();
    } else {
      pagina = 'vitrine';
      Som.menuVoltar();
    }
  }

  function atualizar(dt) {
    t += dt;
    aviso = Math.max(0, aviso - dt);
    contas.forEach((c) => { c.t += dt; });
    contas = contas.filter((c) => c.t < 1.4);
    if (estado === 'abrindo') {
      transicao += dt;
      if (transicao >= DURACAO_TRANSICAO) estado = 'aberto';
      return;
    }
    if (estado === 'fechando') {
      transicao += dt;
      if (transicao < DURACAO_TRANSICAO) return;
      estado = 'fechado';
      if (aoConcluir) aoConcluir(resultado);
      return;
    }
    if (pagina === 'vitrine') atualizarVitrine();
    else if (pagina === 'sacola') atualizarSacola();
    else {
      tConfirmado += dt;
      if (tConfirmado > 0.8 && (apertou('a') || apertou('b') || apertou('start'))) {
        Som.avancar();
        fecharCom([...sacola]);
      }
    }
  }

  // ---------- desenho ----------
  const escrever = (ctx, txt, x, y, cor) => FONTE.escrever(ctx, txt, x, y, cor, { sombra: null });
  const centralizado = (ctx, txt, x, y, w, cor) => escrever(ctx, txt, x + Math.floor((w - FONTE.medir(txt)) / 2), y, cor);
  const aDireita = (ctx, txt, xFim, y, cor) => escrever(ctx, txt, xFim - FONTE.medir(txt), y, cor);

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

  // a barra do navegador: as três bolinhas e o endereço
  function desenharNavegador(ctx) {
    rect(ctx, 0, 0, WORLD_W, 12, COR.chrome);
    rect(ctx, 0, 11, WORLD_W, 1, COR.chromeEscuro);
    [['#e85848', 5], ['#f8c030', 11], ['#48c058', 17]].forEach(([cor, x]) => {
      rect(ctx, x - 1, 4, 4, 4, K);
      rect(ctx, x, 5, 2, 2, cor);
    });
    rect(ctx, 26, 2, 200, 8, COR.url);
    moldura(ctx, 26, 2, 200, 8, COR.chromeEscuro);
    escrever(ctx, 'https://www.rondon.com.br', 30, -1, COR.cinza);
  }

  function desenharCabecalho(ctx) {
    rect(ctx, 0, 12, WORLD_W, 24, COR.cabecalho);
    rect(ctx, 0, 34, WORLD_W, 2, COR.cabecalho2);
    desenharLogo(ctx, 6, 7);
    escrever(ctx, 'Fundos do quartel:', 92, 13, '#c8ccd8');
    escrever(ctx, dinheiro(FUNDOS_QUARTEL), 92, 22, COR.branco);
    // o botão da sacola, com o número de itens
    const bx = 196;
    const by = 15;
    ctx.drawImage(SPRITE_SACOLA, bx, by + 2);
    rect(ctx, bx + 7, by - 1, 9, 8, COR.laranja);
    centralizado(ctx, String(sacola.length), bx + 7, by - 3, 9, K);
    escrever(ctx, 'Sacola', bx + 18, by + 3, COR.branco);
    if (pagina === 'vitrine' && cursor === SACOLA_BOTAO) quadradoBrilhante(ctx, bx - 2, by - 2, 56, 17);
  }

  // a conta, sempre à vista: quanto está na sacola e quanto resta dos fundos
  function desenharConta(ctx, y) {
    rect(ctx, 0, y, WORLD_W, 11, COR.faixa);
    const r = resta();
    escrever(ctx, `Sacola (${sacola.length}): ${dinheiro(total())}`, 6, y, COR.branco);
    const rotulo = r < 0 ? 'Faltam:' : 'Resta:';
    const valor = dinheiro(Math.abs(r));
    const corValor = r < 0 ? '#ff6060' : '#80e890';
    aDireita(ctx, valor, WORLD_W - 6, y, corValor);
    aDireita(ctx, rotulo, WORLD_W - 9 - FONTE.medir(valor), y, COR.branco);
    // os "+ $ 550" subindo e sumindo
    contas.forEach((c) => {
      if (Math.floor(c.t * 10) % 3 === 2 && c.t > 1) return;
      const cy = y + 12 - Math.round(c.t * 10);
      const w = FONTE.medir(c.texto) + 6;
      const cx = 118 - Math.floor(w / 2);
      rect(ctx, cx, cy, w, 9, COR.branco);
      moldura(ctx, cx, cy, w, 9, K);
      escrever(ctx, c.texto, cx + 3, cy - 2, c.cor);
    });
  }

  function desenharImagem(ctx, id, x, y, w, h) {
    const img = IMAGENS[id]();
    ctx.drawImage(img, x + Math.floor((w - img.width) / 2), y + Math.floor((h - img.height) / 2));
  }

  function desenharVitrine(ctx) {
    rect(ctx, 0, 36, WORLD_W, WORLD_H - 36, COR.fundo);
    PRODUTOS_RONDON.forEach((p, i) => {
      const x = CARTAO.x0 + (i % COLUNAS) * CARTAO.passoX;
      const y = CARTAO.y0 + Math.floor(i / COLUNAS) * CARTAO.passoY;
      rect(ctx, x, y, CARTAO.w, CARTAO.h, COR.cartao);
      moldura(ctx, x, y, CARTAO.w, CARTAO.h, COR.bordaCartao);
      desenharImagem(ctx, p.id, x + 2, y + 1, CARTAO.w - 4, 28);
      centralizado(ctx, p.curto, x, y + 27, CARTAO.w, COR.texto);
      centralizado(ctx, dinheiro(p.preco), x, y + 37, CARTAO.w, COR.preco);
      if (sacola.includes(p.id)) ctx.drawImage(SPRITE_NA_SACOLA, x + CARTAO.w - 10, y + 1);
    });
    desenharConta(ctx, 36);
    if (cursor >= 0) {
      const x = CARTAO.x0 + (cursor % COLUNAS) * CARTAO.passoX;
      const y = CARTAO.y0 + Math.floor(cursor / COLUNAS) * CARTAO.passoY;
      quadradoBrilhante(ctx, x, y, CARTAO.w, CARTAO.h);
    }
    // embaixo, a janela do jogo: o produto da vez e os botões
    const jy = 153;
    ctx.drawImage(janelaSnes(WORLD_W - 8, WORLD_H - jy - 2), 4, jy);
    if (cursor === SACOLA_BOTAO) {
      FONTE.escrever(ctx, 'Ver a sacola de compras', 12, jy + 4, COR.amarelo);
      FONTE.escrever(ctx, `${sacola.length} ${sacola.length === 1 ? 'item' : 'itens'}, total de ${dinheiro(total())}`, 12, jy + 14, COR.branco);
      FONTE.escrever(ctx, 'A: abrir    B: sair da loja', 12, jy + 25, '#a8b0d8');
      return;
    }
    const p = PRODUTOS_RONDON[cursor];
    const naSacola = sacola.includes(p.id);
    FONTE.escrever(ctx, p.nome, 12, jy + 4, COR.amarelo);
    FONTE.escrever(ctx, `${dinheiro(p.preco)}${naSacola ? '  - está na sacola' : ''}`, 12, jy + 14, COR.branco);
    FONTE.escrever(ctx, `A: ${naSacola ? 'tirar da sacola' : 'pôr na sacola'}  START: sacola  B: sair`, 12, jy + 25, '#a8b0d8');
  }

  const nomeNaLista = (p) => p.nome.replace(/ \(.*\)$/, '');

  function desenharSacola(ctx) {
    rect(ctx, 0, 36, WORLD_W, WORLD_H - 36, COR.fundo);
    desenharConta(ctx, 36);
    escrever(ctx, 'Sua sacola de compras', 6, 47, COR.texto);
    // a lista
    const lx = 4;
    const lw = 160;
    const ly = 58;
    rect(ctx, lx, ly, lw, 112, COR.cartao);
    moldura(ctx, lx, ly, lw, 112, COR.bordaCartao);
    if (!sacola.length) centralizado(ctx, 'A sacola está vazia.', lx, ly + 50, lw, COR.cinza);
    sacola.forEach((id, i) => {
      const p = produtoRondon(id);
      const y = ly + 2 + i * 11;
      if (i % 2) rect(ctx, lx + 1, y + 1, lw - 2, 11, '#f2f3f5');
      escrever(ctx, nomeNaLista(p), lx + 4, y, COR.texto);
      aDireita(ctx, dinheiro(p.preco), lx + lw - 4, y, COR.preco);
      if (i === cursorSacola) quadradoBrilhante(ctx, lx + 2, y + 2, lw - 4, 9);
    });
    // o resumo: fundos, total e saldo
    const rx = 170;
    const rw = 82;
    rect(ctx, rx, ly, rw, 112, COR.cartao);
    moldura(ctx, rx, ly, rw, 112, COR.bordaCartao);
    const r = resta();
    const linhas = [
      ['Fundos', dinheiro(FUNDOS_QUARTEL), COR.texto],
      ['Total', `- ${dinheiro(total())}`, COR.preco],
    ];
    linhas.forEach(([rot, val, cor], i) => {
      escrever(ctx, rot, rx + 4, ly + 2 + i * 11, COR.cinza);
      aDireita(ctx, val, rx + rw - 4, ly + 2 + i * 11, cor);
    });
    rect(ctx, rx + 4, ly + 25, rw - 8, 1, COR.bordaCartao);
    escrever(ctx, 'Saldo', rx + 4, ly + 27, COR.texto);
    aDireita(ctx, dinheiro(r), rx + rw - 4, ly + 27, r < 0 ? '#d81818' : COR.verde);
    if (r < 0) centralizado(ctx, 'Insuficiente!', rx, ly + 39, rw, '#d81818');
    // os botões
    const botoes = [['Finalizar compra', COR.laranja], ['Continuar', '#d8dce4']];
    botoes.forEach(([rot, cor], i) => {
      const by = ly + 60 + i * 22;
      rect(ctx, rx + 6, by, rw - 12, 14, cor);
      moldura(ctx, rx + 6, by, rw - 12, 14, '#8a6a20');
      centralizado(ctx, rot, rx + 6, by + 2, rw - 12, K);
      if (cursorSacola === sacola.length + i) quadradoBrilhante(ctx, rx + 6, by, rw - 12, 14);
    });
    const dica = cursorSacola < sacola.length ? 'A: tirar da sacola    B: voltar à loja' : 'A: escolher    B: voltar à loja';
    FONTE.escrever(ctx, dica, 6, 176, COR.texto, { sombra: null });
  }

  function desenharConfirmado(ctx) {
    rect(ctx, 0, 36, WORLD_W, WORLD_H - 36, COR.fundo);
    rect(ctx, 20, 52, WORLD_W - 40, 112, COR.cartao);
    moldura(ctx, 20, 52, WORLD_W - 40, 112, COR.bordaCartao);
    ctx.drawImage(SPRITE_NA_SACOLA, Math.floor(WORLD_W / 2) - 4, 60);
    centralizado(ctx, 'Pedido confirmado!', 20, 72, WORLD_W - 40, COR.verde);
    centralizado(ctx, `${sacola.length} ${sacola.length === 1 ? 'item' : 'itens'}: ${dinheiro(total())}`, 20, 86, WORLD_W - 40, COR.texto);
    centralizado(ctx, `Saldo do quartel: ${dinheiro(resta())}`, 20, 98, WORLD_W - 40, COR.texto);
    centralizado(ctx, 'Entrega hoje, no quartel.', 20, 116, WORLD_W - 40, COR.cinza);
    centralizado(ctx, 'Obrigado por comprar na rondon!', 20, 128, WORLD_W - 40, COR.cinza);
    if (tConfirmado > 0.8 && Math.floor(t * 2) % 2 === 0) centralizado(ctx, 'Aperte A', 20, 148, WORLD_W - 40, COR.preco);
  }

  function desenhar(ctx) {
    let p = 1;
    if (estado === 'abrindo') p = Math.min(1, transicao / DURACAO_TRANSICAO);
    if (estado === 'fechando') p = 1 - Math.min(1, transicao / DURACAO_TRANSICAO);
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = Math.ceil(p * 5) / 5;
    desenharNavegador(ctx);
    desenharCabecalho(ctx);
    if (pagina === 'vitrine') desenharVitrine(ctx);
    else if (pagina === 'sacola') desenharSacola(ctx);
    else desenharConfirmado(ctx);
    if (aviso > 0) {
      const w = FONTE.medir(avisoTexto) + 16;
      const x = Math.floor((WORLD_W - w) / 2);
      ctx.drawImage(janelaSnes(w, 18), x, 90);
      FONTE.escrever(ctx, avisoTexto, x + 8, 93, COR.amarelo);
    }
    ctx.restore();
  }

  return {
    aberta: () => estado !== 'fechado',
    abrir,
    atualizar,
    desenhar,
    // para testes: a página, o cursor e o que está na sacola
    retrato: () => ({ pagina, cursor, cursorSacola, sacola: [...sacola], total: total(), resta: resta() }),
  };
}());
