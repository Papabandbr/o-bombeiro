// fase-9-registro — a sala 4 da estação de tratamento de água: o registro quebrado.
//
// Na parede do fundo, numa fileira só (o esboço do usuário): 6 janelas à esquerda, o registro
// (um leme de navio, de metal) no meio e 6 janelas à direita.
//   - As da esquerda mostram o padrão: 3 símbolos sorteados (com pelo menos 2 diferentes),
//     repetidos nas 3 seguintes (ex.: estrela, estrela, quadrado, estrela, estrela, quadrado).
//   - As da direita começam vazias; de frente para uma, o "A" troca o símbolo dela
//     (estrela -> quadrado -> coração -> triângulo -> estrela...).
//   - De frente para o leme, o "A" pergunta "Girar o registro?". Girando, as da direita são
//     conferidas com as da esquerda: certo, o som de sucesso; errado, o som de falha. Depois,
//     as da esquerda embaralham como num caça-níquel e param num padrão novo (e as da direita
//     se apagam).
//   - Dois acertos: "O registro foi consertado.". Dois erros: o registro quebra de vez e é fim
//     de jogo. Nenhuma instrução ao jogador: ele descobre sozinho (pedido do usuário).

const SIMBOLOS_FASE_9 = ['estrela', 'quadrado', 'coracao', 'triangulo'];

// O andamento da fase 9 (guardado no jogo salvo, via "sorteio" em fase.js)
const OCORRENCIA_FASE_9 = (function () {
  const LADO = 6;
  const GIRO = 1.25; // segundos do leme girando
  const VOLTAS = 2;
  const ROLO_PARADA = 0.8; // quando o 1º rolo para; os outros, de ROLO_INTERVALO em ROLO_INTERVALO
  const ROLO_INTERVALO = 0.22;
  const ROLO_TROCA = 0.06; // segundos por símbolo rolando

  let padrao = [];
  let esquerda = [];
  let direita = [];
  let acertos = 0;
  let erros = 0;
  let consertado = false;
  let quebrado = false;
  // o trabalhador da estação, na rua: já contou o problema? e o relógio (a ampulheta no alto
  // da tela e o contador dos tanques), já foi entregue? ("entregando": a conversa ainda está
  // na tela; fechada, vem o "Você obteve o relógio.")
  let orientado = false;
  let relogio = false;
  let entregando = false;
  // o que está acontecendo: null, { tipo: 'giro', t } ou { tipo: 'rolos', t, rolos: [...] }
  let anim = null;
  let angulo = 0;
  let tick = 0;

  function sortearPadrao() {
    let p;
    do {
      p = [0, 1, 2].map(() => SIMBOLOS_FASE_9[Math.floor(Math.random() * SIMBOLOS_FASE_9.length)]);
    } while (new Set(p).size < 2);
    return p;
  }

  function novoPadrao() {
    padrao = sortearPadrao();
    esquerda = [...padrao, ...padrao];
  }

  // ---------- os sons ----------
  function somGiro() {
    // a catraca do registro e o rangido do metal
    for (let i = 0; i < 11; i++) Som.tom({ freq: 1700 - i * 60, dur: 0.02, tipo: 'square', volume: 0.04, atraso: i * 0.11 });
    Som.tom({ freq: 170, freqFinal: 110, dur: GIRO, tipo: 'sawtooth', volume: 0.04 });
    Som.ruido({ dur: GIRO, volume: 0.05, tipoFiltro: 'bandpass', freq: 2400, freqFinal: 900 });
  }
  function somFalha() {
    // a buzina de erro, grave e rachada
    Som.tom({ freq: 98, dur: 0.5, tipo: 'square', volume: 0.1 });
    Som.tom({ freq: 92, dur: 0.5, tipo: 'sawtooth', volume: 0.07 });
    Som.ruido({ dur: 0.2, volume: 0.12, fonte: 'nes', tipoFiltro: 'lowpass', freq: 600, atraso: 0.02 });
  }
  const somRolo = () => Som.tom({ freq: 1250, dur: 0.02, tipo: 'pulso12', volume: 0.03 });
  const somParou = () => {
    Som.tom({ freq: 520, dur: 0.05, tipo: 'square', volume: 0.07 });
    Som.ruido({ dur: 0.04, volume: 0.06, fonte: 'nes', tipoFiltro: 'highpass', freq: 1500 });
  };
  const somPronto = () => Som.tom({ freq: 1568, dur: 0.18, tipo: 'pulso25', volume: 0.05 });

  // ---------- o caça-níquel: as janelas da esquerda rolando ----------
  function embaralhar() {
    novoPadrao();
    direita = Array(LADO).fill(null);
    anim = {
      tipo: 'rolos',
      t: 0,
      rolos: esquerda.map((fim, i) => ({
        fim,
        para: ROLO_PARADA + i * ROLO_INTERVALO,
        parado: false,
        inicio: Math.floor(Math.random() * SIMBOLOS_FASE_9.length),
      })),
    };
  }

  // o símbolo que um rolo mostra agora e quanto ele já desceu (0..1) rumo ao próximo
  function estadoRolo(r, t) {
    if (r.parado) return { atual: r.fim, desce: 0 };
    const passos = t / ROLO_TROCA;
    const i = Math.floor(passos);
    return {
      atual: SIMBOLOS_FASE_9[(r.inicio + i) % SIMBOLOS_FASE_9.length],
      proximo: SIMBOLOS_FASE_9[(r.inicio + i + 1) % SIMBOLOS_FASE_9.length],
      desce: passos - i,
    };
  }

  // o leme terminou de girar: confere as janelas
  function conferir() {
    const certo = direita.every((s, i) => s === esquerda[i]);
    if (certo) {
      acertos += 1;
      Som.conquista();
      if (acertos >= 2) {
        consertado = true;
        anim = null;
        CaixaTexto.abrir(FALAS_FASE_9.consertado);
        return;
      }
    } else {
      erros += 1;
      somFalha();
      if (erros >= 2) {
        quebrado = true;
        anim = null;
        Fase.derrotar(FALAS_FASE_9.quebrou);
        return;
      }
    }
    embaralhar();
  }

  return {
    LADO,
    iniciar(salvo) {
      acertos = (salvo && salvo.acertos) || 0;
      erros = (salvo && salvo.erros) || 0;
      consertado = !!(salvo && salvo.consertado);
      orientado = !!(salvo && salvo.orientado);
      relogio = !!(salvo && salvo.relogio);
      entregando = false;
      quebrado = false;
      anim = null;
      angulo = 0;
      novoPadrao();
      direita = Array(LADO).fill(null);
    },
    ler: () => ({ acertos, erros, consertado, orientado, relogio }),
    get consertado() { return consertado; },
    get relogio() { return relogio; },

    // ---------- o trabalhador da estação ----------
    get falaTrabalhador() {
      if (!orientado) return FALAS_FASE_9.orientacao;
      return FALAS_FASE_9.lembrete;
    },
    // registro fechado: o agradecimento e o MISSÃO CONCLUÍDA (mesmo sem ter falado com ele
    // antes nem pegado o relógio: aí ele agradece direto, sem a orientação)
    get encerraTrabalhador() { return consertado ? FALAS_FASE_9.obrigado : null; },
    orientar() {
      if (orientado) return;
      orientado = true;
      entregando = true;
    },
    // a cada quadro na rua (só roda com a conversa já fechada): entrega o relógio
    entregarRelogio() {
      if (!entregando) return;
      entregando = false;
      relogio = true;
      Som.conquista();
      CaixaTexto.abrir(FALAS_FASE_9.obteveRelogio);
    },
    ocupado: () => !!anim || quebrado,

    // ---------- o que o herói faz ----------
    // o "A" numa janela da direita: o próximo símbolo
    trocar(i) {
      if (anim || consertado || quebrado) return;
      const atual = SIMBOLOS_FASE_9.indexOf(direita[i]);
      direita[i] = SIMBOLOS_FASE_9[(atual + 1) % SIMBOLOS_FASE_9.length];
      Som.tom({ freq: 880, dur: 0.04, tipo: 'pulso25', volume: 0.05 });
      Som.tom({ freq: 1320, dur: 0.05, tipo: 'pulso25', volume: 0.04, atraso: 0.04 });
    },
    // o "A" no leme: a pergunta e, com "Sim", o giro
    usarLeme() {
      if (anim || quebrado) return;
      if (consertado) {
        CaixaTexto.abrir(FALAS_FASE_9.consertado);
        return;
      }
      Escolha.abrir({
        pergunta: FALAS_FASE_9.girar,
        opcoes: ['Sim', 'Não'],
        aoEscolher: (i) => {
          if (i !== 0) return;
          anim = { tipo: 'giro', t: 0, de: angulo };
          somGiro();
        },
      });
    },

    // ---------- a cada quadro ----------
    atualizar(dt) {
      if (!anim) return;
      anim.t += dt;
      if (anim.tipo === 'giro') {
        const p = Math.min(1, anim.t / GIRO);
        // arranca devagar, embala e freia (o leme é pesado)
        const e = p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) * (1 - p);
        angulo = anim.de + e * VOLTAS * Math.PI * 2;
        if (p >= 1) {
          angulo = anim.de;
          conferir();
        }
        return;
      }
      // os rolos: um tique a cada símbolo que passa; cada rolo para no seu tempo
      tick -= dt;
      if (tick <= 0 && anim.rolos.some((r) => !r.parado)) {
        tick = ROLO_TROCA;
        somRolo();
      }
      anim.rolos.forEach((r) => {
        if (!r.parado && anim.t >= r.para) {
          r.parado = true;
          somParou();
        }
      });
      if (anim.rolos.every((r) => r.parado) && anim.t >= anim.rolos[LADO - 1].para + 0.25) {
        anim = null;
        somPronto();
      }
    },

    // o que cada janela mostra: { simbolo, proximo, desce } (desce: o rolo a caminho do próximo)
    janelaEsquerda(i) {
      if (anim && anim.tipo === 'rolos') {
        const e = estadoRolo(anim.rolos[i], anim.t);
        return { simbolo: e.atual, proximo: e.proximo, desce: e.desce };
      }
      return { simbolo: esquerda[i] };
    },
    janelaDireita: (i) => ({ simbolo: direita[i] }),
    angulo: () => angulo,
  };
}());

// ---------- a sala 4 ----------
const FASE_9_SALA_4 = (function () {
  const E = ESTACAO_FASE_9;
  const OC = OCORRENCIA_FASE_9;
  const K = PAL.contorno;
  const PAREDE = 64; // a parede do fundo é alta: nela ficam as janelas e o registro
  const JANELA = 16; // cada janela, com a moldura
  const JY = 24; // o alto das janelas
  const ESQ_X = 14; // a 1ª janela da esquerda
  const DIR_X = 146; // a 1ª janela da direita
  const LEME = { x: 128, y: 32 };

  // ---------- os símbolos (10 x 10) ----------
  const FORMAS = {
    estrela: [
      '....KK....',
      '...KLLK...',
      '...KLCK...',
      'KKKKLCCKKK',
      'KLLLCCCCDK',
      '.KCCCCCDK.',
      '..KCCCCK..',
      '.KCCKKCDK.',
      '.KCK..KDK.',
      '.KK....KK.',
    ],
    quadrado: [
      'KKKKKKKKKK',
      'KLLLLLLLCK',
      'KLCCCCCCDK',
      'KLCCCCCCDK',
      'KLCCCCCCDK',
      'KLCCCCCCDK',
      'KLCCCCCCDK',
      'KLCCCCCCDK',
      'KCDDDDDDDK',
      'KKKKKKKKKK',
    ],
    coracao: [
      '.KKK..KKK.',
      'KLLCKKLCCK',
      'KLCCCCCCCK',
      'KLCCCCCCDK',
      'KCCCCCCCDK',
      '.KCCCCCDK.',
      '..KCCCDK..',
      '...KCDK...',
      '....KK....',
      '..........',
    ],
    triangulo: [
      '....KK....',
      '....KK....',
      '...KLCK...',
      '...KLCK...',
      '..KLCCDK..',
      '..KLCCDK..',
      '.KLCCCCDK.',
      '.KLCCCCDK.',
      'KCDDDDDDDK',
      'KKKKKKKKKK',
    ],
  };
  const CORES = {
    estrela: { L: '#fff8b0', C: '#f8d830', D: '#c89818' },
    quadrado: { L: '#88d0f8', C: '#2898e0', D: '#1868a8' },
    coracao: { L: '#f8a0a0', C: '#e02830', D: '#a01420' },
    triangulo: { L: '#98e888', C: '#28a848', D: '#187830' },
  };
  const SPRITES = Object.fromEntries(SIMBOLOS_FASE_9.map((s) => [s, makeSprite(FORMAS[s], { K, ...CORES[s] })]));

  // ---------- o fundo (pintado uma vez) ----------
  function pintarParede(ctx) {
    // a face de azulejo branco, o alto escuro e o rodapé azul
    for (let y = 0; y < PAREDE; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        let c;
        if (y < 3) c = '#4a5060';
        else if (y >= PAREDE - 3) c = '#2858a8';
        else c = (x % 8 === 0 || (y - 3) % 6 === 0) ? '#c0c8d0' : '#e8ecf0';
        px(ctx, x, y, c);
      }
    }
    rect(ctx, 0, 3, WORLD_W, 1, K);
    rect(ctx, 0, PAREDE - 3, WORLD_W, 1, '#58a4f0');
    // o painel de aço onde ficam as janelas, com os rebites
    const painel = (x0, x1) => {
      rect(ctx, x0 - 1, JY - 5, x1 - x0 + 2, JANELA + 10, K);
      for (let y = JY - 4; y < JY + JANELA + 4; y++) {
        for (let x = x0; x < x1; x++) px(ctx, x, y, hash2(x, y * 3) > 0.6 ? '#7c8490' : '#727a86');
      }
      rect(ctx, x0, JY - 4, x1 - x0, 1, '#a8b0bc');
      rect(ctx, x0, JY + JANELA + 3, x1 - x0, 1, '#4a5060');
      for (let x = x0 + 2; x < x1 - 1; x += 8) {
        px(ctx, x, JY - 3, '#c8ccd4');
        px(ctx, x, JY + JANELA + 2, '#c8ccd4');
      }
    };
    painel(ESQ_X - 2, ESQ_X + 6 * JANELA + 2);
    painel(DIR_X - 2, DIR_X + 6 * JANELA + 2);
    // o cano grosso que sai do registro e desce para o chão
    for (let y = LEME.y; y < PAREDE; y++) {
      rect(ctx, LEME.x - 5, y, 10, 1, '#5c6474');
      rect(ctx, LEME.x - 4, y, 2, 1, '#9ca4b4');
      rect(ctx, LEME.x + 3, y, 2, 1, '#3a3e4a');
    }
    rect(ctx, LEME.x - 6, LEME.y, 1, PAREDE - LEME.y, K);
    rect(ctx, LEME.x + 5, LEME.y, 1, PAREDE - LEME.y, K);
    // a flange (o anel parafusado) do cano no rodapé
    rect(ctx, LEME.x - 8, PAREDE - 6, 16, 4, K);
    rect(ctx, LEME.x - 7, PAREDE - 5, 14, 2, '#8a929e');
    [-5, -1, 3].forEach((d) => px(ctx, LEME.x + d, PAREDE - 5, '#d8dce4'));
  }

  // a moldura de uma janela (o vidro escuro vem por cima, a cada quadro)
  function pintarMolduras(ctx) {
    const moldura = (x) => {
      rect(ctx, x, JY, JANELA, JANELA, K);
      rect(ctx, x + 1, JY + 1, JANELA - 2, JANELA - 2, '#a8b0bc');
      rect(ctx, x + 1, JY + JANELA - 2, JANELA - 2, 1, '#6c7480');
      rect(ctx, x + JANELA - 2, JY + 1, 1, JANELA - 2, '#6c7480');
    };
    for (let i = 0; i < 6; i++) {
      moldura(ESQ_X + i * JANELA);
      moldura(DIR_X + i * JANELA);
    }
  }

  // ---------- a cada quadro: as janelas e o leme ----------
  function pintarVidro(ctx, x, j) {
    const vx = x + 2;
    const vy = JY + 2;
    const w = JANELA - 4;
    rect(ctx, vx, vy, w, w, '#141c28');
    if (j.simbolo) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(vx, vy, w, w);
      ctx.clip();
      // rolando: o símbolo desce e o próximo vem por cima
      const off = j.desce ? Math.round(j.desce * w) : 0;
      ctx.drawImage(SPRITES[j.simbolo], vx + 1, vy + 1 + off);
      if (j.proximo) ctx.drawImage(SPRITES[j.proximo], vx + 1, vy + 1 + off - w);
      ctx.restore();
    }
    // o reflexo no vidro
    px(ctx, vx, vy, '#5c7090');
    px(ctx, vx + 1, vy, '#3c4c68');
    px(ctx, vx, vy + 1, '#3c4c68');
  }

  // o registro: um leme de navio, todo de aço, com os 6 raios saindo do cubo e passando do
  // aro, cada um com a manopla na ponta
  function pintarLeme(ctx, ang) {
    const { x: cx, y: cy } = LEME;
    const R = 9;
    const PONTA = R + 5; // até onde vão as manoplas
    const raios = Array.from({ length: 6 }, (_, k) => {
      const a = ang + (k * Math.PI) / 3;
      return { c: Math.cos(a), s: Math.sin(a) };
    });
    const ponto = (r, { c, s }) => ({ x: Math.round(cx + c * r), y: Math.round(cy + s * r) });
    // a sombra do leme na parede
    raios.forEach((rr) => {
      for (let r = 3; r <= PONTA; r += 0.5) {
        const p = ponto(r, rr);
        px(ctx, p.x + 2, p.y + 2, 'rgba(40,48,64,0.35)');
      }
    });
    // os raios e as manoplas: primeiro o contorno (3 px de largura; a manopla, mais gorda na
    // ponta), depois o aço por dentro
    raios.forEach((rr) => {
      for (let r = 3; r <= PONTA; r += 0.5) {
        const p = ponto(r, rr);
        const gordo = r > PONTA - 3;
        rect(ctx, p.x - (gordo ? 2 : 1), p.y - (gordo ? 2 : 1), gordo ? 4 : 3, gordo ? 4 : 3, K);
      }
    });
    raios.forEach((rr) => {
      for (let r = 3; r <= PONTA - 0.5; r += 0.5) {
        const p = ponto(r, rr);
        const manopla = r > R + 1.5;
        if (r > PONTA - 3) {
          rect(ctx, p.x - 1, p.y - 1, 2, 2, '#a8b0bc');
          px(ctx, p.x - 1, p.y - 1, '#f0f4f8');
        } else px(ctx, p.x, p.y, manopla ? '#c8ccd4' : '#9ca4b0');
      }
    });
    // o aro e o cubo, com a luz vindo do alto à esquerda
    for (let y = cy - R - 3; y <= cy + R + 3; y++) {
      for (let x = cx - R - 3; x <= cx + R + 3; x++) {
        const dx = x - cx;
        const dy = y - cy;
        const d = Math.hypot(dx, dy);
        const luz = d ? (-dx - dy) / d / Math.SQRT2 : 1;
        const tom = luz > 0.45 ? '#e0e4ec' : luz < -0.45 ? '#6c7480' : '#a8b0bc';
        if (d >= R - 1 && d < R + 1) px(ctx, x, y, tom);
        else if ((d >= R + 1 && d < R + 1.9) || (d >= R - 1.9 && d < R - 1)) px(ctx, x, y, K);
        else if (d < 3.6) px(ctx, x, y, d < 1.5 ? "#f0f4f8" : tom);
        else if (d < 4.5) px(ctx, x, y, K);
      }
    }
  }

  function pintarChao(ctx) {
    for (let i = 0; i < 6; i++) {
      pintarVidro(ctx, ESQ_X + i * JANELA, OC.janelaEsquerda(i));
      pintarVidro(ctx, DIR_X + i * JANELA, OC.janelaDireita(i));
    }
    pintarLeme(ctx, OC.angulo());
  }

  // ---------- onde o herói mexe: as janelas da direita e o leme (no pé da parede) ----------
  const PONTOS = [
    ...Array.from({ length: 6 }, (_, i) => ({
      x: DIR_X + i * JANELA, y: PAREDE - 10, w: JANELA, h: 10, interacao: 'doMapa', usar: () => OC.trocar(i),
    })),
    { x: LEME.x - 12, y: PAREDE - 10, w: 24, h: 10, interacao: 'doMapa', usar: () => OC.usarLeme() },
  ];

  const SALA_3 = { mapa: 'fase-9-estacao-3', x: 123, y: 18, dir: 'down' };

  return {
    nome: 'fase-9-estacao-4',
    tileset: TILESET_URBANO,
    grade: Array.from({ length: WORLD_ROWS }, () => 's'.repeat(WORLD_COLS)),
    focos: [],
    props: [],
    solidos: [
      { x: 0, y: 0, w: WORLD_W, h: PAREDE },
      { x: 0, y: PAREDE, w: E.T, h: WORLD_H - PAREDE },
      { x: WORLD_W - E.T, y: PAREDE, w: E.T, h: WORLD_H - PAREDE },
      { x: 0, y: WORLD_H - E.T, w: E.PORTA.x, h: E.T },
      { x: E.PORTA.x + E.PORTA.w, y: WORLD_H - E.T, w: WORLD_W - E.PORTA.x - E.PORTA.w, h: E.T },
    ],
    passagens: [
      { area: { x: E.PORTA.x, y: WORLD_H - 12, w: E.PORTA.w, h: 12 }, dir: 'down', destino: SALA_3 },
    ],
    pontos: PONTOS,
    spawn: { x: 123, y: 170 },
    sorteio: OC,
    efeitos: (dt) => OC.atualizar(dt),
    pintarChao,
    // com o relógio, a ampulheta no alto da tela
    hud: (ctx) => hudAmpulhetaFase9(ctx),
    // sem a interdição lá fora, um curioso entra atrás do herói (ver fase-9.js)
    // sem "isolar": o prazo da interdição começa na sala 1 e segue valendo aqui
    invasao: INVASAO_FASE_9,
    pintarFundo(ctx) {
      E.pintarPiso(ctx);
      E.pintarParedes(ctx);
      pintarParede(ctx);
      pintarMolduras(ctx);
    },
  };
}());
