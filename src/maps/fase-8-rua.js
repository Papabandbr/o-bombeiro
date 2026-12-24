// fase-8-rua — parte externa da fase 8, na Rua Assunção de Nossa Senhora: a calçada diante de
// uma fábrica de eletrônicos (a fachada colorida: a ala azul, o bloco branco da entrada e a ala
// verde-água, com a faixa laranja e os sheds do telhado aparecendo lá atrás). Na frente, o
// gerente avisa da pane elétrica: as máquinas pegaram fogo e há trabalhadores feridos.
//
// A pane deixou a palavra "FÁBRICA" do letreiro em curto (piscando e soltando faíscas) e o
// portão de grade energizado: encostar nele, ou bater com o machado, é choque e fim de jogo.
// Antes, é preciso pedir pelo rádio o desligamento ao serviço de energia; aí o portão se
// arromba com o machado (o cadeado, em três golpes, como o da fase 4).
//
// Antes de entrar, o herói precisa interditar o portão (os cones em volta dele, na calçada):
// sem a fita, 2 segundos depois de ele entrar em qualquer sala da fábrica, um curioso entra
// atrás e é fim de jogo (ver fase-8-fabrica.js).
//
// Lá dentro, cada trabalhador ferido segura o herói na sala até ele chamar a ambulância. O
// gerente, depois, diz o que falta (focos de incêndio e quantos feridos); com o fogo todo
// apagado e todos os feridos atendidos, ele agradece e é MISSÃO CONCLUÍDA.

// O andamento da ocorrência (guardado no jogo salvo, via "sorteio" em fase.js)
const OCORRENCIA_FASE_8 = (function () {
  let orientado = false; // o gerente já contou o que houve
  // um por trabalhador ferido: 'ferido' (ninguém falou com ele), 'falou' (falou, sem a
  // ambulância: ele não deixa o herói sair da sala) ou 'samu' (a ambulância está a caminho)
  let estados = {};

  return {
    iniciar(salvo) {
      orientado = !!(salvo && salvo.orientado);
      estados = {};
      FERIDOS_FASE_8.forEach((f) => {
        estados[f.id] = (salvo && salvo.estados && salvo.estados[f.id]) || 'ferido';
      });
    },
    ler: () => ({ orientado, estados: { ...estados } }),

    // ---------- o gerente ----------
    get faltam() { return FERIDOS_FASE_8.filter((f) => estados[f.id] !== 'samu').length; },
    // o que falta: focos de incêndio (em qualquer sala) e feridos sem a ambulância
    get pendencias() {
      return { fogo: !Fase.focosApagados(SALAS_FASE_8), feridos: this.faltam };
    },
    get falaPorta() {
      if (!orientado) return FALAS_FASE_8.orientacao;
      return FALAS_FASE_8.pendencias(this.pendencias);
    },
    // tudo feito: o agradecimento e o MISSÃO CONCLUÍDA
    get encerraPorta() {
      if (!orientado) return null;
      const p = this.pendencias;
      return !p.fogo && !p.feridos ? FALAS_FASE_8.obrigado : null;
    },
    orientar() { orientado = true; },

    // ---------- os trabalhadores feridos ----------
    falaFerido: (id) => falaLenta(estados[id] === 'samu' ? FALAS_FASE_8.aguarda : FALAS_FASE_8.ferido),
    falarComFerido(id) {
      if (estados[id] === 'ferido') estados[id] = 'falou';
    },
    // tentando sair da sala com um ferido dela esperando a ligação
    saidaBloqueada(sala) {
      const preso = FERIDOS_FASE_8.some((f) => f.sala === sala && estados[f.id] === 'falou');
      return preso ? falaLenta(FALAS_FASE_8.naoMeDeixe) : null;
    },
    // a ambulância, no rádio: para os feridos que já falaram com o herói (todos da mesma sala,
    // já que ele não sai dela sem ligar). Uma ligação só atende todos; o SAMU confirma quantos
    // são e em que sala estão
    get apoioRadio() {
      const lista = FERIDOS_FASE_8.filter((x) => estados[x.id] === 'falou');
      if (!lista.length) return null;
      return {
        id: 'samu',
        fala: FALAS_FASE_8.samu(lista.length, lista[0].sala),
        aoAtender: () => lista.forEach((f) => { estados[f.id] = 'samu'; }),
      };
    },
  };
}());

const FASE_8_RUA = (function () {
  const OC = OCORRENCIA_FASE_8;
  const BASE = 80; // o pé da fachada
  const PORTA = { x: 112, w: 32 }; // as folhas do portão; o batente fica 6 px para cada lado
  const K = PAL.contorno;
  // o letreiro de duas linhas, por cima do portão
  const LETREIRO = (function () {
    const w = FONTE.medir('ELETRÔNICOS') + 20;
    return { x: Math.floor((WORLD_W - w) / 2), y: 13, w, h: FONTE.ALTURA_LINHA * 2 + 4 };
  }());
  // as pontas do curto: o fim da palavra "FÁBRICA" e a ponta do fio arrebentado
  const PONTAS = [
    { x: LETREIRO.x + 15 + Math.floor((LETREIRO.w - 19 + FONTE.medir('FÁBRICA')) / 2), y: LETREIRO.y + 7 },
    { x: LETREIRO.x + LETREIRO.w + 4, y: LETREIRO.y + LETREIRO.h + 7 },
  ];
  let t = 0;
  let proxFaisca = 0.3;
  // as alas da fachada: x0..x1 e as cores das chapas (o tom, a nervura e o brilho)
  const ALAS = [
    { x0: 0, x1: 96, cor: '#3878d8', nervura: '#2858a8', brilho: '#68a0f0' },
    { x0: 96, x1: 160, cor: '#e8ecf0', nervura: '#c0c8d0', brilho: '#ffffff' },
    { x0: 160, x1: WORLD_W, cor: '#30b0a0', nervura: '#208078', brilho: '#60d8c8' },
  ];

  // ---------- a fachada ----------
  function pintarParede(ctx) {
    // os sheds do telhado, lá atrás, por cima da platibanda (os dentes de vidro azulado)
    rect(ctx, 0, 0, WORLD_W, 8, '#9cc0e0');
    for (let x = 0; x < WORLD_W; x++) {
      const d = x % 24;
      const alto = Math.max(0, 8 - Math.floor(d / 3));
      rect(ctx, x, 0, 1, 8 - alto, '#7ca8d0');
      if (d === 0) rect(ctx, x, 0, 1, 8, K);
    }
    // as chapas de metal com nervuras, cada ala de uma cor
    ALAS.forEach((a) => {
      for (let y = 12; y < 72; y++) {
        for (let x = a.x0; x < a.x1; x++) {
          const n = x % 6;
          px(ctx, x, y, n === 0 ? a.nervura : n === 1 ? a.brilho : a.cor);
        }
      }
      rect(ctx, a.x0, 12, 1, 60, K);
    });
    // a faixa laranja que atravessa a fábrica toda
    rect(ctx, 0, 40, WORLD_W, 4, '#f87818');
    rect(ctx, 0, 40, WORLD_W, 1, '#f8a858');
    rect(ctx, 0, 44, WORLD_W, 1, K);
    // a platibanda cinza-chumbo, com a trilha de circuito impresso dourada
    rect(ctx, 0, 6, WORLD_W, 6, '#3c4250');
    rect(ctx, 0, 6, WORLD_W, 1, '#5c6474');
    for (let x = 2; x < WORLD_W; x += 16) {
      rect(ctx, x, 9, 10, 1, '#d8b040');
      rect(ctx, x + 10, 8, 1, 2, '#d8b040');
      px(ctx, x, 9, '#f8e080');
      rect(ctx, x + 12, 8, 2, 2, '#f8e080');
    }
    rect(ctx, 0, 11, WORLD_W, 1, K);
    // o embasamento de concreto
    rect(ctx, 0, 71, WORLD_W, 1, K);
    for (let y = 72; y < BASE; y++) {
      for (let x = 0; x < WORLD_W; x++) px(ctx, x, y, hash2(x * 3, y * 7) > 0.85 ? '#7a746c' : '#8a847c');
    }
    rect(ctx, 0, 72, WORLD_W, 1, '#a09a92');
    rect(ctx, 0, BASE, WORLD_W, 2, PAL.sombra);
  }

  // a fita de janelas das alas, no alto
  function pintarJanelas(ctx, x0, x1) {
    const y = 18;
    rect(ctx, x0 - 1, y - 1, x1 - x0 + 2, 16, K);
    rect(ctx, x0, y, x1 - x0, 14, '#283444');
    for (let x = x0; x < x1; x++) {
      if ((x - x0) % 12 === 11) rect(ctx, x, y, 1, 14, '#c8ced8');
      else if ((x - x0) % 12 < 5) px(ctx, x, y + 2 + ((x - x0) % 12), '#4c6480');
    }
    rect(ctx, x0 - 2, y + 14, x1 - x0 + 4, 2, '#c8ced8');
  }

  // o letreiro, no bloco branco: o chip desenhado e as duas palavras (as letras acesas vêm por
  // cima, em pintarLuzes: "FÁBRICA" piscando com o curto, "ELETRÔNICOS" acesa)
  function pintarLetreiro(ctx) {
    const { x, y, w, h } = LETREIRO;
    rect(ctx, x - 1, y - 1, w + 2, h + 2, K);
    rect(ctx, x, y, w, h, '#283444');
    rect(ctx, x, y, w, 1, '#3c4c60');
    // o chip: o corpo preto e as perninhas douradas
    const cx = x + 4;
    const cy = y + Math.floor(h / 2) - 3;
    rect(ctx, cx, cy, 7, 7, '#101018');
    rect(ctx, cx + 1, cy + 1, 5, 5, '#3c4250');
    for (let i = 0; i < 3; i++) {
      px(ctx, cx - 1, cy + 1 + i * 2, '#f8d030');
      px(ctx, cx + 7, cy + 1 + i * 2, '#f8d030');
      px(ctx, cx + 1 + i * 2, cy - 1, '#f8d030');
      px(ctx, cx + 1 + i * 2, cy + 7, '#f8d030');
    }
    // a fuligem do curto, subindo da ponta da palavra "FÁBRICA"
    const p = PONTAS[0];
    for (let yy = y - 6; yy < p.y + 4; yy++) {
      for (let xx = p.x - 10; xx < p.x + 10; xx++) {
        const d = Math.hypot((xx - p.x) / 10, (yy - p.y) / 16);
        if (d < 1 && hash2(xx * 5, yy * 11) > 0.35 + d * 0.55) px(ctx, xx, yy, 'rgba(30,20,20,0.5)');
      }
    }
    // as letras apagadas (sem energia, é só o que se vê)
    escreverLetreiro(ctx, '#3c4c60', '#3c4c60');
    // o fio arrebentado, pendendo do canto do letreiro, com a ponta de cobre
    [[0, 0], [1, 2], [2, 4], [3, 6], [3, 8]].forEach(([dx, dy]) => {
      px(ctx, x + w + dx, y + h - 2 + dy, '#201c24');
      px(ctx, x + w + dx + 1, y + h - 2 + dy, '#484050');
    });
    px(ctx, PONTAS[1].x, PONTAS[1].y, '#d88040');
    px(ctx, PONTAS[1].x + 1, PONTAS[1].y, '#f8b060');
  }

  function escreverLetreiro(ctx, corFabrica, corEletronicos) {
    const { y } = LETREIRO;
    const meio = (t) => LETREIRO.x + 15 + Math.floor((LETREIRO.w - 19 - FONTE.medir(t)) / 2);
    if (corFabrica) FONTE.escrever(ctx, 'FÁBRICA', meio('FÁBRICA'), y + 3, corFabrica, { sombra: null });
    if (corEletronicos) {
      FONTE.escrever(ctx, 'ELETRÔNICOS', meio('ELETRÔNICOS'), y + 3 + FONTE.ALTURA_LINHA, corEletronicos, { sombra: null });
    }
  }

  // o vão do portão: o batente de concreto com a zebra e o escuro lá de dentro (o portão de
  // grade, com o cadeado, é desenhado por cima, pelo sistema de portas)
  function pintarVao(ctx) {
    const x = PORTA.x - 6;
    const w = PORTA.w + 12;
    const topo = BASE - 42;
    rect(ctx, x - 2, topo - 2, w + 4, BASE - topo + 2, K);
    rect(ctx, x - 1, topo - 1, w + 2, BASE - topo + 1, '#8a847c');
    rect(ctx, x + 4, topo + 2, w - 8, BASE - topo - 2, '#141018');
    for (let y = topo; y < BASE; y++) {
      const cor = Math.floor(y / 3) % 2 ? '#f8d030' : '#201c20';
      rect(ctx, x, y, 3, 1, cor);
      rect(ctx, x + w - 3, y, 3, 1, cor);
    }
    // lá dentro, a fumaça e o clarão das máquinas
    for (let i = 0; i < 20; i++) px(ctx, x + 6 + ((i * 7) % (w - 12)), topo + 3 + ((i * 3) % 6), '#3c3840');
    rect(ctx, x + 10, BASE - 10, 6, 6, '#1e1a22');
    rect(ctx, x + w - 18, BASE - 12, 8, 8, '#1e1a22');
  }

  // a porta de carga, de enrolar, na ala verde (fechada)
  function pintarDoca(ctx) {
    const x = 196;
    const w = 44;
    const topo = 48;
    rect(ctx, x - 3, topo - 3, w + 6, BASE - topo + 3, K);
    rect(ctx, x - 2, topo - 2, w + 4, BASE - topo + 2, '#8a847c');
    for (let y = topo; y < BASE; y++) rect(ctx, x, y, w, 1, (y - topo) % 3 === 2 ? '#a88818' : y % 2 ? '#e8c020' : '#f8d030');
    // a zebra de advertência nos batentes
    for (let y = topo; y < BASE; y++) {
      const cor = Math.floor(y / 3) % 2 ? '#f8d030' : '#201c20';
      px(ctx, x - 2, y, cor);
      px(ctx, x + w + 1, y, cor);
    }
    rect(ctx, x + w / 2 - 4, BASE - 4, 8, 2, '#5c6474');
  }

  return {
    nome: 'fase-8-rua',
    local: ENDERECO_FASE_8,
    grade: [
      'ssssssssssssssss',
      'ssssssssssssssss',
      'ssssssssssssssss',
      'ssssssssssssssss',
      'ssssssssssssssss',
      'ssssssssssssssss',
      'ssssssssssssssss',
      'cccccccccccccccc',
      'rrrrrrrrrrrrrrrr',
      'dddddddddddddddd',
      'bbbbbbbbbbbbbbbb',
      'ssssssssssssssss',
    ],
    tileset: TILESET_URBANO,
    solidos: [{ x: 0, y: 0, w: WORLD_W, h: BASE }],
    props: [
      { tipo: 'hidrante', x: 76, y: 106 },
      { tipo: 'poste', x: 28, y: 110 },
    ],
    // o gerente: primeiro conta o que houve; depois, o que ainda falta e, com o fogo apagado e
    // todos os feridos atendidos, encerra a missão
    get npcs() {
      return [{
        tipo: 'gerenteFabrica', x: 186, y: 100,
        get fala() { return OC.falaPorta; },
        get encerra() { return OC.encerraPorta; },
        aoFalar: () => OC.orientar(),
      }];
    },
    // o portão de grade, preso com corrente e cadeado (x: meio dele; y: o pé da fachada): três
    // golpes de machado para arrombar
    portas: [{ x: PORTA.x + PORTA.w / 2, y: BASE, cor: 'portaoTela' }],
    // com o cadeado estourado, empurrando para cima no vão o herói entra na fábrica
    passagens: [
      {
        area: { x: PORTA.x + 4, y: BASE - 2, w: PORTA.w - 8, h: 8 },
        dir: 'up',
        porta: 0,
        destino: { mapa: 'fase-8-fabrica-1', x: 123, y: 165, dir: 'up' },
      },
    ],
    // cones da interdição em volta do portão, na ordem do traçado da fita: o lado da fachada
    // fica aberto
    cones: [
      { x: PORTA.x - 14, y: BASE + 6 },
      { x: PORTA.x - 14, y: BASE + 28 },
      { x: PORTA.x + PORTA.w + 14, y: BASE + 28 },
      { x: PORTA.x + PORTA.w + 14, y: BASE + 6 },
    ],
    // a pane elétrica deixou o portão energizado: encostar nele (ou bater com o machado) é
    // choque e fim de jogo, até o serviço de energia cortar a luz (desce até a calçada, para o
    // choque vir antes da passagem)
    eletrificados: [{ x: PORTA.x - 4, y: 0, w: PORTA.w + 8, h: BASE + 9 }],
    enderecoRede: ENDERECO_FASE_8,
    // o corte também apaga a luz lá dentro (as salas da fábrica ficam no escuro)
    circuitoGeral: CIRCUITO_FASE_8,
    // cortada, a energia não volta nesta fase (religada, o portão aberto daria choque em quem
    // saísse da fábrica)
    podeReligar: () => false,
    sorteio: OC,
    // a fase tem 10 minutos, contados daqui (como nas fases 4 e 7): vencidos, tudo congela e é
    // fim de jogo; o relógio para com a missão concluída
    tempoLimite: { segundos: 600, fala: FALAS_FASE_8.demorou },
    focos: [],
    spawn: { x: 123, y: 180 },
    pintarFundo(ctx) {
      pintarParede(ctx);
      pintarJanelas(ctx, 8, 88);
      pintarJanelas(ctx, 168, 248);
      pintarLetreiro(ctx);
      pintarVao(ctx);
      pintarDoca(ctx);
      pintarBueiro(ctx, 64, 136);
    },
    // as faíscas do curto, na ponta da palavra "FÁBRICA" e no fio, até a energia ser cortada
    efeitos(dt, ps, { rede }) {
      t += dt;
      if (rede === 'desligada') return;
      proxFaisca -= dt;
      if (proxFaisca > 0) return;
      proxFaisca = rand(0.12, 0.7);
      const p = PONTAS[Math.random() < 0.6 ? 0 : 1];
      const n = 3 + Math.floor(Math.random() * 6);
      for (let i = 0; i < n; i++) {
        emit(ps, {
          x: p.x + rand(-1, 1),
          y: p.y + rand(-1, 1),
          vx: rand(-45, 45),
          vy: rand(-55, 5),
          ay: 180,
          drag: 1,
          life: rand(0.2, 0.55),
          colors: ['#ffffff', '#fff4a0', '#f8d030', '#68b0f8'],
          fade: false,
        });
      }
      Som.ruido({ dur: 0.03, volume: 0.035, fonte: 'nes', tipoFiltro: 'highpass', freq: 2600 });
    },
    // o letreiro: "FÁBRICA" piscando com o curto e "ELETRÔNICOS" acesa; sem energia, apagado
    pintarLuzes(ctx, { rede }) {
      if (rede === 'desligada') return;
      const quadro = Math.floor(t * 14);
      const fabrica = hash2(quadro, 7) < 0.45 ? null : hash2(quadro, 3) > 0.5 ? '#fff4c0' : '#f8b848';
      escreverLetreiro(ctx, fabrica, '#58d8f8');
    },
  };
}());
