// fase-6-rua — parte externa da fase 6, na Rua Paixão de Cristo: a calçada diante de uma
// fábrica de produtos inflamáveis. Na porta, um trabalhador conta o que houve: um colega
// ficou preso lá dentro (numa das caixas das salas 2, 3 ou 4, sorteada), a fábrica está cheia
// de produtos inflamáveis e há um ladrão escondido lá dentro, que dizem ter medo do escuro.
//
// Antes de entrar, o herói precisa interditar a porta: os cones ficam na calçada, em volta
// dela, e a fita tem que passar por todos. Sem isso, 2 segundos depois de ele entrar na
// fábrica, um curioso entra atrás e é fim de jogo (ver fase-6-fabrica.js).
//
// O serviço de energia não corta a luz da fábrica: a luz se apaga no padrão de energia da
// sala 1. No escuro, o ladrão (sala 4) trava de medo e se rende; aí o rádio chama a polícia.
// Com o trabalhador salvo, a polícia chamada e a luz da fábrica acesa de novo, o trabalhador
// da porta encerra a missão (faltando só a luz, ele avisa que a fábrica está no escuro).

// O andamento da ocorrência (guardado no jogo salvo, via "sorteio" em fase.js)
const OCORRENCIA_FASE_6 = (function () {
  // por onde o ladrão corre, na sala 4 (os pés dele)
  const AREA_LADRAO = { x0: 22, x1: 234, y0: 58, y1: 176 };
  const VELOCIDADE_LADRAO = 104; // pixels por segundo (o herói anda a 72)

  let orientado = false; // o trabalhador da porta já contou o que houve
  let trabalhador = null; // { sala, caixa (índice), estado: 'preso' | 'salvo' }
  let ladrao = null; // { x, y, medo, etapa: null | 'rendido' | 'preso' }
  let alvo = null; // para onde o ladrão está correndo ({ x, y, t })

  function sortearTrabalhador() {
    const sala = SALAS_FASE_6[1 + Math.floor(Math.random() * 3)];
    const lista = CAIXAS_FASE_6[sala];
    return { sala, caixa: Math.floor(Math.random() * lista.length), estado: 'preso' };
  }

  function sortearLadrao() {
    const a = AREA_LADRAO;
    return { x: rand(a.x0 + 40, a.x1 - 40), y: rand(a.y0 + 10, a.y0 + 50), medo: false, etapa: null };
  }

  // o próximo canto para onde fugir: entre uns pontos sorteados, o mais longe do herói, sem
  // passar perto dele no caminho
  function escolherAlvo(hx, hy) {
    const a = AREA_LADRAO;
    let melhor = null;
    let nota = -Infinity;
    for (let i = 0; i < 14; i++) {
      const p = { x: rand(a.x0, a.x1), y: rand(a.y0, a.y1) };
      // a menor distância entre o herói e o caminho reto até o ponto
      const vx = p.x - ladrao.x;
      const vy = p.y - ladrao.y;
      const len2 = vx * vx + vy * vy || 1;
      const k = clamp(((hx - ladrao.x) * vx + (hy - ladrao.y) * vy) / len2, 0, 1);
      const perto = Math.hypot(ladrao.x + vx * k - hx, ladrao.y + vy * k - hy);
      const n = Math.hypot(p.x - hx, p.y - hy) + (perto < 34 ? -400 : 0) + rand(0, 30);
      if (n > nota) {
        nota = n;
        melhor = p;
      }
    }
    alvo = { ...melhor, t: rand(0.7, 1.5) };
  }

  return {
    iniciar(salvo) {
      orientado = !!(salvo && salvo.orientado);
      const t = salvo && salvo.trabalhador;
      trabalhador = t && SALAS_FASE_6.includes(t.sala) ? { ...t } : sortearTrabalhador();
      ladrao = salvo && salvo.ladrao ? { ...salvo.ladrao } : sortearLadrao();
      alvo = null;
    },
    ler: () => ({ orientado, trabalhador: { ...trabalhador }, ladrao: { ...ladrao } }),
    get trabalhador() { return trabalhador; },
    get ladrao() { return ladrao; },
    get salvo() { return trabalhador.estado === 'salvo'; },
    get preso() { return ladrao.etapa === 'preso'; },

    // ---------- o trabalhador da porta ----------
    // a luz da fábrica está acesa (o padrão de energia da sala 1 ligado)
    get luzAcesa() { return !Fase.circuitoDesligado(CIRCUITO_FASE_6); },
    // o que ele diz, conforme o andamento: a orientação (só se nada foi feito ainda), o que
    // falta, ou, com tudo feito e a fábrica no escuro, o pedido para acender a luz
    get falaPorta() {
      const F = FALAS_FASE_6;
      if (!this.salvo && !this.preso) return orientado ? [F.faltaTrabalhador, F.faltaLadrao] : F.orientacao;
      if (!this.preso) return F.salvouFaltaLadrao;
      if (!this.salvo) return F.prendeuFaltaTrabalhador;
      return F.faltaLuz;
    },
    // tudo feito e a luz acesa: o agradecimento e o MISSÃO CONCLUÍDA
    get encerraPorta() {
      return this.salvo && this.preso && this.luzAcesa ? FALAS_FASE_6.obrigado : null;
    },
    orientar() { orientado = true; },

    // ---------- o trabalhador preso ----------
    // a caixa dele quebrou: ele sai, agradece e vai esperar lá fora
    soltar() {
      trabalhador.estado = 'salvo';
      Som.conquista();
    },

    // ---------- o ladrão ----------
    get falaLadrao() { return ladrao.medo ? FALAS_FASE_6.rendido : FALAS_FASE_6.fugindo; },
    // a luz da fábrica se apagou: ele trava de medo e não se mexe mais
    assustar() { ladrao.medo = true; },
    falarLadrao() {
      if (ladrao.medo && !ladrao.etapa) ladrao.etapa = 'rendido';
    },
    // a polícia, no rádio, depois que ele se rendeu (vale em qualquer sala da fase)
    get apoioRadio() {
      if (ladrao.etapa !== 'rendido') return null;
      return {
        id: 'policia',
        fala: FALAS_FASE_6.policia,
        aoAtender: () => { ladrao.etapa = 'preso'; },
      };
    },
    // a corrida do ladrão na sala 4, sempre fugindo do herói (atravessa latas e caixas)
    moverLadrao(dt, n, heroi) {
      if (ladrao.medo) {
        n.andar = null;
        return;
      }
      const hx = heroi.x + heroi.w / 2;
      const hy = heroi.y + heroi.h;
      if (alvo) alvo.t -= dt;
      const chegou = alvo && Math.hypot(alvo.x - ladrao.x, alvo.y - ladrao.y) < 3;
      const encurralado = Math.hypot(ladrao.x - hx, ladrao.y - hy) < 56
        && alvo && Math.hypot(alvo.x - hx, alvo.y - hy) < 56;
      if (!alvo || alvo.t <= 0 || chegou || encurralado) escolherAlvo(hx, hy);
      const dx = alvo.x - ladrao.x;
      const dy = alvo.y - ladrao.y;
      const dist = Math.hypot(dx, dy);
      const passo = Math.min(dist, VELOCIDADE_LADRAO * dt);
      if (dist > 0.5) {
        ladrao.x += (dx / dist) * passo;
        ladrao.y += (dy / dist) * passo;
        n.andar = Math.abs(dx) >= Math.abs(dy) ? (dx < 0 ? 'left' : 'right') : (dy < 0 ? 'up' : 'down');
      } else n.andar = null;
    },
  };
}());

const FASE_6_RUA = (function () {
  const OC = OCORRENCIA_FASE_6;
  const BASE = 80; // o pé da fachada
  const PORTA = { x: 112, w: 32 };
  const K = PAL.contorno;

  // ---------- a fachada ----------
  function pintarParede(ctx) {
    // os blocos de concreto pintados de cinza-azulado
    for (let y = 12; y < 72; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        const fiada = Math.floor((y - 12) / 6);
        const junta = (y - 12) % 6 === 5 || (x + (fiada % 2) * 8) % 16 === 0;
        const h = hash2(x * 5, y * 9);
        px(ctx, x, y, junta ? '#7c8694' : h > 0.92 ? '#9aa4b2' : h < 0.05 ? '#bcc6d2' : '#aab4c0');
      }
    }
    // a platibanda lá no alto, com a faixa laranja da fábrica
    rect(ctx, 0, 0, WORLD_W, 12, '#5c6676');
    rect(ctx, 0, 0, WORLD_W, 1, '#7c8694');
    rect(ctx, 0, 8, WORLD_W, 3, '#f87818');
    rect(ctx, 0, 8, WORLD_W, 1, '#f8a050');
    rect(ctx, 0, 11, WORLD_W, 1, K);
    // a chaminé e o tanque, aparecendo por cima da platibanda
    rect(ctx, 214, 0, 10, 8, K);
    rect(ctx, 215, 0, 8, 8, '#8c5040');
    rect(ctx, 215, 2, 8, 1, '#f8f8f8');
    rect(ctx, 215, 5, 8, 1, '#d82818');
    // o embasamento de concreto
    rect(ctx, 0, 71, WORLD_W, 1, K);
    for (let y = 72; y < BASE; y++) {
      for (let x = 0; x < WORLD_W; x++) px(ctx, x, y, hash2(x * 3, y * 7) > 0.85 ? '#7a746c' : '#8a847c');
    }
    rect(ctx, 0, 72, WORLD_W, 1, '#a09a92');
    rect(ctx, 0, BASE, WORLD_W, 2, PAL.sombra);
  }

  // janelas altas, com grade
  function pintarJanela(ctx, x) {
    const y = 18;
    rect(ctx, x - 1, y - 1, 30, 16, K);
    rect(ctx, x, y, 28, 14, '#283444');
    for (let i = 0; i < 9; i++) px(ctx, x + 3 + i, y + 2 + i, '#3c4c60');
    for (let gx = x + 4; gx < x + 28; gx += 5) rect(ctx, gx, y, 1, 14, '#5c6676');
    rect(ctx, x, y + 7, 28, 1, '#5c6676');
    rect(ctx, x - 2, y + 14, 32, 2, '#c8ced8');
  }

  // o letreiro da fábrica, em cima da porta (as letras sem a sombra da fonte, que no fundo
  // claro dobrava o traço e borrava; o letreiro termina antes da caixa do rolo da porta)
  function pintarLetreiro(ctx) {
    const linhas = ['FÁBRICA DE', 'INFLAMÁVEIS'];
    const w = Math.max(...linhas.map((l) => FONTE.medir(l))) + 14;
    const h = linhas.length * (FONTE.ALTURA_LINHA + 1) + 3;
    const x = Math.floor((WORLD_W - w) / 2);
    const y = 13;
    rect(ctx, x - 1, y - 1, w + 2, h + 2, K);
    rect(ctx, x, y, w, h, '#f8f0e0');
    rect(ctx, x, y, w, 1, '#ffffff');
    rect(ctx, x + 1, y + h - 1, w - 2, 1, '#c8c0b0');
    linhas.forEach((l, i) => {
      FONTE.escrever(ctx, l, x + Math.floor((w - FONTE.medir(l)) / 2), y + 3 + i * (FONTE.ALTURA_LINHA + 1),
        i ? '#d82818' : '#283444', { sombra: null });
    });
  }

  // a porta de aço de enrolar, meio levantada: por baixo, o escuro lá de dentro
  function pintarPorta(ctx) {
    const { x, w } = PORTA;
    const topo = 44;
    // o batente de concreto
    rect(ctx, x - 4, topo - 3, w + 8, BASE - topo + 3, K);
    rect(ctx, x - 3, topo - 2, w + 6, BASE - topo + 2, '#8a847c');
    rect(ctx, x - 3, topo - 2, w + 6, 1, '#a8a298');
    // o vão escuro
    rect(ctx, x, topo, w, BASE - topo, '#121018');
    // a porta enrolada até a metade, de lâminas
    const baixo = 60;
    for (let y = topo; y < baixo; y++) rect(ctx, x, y, w, 1, (y - topo) % 3 === 2 ? '#5c6676' : y % 2 ? '#8c96a4' : '#9aa4b2');
    rect(ctx, x, baixo, w, 2, '#3c4450');
    rect(ctx, x + w / 2 - 3, baixo, 6, 2, '#c8ced8');
    // a caixa do rolo, em cima
    rect(ctx, x - 2, topo - 5, w + 4, 5, '#4c5462');
    rect(ctx, x - 2, topo - 5, w + 4, 1, '#6c7684');
    // a zebra de advertência nos batentes
    for (let y = topo; y < BASE; y++) {
      const cor = Math.floor(y / 3) % 2 ? '#f8d030' : '#201c20';
      px(ctx, x - 2, y, cor);
      px(ctx, x + w + 1, y, cor);
    }
    // a claridade de dentro mal chega: umas caixas e latas, em silhueta
    rect(ctx, x + 4, 70, 9, 8, '#1e1a22');
    rect(ctx, x + 20, 68, 6, 10, '#2a1c1e');
  }

  return {
    nome: 'fase-6-rua',
    local: ENDERECO_FASE_6,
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
      { tipo: 'arbusto', x: 240, y: 108 },
    ],
    // o trabalhador da porta e, depois de salvo, o colega que estava preso
    get npcs() {
      const lista = [{
        tipo: 'operario', x: 178, y: 100,
        get fala() { return OC.falaPorta; },
        get encerra() { return OC.encerraPorta; },
        aoFalar: () => OC.orientar(),
      }];
      if (OC.salvo) lista.push({ tipo: 'operarioPreso', x: 202, y: 104, fala: FALAS_FASE_6.salvoNaRua });
      return lista;
    },
    passagens: [
      {
        area: { x: PORTA.x + 4, y: BASE - 2, w: PORTA.w - 8, h: 8 },
        dir: 'up',
        destino: { mapa: 'fase-6-fabrica-1', x: 123, y: 168, dir: 'up' },
      },
    ],
    // cones da interdição em volta da porta, na ordem do traçado da fita: o lado da
    // fachada fica aberto
    cones: [
      { x: PORTA.x - 14, y: BASE + 6 },
      { x: PORTA.x - 14, y: BASE + 28 },
      { x: PORTA.x + PORTA.w + 14, y: BASE + 28 },
      { x: PORTA.x + PORTA.w + 14, y: BASE + 6 },
    ],
    // o serviço de energia atende, mas não corta a luz da fábrica
    energiaRecusada: FALAS_FASE_6.energia,
    sorteio: OC,
    // a fase tem 7 minutos, contados daqui (como nas fases 4 e 5): vencidos, tudo congela e é
    // fim de jogo; o relógio para com a missão concluída
    tempoLimite: { segundos: 420, fala: FALAS_FASE_6.demorou },
    focos: [],
    spawn: { x: 123, y: 180 },
    pintarFundo(ctx) {
      pintarParede(ctx);
      [14, 54, 174, 214].forEach((x) => pintarJanela(ctx, x));
      pintarLetreiro(ctx);
      pintarPorta(ctx);
      [96, 160].forEach((x) => pintarPlacaInflamavel(ctx, x, 52, false));
      pintarBueiro(ctx, 64, 136);
    },
  };
}());
