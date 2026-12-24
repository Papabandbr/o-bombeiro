// fase-12 — o grande incêndio no Parque Florestal (primeira versão).
//
//                 [norte 4]
//                 [norte 3]
//                 [norte 2]
//                 [norte 1]
//  [oeste 2]-[oeste 1]-[corredor]-[leste 1]-[leste 2]
//                 [entrada]
//
// - Entrada: o único pedaço com cara de cidade: a calçada e a rua diante do muro do parque,
//   com o portão de ferro trancado com corrente e cadeado (três machadadas, como o da fase 4)
//   e a placa "PARQUE FLORESTAL". Um poste caiu por cima do portão. O guarda do parque conta
//   o que houve: a pane elétrica, a seca e o descuido das pessoas com a natureza.
//   O poste deixa o portão energizado em silêncio (sem faísca nem placa de aviso), no
//   padrão da fase 1: encostar ou bater com o machado é choque; o serviço de energia (pelo
//   rádio) desliga (ENERGIA_PORTAO_FASE_12).
// - Corredor: o jardim bem cuidado logo depois do portão, com o calçamento de pedras em cruz,
//   a praça do chafariz, árvores floridas, bancos e
//   lampiões. Daqui saem as trilhas do oeste, do norte e do leste.
// - Em cada direção, duas salas de mata seca em chamas (as salas passam rolando a tela).
//   Cada sala tem uns 9 focos: no capim (jato normal), na copa das árvores (só o jato alto)
//   e, num cercado de troncos e pedras, debaixo da árvore frondosa (só o jato longo, que
//   passa por cima do cercado e por baixo das folhas).
// - O sorteio: ao começar, uma das três direções (1/3 de chance cada) ganha mais duas salas.
//   A sala 2 dela se abre para a sala 3, um campo aberto, sem fogo e com espaço livre, que
//   leva à sala 4, de novo de mata em chamas (e sem saída).
//
// Conclusão: ainda não há (o usuário vai definir).

const ENDERECO_FASE_12 = 'Parque Florestal';
// o choque silencioso do portão (o padrão de energia da fase 1); por enquanto, desligado
const ENERGIA_PORTAO_FASE_12 = true;

// A interdição: os cones ficam na calçada, em volta do portão, e a fita tem que passar por
// todos. Sem ela, 2 segundos depois de o herói entrar no parque (em qualquer lugar lá dentro),
// um curioso entra atrás dele e é fim de jogo (como no cinema da fase 11).
const DENTRO_PARQUE_FASE_12 = [
  'fase-12-corredor',
  ...['oeste', 'norte', 'leste'].flatMap((d) => [1, 2, 3, 4, 5].map((n) => `fase-12-${d}-${n}`)),
];
const FALA_CURIOSO_FASE_12 = 'Essa não, um curioso invadiu o parque e prejudicou o combate ao incêndio!';
// entra: por onde o curioso chega nesta sala; rota: até onde ele anda
function interdicaoFase12(entra, rota) {
  return {
    isolar: 'fase-12-entrada',
    invasao: { npc: 'homem', fala: FALA_CURIOSO_FASE_12, prazo: 2, soNasSalas: DENTRO_PARQUE_FASE_12, entra, rota },
  };
}
// numa sala de trilha, o curioso chega pela borda do lado do corredor
function interdicaoTrilhaFase12(rumo) {
  if (rumo === 'oeste') return interdicaoFase12({ x: 250, y: 98 }, [{ x: 226, y: 98 }]);
  if (rumo === 'leste') return interdicaoFase12({ x: 6, y: 98 }, [{ x: 30, y: 98 }]);
  return interdicaoFase12({ x: 128, y: 190 }, [{ x: 128, y: 166 }]);
}

const DIRECOES_FASE_12 = ['oeste', 'norte', 'leste'];
// as faixas por onde se passa de uma sala para a outra: na horizontal (y0..y1, nas bordas da
// esquerda e da direita) e na vertical (x0..x1, nas bordas de cima e de baixo)
const PASSAGEM_FASE_12 = { y0: 72, y1: 124, x0: 100, x1: 156 };

// ---------- o enigma das caixas coloridas (na sala 3, o campo aberto) ----------
// Uma caixa pequena (a caixa 1), sorteada azul, verde ou vermelha no começo da fase, nunca muda.
// Quatro caixas grandes fecham a passagem para a sala 4: uma azul, uma verde, uma vermelha e
// uma quarta de cor sorteada (diferente da caixa 1), em ordem embaralhada. Cada machadada
// numa caixa grande troca a cor dela: azul -> verde -> vermelho -> azul. Com as quatro da cor
// da caixa 1, elas tremem e se desfazem, uma a uma, e a passagem fica livre. Sem dica nenhuma:
// é um enigma.
const CORES_ENIGMA_FASE_12 = ['azul', 'verde', 'vermelho']; // a ordem das machadadas
const TINTAS_ENIGMA_FASE_12 = {
  azul: { claro: '#88b0f8', base: '#3868d8', esc: '#1c3c90', fundo: '#102460' },
  verde: { claro: '#88d878', base: '#30a040', esc: '#186028', fundo: '#0c3c18' },
  vermelho: { claro: '#f88870', base: '#d03028', esc: '#801810', fundo: '#4c0c08' },
};

const ENIGMA_FASE_12 = (function () {
  const ESPERA = 0.4; // da última machadada até as caixas começarem a tremer
  const TREMOR = 0.8;
  const INTERVALO = 0.25; // entre uma caixa e a seguinte se desfazendo
  const sortear = (lista) => lista[Math.floor(Math.random() * lista.length)];
  let cor1 = 'azul';
  let cores = [];
  let aberto = false;
  let anim = null; // { t, desfeitas }
  let tremor = []; // o balanço de cada caixa logo depois da machadada
  let heroi = null;

  // onde ficam as caixas em cada direção: na horizontal (oeste e leste), uma coluna que fecha a
  // borda da frente; no norte, uma fileira. "caixa": { x, y, w, h } (o pé no chão, sólido)
  function geometria(rumo) {
    if (rumo === 'norte') {
      return {
        caixas: [0, 1, 2, 3].map((i) => ({ x: 88 + i * 20, y: 28, w: 20, h: 16 })),
        moitas: [{ x: 8, y: 28, w: 80, h: 16 }, { x: 168, y: 28, w: 80, h: 16 }],
        caixa1: { x: 64, y: 118 },
      };
    }
    const x = rumo === 'oeste' ? 28 : WORLD_W - 28 - 16;
    return {
      caixas: [0, 1, 2, 3].map((i) => ({ x, y: 70 + i * 16, w: 16, h: 16 })),
      moitas: [{ x, y: 16, w: 16, h: 54 }, { x, y: 134, w: 16, h: 50 }],
      caixa1: { x: 128, y: 60 },
    };
  }

  // a caixa desenhada: tampa em cima, frente embaixo, nas cores dela (w: a largura; o pé fica em
  // y + 16; a caixa sobe 6 px acima da pegada)
  const SPRITES = {};
  function sprite(cor, w, h) {
    const chave = `${cor}-${w}-${h}`;
    if (SPRITES[chave]) return SPRITES[chave];
    const T = TINTAS_ENIGMA_FASE_12[cor];
    const K = PAL.contorno;
    const alto = h + 6;
    const tampa = Math.round(alto * 0.45);
    SPRITES[chave] = makeCanvas(w, alto, (ctx) => {
      rect(ctx, 0, 0, w, alto, K);
      // a tampa: tábuas na horizontal, com o brilho em cima
      rect(ctx, 1, 1, w - 2, tampa - 1, T.base);
      rect(ctx, 1, 1, w - 2, 1, T.claro);
      for (let y = 4; y < tampa; y += 3) rect(ctx, 2, y, w - 4, 1, T.esc);
      // a frente: mais escura, tábuas na vertical e as cantoneiras de metal
      rect(ctx, 1, tampa, w - 2, alto - tampa - 1, T.esc);
      rect(ctx, 1, tampa, w - 2, 1, T.fundo);
      for (let x = 4; x < w - 3; x += 4) rect(ctx, x, tampa + 1, 1, alto - tampa - 2, T.fundo);
      [[1, tampa + 1], [w - 4, tampa + 1], [1, alto - 4], [w - 4, alto - 4]].forEach(([x, y]) => {
        rect(ctx, x, y, 3, 3, '#9aa0b0');
        px(ctx, x + 1, y + 1, '#e0e4ec');
      });
      // a faixa do meio da frente
      rect(ctx, 1, tampa + Math.floor((alto - tampa) / 2), w - 2, 1, T.base);
    });
    return SPRITES[chave];
  }

  // a caixa 1, pequena, num pedestal de pedra
  const PEDESTAL = makeCanvas(16, 8, (ctx) => {
    rect(ctx, 0, 0, 16, 8, PAL.contorno);
    rect(ctx, 1, 1, 14, 6, PAL.pedra);
    rect(ctx, 1, 1, 14, 1, PAL.pedraClara);
    rect(ctx, 1, 5, 14, 2, PAL.pedraEsc);
  });

  const proxima = (cor) => CORES_ENIGMA_FASE_12[(CORES_ENIGMA_FASE_12.indexOf(cor) + 1) % 3];
  const resolvido = () => cores.every((c) => c === cor1);

  function lascas(ps, c, cor, n) {
    const T = TINTAS_ENIGMA_FASE_12[cor];
    for (let i = 0; i < n; i++) {
      emit(ps, {
        x: c.x + rand(0, c.w), y: c.y + rand(-6, c.h - 4),
        vx: rand(-60, 60), vy: rand(-90, -20), ay: 240,
        life: rand(0.3, 0.7), size: Math.random() < 0.3 ? 2 : 1,
        colors: [T.claro, T.base, T.esc], fade: false,
      });
    }
  }

  return {
    iniciar(salvo) {
      anim = null;
      tremor = [0, 0, 0, 0];
      if (salvo && CORES_ENIGMA_FASE_12.includes(salvo.cor1) && Array.isArray(salvo.cores) && salvo.cores.length === 4) {
        cor1 = salvo.cor1;
        cores = salvo.cores.slice();
        aberto = !!salvo.aberto;
        return;
      }
      cor1 = sortear(CORES_ENIGMA_FASE_12);
      const quarta = sortear(CORES_ENIGMA_FASE_12.filter((c) => c !== cor1));
      // as quatro, embaralhadas
      cores = [...CORES_ENIGMA_FASE_12, quarta];
      for (let i = cores.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [cores[i], cores[j]] = [cores[j], cores[i]];
      }
      aberto = false;
    },
    ler: () => ({ cor1, cores: cores.slice(), aberto }),
    get aberto() { return aberto; },
    get cor1() { return cor1; },
    get cores() { return cores.slice(); },

    // os sólidos e as moitas da sala 3 (as caixas, até se desfazerem)
    solidos(rumo) {
      const g = geometria(rumo);
      return [...g.moitas, ...(aberto ? [] : g.caixas), { x: g.caixa1.x - 6, y: g.caixa1.y - 5, w: 12, h: 5 }];
    },
    moitas: (rumo) => geometria(rumo).moitas,

    // a machadada: na caixa grande mais coberta pelo golpe (a caixa 1 não muda)
    alvos(rumo) {
      const g = geometria(rumo);
      const todas = g.caixas.reduce((a, c) => ({
        x: Math.min(a.x, c.x), y: Math.min(a.y, c.y),
        w: Math.max(a.x + a.w, c.x + c.w) - Math.min(a.x, c.x), h: Math.max(a.y + a.h, c.y + c.h) - Math.min(a.y, c.y),
      }));
      return [
        {
          area: { x: todas.x, y: todas.y - 6, w: todas.w, h: todas.h + 6 },
          ativo: () => !aberto && !anim,
          bater: (ps, dir) => {
            const golpe = heroi ? areaDoGolpe(heroi) : null;
            let melhor = -1;
            let maior = 0;
            g.caixas.forEach((c, i) => {
              if (!golpe) return;
              const w = Math.min(golpe.x + golpe.w, c.x + c.w) - Math.max(golpe.x, c.x);
              const h = Math.min(golpe.y + golpe.h, c.y + c.h) - Math.max(golpe.y, c.y - 6);
              if (w > 0 && h > 0 && w * h > maior) { maior = w * h; melhor = i; }
            });
            if (melhor < 0) return;
            cores[melhor] = proxima(cores[melhor]);
            tremor[melhor] = 0.2;
            Som.machadoAcerto();
            lascas(ps, g.caixas[melhor], cores[melhor], 6);
            if (resolvido()) anim = { t: 0, desfeitas: 0 };
          },
        },
        {
          // a caixa 1: a machadada só bate (não muda nada)
          area: { x: g.caixa1.x - 6, y: g.caixa1.y - 16, w: 12, h: 16 },
          ativo: () => true,
          bater: () => Som.machadoAcerto(),
        },
      ];
    },

    // a cada quadro, com o herói na sala 3
    atualizar(dt, ps, c, rumo) {
      heroi = c.heroi;
      tremor = tremor.map((t) => Math.max(0, t - dt));
      if (!anim) return;
      anim.t += dt;
      const g = geometria(rumo);
      const inicio = ESPERA + TREMOR;
      while (anim.desfeitas < 4 && anim.t >= inicio + anim.desfeitas * INTERVALO) {
        const cx = g.caixas[anim.desfeitas];
        lascas(ps, cx, cores[anim.desfeitas], 26);
        for (let i = 0; i < 10; i++) {
          emit(ps, {
            x: cx.x + cx.w / 2 + rand(-6, 6), y: cx.y + rand(0, cx.h),
            vx: rand(-20, 20), vy: rand(-30, -8), drag: 2, life: rand(0.4, 0.8), size: 2,
            colors: ['#d8d0c4', '#b8b0a4', '#8c8478'],
          });
        }
        Som.caixaQuebra();
        anim.desfeitas += 1;
      }
      if (anim.desfeitas >= 4 && anim.t >= inicio + 4 * INTERVALO + 0.3) {
        anim = null;
        aberto = true;
        Som.conquista();
        c.refazerSolidos();
      }
    },

    // as caixas, na ordem de profundidade
    camadas(ctx, rumo) {
      const g = geometria(rumo);
      const t = performance.now() / 1000;
      const lista = [];
      // a caixa 1 no pedestal
      lista.push({
        y: g.caixa1.y,
        draw: () => {
          ctx.drawImage(PEDESTAL, g.caixa1.x - 8, g.caixa1.y - 8);
          ctx.drawImage(sprite(cor1, 12, 6), g.caixa1.x - 6, g.caixa1.y - 19);
        },
      });
      if (aberto) return lista;
      const tremendo = anim && anim.t >= ESPERA;
      g.caixas.forEach((c, i) => {
        if (anim && i < anim.desfeitas) return;
        let dx = tremor[i] > 0 ? (Math.floor(tremor[i] * 40) % 2 ? 1 : -1) : 0;
        if (tremendo) dx = Math.floor(t * 30 + i) % 2 ? 1 : -1;
        lista.push({
          y: c.y + c.h,
          draw: () => {
            const s = sprite(cores[i], c.w, c.h);
            ctx.drawImage(s, c.x + dx, c.y + c.h - s.height);
          },
        });
      });
      return lista;
    },
  };
}());

// ---------- o sistema de resfriamento (na sala 5, a última da direção sorteada) ----------
// No meio da sala, o equipamento de resfriamento da floresta; ao lado, a placa com a
// temperatura (de 15º a 45º), que começa em 39º. Água no equipamento, sem parar por mais de
// 1 segundo e meio, baixa 3º (e, continuando, mais 3º a cada 1 s e meio); cada machadada nele
// sobe 1º. A temperatura certa é 28º (o guarda conta). Sem dica de como: o herói descobre.
const RESFRIAMENTO_FASE_12 = (function () {
  const INICIAL = 39;
  const MIN = 15;
  const MAX = 45;
  const CERTA = 28;
  const JATO_S = 1.5; // segundos de água, sem parar, para baixar 3º
  const MAQUINA = { x: 104, y: 76, w: 48, h: 30 }; // o corpo do equipamento (o pé em y + h)
  const PLACA = { x: 172, y: 104 }; // o pé do poste da placa
  let temperatura = INICIAL;
  let molhado = 0; // segundos de água seguidos no equipamento
  let tremor = 0;
  let pisca = 0; // o visor pisca quando a temperatura muda
  let heroi = null;

  // o jato do herói está batendo no equipamento? (água; reto: o primeiro ponto do caminho
  // dentro dele; alto: onde o arco cai)
  function batendo(c) {
    const h = c.heroi;
    if (!h || !h.spraying || !c.equip || c.equip.agente !== 'agua') return false;
    const cfg = configDoJato(c.equip);
    const o = getBocal(h);
    const d = DIRS[h.dir];
    const alvo = { x: MAQUINA.x - 3, y: MAQUINA.y - 3, w: MAQUINA.w + 6, h: MAQUINA.h + 6 };
    if (cfg.arco) {
      for (let s = cfg.zonaInicio; s <= cfg.alcance; s += 2) {
        if (pointInRect(o.x + d.x * s, o.y + d.y * s, alvo)) return true;
      }
      return false;
    }
    for (let s = 0; s <= cfg.alcance; s += 2) {
      if (pointInRect(o.x + d.x * s, o.y + d.y * s + (d.x ? 4 : 0), alvo)) return true;
    }
    return false;
  }

  function vapor(ps, n) {
    for (let i = 0; i < n; i++) {
      emit(ps, {
        x: MAQUINA.x + rand(4, MAQUINA.w - 4), y: MAQUINA.y + rand(0, 10),
        vx: rand(-12, 12), vy: rand(-40, -18), drag: 1.5, life: rand(0.5, 1), size: 2,
        colors: ['#f8f8f8', '#d8e0e8', '#b8c4d0'],
      });
    }
  }

  // ---------- o desenho ----------
  const K = PAL.contorno;
  const CORPO = makeCanvas(MAQUINA.w, MAQUINA.h + 14, (ctx) => {
    const w = MAQUINA.w;
    const h = MAQUINA.h + 14;
    // o gabinete de metal: tampo claro, frente mais escura
    rect(ctx, 0, 0, w, h, K);
    rect(ctx, 1, 1, w - 2, 16, '#9aa8b8');
    rect(ctx, 1, 1, w - 2, 1, '#d0d8e4');
    rect(ctx, 1, 17, w - 2, h - 18, '#5c6878');
    rect(ctx, 1, 17, w - 2, 1, '#3c4450');
    // as aletas de ventilação da frente
    for (let y = 21; y < h - 6; y += 3) rect(ctx, 6, y, w - 12, 1, '#3c4450');
    // a faixa zebrada de advertência no pé
    for (let x = 1; x < w - 1; x++) rect(ctx, x, h - 4, 1, 3, Math.floor((x + 1) / 3) % 2 ? '#f8d030' : '#201c20');
    // os dois canos que descem para o chão, dos lados
    [[-1, 1], [w - 3, 1]].forEach(([x]) => {
      rect(ctx, x, 6, 3, h - 10, K);
      rect(ctx, x + 1, 7, 1, h - 12, '#c8d0d8');
    });
    // a luzinha de funcionamento
    rect(ctx, w - 9, 20, 4, 3, K);
    rect(ctx, w - 8, 21, 2, 1, '#58e870');
  });

  // as duas ventoinhas no tampo, girando
  function ventoinha(ctx, cx, cy, t) {
    fillEllipse(ctx, cx, cy, 8, 5, K);
    fillEllipse(ctx, cx, cy, 7, 4, '#2c3440');
    const a0 = t * 9;
    for (let p = 0; p < 3; p++) {
      const a = a0 + (p * Math.PI * 2) / 3;
      for (let r = 1; r <= 6; r++) px(ctx, Math.round(cx + Math.cos(a) * r), Math.round(cy + Math.sin(a) * r * 0.55), '#b8c4d0');
    }
    px(ctx, cx, cy, '#e0e4ec');
    // a grade por cima
    for (let x = cx - 6; x <= cx + 6; x += 3) px(ctx, x, cy - 3, '#5c6878');
  }

  function desenharMaquina(ctx) {
    const dx = tremor > 0 ? (Math.floor(tremor * 40) % 2 ? 1 : -1) : 0;
    const x = MAQUINA.x + dx;
    const y = MAQUINA.y - 14;
    ctx.drawImage(CORPO, x, y);
    const t = performance.now() / 1000;
    ventoinha(ctx, x + 13, y + 8, t);
    ventoinha(ctx, x + MAQUINA.w - 14, y + 8, t + 0.4);
  }

  function desenharPlaca(ctx) {
    const { x, y } = PLACA;
    // o poste e o visor
    rect(ctx, x - 2, y - 26, 4, 26, K);
    rect(ctx, x - 1, y - 26, 2, 25, '#8c96a4');
    rect(ctx, x - 16, y - 46, 32, 22, K);
    rect(ctx, x - 15, y - 45, 30, 20, '#3c4450');
    rect(ctx, x - 15, y - 45, 30, 1, '#6c7684');
    rect(ctx, x - 13, y - 38, 26, 11, '#101814');
    FONTE.escrever(ctx, 'TEMP', x - FONTE.medir('TEMP') / 2, y - 47, '#d8e0e8', { sombra: null });
    const visivel = pisca <= 0 || Math.floor(pisca * 10) % 2 === 0;
    if (visivel) {
      const txt = `${temperatura}º`;
      FONTE.escrever(ctx, txt, x - Math.floor(FONTE.medir(txt) / 2), y - 39, '#f8b830', { sombra: null });
    }
  }

  return {
    MAQUINA,
    CERTA,
    iniciar(salvo) {
      temperatura = salvo && Number.isFinite(salvo.temperatura) ? salvo.temperatura : INICIAL;
      molhado = 0;
      tremor = 0;
      pisca = 0;
    },
    ler: () => ({ temperatura }),
    get temperatura() { return temperatura; },
    get regulado() { return temperatura === CERTA; },

    solidos: () => [
      { x: MAQUINA.x, y: MAQUINA.y, w: MAQUINA.w, h: MAQUINA.h },
      { x: PLACA.x - 3, y: PLACA.y - 4, w: 6, h: 4 },
    ],
    // cada machadada no equipamento sobe 1º
    alvos: () => [{
      area: { x: MAQUINA.x, y: MAQUINA.y - 14, w: MAQUINA.w, h: MAQUINA.h + 14 },
      bater: (ps, dir) => {
        tremor = 0.22;
        Som.machadoAcerto();
        for (let i = 0; i < 10; i++) {
          emit(ps, {
            x: heroi ? heroi.x + heroi.w / 2 + dir.x * 14 : MAQUINA.x + MAQUINA.w / 2,
            y: heroi ? heroi.y - 6 + dir.y * 12 : MAQUINA.y,
            vx: rand(-50, 50), vy: rand(-60, -10), ay: 220, life: rand(0.2, 0.4),
            colors: ['#f8f8f8', '#fff8d0', '#f8d030'], fade: false,
          });
        }
        if (temperatura < MAX) {
          temperatura += 1;
          pisca = 0.5;
        }
      },
    }],
    atualizar(dt, ps, c) {
      heroi = c.heroi;
      tremor = Math.max(0, tremor - dt);
      pisca = Math.max(0, pisca - dt);
      if (batendo(c)) {
        molhado += dt;
        if (Math.random() < dt * 12) vapor(ps, 1);
        if (molhado >= JATO_S) {
          molhado = 0;
          vapor(ps, 14);
          Som.tom({ freq: 700, freqFinal: 180, dur: 0.35, tipo: 'triangle', volume: 0.05 });
          temperatura = Math.max(MIN, temperatura - 3);
          pisca = 0.5;
        }
      } else molhado = 0;
    },
    camadas: (ctx) => [
      { y: MAQUINA.y + MAQUINA.h, draw: () => desenharMaquina(ctx) },
      { y: PLACA.y, draw: () => desenharPlaca(ctx) },
    ],
  };
}());

// A equipe de apoio (193, pelo rádio), como na fase 11: os três soldados esperam na calçada, à
// esquerda do portão, e o herói manda cada um para uma direção (Oeste, Norte ou Leste). Cada
// soldado percorre as salas da trilha dele em sequência (a 1, a 2 e, se a direção foi a
// sorteada, o campo aberto e a sala 4), apagando o fogo de uma antes de seguir para a outra.
// Com o portão ainda trancado, quem foi despachado espera diante dele. Ver equipe-apoio.js.
const EQUIPE_FASE_12 = criarEquipeApoio({
  soldados: [
    { id: 'fox', nome: 'Fox', posto: { x: 68, y: 104 } },
    { id: 'charlie', nome: 'Charlie', posto: { x: 50, y: 104 } },
    { id: 'omega', nome: 'Ômega', posto: { x: 86, y: 104 } },
  ],
  rua: 'fase-12-entrada',
  rotaRua: [{ x: 128, y: 98 }, { x: 128, y: 84 }], // até o vão do portão
  podeEntrar: () => Fase.portaAberta('fase-12-entrada', 0),
  jatoLongo: true, // os focos dos recantos só saem com o jato longo
  corredor: {
    mapa: 'fase-12-corredor',
    entrada: { x: 128, y: 188 },
    // do portão até a borda da trilha, contornando o chafariz por baixo
    rota(direcao) {
      const base = [{ x: 128, y: 150 }, { x: 128, y: 122 }];
      if (direcao === 1) return [...base, { x: 90, y: 122 }, { x: 60, y: 98 }, { x: 2, y: 98 }];
      if (direcao === 3) return [...base, { x: 166, y: 122 }, { x: 196, y: 98 }, { x: 254, y: 98 }];
      return [...base, { x: 151, y: 118 }, { x: 151, y: 88 }, { x: 128, y: 66 }, { x: 128, y: 2 }];
    },
  },
  salas: DIRECOES_FASE_12.map((rumo, i) => ({
    numero: i + 1,
    rotulo: { oeste: 'Oeste', norte: 'Norte', leste: 'Leste' }[rumo],
    mapa: `fase-12-${rumo}-1`,
    // as salas da trilha, na ordem; a borda de entrada é a do lado do corredor
    trechos() {
      const ns = [1, 2, ...(OCORRENCIA_FASE_12.extra === rumo ? [3, ...(ENIGMA_FASE_12.aberto ? [4] : [])] : [])];
      const pontas = {
        oeste: { entrada: { x: 252, y: 98 }, dentro: { x: 226, y: 98 }, saida: { x: 4, y: 98 } },
        leste: { entrada: { x: 4, y: 98 }, dentro: { x: 30, y: 98 }, saida: { x: 252, y: 98 } },
        norte: { entrada: { x: 128, y: 190 }, dentro: { x: 128, y: 166 }, saida: { x: 128, y: 6 } },
      }[rumo];
      return ns.map((n) => ({ mapa: `fase-12-${rumo}-${n}`, ...pontas }));
    },
  })),
  falas: FALAS_FASE_12,
});

// O andamento da ocorrência: a direção sorteada para as salas 3 e 4, a conversa com o guarda e
// a equipe de apoio
const OCORRENCIA_FASE_12 = (function () {
  // as salas com fogo desta partida: a 1 e a 2 de cada direção e a 4 da direção sorteada
  const salasComFogo = () => [
    ...DIRECOES_FASE_12.flatMap((d) => [`fase-12-${d}-1`, `fase-12-${d}-2`]),
    `fase-12-${extra}-4`,
  ];
  const semFogo = () => Fase.focosApagados(salasComFogo());
  let extra = 'oeste';
  let orientado = false;
  return {
    iniciar(salvo) {
      extra = salvo && DIRECOES_FASE_12.includes(salvo.extra)
        ? salvo.extra
        : DIRECOES_FASE_12[Math.floor(Math.random() * DIRECOES_FASE_12.length)];
      orientado = !!(salvo && salvo.orientado);
      ENIGMA_FASE_12.iniciar(salvo && salvo.enigma);
      RESFRIAMENTO_FASE_12.iniciar(salvo && salvo.resfriamento);
      EQUIPE_FASE_12.iniciar(salvo && salvo.equipe);
    },
    ler: () => ({
      extra, orientado, equipe: EQUIPE_FASE_12.ler(), enigma: ENIGMA_FASE_12.ler(), resfriamento: RESFRIAMENTO_FASE_12.ler(),
    }),
    get extra() { return extra; },
    // para testar: força a direção sorteada
    sortear(d) { extra = d; },
    get falaGuarda() {
      if (!orientado) return FALAS_FASE_12.guarda;
      const fogo = !semFogo();
      const frio = !RESFRIAMENTO_FASE_12.regulado;
      if (fogo && frio) return [FALAS_FASE_12.faltaTudo, FALAS_FASE_12.guardaDepois];
      if (fogo) return [FALAS_FASE_12.faltaFogo, FALAS_FASE_12.guardaDepois];
      return FALAS_FASE_12.faltaResfriamento;
    },
    // sem foco aceso no parque e o resfriamento em 28º: o guarda agradece e é MISSÃO CONCLUÍDA
    // (já na primeira conversa, se tudo estiver feito)
    get encerraGuarda() {
      return semFogo() && RESFRIAMENTO_FASE_12.regulado ? FALAS_FASE_12.obrigado : null;
    },
    orientar() { orientado = true; },
    // o 193, no rádio: uma vez só, de qualquer lugar da fase
    get apoioRadio() {
      if (EQUIPE_FASE_12.chamada()) return null;
      return { id: 'bombeiro', fala: FALAS_FASE_12.apoio, aoAtender: () => EQUIPE_FASE_12.chamar() };
    },
  };
}());

// o que vale em todos os mapas da fase
const PARQUE_FASE_12 = {
  tileset: {},
  grade: Array.from({ length: WORLD_ROWS }, () => '.'.repeat(WORLD_COLS)),
  sorteio: OCORRENCIA_FASE_12,
  apoio: EQUIPE_FASE_12,
  enderecoRede: ENDERECO_FASE_12,
  npcs: [],
};

// ---------- a entrada ----------
const FASE_12_ENTRADA = (function () {
  const OC = OCORRENCIA_FASE_12;
  const K = PAL.contorno;
  const BASE = 80; // o pé do muro
  const PORTAO = { x: 112, w: 32 };
  const pePoste = { x: 42, y: 114 }; // caído para a esquerda, escorado no gradil
  // os pilares de pedra do muro; os dois do portão, mais altos, com os globos de luz
  const PILARES = [0, 40, 80, 168, 208, 248];
  const PILARES_PORTAO = [PORTAO.x - 8, PORTAO.x + PORTAO.w];

  function pintarPilar(ctx, x, topo, w = 8) {
    rect(ctx, x - 1, topo, w + 2, BASE - topo, K);
    for (let y = topo + 1; y < BASE; y++) {
      for (let xx = x; xx < x + w; xx++) {
        const junta = (y - topo) % 6 === 5 || (xx - x + (Math.floor((y - topo) / 6) % 2) * 4) % 8 === 7;
        let cor = hash2(xx * 3, y * 7) > 0.8 ? '#b8ac98' : '#a49884';
        if (junta) cor = '#6c6252';
        if (xx === x) cor = '#c8bca8';
        px(ctx, xx, y, cor);
      }
    }
    // o capitel
    rect(ctx, x - 2, topo - 3, w + 4, 4, K);
    rect(ctx, x - 1, topo - 2, w + 2, 2, '#c8bca8');
  }

  function pintarFundo(ctx) {
    // lá atrás, a mata do parque, com o céu tomado de fumaça alaranjada
    for (let y = 0; y < 40; y++) {
      const t = y / 40;
      rect(ctx, 0, y, WORLD_W, 1, t < 0.3 ? '#c86c3c' : t < 0.6 ? '#a85434' : '#7c4430');
    }
    pintarMataFechada(ctx, (x, y) => y < 34 && (y > 10 + Math.round(4 * Math.sin(x * 0.11)) + Math.round(hash2(x >> 3, 1) * 4)), 5);
    // o clarão do fogo entre as árvores e as colunas de fumaça
    [[40, 14], [150, 10], [220, 16]].forEach(([cx, cy]) => {
      fillEllipse(ctx, cx, cy + 10, 16, 5, 'rgba(248,140,40,0.25)');
      for (let i = 0; i < 6; i++) fillEllipse(ctx, cx + i * 2, cy - i * 3, 7 - i, 3, i % 2 ? 'rgba(90,80,80,0.45)' : 'rgba(120,110,104,0.4)');
    });
    // o gramado seco do lado de dentro, entre a mata e o muro
    pintarCapimSeco(ctx, 0, 34, WORLD_W, BASE - 34);
    rect(ctx, 0, 34, WORLD_W, 1, '#1c1a10');

    // o muro: a mureta de pedra e o gradil de ferro entre os pilares
    for (let x = 0; x < WORLD_W; x++) {
      if (x >= PORTAO.x - 8 && x < PORTAO.x + PORTAO.w + 8) continue;
      // o gradil: as barras com ponta de lança, a cada 4 px
      if (x % 4 === 2) {
        rect(ctx, x - 1, 46, 3, 22, K);
        px(ctx, x, 47, FERRO.ponta);
        rect(ctx, x, 48, 1, 19, FERRO.claro);
        px(ctx, x, 45, K);
      }
      px(ctx, x, 52, K);
      px(ctx, x, 53, FERRO.base);
      px(ctx, x, 54, K);
      // a mureta
      for (let y = 66; y < BASE; y++) {
        const junta = (y - 66) % 5 === 4 || (x + (Math.floor((y - 66) / 5) % 2) * 6) % 12 === 11;
        let cor = hash2(x * 5, y * 3) > 0.85 ? '#b8ac98' : '#a49884';
        if (junta) cor = '#6c6252';
        if (y === 66) cor = '#c8bca8';
        px(ctx, x, y, cor);
      }
      px(ctx, x, 65, K);
    }
    rect(ctx, 0, BASE, WORLD_W, 2, PAL.sombra);
    PILARES.forEach((x) => pintarPilar(ctx, x - 4, 40));
    // os pilares do portão, mais altos, e os globos de luz em cima
    PILARES_PORTAO.forEach((x) => {
      pintarPilar(ctx, x, 30);
      rect(ctx, x + 2, 22, 4, 6, K);
      rect(ctx, x + 3, 23, 2, 4, '#fff0b8');
      px(ctx, x + 3, 23, '#ffffff');
    });
    // a soleira do portão
    rect(ctx, PORTAO.x, BASE - 1, PORTAO.w, 1, '#3c4450');

    // a placa "PARQUE FLORESTAL", de madeira, presa nos pilares do portão
    const linhas = ['PARQUE', 'FLORESTAL'];
    const w = Math.max(...linhas.map((l) => FONTE.medir(l))) + 12;
    const h = linhas.length * 9 + 5;
    const x = Math.floor(128 - w / 2);
    const y = 2;
    rect(ctx, x - 1, y - 1, w + 2, h + 2, K);
    for (let yy = y; yy < y + h; yy++) {
      rect(ctx, x, yy, w, 1, (yy - y) % 5 === 4 ? '#5a3a1c' : (yy - y) % 5 === 0 ? '#a8784a' : '#8c5c34');
    }
    [x + 2, x + w - 4].forEach((cx) => [y + 2, y + h - 4].forEach((cy) => px(ctx, cx, cy, '#d8c8a0')));
    linhas.forEach((l, i) => FONTE.escrever(ctx, l, Math.floor(128 - FONTE.medir(l) / 2), y + 1 + i * 9, '#f8ecc8', { sombra: '#3c2410' }));
    // as correntes da placa até os pilares
    [[x + 6, PILARES_PORTAO[0] + 4], [x + w - 6, PILARES_PORTAO[1] + 4]].forEach(([de, ate]) => {
      for (let yy = y + h; yy < 22; yy++) px(ctx, de + Math.round(((ate - de) * (yy - y - h)) / (22 - y - h)), yy, yy % 2 ? '#5c6676' : '#98a2b0');
    });

    // a calçada, os estragos da queda do poste e a rua (os tiles vêm da grade)
    pintarSombraPosteCaido(ctx, pePoste.x, pePoste.y);
    pintarCalcadaQuebrada(ctx, pePoste.x, pePoste.y);
    pintarBueiro(ctx, 200, 136);
    pintarFolhasCaidas(ctx, [[20, 92], [58, 100], [150, 96], [186, 108], [240, 90], [110, 104], [76, 150], [170, 160]]);
  }

  return {
    nome: 'fase-12-entrada',
    tempoLimite: { segundos: 480, fala: FALAS_FASE_12.demorou },
    ...PARQUE_FASE_12,
    local: ENDERECO_FASE_12,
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
    // a mata, o gramado e o muro: o herói fica do lado de cá
    solidos: [{ x: 0, y: 0, w: WORLD_W, h: BASE }],
    props: [
      { tipo: 'posteCaido', x: pePoste.x, y: pePoste.y },
      { tipo: 'hidrante', x: 232, y: 106 },
      { tipo: 'lixeira', x: 208, y: 104 },
      { tipo: 'arbusto', x: 14, y: 108 },
    ],
    // o guarda do parque, ao lado do portão
    get npcs() {
      return [{
        tipo: 'guardaParque', x: 176, y: 100,
        get fala() { return OC.falaGuarda; },
        get encerra() { return OC.encerraGuarda; },
        aoFalar: () => OC.orientar(),
      }];
    },
    // o portão de ferro, preso com corrente e cadeado (x: meio dele; y: o pé do muro)
    portas: [{ x: PORTAO.x + PORTAO.w / 2, y: BASE, cor: 'portaoParque' }],
    // cones da interdição em volta do portão, na ordem do traçado da fita (o lado do muro fica aberto)
    cones: [
      { x: PORTAO.x - 14, y: BASE + 6 },
      { x: PORTAO.x - 14, y: BASE + 28 },
      { x: PORTAO.x + PORTAO.w + 14, y: BASE + 28 },
      { x: PORTAO.x + PORTAO.w + 14, y: BASE + 6 },
    ],
    // com o cadeado estourado, empurrando para cima no vão o herói entra no parque
    passagens: [
      {
        area: { x: PORTAO.x + 4, y: BASE - 2, w: PORTAO.w - 8, h: 8 },
        dir: 'up',
        porta: 0,
        destino: { mapa: 'fase-12-corredor', x: 123, y: 160, dir: 'up' },
      },
    ],
    // o poste caído encosta no gradil, à esquerda do portão: com a energia ligada, o muro dali
    // até o portão (inclusive) dá choque, sem aviso nenhum
    get eletrificados() {
      return ENERGIA_PORTAO_FASE_12
        ? [{ x: 56, y: 24, w: PORTAO.x + PORTAO.w + 10 - 56, h: BASE - 24 + 2 }]
        : undefined;
    },
    focos: [],
    spawn: { x: 123, y: 180 },
    pintarFundo,
  };
}());

// ---------- o corredor: o jardim do chafariz ----------
const FASE_12_CORREDOR = (function () {
  const P = PASSAGEM_FASE_12;
  const K = PAL.contorno;
  const MURO = 176; // o muro do parque, embaixo (visto de dentro)
  const PORTAO = { x: 112, w: 32 };
  const PRACA = { x: 128, y: 98, r: 38 };
  // os quatro jardins dos cantos (fechados pela sebe)
  const JARDINS = [
    { x: 0, y: 0, w: P.x0, h: P.y0 },
    { x: P.x1, y: 0, w: WORLD_W - P.x1, h: P.y0 },
    { x: 0, y: P.y1, w: P.x0, h: MURO - P.y1 },
    { x: P.x1, y: P.y1, w: WORLD_W - P.x1, h: MURO - P.y1 },
  ];
  const naPraca = (x, y) => Math.hypot(x - PRACA.x, (y - PRACA.y) * 1.15) < PRACA.r;
  const noCalcamento = (x, y) => y < MURO && (naPraca(x, y)
    || (y >= P.y0 + 8 && y < P.y1 - 8) || (x >= P.x0 + 8 && x < P.x1 - 8));

  function pintarSebe(ctx, j) {
    // a sebe baixa em volta do jardim, nos lados que dão para o calçamento
    const lados = [];
    if (j.y > 0) lados.push({ x: j.x, y: j.y, w: j.w, h: 6 });
    if (j.y + j.h < MURO) lados.push({ x: j.x, y: j.y + j.h - 6, w: j.w, h: 6 });
    if (j.x > 0) lados.push({ x: j.x, y: j.y, w: 6, h: j.h });
    if (j.x + j.w < WORLD_W) lados.push({ x: j.x + j.w - 6, y: j.y, w: 6, h: j.h });
    lados.forEach((l) => {
      for (let y = l.y; y < l.y + l.h; y++) {
        for (let x = l.x; x < l.x + l.w; x++) {
          const n = valueNoise(x * 0.5, y * 0.5);
          px(ctx, x, y, n > 0.65 ? PAL.gramaClara : n > 0.35 ? '#3c9434' : PAL.gramaEsc);
        }
      }
    });
    lados.forEach((l) => {
      rect(ctx, l.x, l.y + l.h, l.w, 1, PAL.sombra);
      rect(ctx, l.x, l.y + l.h - 1, l.w, 1, '#1f5e2a');
    });
  }

  function pintarCanteiroFlores(ctx, cx, cy, rx, ry, semente) {
    fillEllipse(ctx, cx, cy, rx + 1, ry + 1, '#5a341c');
    fillEllipse(ctx, cx, cy, rx, ry, PAL.terra);
    for (let i = 0; i < rx * ry * 0.5; i++) {
      const x = cx + Math.round((hash2(i, semente) - 0.5) * rx * 1.7);
      const y = cy + Math.round((hash2(semente, i) - 0.5) * ry * 1.7);
      px(ctx, x, y + 1, PAL.gramaEsc);
      px(ctx, x, y, PAL.flores[i % PAL.flores.length]);
    }
  }

  function pintarFundo(ctx) {
    // o gramado verdinho (os tiles 'g' da grade) e o calçamento de pedras em cruz
    pintarCalcamento(ctx, noCalcamento);
    // a beirada de pedra da praça
    for (let a = 0; a < 360; a += 2) {
      const x = Math.round(PRACA.x + Math.cos((a * Math.PI) / 180) * PRACA.r);
      const y = Math.round(PRACA.y + (Math.sin((a * Math.PI) / 180) * PRACA.r) / 1.15);
      if (!noCalcamento(x + Math.sign(x - PRACA.x) * 3, y)) px(ctx, x, y, '#8c8070');
    }
    // os canteiros de flores dos jardins
    pintarCanteiroFlores(ctx, 50, 40, 18, 8, 1);
    pintarCanteiroFlores(ctx, 206, 40, 18, 8, 2);
    pintarCanteiroFlores(ctx, 52, 150, 16, 7, 3);
    pintarCanteiroFlores(ctx, 204, 150, 16, 7, 4);
    JARDINS.forEach((j) => pintarSebe(ctx, j));

    // o muro do parque, visto de dentro, com o portão aberto
    for (let y = MURO; y < WORLD_H; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        if (x >= PORTAO.x && x < PORTAO.x + PORTAO.w) continue;
        const junta = (y - MURO) % 5 === 4 || (x + (Math.floor((y - MURO) / 5) % 2) * 6) % 12 === 11;
        let cor = hash2(x * 5, y * 3) > 0.85 ? '#b8ac98' : '#a49884';
        if (junta) cor = '#6c6252';
        if (y === MURO) cor = '#c8bca8';
        px(ctx, x, y, cor);
      }
    }
    rect(ctx, 0, MURO - 1, PORTAO.x, 1, K);
    rect(ctx, PORTAO.x + PORTAO.w, MURO - 1, WORLD_W, 1, K);
    // as folhas do portão, abertas para dentro, encostadas nos pilares
    [PORTAO.x - 1, PORTAO.x + PORTAO.w - 4].forEach((x) => {
      rect(ctx, x, MURO - 14, 5, 16, K);
      for (let y = MURO - 13; y < MURO + 1; y++) px(ctx, x + 2, y, y % 3 ? FERRO.claro : FERRO.base);
      px(ctx, x + 2, MURO - 14, FERRO.ponta);
    });
    // a claridade da rua, pelo vão do portão
    fillEllipse(ctx, 128, WORLD_H - 2, 18, 8, 'rgba(255,240,200,0.16)');
    // umas folhas e pétalas no calçamento
    pintarFolhasCaidas(ctx, [[86, 84], [170, 112], [120, 40], [140, 160], [60, 100], [200, 88]]);
  }

  return {
    nome: 'fase-12-corredor',
    ...interdicaoFase12({ x: 128, y: 190 }, [{ x: 128, y: 160 }]),
    ...PARQUE_FASE_12,
    grade: Array.from({ length: WORLD_ROWS }, () => 'g'.repeat(WORLD_COLS)),
    tileset: TILESET_URBANO,
    solidos: [
      ...JARDINS,
      { x: 0, y: MURO, w: PORTAO.x, h: WORLD_H - MURO },
      { x: PORTAO.x + PORTAO.w, y: MURO, w: WORLD_W - PORTAO.x - PORTAO.w, h: WORLD_H - MURO },
    ],
    props: [
      { tipo: 'chafariz', x: PRACA.x, y: PRACA.y + 14 },
      // as árvores floridas e as comuns, dentro dos jardins
      { tipo: 'arvoreFlorida', x: 20, y: 30 },
      { tipo: 'arvore', x: 84, y: 22 },
      { tipo: 'arvoreFlorida', x: 172, y: 22 },
      { tipo: 'arvore', x: 236, y: 30 },
      { tipo: 'arvore', x: 20, y: 168 },
      { tipo: 'arvoreFlorida', x: 84, y: 170 },
      { tipo: 'arvoreFlorida', x: 172, y: 170 },
      { tipo: 'arvore', x: 236, y: 168 },
      { tipo: 'arbusto', x: 54, y: 64 },
      { tipo: 'arbusto', x: 202, y: 64 },
      // bancos e lampiões na beira do calçamento
      { tipo: 'banco', x: 30, y: 70 },
      { tipo: 'banco', x: 226, y: 70 },
      { tipo: 'lampiao', x: 92, y: 68 },
      { tipo: 'lampiao', x: 164, y: 68 },
      { tipo: 'lampiao', x: 92, y: 140 },
      { tipo: 'lampiao', x: 164, y: 140 },
      { tipo: 'lixeira', x: 92, y: 158 },
    ],
    get vizinhos() {
      return { left: 'fase-12-oeste-1', up: 'fase-12-norte-1', right: 'fase-12-leste-1' };
    },
    // pelo vão do portão, de volta à rua
    passagens: [
      {
        area: { x: PORTAO.x, y: WORLD_H - 12, w: PORTAO.w, h: 12 },
        dir: 'down',
        destino: { mapa: 'fase-12-entrada', x: 123, y: 84, dir: 'down' },
      },
    ],
    focos: [],
    spawn: { x: 123, y: 160 },
    pintarFundo,
  };
}());

// ---------- as salas de mata ----------
// Cada sala é desenhada "virada para o oeste" (eixo h: chega-se pela direita e segue-se pela
// esquerda) ou "virada para o norte" (eixo v: chega-se por baixo e segue-se por cima). As do
// leste são as do oeste espelhadas.

const RUMOS_FASE_12 = {
  oeste: { eixo: 'h', frente: 'left', volta: 'right', espelho: false },
  leste: { eixo: 'h', frente: 'right', volta: 'left', espelho: true },
  norte: { eixo: 'v', frente: 'up', volta: 'down', espelho: false },
};

const nomeSalaFase12 = (rumo, n) => `fase-12-${rumo}-${n}`;

// a sala seguinte, na direção da trilha (null: a trilha acaba aqui)
function salaAdianteFase12(rumo, n) {
  if (n === 1 || n === 3) return nomeSalaFase12(rumo, n + 1);
  if (n === 2 && OCORRENCIA_FASE_12.extra === rumo) return nomeSalaFase12(rumo, 3);
  if (n === 4 && OCORRENCIA_FASE_12.extra === rumo) return nomeSalaFase12(rumo, 5);
  return null;
}

// Como as salas de mata são montadas (eixo h: oeste e leste; eixo v: norte):
//
// - O JATO ALTO se usa na vertical: as duas árvores em chamas ficam no alto da sala (pé em
//   y 50 a 52), e debaixo de cada uma fica uma faixa livre, sem foco nem objeto, de onde o
//   herói mira para cima (o bico fica ~10 px à direita dele; o arco acerta a 4-6 casas: o
//   herói fica entre 44 e 80 px abaixo do pé da árvore, de x - 21 a x + 1).
// - O JATO LONGO fica num recanto num canto de baixo ("nicho": esq ou dir): por cima, um
//   paredão de mata; do lado da sala, uma fileira de pedras baixas; dentro, duas árvores
//   frondosas e os dois focos lá no fundo. O herói mira de lado, por cima das pedras: o jato
//   normal não chega, e o alto bate nas copas.
// - Os demais focos ficam no capim (jato normal), fora das faixas do jato alto.

// o foco na copa de uma árvore (só o jato alto)
const copaFase12 = (x, y) => ({ x, y: y + 1, classe: 'A', alto: true, elevacao: 24, tamanho: 0.8 });

// o recanto do jato longo, de cada lado (o bico mirando para a direita sai mais à frente que
// mirando para a esquerda: por isso os focos do recanto da direita ficam mais no fundo)
const NICHOS_FASE_12 = {
  esq: {
    x0: 12, x1: 96,
    pedras: { x: 88, y: 138, w: 8, h: 52 },
    arvores: [{ tipo: 'arvoreGrande', x: 19, y: 182 }],
    focos: [{ x: 32, y: 184, classe: 'A' }, { x: 24, y: 187, classe: 'A' }],
  },
  dir: {
    x0: 160, x1: 244,
    pedras: { x: 160, y: 138, w: 8, h: 52 },
    arvores: [{ tipo: 'arvoreGrande', x: 240, y: 182 }],
    focos: [{ x: 228, y: 184, classe: 'A' }, { x: 236, y: 187, classe: 'A' }],
  },
};
const NICHO_TOPO_FASE_12 = 128; // o pé do paredão de mata que fecha o recanto por cima

// cada sala: o lado do recanto, as árvores em chamas (no alto), as outras árvores e os focos
// do capim (já na posição final)
const SALAS_FASE_12 = {
  oeste: {
    1: {
      nicho: 'esq',
      copas: [{ tipo: 'arvoreSeca', x: 64, y: 50 }, { tipo: 'arvore', x: 176, y: 50 }],
      arvores: [{ tipo: 'pinheiroSeco', x: 24, y: 46 }, { tipo: 'pinheiro', x: 226, y: 46 }, { tipo: 'arvoreSeca', x: 120, y: 44 }],
      chao: [[112, 76], [212, 92], [130, 150], [196, 164], [232, 140]],
    },
    2: {
      nicho: 'esq',
      copas: [{ tipo: 'arvoreSeca', x: 90, y: 52 }, { tipo: 'arvoreSeca', x: 200, y: 50 }],
      arvores: [{ tipo: 'pinheiro', x: 30, y: 46 }, { tipo: 'pinheiroSeco', x: 146, y: 44 }],
      chao: [[40, 96], [150, 84], [230, 112], [120, 150], [200, 152]],
    },
    4: {
      nicho: 'esq',
      copas: [{ tipo: 'arvore', x: 70, y: 50 }, { tipo: 'arvoreSeca', x: 180, y: 52 }],
      arvores: [{ tipo: 'pinheiro', x: 24, y: 44 }, { tipo: 'pinheiroSeco', x: 228, y: 44 }, { tipo: 'arvoreSeca', x: 126, y: 44 }],
      chao: [[30, 96], [120, 80], [222, 100], [140, 160], [204, 140], [112, 120]],
    },
  },
  leste: {
    1: {
      nicho: 'dir',
      copas: [{ tipo: 'arvoreSeca', x: 80, y: 50 }, { tipo: 'arvore', x: 196, y: 52 }],
      arvores: [{ tipo: 'pinheiroSeco', x: 232, y: 46 }, { tipo: 'pinheiro', x: 30, y: 46 }, { tipo: 'arvoreSeca', x: 136, y: 44 }],
      chao: [[40, 90], [140, 80], [228, 100], [60, 150], [130, 160]],
    },
    2: {
      nicho: 'dir',
      copas: [{ tipo: 'arvoreSeca', x: 60, y: 52 }, { tipo: 'arvoreSeca', x: 170, y: 50 }],
      arvores: [{ tipo: 'pinheiro', x: 226, y: 44 }, { tipo: 'pinheiroSeco', x: 112, y: 44 }],
      chao: [[24, 100], [120, 92], [216, 86], [90, 150], [40, 160]],
    },
    4: {
      nicho: 'dir',
      copas: [{ tipo: 'arvoreSeca', x: 70, y: 52 }, { tipo: 'arvore', x: 186, y: 50 }],
      arvores: [{ tipo: 'pinheiroSeco', x: 24, y: 46 }, { tipo: 'pinheiro', x: 128, y: 44 }],
      chao: [[36, 90], [130, 100], [224, 92], [110, 150], [60, 164], [140, 70]],
    },
  },
  norte: {
    1: {
      nicho: 'esq',
      copas: [{ tipo: 'arvoreSeca', x: 56, y: 50 }, { tipo: 'arvoreSeca', x: 206, y: 52 }],
      arvores: [{ tipo: 'pinheiroSeco', x: 24, y: 46 }, { tipo: 'pinheiro', x: 234, y: 46 }],
      chao: [[128, 60], [88, 100], [168, 112], [130, 150], [210, 160]],
    },
    2: {
      nicho: 'dir',
      copas: [{ tipo: 'arvore', x: 52, y: 52 }, { tipo: 'arvoreSeca', x: 196, y: 50 }],
      arvores: [{ tipo: 'pinheiroSeco', x: 232, y: 46 }, { tipo: 'arvoreSeca', x: 22, y: 150 }],
      chao: [[128, 56], [80, 110], [176, 100], [120, 150], [52, 164]],
    },
    4: {
      nicho: 'esq',
      copas: [{ tipo: 'arvoreSeca', x: 60, y: 52 }, { tipo: 'arvoreSeca', x: 190, y: 50 }],
      arvores: [{ tipo: 'pinheiro', x: 128, y: 40 }, { tipo: 'pinheiroSeco', x: 232, y: 46 }],
      chao: [[128, 64], [96, 104], [160, 96], [200, 150], [140, 150], [226, 112]],
    },
  },
};

// a mata das beiradas de uma sala: os retângulos sólidos. adiante: a trilha segue (abre o
// vão do lado da frente); nicho: o recanto do canto de baixo (a mata de baixo recua e um
// paredão de mata o fecha por cima)
function mataFase12(rumo, adiante, nicho) {
  const P = PASSAGEM_FASE_12;
  const R = RUMOS_FASE_12[rumo];
  const rs = [];
  // os pedaços de uma faixa horizontal entre os x de "cortes" (os vãos ficam de fora)
  const horizontal = (y, h, vaos) => {
    let x = 0;
    [...vaos, { a: WORLD_W, b: WORLD_W }].forEach((v) => {
      if (v.a > x) rs.push({ x, y, w: v.a - x, h });
      x = v.b;
    });
  };
  const FUNDO = 182; // o pé da sala, onde começa a mata de baixo
  const N = NICHOS_FASE_12[nicho];
  const vaoNicho = { a: N.x0, b: N.x1 };
  if (R.eixo === 'h') {
    horizontal(0, 26, []);
    horizontal(FUNDO, WORLD_H - FUNDO, [vaoNicho]);
    // as laterais: a de trás sempre com o vão; a da frente, só se a trilha segue
    const lado = (x, aberto) => {
      if (aberto) {
        rs.push({ x, y: 26, w: 12, h: P.y0 - 26 });
        rs.push({ x, y: P.y1, w: 12, h: FUNDO - P.y1 });
      } else rs.push({ x, y: 26, w: 12, h: FUNDO - 26 });
    };
    lado(0, R.frente === 'left' ? adiante : true);
    lado(WORLD_W - 12, R.frente === 'right' ? adiante : true);
  } else {
    horizontal(0, 26, adiante ? [{ a: P.x0, b: P.x1 }] : []);
    horizontal(FUNDO, WORLD_H - FUNDO, [{ a: P.x0, b: P.x1 }, vaoNicho].sort((p, q) => p.a - q.a));
    rs.push({ x: 0, y: 26, w: 12, h: FUNDO - 26 });
    rs.push({ x: WORLD_W - 12, y: 26, w: 12, h: FUNDO - 26 });
  }
  // o fundo do recanto (só 2 px de mata) e o paredão que o fecha por cima
  rs.push({ x: N.x0, y: 190, w: N.x1 - N.x0, h: 2 });
  rs.push({ x: N.x0, y: NICHO_TOPO_FASE_12, w: N.x1 - N.x0, h: 10 });
  return rs;
}

// distância de um ponto até uma linha de pontos
function distanciaLinhaFase12(x, y, pts) {
  let melhor = Infinity;
  for (let i = 0; i < pts.length - 1; i++) {
    const [ax, ay] = pts[i];
    const [bx, by] = pts[i + 1];
    const dx = bx - ax;
    const dy = by - ay;
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy)));
    melhor = Math.min(melhor, Math.hypot(x - (ax + dx * t), y - (ay + dy * t)));
  }
  return melhor;
}

function criarSalaFase12(rumo, n) {
  const R = RUMOS_FASE_12[rumo];
  const nome = nomeSalaFase12(rumo, n);
  const def = SALAS_FASE_12[rumo][n];
  const N = NICHOS_FASE_12[def.nicho];
  const adiante = () => salaAdianteFase12(rumo, n);
  const semente = DIRECOES_FASE_12.indexOf(rumo) * 10 + n;

  const props = [
    ...N.arvores,
    ...[144, 158, 172, 186].map((y) => ({ tipo: 'pedra', x: N.pedras.x + 4, y })),
    ...def.copas,
    ...def.arvores,
  ].map((p) => ({ ...p }));
  const focos = [
    ...N.focos,
    ...def.copas.map((a) => copaFase12(a.x, a.y)),
    ...def.chao.map(([x, y]) => ({ x, y, classe: 'A' })),
  ];
  // a trilha: de uma borda à outra (ou até o meio da sala, se ela acaba aqui)
  const trilha = () => {
    const a = !!adiante();
    if (R.eixo === 'v') return a ? [[128, 198], [128, -6]] : [[128, 198], [128, 44]];
    const tras = R.volta === 'right' ? 262 : -6;
    const frente = R.frente === 'left' ? (a ? -6 : 60) : (a ? 262 : 196);
    return [[tras, 98], [frente, 98]];
  };
  const mata = () => mataFase12(rumo, !!adiante(), def.nicho);

  function pintarFundo(ctx) {
    pintarCapimSeco(ctx, 0, 0, WORLD_W, WORLD_H);
    const linha = trilha();
    pintarTrilhaTerra(ctx, (x, y, j) => distanciaLinhaFase12(x, y, linha) < 17 + j);
    // o chão queimado em volta dos focos do capim
    focos.forEach((f) => {
      if (!f.alto) pintarQueimado(ctx, f.x, f.y - 1, 12, 5);
    });
    pintarFolhasCaidas(ctx, [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => [
      16 + Math.floor(hash2(i, semente) * 224), 30 + Math.floor(hash2(semente, i) * 140),
    ]));
    const rs = mata();
    // os troncos aparecem no pé da mata de cima
    const troncos = rs.filter((r) => r.y === 0 && r.h >= 14 && r.w > 20).map((r) => ({ x0: r.x, x1: r.x + r.w, base: r.h }));
    // a mata cobre todo o sólido (nada de capim à vista onde o herói não passa)
    pintarMataFechada(ctx, (x, y) => rs.some((r) => pointInRect(x, y, r)), semente, troncos);
  }

  return {
    nome,
    ...interdicaoTrilhaFase12(rumo),
    ...PARQUE_FASE_12,
    get solidos() { return [...mata(), { ...N.pedras, baixo: true }]; },
    props,
    focos,
    get vizinhos() {
      const v = { [R.volta]: n === 1 ? 'fase-12-corredor' : nomeSalaFase12(rumo, n - 1) };
      const a = adiante();
      if (a) v[R.frente] = a;
      return v;
    },
    spawn: R.eixo === 'h' ? { x: R.volta === 'left' ? 20 : 226, y: 94 } : { x: 123, y: 160 },
    pintarFundo,
  };
}

// a sala 3: o campo aberto, sem fogo, quase sem árvores; o capim ali ainda está verde
function criarCampoFase12(rumo) {
  const R = RUMOS_FASE_12[rumo];
  const P = PASSAGEM_FASE_12;
  const h = R.eixo === 'h';
  const vira = R.espelho;
  const mx = (x) => (vira ? WORLD_W - x : x);
  const LAGO = h ? { x: mx(186), y: 150, rx: 26, ry: 12 } : { x: 200, y: 110, rx: 24, ry: 14 };
  const mata = h
    ? [
      { x: 0, y: 0, w: WORLD_W, h: 16 },
      { x: 0, y: 184, w: WORLD_W, h: 8 },
      { x: 0, y: 16, w: 6, h: P.y0 - 16 }, { x: 0, y: P.y1, w: 6, h: 184 - P.y1 },
      { x: WORLD_W - 6, y: 16, w: 6, h: P.y0 - 16 }, { x: WORLD_W - 6, y: P.y1, w: 6, h: 184 - P.y1 },
    ]
    : [
      { x: 0, y: 0, w: 8, h: WORLD_H },
      { x: WORLD_W - 8, y: 0, w: 8, h: WORLD_H },
      { x: 8, y: 0, w: P.x0 - 8, h: 6 }, { x: P.x1, y: 0, w: WORLD_W - 8 - P.x1, h: 6 },
      { x: 8, y: WORLD_H - 6, w: P.x0 - 8, h: 6 }, { x: P.x1, y: WORLD_H - 6, w: WORLD_W - 8 - P.x1, h: 6 },
    ];
  const linha = h ? [[-6, 98], [90, 92], [170, 102], [262, 98]] : [[128, 198], [120, 120], [136, 60], [128, -6]];
  const semente = DIRECOES_FASE_12.indexOf(rumo) + 40;

  function pintarFundo(ctx) {
    for (let y = 0; y < WORLD_H; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        const n = valueNoise(x * 0.07 + semente, y * 0.07);
        const r = hash2(x * 7, y * 13);
        let cor = n > 0.55 ? PAL.grama : n > 0.3 ? FLORESTA_COR.capimVerde : FLORESTA_COR.capim;
        if (r > 0.94) cor = PAL.gramaClara;
        else if (r < 0.05) cor = PAL.gramaEsc;
        px(ctx, x, y, cor);
      }
    }
    pintarTrilhaTerra(ctx, (x, y, j) => distanciaLinhaFase12(x, y, linha) < 12 + j);
    pintarLago(ctx, LAGO.x, LAGO.y, LAGO.rx, LAGO.ry);
    // as flores do campo
    for (let i = 0; i < 70; i++) {
      const x = 10 + Math.floor(hash2(i, semente) * 236);
      const y = 20 + Math.floor(hash2(semente, i) * 160);
      if (distanciaLinhaFase12(x, y, linha) < 16) continue;
      if (Math.hypot((x - LAGO.x) / (LAGO.rx + 6), (y - LAGO.y) / (LAGO.ry + 6)) < 1) continue;
      px(ctx, x, y + 1, PAL.gramaEsc);
      px(ctx, x, y, PAL.flores[i % PAL.flores.length]);
    }
    // a mata das beiradas e as moitas que fecham a passagem dos dois lados das caixas do enigma
    const moitas = ENIGMA_FASE_12.moitas(rumo);
    pintarMataFechada(ctx, (x, y) => [...mata, ...moitas].some((r) => pointInRect(x, y, r)), semente);
  }

  return {
    nome: nomeSalaFase12(rumo, 3),
    ...interdicaoTrilhaFase12(rumo),
    ...PARQUE_FASE_12,
    get solidos() {
      return [
        ...mata,
        { x: LAGO.x - LAGO.rx - 2, y: LAGO.y - 8, w: LAGO.rx * 2 + 4, h: 16 },
        { x: LAGO.x - LAGO.rx + 8, y: LAGO.y - LAGO.ry - 2, w: LAGO.rx * 2 - 16, h: LAGO.ry * 2 + 4 },
        ...ENIGMA_FASE_12.solidos(rumo),
      ];
    },
    // o enigma das caixas coloridas: as machadadas, a animação e o desenho delas
    get alvosMachado() { return ENIGMA_FASE_12.alvos(rumo); },
    efeitos: (dt, ps, c) => ENIGMA_FASE_12.atualizar(dt, ps, c, rumo),
    camadas: (ctx) => ENIGMA_FASE_12.camadas(ctx, rumo),
    props: h
      ? [
        { tipo: 'arvore', x: mx(40), y: 46 },
        { tipo: 'pinheiro', x: mx(220), y: 44 },
        { tipo: 'arbusto', x: mx(60), y: 168 },
      ]
      : [
        { tipo: 'arvore', x: 40, y: 50 },
        { tipo: 'pinheiro', x: 44, y: 160 },
        { tipo: 'arbusto', x: 214, y: 72 },
      ],
    focos: [],
    get vizinhos() {
      return { [R.volta]: nomeSalaFase12(rumo, 2), [R.frente]: nomeSalaFase12(rumo, 4) };
    },
    spawn: h ? { x: vira ? 20 : 226, y: 94 } : { x: 123, y: 160 },
    pintarFundo,
  };
}

// a sala 5, a última da direção sorteada (depois da sala 4): a clareira do sistema de
// resfriamento, com o piso de concreto, o equipamento no meio e a placa da temperatura
function criarSala5Fase12(rumo) {
  const R = RUMOS_FASE_12[rumo];
  const P = PASSAGEM_FASE_12;
  const h = R.eixo === 'h';
  const RF = RESFRIAMENTO_FASE_12;
  const semente = DIRECOES_FASE_12.indexOf(rumo) + 60;
  const PISO = { x: 84, y: 60, w: 112, h: 70 };
  // a mata em volta: só a borda de onde se chega tem o vão
  let mata;
  if (h) {
    const tras = R.volta === 'right' ? WORLD_W - 12 : 0;
    const frente = R.volta === 'right' ? 0 : WORLD_W - 12;
    mata = [
      { x: 0, y: 0, w: WORLD_W, h: 26 },
      { x: 0, y: 182, w: WORLD_W, h: 10 },
      { x: frente, y: 26, w: 12, h: 156 },
      { x: tras, y: 26, w: 12, h: P.y0 - 26 },
      { x: tras, y: P.y1, w: 12, h: 182 - P.y1 },
    ];
  } else {
    mata = [
      { x: 0, y: 0, w: WORLD_W, h: 26 },
      { x: 0, y: 26, w: 12, h: 156 },
      { x: WORLD_W - 12, y: 26, w: 12, h: 156 },
      { x: 0, y: 182, w: P.x0, h: 10 },
      { x: P.x1, y: 182, w: WORLD_W - P.x1, h: 10 },
    ];
  }
  // a trilha: da borda de entrada até o piso
  const linha = h
    ? [[R.volta === 'right' ? 262 : -6, 98], [R.volta === 'right' ? 196 : 60, 98]]
    : [[128, 198], [128, 130]];

  function pintarFundo(ctx) {
    pintarCapimSeco(ctx, 0, 0, WORLD_W, WORLD_H);
    pintarTrilhaTerra(ctx, (x, y, j) => distanciaLinhaFase12(x, y, linha) < 17 + j);
    // o piso de concreto, com as juntas, e a sombra na beirada
    for (let y = PISO.y; y < PISO.y + PISO.h; y++) {
      for (let x = PISO.x; x < PISO.x + PISO.w; x++) {
        const junta = (x - PISO.x) % 28 === 0 || (y - PISO.y) % 24 === 0;
        const r = hash2(x * 7, y * 5);
        px(ctx, x, y, junta ? '#8e8a84' : r > 0.92 ? '#bcb8b0' : r < 0.06 ? '#9a968e' : '#aaa69e');
      }
    }
    rect(ctx, PISO.x, PISO.y + PISO.h, PISO.w, 2, PAL.sombra);
    rect(ctx, PISO.x - 1, PISO.y - 1, PISO.w + 2, 1, '#6c6872');
    // os canos do resfriamento, enterrados, saindo do equipamento para a mata
    const M = RF.MAQUINA;
    [[M.x - 1, M.y + 20, 12, M.y + 20], [M.x + M.w, M.y + 20, WORLD_W - 14, M.y + 20]].forEach(([x0, y0, x1]) => {
      const a = Math.min(x0, x1);
      const b = Math.max(x0, x1);
      rect(ctx, a, y0 - 1, b - a, 4, PAL.contorno);
      rect(ctx, a, y0, b - a, 1, '#c8d0d8');
      rect(ctx, a, y0 + 1, b - a, 1, '#8c96a4');
      for (let x = a + 6; x < b; x += 18) rect(ctx, x, y0 - 2, 2, 6, '#5c6876');
    });
    pintarFolhasCaidas(ctx, [[40, 50], [70, 150], [210, 44], [226, 160], [150, 160], [60, 100]]);
    pintarMataFechada(ctx, (x, y) => mata.some((r) => pointInRect(x, y, r)), semente,
      mata.filter((r) => r.y === 0 && r.h >= 14).map((r) => ({ x0: r.x, x1: r.x + r.w, base: r.h })));
  }

  return {
    nome: nomeSalaFase12(rumo, 5),
    ...interdicaoTrilhaFase12(rumo),
    ...PARQUE_FASE_12,
    get solidos() { return [...mata, ...RF.solidos()]; },
    props: [
      { tipo: 'pinheiroSeco', x: 30, y: 56 },
      { tipo: 'arvoreSeca', x: 226, y: 60 },
      { tipo: 'pinheiro', x: 34, y: 170 },
      { tipo: 'arvoreSeca', x: 222, y: 170 },
    ],
    focos: [],
    // o equipamento: as machadadas, a água e o desenho dele e da placa
    get alvosMachado() { return RF.alvos(); },
    efeitos: (dt, ps, c) => RF.atualizar(dt, ps, c),
    camadas: (ctx) => RF.camadas(ctx),
    vizinhos: { [R.volta]: nomeSalaFase12(rumo, 4) },
    spawn: h ? { x: R.volta === 'right' ? 226 : 20, y: 94 } : { x: 123, y: 160 },
    pintarFundo,
  };
}

const FASES_12_SALAS = DIRECOES_FASE_12.flatMap((rumo) => [
  criarSalaFase12(rumo, 1),
  criarSalaFase12(rumo, 2),
  criarCampoFase12(rumo),
  criarSalaFase12(rumo, 4),
  criarSala5Fase12(rumo),
]);
