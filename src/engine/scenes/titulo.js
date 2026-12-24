// Tela inicial: o título "O BOMBEIRO" em letras de fogo, a cidade à noite com a lua,
// o Cruzeiro do Sul e a igreja com a cruz acesa,
// dois focos de fogo e o herói. Ao apertar START, a viatura chega, o herói pula para o teto
// e o menu é a lateral dela (ver data/props-viatura.js): Novo jogo / Continuar / Copiar jogo /
// Apagar jogo, cada opção numa porta de aço (a última porta fica fechada, sem nome).
// Cada opção leva à escolha de um dos três espaços de jogo (1, 2 e 3).
// Quando o jogador decide, a viatura parte, a tela escurece e tomarResultado() devolve
// { espaco, salvo }.

const TelaInicial = (function () {
  const COR = {
    texto: '#f8f8f8',
    destaque: '#f8d030',
    apagado: '#8890ac',
  };

  const HORIZONTE = 118;
  const DURACAO_FADE = 0.6;
  const DURACAO_MENSAGEM = 1.8;
  const DURACAO_CHEGADA = 0.9;
  const DURACAO_PARTIDA = 1.1; // o fade fica no fim dela
  const FORA = 256; // de quão longe (à direita) a viatura vem
  const VEL_PORTA = 7; // aberturas por segundo


  // na lateral da viatura: duas portas por fileira, e a última inteira
  const OPCOES = [
    { id: 'novo', nome: 'Novo jogo' },
    { id: 'continuar', nome: 'Continuar' },
    { id: 'copiar', nome: 'Copiar jogo' },
    { id: 'apagar', nome: 'Apagar jogo' },
  ];

  const PERGUNTA_ESPACO = {
    novo: 'Novo jogo em qual espaço?',
    continuar: 'Continuar qual jogo?',
    copiar: 'Copiar qual jogo?',
    apagar: 'Apagar qual jogo?',
  };

  // números pseudoaleatórios com semente fixa: a cidade sai sempre igual
  function sorteador(semente) {
    let s = semente;
    return () => {
      s = (s + 0x6d2b79f5) | 0;
      let r = Math.imul(s ^ (s >>> 15), 1 | s);
      r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
      return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
    };
  }

  // ---------- cenário (desenhado uma vez só) ----------

  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];

  function pintarCeu(ctx) {
    // do azul da noite, lá em cima, ao vermelho do clarão do fogo, no horizonte
    const faixas = ['#08081c', '#0c0c26', '#121230', '#1a1638', '#28183c', '#3c1c3c', '#582438', '#783032'];
    for (let y = 0; y < HORIZONTE; y++) {
      const pos = (y / HORIZONTE) ** 1.6 * (faixas.length - 1);
      const base = Math.floor(pos);
      const frac = pos - base;
      for (let x = 0; x < WORLD_W; x++) {
        const i = frac * 16 > BAYER[y & 3][x & 3] ? Math.min(faixas.length - 1, base + 1) : base;
        px(ctx, x, y, faixas[i]);
      }
    }
  }

  function pintarLua(ctx) {
    const cx = 241;
    const cy = 13;
    fillEllipse(ctx, cx, cy, 10, 10, 'rgba(240,232,200,0.10)');
    fillEllipse(ctx, cx, cy, 7, 7, '#e8dcb0');
    fillEllipse(ctx, cx - 1, cy - 1, 6, 6, '#f8f0d0');
    // crateras
    fillEllipse(ctx, cx + 2, cy + 2, 1, 1, '#d8c898');
    fillEllipse(ctx, cx - 3, cy + 1, 1, 1, '#e0d0a0');
    px(ctx, cx + 1, cy - 3, '#d8c898');
    px(ctx, cx - 1, cy + 4, '#d8c898');
  }

  // uma fileira de prédios; os do fundo são mais escuros e têm menos janelas acesas; com "volta" (a
  // largura da fileira), o último prédio termina bem no fim dela, para ela se repetir sem emenda
  function pintarPredios(ctx, sorteia, cores, alturaMin, alturaMax, chanceLuz, volta = null) {
    let x = volta ? 0 : -sorteia() * 10;
    while (x < (volta || WORLD_W)) {
      let w = Math.floor(16 + sorteia() * 18);
      const h = Math.floor(alturaMin + sorteia() * (alturaMax - alturaMin));
      if (volta && volta - x - w < 19) w = volta - x;
      const topo = HORIZONTE - h;
      const x0 = Math.floor(x);
      rect(ctx, x0, topo, w, h, cores.parede);
      rect(ctx, x0, topo, w, 1, cores.borda);
      rect(ctx, x0 + w - 1, topo, 1, h, cores.sombra);
      // no telhado: antena, caixa d'água ou nada
      const enfeite = sorteia();
      if (enfeite < 0.3) {
        const ax = x0 + 3 + Math.floor(sorteia() * (w - 6));
        rect(ctx, ax, topo - 6, 1, 6, cores.borda);
        px(ctx, ax, topo - 7, '#f84838');
      } else if (enfeite < 0.55) {
        const cx = x0 + 3 + Math.floor(sorteia() * (w - 10));
        rect(ctx, cx, topo - 4, 6, 4, cores.parede);
        rect(ctx, cx, topo - 4, 6, 1, cores.borda);
      }
      for (let wy = topo + 4; wy < HORIZONTE - 5; wy += 6) {
        for (let wx = x0 + 3; wx + 2 < x0 + w - 2; wx += 5) {
          const acesa = sorteia() < chanceLuz;
          const cor = acesa ? (sorteia() < 0.6 ? '#f8d060' : '#f09840') : cores.janela;
          rect(ctx, wx, wy, 2, 3, cor);
          if (acesa) px(ctx, wx, wy, '#fff4c0');
        }
      }
      x += w + Math.floor(sorteia() * 3);
    }
  }

  // o Cruzeiro do Sul, do lado oposto ao da lua: as quatro estrelas da cruz e a Intrometida
  function pintarCruzeiro(ctx) {
    const estrelas = [
      { x: 17, y: 4, r: 2 }, //  Gacrux (topo)
      { x: 9, y: 13, r: 2 }, //  Mimosa (braço esquerdo)
      { x: 26, y: 14, r: 1 }, // Pálida (braço direito)
      { x: 19, y: 27, r: 3 }, // Estrela de Magalhães (pé, a mais brilhante)
      { x: 22, y: 19, r: 0 }, // Intrometida
    ];
    estrelas.forEach((e) => {
      if (e.r >= 1) {
        px(ctx, e.x - 1, e.y, '#8890c0');
        px(ctx, e.x + 1, e.y, '#8890c0');
        px(ctx, e.x, e.y - 1, '#8890c0');
        px(ctx, e.x, e.y + 1, '#8890c0');
      }
      if (e.r >= 3) {
        px(ctx, e.x - 2, e.y, '#5860a0');
        px(ctx, e.x + 2, e.y, '#5860a0');
        px(ctx, e.x, e.y - 2, '#5860a0');
        px(ctx, e.x, e.y + 2, '#5860a0');
      }
      px(ctx, e.x, e.y, e.r >= 1 ? '#ffffff' : '#c8d0f0');
    });
  }

  // a igreja da cidade, na frente dos prédios: torre com sino e cruz acesa, rosácea e vitrais
  function pintarIgreja(ctx) {
    const parede = '#24203a';
    const borda = '#3a3458';
    const sombra = '#18142a';
    const telhado = '#2e1e30';
    const telhadoBorda = '#4a2c40';

    // nave
    const nx = 64;
    const nw = 30;
    const ntopo = 92;
    rect(ctx, nx, ntopo, nw, HORIZONTE - ntopo, parede);
    rect(ctx, nx + nw - 1, ntopo, 1, HORIZONTE - ntopo, sombra);
    // frontão triangular
    const meio = nx + nw / 2;
    for (let i = 0; i < 11; i++) {
      const y = ntopo - 11 + i;
      const meiaLarg = Math.round((i + 1) * (nw / 2 + 1) / 11);
      rect(ctx, Math.floor(meio - meiaLarg), y, meiaLarg * 2, 1, telhado);
      px(ctx, Math.floor(meio - meiaLarg), y, telhadoBorda);
      px(ctx, Math.floor(meio + meiaLarg) - 1, y, telhadoBorda);
    }
    rect(ctx, nx - 1, ntopo, nw + 2, 1, telhadoBorda);
    // rosácea no frontão
    fillEllipse(ctx, meio, ntopo - 4, 3, 3, '#181430');
    fillEllipse(ctx, meio, ntopo - 4, 2, 2, '#c84848');
    px(ctx, meio, ntopo - 4, '#f8d060');
    px(ctx, meio - 1, ntopo - 5, '#4878d8');
    px(ctx, meio + 1, ntopo - 3, '#4878d8');
    // vitrais em arco
    const vitrais = [['#4878d8', '#f8d060'], ['#c84848', '#f8d060'], ['#48a868', '#f8d060']];
    [nx + 4, nx + 24].forEach((vx, k) => {
      const [c1, c2] = vitrais[k];
      rect(ctx, vx, ntopo + 5, 3, 7, '#181430');
      rect(ctx, vx + 1, ntopo + 4, 1, 1, '#181430');
      rect(ctx, vx, ntopo + 6, 3, 6, c1);
      px(ctx, vx + 1, ntopo + 5, c2);
      px(ctx, vx + 1, ntopo + 8, c2);
      rect(ctx, vx, ntopo + 9, 3, 1, '#181430');
    });
    // porta em arco, com a luz da missa lá dentro
    const px0 = Math.floor(meio) - 4;
    rect(ctx, px0 - 1, ntopo + 11, 10, 15, borda);
    rect(ctx, px0, ntopo + 12, 8, 14, '#f09840');
    rect(ctx, px0 + 1, ntopo + 11, 6, 1, '#f09840');
    rect(ctx, px0 + 1, ntopo + 13, 6, 13, '#f8d060');
    rect(ctx, px0 + 4, ntopo + 12, 1, 14, '#a85820');
    px(ctx, px0 + 3, ntopo + 18, '#5a3020');
    px(ctx, px0 + 5, ntopo + 18, '#5a3020');
    // degrau
    rect(ctx, px0 - 3, HORIZONTE - 1, 14, 1, borda);

    // torre do sino, à esquerda da nave
    const tx = 52;
    const tw = 12;
    const ttopo = 66;
    rect(ctx, tx, ttopo, tw, HORIZONTE - ttopo, parede);
    rect(ctx, tx, ttopo, 1, HORIZONTE - ttopo, borda);
    rect(ctx, tx + tw - 1, ttopo, 1, HORIZONTE - ttopo, sombra);
    rect(ctx, tx - 1, ttopo, tw + 2, 1, borda);
    rect(ctx, tx - 1, ttopo + 14, tw + 2, 1, borda);
    // janela do sino
    rect(ctx, tx + 3, ttopo + 4, 6, 8, '#0e0c1c');
    rect(ctx, tx + 4, ttopo + 3, 4, 1, '#0e0c1c');
    rect(ctx, tx + 4, ttopo + 6, 4, 4, '#c89838');
    rect(ctx, tx + 5, ttopo + 5, 2, 1, '#c89838');
    px(ctx, tx + 4, ttopo + 6, '#f8d060');
    px(ctx, tx + 5, ttopo + 10, '#806020');
    // janelinha estreita mais embaixo
    rect(ctx, tx + 5, ttopo + 22, 2, 5, '#f8d060');
    px(ctx, tx + 5, ttopo + 22, '#fff4c0');
    // coruchéu
    for (let i = 0; i < 10; i++) {
      const y = ttopo - 10 + i;
      const meiaLarg = Math.max(1, Math.round((i + 1) * (tw / 2 + 1) / 10));
      const cx = tx + tw / 2;
      rect(ctx, cx - meiaLarg, y, meiaLarg * 2, 1, telhado);
      px(ctx, cx - meiaLarg, y, telhadoBorda);
    }
    // a cruz no alto, acesa
    const cx = tx + tw / 2 - 1;
    const cy = ttopo - 19;
    fillEllipse(ctx, cx + 1, cy + 4, 6, 6, 'rgba(248,232,160,0.10)');
    fillEllipse(ctx, cx + 1, cy + 4, 4, 4, 'rgba(248,232,160,0.12)');
    rect(ctx, cx, cy, 2, 9, '#e8d090');
    rect(ctx, cx - 2, cy + 2, 6, 2, '#e8d090');
    px(ctx, cx, cy, '#fff8d8');
    px(ctx, cx - 2, cy + 2, '#fff8d8');
    rect(ctx, cx + 1, cy + 4, 1, 5, '#b89858');
  }

  function pintarChao(ctx) {
    rect(ctx, 0, HORIZONTE, WORLD_W, 1, '#5a5a70');
    rect(ctx, 0, HORIZONTE + 1, WORLD_W, 5, '#2e2e40');
    rect(ctx, 0, HORIZONTE + 6, WORLD_W, 1, '#3c3c50');
    for (let y = HORIZONTE + 7; y < WORLD_H; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        const n = hash2(x, y);
        px(ctx, x, y, n < 0.06 ? '#262634' : '#1a1a26');
      }
    }
    // juntas da calçada
    for (let x = 6; x < WORLD_W; x += 16) rect(ctx, x, HORIZONTE + 1, 1, 5, '#24243a');
  }

  // cores, altura mínima e máxima e a chance de cada janela estar acesa
  const PREDIOS_FUNDO = [{ parede: '#0e0e1e', borda: '#1c1c34', sombra: '#0a0a16', janela: '#141428' }, 44, 74, 0.12];
  const PREDIOS_FRENTE = [{ parede: '#161628', borda: '#2a2a46', sombra: '#10101e', janela: '#1e1c34' }, 22, 52, 0.3];

  const FUNDO = makeCanvas(WORLD_W, WORLD_H, (ctx) => {
    pintarCeu(ctx);
    pintarLua(ctx);
    pintarCruzeiro(ctx);
    const sorteia = sorteador(1987);
    pintarPredios(ctx, sorteia, ...PREDIOS_FUNDO);
    pintarPredios(ctx, sorteia, ...PREDIOS_FRENTE);
    pintarIgreja(ctx);
    pintarChao(ctx);
  });

  const ESTRELAS = (function () {
    const sorteia = sorteador(42);
    return Array.from({ length: 34 }, () => ({
      x: Math.floor(sorteia() * WORLD_W),
      y: Math.floor(sorteia() * 62),
      fase: sorteia() * Math.PI * 2,
      vel: 1 + sorteia() * 2.5,
    })).filter((e) => e.x > 32 || e.y > 32); // o canto do Cruzeiro do Sul fica livre
  }());

  // ---------- título em letras de fogo ----------

  // A fonte do jogo, ampliada 4x: cada pixel da letra vira um bloco, pintado em faixas
  // do amarelo (em cima) ao vermelho (embaixo), com brilho no alto, contorno e sombra.
  // (E: quantas vezes; os créditos finais escrevem o FIM com ela)
  function letrasDeFogo(texto, E) {
    const TOPO = 3;
    const ALTURA = 5;
    const larg = FONTE.medir(texto);
    const base = makeCanvas(larg, FONTE.ALTURA_LINHA, (c) => FONTE.escrever(c, texto, 0, 0, '#ffffff', { sombra: null }));
    const pix = base.getContext('2d').getImageData(0, 0, larg, FONTE.ALTURA_LINHA).data;
    const letra = (x, y) => x >= 0 && x < larg && y >= 0 && y < ALTURA && pix[((TOPO + y) * larg + x) * 4 + 3] > 0;

    const faixas = ['#f8e878', '#f8d040', '#f8b030', '#f89020', '#f06820', '#d84418', '#b02c14'];
    const M = 2; // margem para contorno e sombra
    const W = larg * E + M * 2;
    const H = ALTURA * E + M * 2 + 2;
    const cor = makeCanvas(W, H, (c) => {
      for (let y = 0; y < ALTURA; y++) {
        for (let x = 0; x < larg; x++) {
          if (!letra(x, y)) continue;
          for (let sy = 0; sy < E; sy++) {
            const linha = y * E + sy;
            let tinta = faixas[Math.floor((linha / (ALTURA * E)) * faixas.length)];
            if (sy === 0 && !letra(x, y - 1)) tinta = '#fffce0';
            rect(c, M + x * E, M + linha, E, 1, tinta);
          }
          // lado direito de cada bloco um pouco mais escuro, dá volume
          if (!letra(x + 1, y)) rect(c, M + x * E + E - 1, M + y * E + 1, 1, E - 1, 'rgba(120,24,8,0.45)');
        }
      }
    });
    const a = cor.getContext('2d').getImageData(0, 0, W, H).data;
    const cheio = (x, y) => x >= 0 && x < W && y >= 0 && y < H && a[(y * W + x) * 4 + 3] > 0;
    const vizinho = (x, y) => [-1, 0, 1].some((dy) => [-1, 0, 1].some((dx) => cheio(x + dx, y + dy)));
    return makeCanvas(W, H, (c) => {
      for (let y = 0; y < H; y++) {
        for (let x = 0; x < W; x++) {
          if (cheio(x, y)) continue;
          if (vizinho(x, y)) px(c, x, y, '#101018');
          else if (vizinho(x, y - 2)) px(c, x, y, '#401018');
        }
      }
      c.drawImage(cor, 0, 0);
    });
  }
  const LOGO = letrasDeFogo('O BOMBEIRO', 4);
  const LOGO_POS = { x: Math.floor((WORLD_W - LOGO.width) / 2), y: 14 };

  // ---------- estado ----------

  let fase = 'entrando'; // entrando | aperte | chegando | menu | saindo | pronta
  let transicao = 0;
  let t = 0;
  let nivel = 'principal'; // principal | espacos | destino | confirmar | mensagem
  let modo = 'novo';
  let mensagem = [];
  let tempoMensagem = 0;
  let depoisDaMensagem = null;
  let resultado = null;
  let escolhido = null;
  let salvos = {};
  const cursor = { principal: 0, espaco: 0, destino: 0, confirmar: 1 };
  let coluna = 0; // a coluna de onde o cursor desceu para a porta inteira
  let abertas = []; // quanto cada porta à vista já subiu (0 a 1)

  let focos = [];
  let particulas = createParticleSystem();
  let heroi = null;
  let acumBrasa = 0;

  function lerSalvos() {
    salvos = {};
    Save.ESPACOS.forEach((e) => { salvos[e] = Save.ler(e); });
  }

  const temSalvo = () => Save.ESPACOS.some((e) => salvos[e]);

  function iniciar() {
    fase = 'entrando';
    transicao = 0;
    irPara('principal');
    resultado = null;
    lerSalvos();
    cursor.principal = temSalvo() ? 1 : 0;
    particulas = createParticleSystem();
    focos = [createFoco(34, HORIZONTE + 4), createFoco(222, HORIZONTE + 4)];
    heroi = createBombeiro(123, HORIZONTE + 5);
    heroi.dir = 'down';
  }

  // jogo novo só em espaço vazio (um jogo salvo nunca é sobrescrito: para reusar
  // o espaço, é preciso apagar antes); continuar e apagar só em espaço com jogo
  const temVazio = () => Save.ESPACOS.some((e) => !salvos[e]);

  function opcaoLiberada(id) {
    if (id === 'copiar') return temSalvo() && temVazio(); // é preciso ter o que copiar e para onde
    return id === 'novo' ? temVazio() : temSalvo();
  }

  function espacoLiberado(espaco) {
    return modo === 'novo' ? !salvos[espaco] : !!salvos[espaco];
  }

  function primeiroEspacoLiberado() {
    return Math.max(0, Save.ESPACOS.findIndex((e) => espacoLiberado(e)));
  }

  // troca o que as portas mostram: todas voltam fechadas, e a escolhida sobe de novo
  function irPara(novoNivel) {
    nivel = novoNivel;
    abertas = [];
  }

  function mover(chave, tamanho, tambemLados = false) {
    const antes = cursor[chave];
    const volta = apertou('up') || (tambemLados && apertou('left'));
    const vai = apertou('down') || (tambemLados && apertou('right'));
    if (volta) cursor[chave] = (cursor[chave] + tamanho - 1) % tamanho;
    if (vai) cursor[chave] = (cursor[chave] + 1) % tamanho;
    if (cursor[chave] !== antes) Som.menuCursor();
  }

  // o menu principal anda em duas colunas; a última fileira é uma porta só
  function moverPrincipal() {
    const antes = cursor.principal;
    let fileira = Math.floor(antes / 2);
    if (fileira < 2) coluna = antes % 2;
    const fileiras = Math.ceil(OPCOES.length / 2);
    if (apertou('up')) fileira = (fileira + fileiras - 1) % fileiras;
    if (apertou('down')) fileira = (fileira + 1) % fileiras;
    if (fileira < 2 && (apertou('left') || apertou('right'))) coluna = 1 - coluna;
    cursor.principal = fileira === 2 ? 4 : fileira * 2 + coluna;
    if (cursor.principal !== antes) Som.menuCursor();
  }

  const confirmou = () => apertou('a') || apertou('start');

  function partir(escolha) {
    escolhido = escolha;
    fase = 'saindo';
    transicao = 0;
    Som.comecar();
  }

  // mensagem no compartimento aberto; depois dela, volta para o nível indicado, com o
  // cursor na opção "opcao" (se for o menu principal)
  function mostrarMensagem(linhas, depois, opcao = null) {
    irPara('mensagem');
    mensagem = linhas;
    tempoMensagem = DURACAO_MENSAGEM;
    depoisDaMensagem = { nivel: depois, opcao };
  }

  const indiceDaOpcao = (id) => OPCOES.findIndex((o) => o.id === id);

  function atualizarMenu(dt) {
    if (nivel === 'principal') {
      moverPrincipal();
      if (!confirmou()) return;
      const { id } = OPCOES[cursor.principal];
      if (!opcaoLiberada(id)) {
        Som.negado();
        // sem jogo salvo, não há o que explicar; com os três espaços cheios, sim
        if (!temVazio()) mostrarMensagem(['Os 3 espaços já têm jogo.', 'Apague um jogo antes.'], 'principal', id);
        return;
      }
      modo = id;
      irPara('espacos');
      cursor.espaco = primeiroEspacoLiberado();
      Som.menuSelecionar();
    } else if (nivel === 'espacos') {
      mover('espaco', Save.ESPACOS.length);
      const espaco = Save.ESPACOS[cursor.espaco];
      if (apertou('b')) {
        irPara('principal');
        Som.menuVoltar();
      } else if (confirmou()) {
        if (!espacoLiberado(espaco)) {
          Som.negado();
          if (modo === 'novo') mostrarMensagem([`O espaço ${espaco} já tem um jogo.`, 'Para usar, apague antes.'], 'espacos');
        } else if (modo === 'copiar') {
          irPara('destino');
          cursor.destino = Save.ESPACOS.findIndex((e) => !salvos[e]);
          Som.menuSelecionar();
        } else if (modo === 'apagar') {
          // apagar sempre pergunta antes (o "Não" já vem marcado)
          irPara('confirmar');
          cursor.confirmar = 1;
          Som.menuSelecionar();
        } else {
          partir({ espaco, salvo: modo === 'continuar' ? salvos[espaco] : null });
        }
      }
    } else if (nivel === 'destino') {
      // para onde vai a cópia: só espaço vazio (não precisa confirmar, nada se perde)
      mover('destino', Save.ESPACOS.length);
      const origem = Save.ESPACOS[cursor.espaco];
      const destino = Save.ESPACOS[cursor.destino];
      if (apertou('b')) {
        irPara('espacos');
        Som.menuVoltar();
      } else if (confirmou()) {
        if (salvos[destino]) {
          Som.negado();
          if (destino !== origem) mostrarMensagem([`O espaço ${destino} já tem um jogo.`, 'Escolha um espaço vazio.'], 'destino');
        } else if (Save.copiar(origem, destino)) {
          lerSalvos();
          Som.menuEquipar();
          mostrarMensagem([`O jogo ${origem} foi copiado`, `para o espaço ${destino}.`], 'principal', 'continuar');
        } else {
          Som.negado();
          mostrarMensagem(['Não foi possível copiar.'], 'principal', 'copiar');
        }
      }
    } else if (nivel === 'confirmar') {
      mover('confirmar', 2, true);
      const espaco = Save.ESPACOS[cursor.espaco];
      if (apertou('b') || (confirmou() && cursor.confirmar === 1)) {
        irPara('espacos');
        Som.menuVoltar();
      } else if (confirmou()) {
        Save.apagar(espaco);
        lerSalvos();
        Som.apagar();
        // sem nenhum jogo salvo, não há mais o que apagar: volta ao início
        mostrarMensagem([`O jogo ${espaco} foi apagado.`], temSalvo() ? 'espacos' : 'principal', 'novo');
      }
    } else if (nivel === 'mensagem') {
      tempoMensagem -= dt;
      if (tempoMensagem <= 0 || confirmou() || apertou('b')) {
        irPara(depoisDaMensagem.nivel);
        if (nivel === 'espacos') cursor.espaco = primeiroEspacoLiberado();
        if (depoisDaMensagem.opcao) cursor.principal = indiceDaOpcao(depoisDaMensagem.opcao);
      }
    }
  }

  // a porta escolhida sobe, as outras descem
  function atualizarPortas(dt) {
    portasDoNivel().forEach((p, i) => {
      const a = abertas[i] || 0;
      abertas[i] = p.selecionada ? Math.min(1, a + dt * VEL_PORTA) : Math.max(0, a - dt * VEL_PORTA);
    });
  }

  // onde a viatura está, em relação à vaga: chega freando e parte acelerando
  function posViatura() {
    if (fase === 'chegando') return Math.round(FORA * (1 - Math.min(1, transicao / DURACAO_CHEGADA)) ** 2);
    if (fase === 'saindo' || fase === 'pronta') return -Math.round(FORA * Math.min(1, transicao / DURACAO_PARTIDA) ** 2);
    return 0;
  }

  // o herói pula quando a frente da viatura chega perto, cai em pé no teto e vai embora com ela
  const PULO = { de: 150, ate: 70, altura: 17 };
  function posHeroi() {
    const d = posViatura();
    if (fase !== 'chegando') return { dx: Math.min(0, d), dy: 0 };
    const k = clamp((PULO.de - d) / (PULO.de - PULO.ate), 0, 1);
    return { dx: 0, dy: -Math.round(Math.sin(k * Math.PI) * PULO.altura) };
  }

  function atualizarCena(dt) {
    focos.forEach((f) => updateFoco(f, dt, false, false, particulas));
    heroi.t += dt;
    // brasas subindo das letras do título
    acumBrasa += dt * 9;
    while (acumBrasa >= 1) {
      acumBrasa -= 1;
      emit(particulas, {
        x: LOGO_POS.x + 4 + Math.random() * (LOGO.width - 8),
        y: LOGO_POS.y + 4 + Math.random() * 6,
        vx: rand(-4, 4),
        vy: rand(-18, -8),
        life: rand(0.5, 1.1),
        colors: ['#fff8d0', '#f8d838', '#f89020', '#e03818'],
      });
    }
    updateParticles(particulas, dt);
  }

  function atualizar(dt) {
    t += dt;
    atualizarCena(dt);
    // a música da abertura: toca uma vez, sem loop; sem o pedido (o jogo começou), sai com fade
    Som.trilha({ musica: MUSICA_PRONTIDAO });
    if (fase === 'entrando') {
      transicao += dt;
      if (transicao >= DURACAO_FADE) fase = 'aperte';
      return;
    }
    if (fase === 'aperte') {
      // o menu só entra quando o jogador aperta A, B ou START
      if (apertou('a') || apertou('b') || apertou('start')) {
        fase = 'chegando';
        transicao = 0;
        Som.menuSelecionar();
      }
      return;
    }
    if (fase === 'chegando') {
      transicao += dt;
      if (transicao >= DURACAO_CHEGADA) fase = 'menu';
      return;
    }
    if (fase === 'saindo') {
      transicao += dt;
      if (transicao >= DURACAO_PARTIDA) {
        fase = 'pronta';
        resultado = escolhido;
      }
      return;
    }
    if (fase === 'menu') {
      atualizarMenu(dt);
      atualizarPortas(dt);
    }
  }

  // ---------- desenho ----------

  function desenharEstrelas(ctx, tempo = t) {
    ESTRELAS.forEach((e) => {
      const brilho = Math.sin(tempo * e.vel + e.fase);
      if (brilho < -0.4) return;
      px(ctx, e.x, e.y, brilho > 0.6 ? '#f8f8f8' : '#8890c0');
      if (brilho > 0.93) {
        px(ctx, e.x - 1, e.y, '#8890c0');
        px(ctx, e.x + 1, e.y, '#8890c0');
        px(ctx, e.x, e.y - 1, '#8890c0');
        px(ctx, e.x, e.y + 1, '#8890c0');
      }
    });
  }

  // clarão alaranjado em volta de cada foco, tremulando em degraus (visual retrô)
  function desenharClarao(ctx) {
    focos.forEach((f, i) => {
      const tremula = Math.floor((Math.sin(t * 9 + i * 2) + 1) * 2) / 4;
      ctx.globalAlpha = 0.05 + tremula * 0.03;
      fillEllipse(ctx, f.x, f.y - 10, 34, 26, '#f89020');
      ctx.globalAlpha = 0.07 + tremula * 0.04;
      fillEllipse(ctx, f.x, f.y - 8, 22, 16, '#f89020');
      ctx.globalAlpha = 0.1 + tremula * 0.05;
      fillEllipse(ctx, f.x, f.y - 6, 12, 8, '#f8c040');
    });
    ctx.globalAlpha = 1;
  }

  function dataCurta(ms) {
    const d = new Date(ms);
    const dois = (n) => String(n).padStart(2, '0');
    return `${dois(d.getDate())}/${dois(d.getMonth() + 1)} ${dois(d.getHours())}:${dois(d.getMinutes())}`;
  }

  function nomeDoSalvo(salvo) {
    const nome = salvo.equipamento && salvo.equipamento.nome;
    return nome || 'Salvo';
  }

  function perguntaDoLetreiro() {
    if (nivel === 'espacos') return PERGUNTA_ESPACO[modo];
    if (nivel === 'destino') return `Copiar o jogo ${Save.ESPACOS[cursor.espaco]} para onde?`;
    if (nivel === 'confirmar') return `Apagar o jogo ${Save.ESPACOS[cursor.espaco]}?`;
    if (nivel === 'mensagem') return 'AVISO';
    return 'CORPO DE BOMBEIROS';
  }


  // as portas à vista: { lugar, selecionada, liberada, escrever(ctx, lugar, cor) }
  function portasDoNivel() {
    if (nivel === 'principal') {
      return OPCOES.map((o, i) => ({
        lugar: Viatura.porta(Math.floor(i / 2), i === 4 ? null : i % 2),
        selecionada: i === cursor.principal,
        liberada: opcaoLiberada(o.id),
        escrever(ctx, p, cor) {
          // na porta inteira, ícone e nome vão para o meio
          const x = i === 4 ? p.x + Math.floor((p.w - FONTE.medir(o.nome) - 13) / 2) : p.x + 6;
          if (!this.liberada) ctx.globalAlpha = 0.45;
          ctx.drawImage(Viatura.ICONES[o.id], x, p.y + 2);
          ctx.globalAlpha = 1;
          FONTE.escrever(ctx, o.nome, x + 13, p.y + 1, cor);
        },
      }));
    }
    if (nivel === 'espacos' || nivel === 'destino') {
      const idx = nivel === 'espacos' ? cursor.espaco : cursor.destino;
      return Save.ESPACOS.map((e, i) => ({
        lugar: Viatura.porta(i),
        selecionada: i === idx,
        liberada: nivel === 'espacos' ? espacoLiberado(e) : !salvos[e],
        escrever: (ctx, p, cor) => escreverEspaco(ctx, p, cor, e),
      }));
    }
    if (nivel === 'confirmar') {
      return ['Sim', 'Não'].map((nome, i) => ({
        lugar: Viatura.porta(2, i),
        selecionada: i === cursor.confirmar,
        liberada: true,
        escrever: (ctx, p, cor) => escreverCentro(ctx, nome, p, p.y + 1, cor),
      }));
    }
    return [];
  }

  function escreverCentro(ctx, texto, p, y, cor) {
    FONTE.escrever(ctx, texto, p.x + Math.floor((p.w - FONTE.medir(texto)) / 2), y, cor);
  }

  // um espaço de jogo: o número, a divisa da patente, o nome do herói e quando foi salvo
  function escreverEspaco(ctx, p, cor, espaco) {
    const salvo = salvos[espaco];
    rect(ctx, p.x + 4, p.y + 2, 9, 9, '#101018');
    rect(ctx, p.x + 5, p.y + 3, 7, 7, salvo ? '#c83028' : '#3a4058');
    FONTE.escrever(ctx, String(espaco), p.x + (espaco === 1 ? 7 : 6), p.y + 1, '#f8f8f8', { sombra: null });
    if (!salvo) {
      FONTE.escrever(ctx, 'Vazio', p.x + 28, p.y + 1, cor);
      return;
    }
    const patente = (salvo.missoes && salvo.missoes.patente) || 'recruta';
    ctx.drawImage(Viatura.DIVISAS[patente] || Viatura.DIVISAS.recruta, p.x + 17, p.y + 2);
    FONTE.escrever(ctx, nomeDoSalvo(salvo), p.x + 28, p.y + 1, cor);
    const data = dataCurta(salvo.quando);
    FONTE.escrever(ctx, data, p.x + p.w - 5 - FONTE.medir(data), p.y + 1, cor);
  }

  // o compartimento aberto com um recado, ocupando as primeiras fileiras
  function desenharRecado(ctx, linhas, fileiras) {
    const p = Viatura.porta(0, null, fileiras);
    Viatura.desenharPorta(ctx, p, 1, true, () => {
      const y0 = p.y + Math.round((p.h - linhas.length * FONTE.ALTURA_LINHA) / 2);
      linhas.forEach((l, i) => escreverCentro(ctx, l, p, y0 + i * FONTE.ALTURA_LINHA, COR.destaque));
    });
  }

  function desenharMenu(ctx) {
    Viatura.letreiro(ctx, perguntaDoLetreiro());
    if (nivel === 'principal') Viatura.desenharPorta(ctx, Viatura.porta(2, null), 0, false, () => {});
    if (nivel === 'mensagem') desenharRecado(ctx, mensagem, 3);
    if (nivel === 'confirmar') desenharRecado(ctx, ['Ele vai sumir para sempre!'], 2);
    portasDoNivel().forEach((p, i) => {
      Viatura.desenharPorta(ctx, p.lugar, abertas[i] || 0, p.liberada, (aberto) => {
        const cor = !p.liberada ? COR.apagado : aberto ? COR.destaque : COR.texto;
        p.escrever(ctx, p.lugar, cor);
      });
    });
    // por cima de todas as portas, para nenhuma vizinha cobrir a moldura
    portasDoNivel().filter((p) => p.selecionada).forEach((p) => Viatura.moldura(ctx, p.lugar, p.liberada));
  }

  function desenharHeroi(ctx) {
    const p = posHeroi();
    drawBombeiro(ctx, { ...heroi, x: heroi.x + p.dx, y: heroi.y + p.dy });
  }

  function desenhar(ctx) {
    ctx.drawImage(FUNDO, 0, 0);
    desenharEstrelas(ctx);
    desenharClarao(ctx);

    focos.forEach((f) => drawFocoChao(ctx, f));
    focos.forEach((f) => drawFocoChama(ctx, f));
    const comViatura = fase !== 'entrando' && fase !== 'aperte';
    if (!comViatura) desenharHeroi(ctx);

    ctx.drawImage(LOGO, LOGO_POS.x, LOGO_POS.y);
    drawParticles(ctx, particulas);

    // "Aperte START" pisca suavemente acima do crédito, até o jogador apertar
    const viaturaX = posViatura();
    if (fase === 'entrando' || fase === 'aperte' || fase === 'chegando') {
      const apresenta = 'UM JOGO PAPA BAND BR - 2026';
      ctx.save();
      ctx.beginPath();
      // a viatura, ao chegar, vai cobrindo o crédito
      ctx.rect(0, 0, comViatura ? Viatura.ESQ + viaturaX : WORLD_W, WORLD_H);
      ctx.clip();
      FONTE.escrever(ctx, apresenta, Math.floor((WORLD_W - FONTE.medir(apresenta)) / 2), WORLD_H - 30, COR.texto);
      ctx.restore();
    }
    if (fase === 'aperte') {
      const aperte = 'Aperte START';
      const brilho = 0.5 + 0.5 * Math.sin(t * 3);
      ctx.globalAlpha = Math.round((0.25 + 0.75 * brilho) * 8) / 8;
      FONTE.escrever(ctx, aperte, Math.floor((WORLD_W - FONTE.medir(aperte)) / 2), WORLD_H - 46, COR.destaque);
      ctx.globalAlpha = 1;
    }

    if (comViatura) {
      ctx.save();
      ctx.translate(viaturaX, 0);
      Viatura.desenhar(ctx, t, viaturaX);
      desenharMenu(ctx);
      ctx.restore();
      desenharHeroi(ctx);
    }

    // escurecer ao entrar e ao sair
    let escuro = 0;
    if (fase === 'entrando') escuro = 1 - transicao / DURACAO_FADE;
    else if (fase === 'saindo' || fase === 'pronta') escuro = clamp((transicao - DURACAO_PARTIDA + DURACAO_FADE) / DURACAO_FADE, 0, 1);
    if (escuro > 0) {
      ctx.globalAlpha = Math.ceil(escuro * 5) / 5;
      rect(ctx, 0, 0, WORLD_W, WORLD_H, '#000000');
      ctx.globalAlpha = 1;
    }
  }

  return {
    iniciar,
    atualizar,
    desenhar,
    // o cenário e as letras do título, que os créditos finais também usam
    cenario: {
      HORIZONTE, PREDIOS_FUNDO, PREDIOS_FRENTE, sorteador, pintarCeu, pintarLua, pintarCruzeiro, pintarPredios,
      pintarIgreja, desenharEstrelas, letrasDeFogo,
    },
    // devolve (uma vez só) a escolha do jogador: { espaco, salvo (ou null, se for jogo novo) }
    tomarResultado() {
      const r = resultado;
      resultado = null;
      return r;
    },
  };
}());
