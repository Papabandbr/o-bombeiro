// fase-9 — a estação de tratamento de água da Rua Santo Agostinho. A fase é de paciência:
// lá dentro, as salas são cortadas de parede a parede por tanques d'água, e a água de cada
// sala some por pouco tempo (o bastante para atravessar UM tanque, nunca dois). Pisou na água,
// afunda (fim de jogo). Ver src/engine/systems/piscinas.js.
//
//   rua -> (portão) [sala 1: 2 decantadores, água verde] (norte) -> (sul) [sala 2: 1 tanque azul]
//   (norte) -> (sul) [sala 3: 3 tanques azuis, o último fininho] (norte) -> [sala 4: o gerador,
//   o registro, ver fase-9-registro.js]
//
// As medidas dos tanques (em px; o chão útil vai de y 16 a 176):
//   sala 1: 15 s cheia; tanques de 40 px com 32 px de chão no meio -> 1,06 s seca
//   sala 2: 20 s cheia; um tanque de 48 px                         -> 1,17 s seca
//   sala 3: 15 s cheia; 36 px, 36 px e 12 px, com 28 e 20 px de chão -> 0,85 s seca

const SALAS_FASE_9 = {
  1: { cor: 'verde', cheia: 15, folga: 0.8, piscinas: [{ y: 40, h: 40 }, { y: 112, h: 40 }] },
  2: { cor: 'azul', cheia: 20, folga: 0.8, piscinas: [{ y: 72, h: 48 }] },
  3: { cor: 'azul', cheia: 15, folga: 0.7, piscinas: [{ y: 32, h: 36 }, { y: 96, h: 36 }, { y: 152, h: 12 }] },
};

// as salas da estação: sem a interdição da porta e do vazamento lá fora, 2 s depois de o herói
// entrar em qualquer uma delas, um curioso entra atrás (pela porta de baixo) e é fim de jogo
const SALAS_FASE_9_NOMES = ['fase-9-estacao-1', 'fase-9-estacao-2', 'fase-9-estacao-3', 'fase-9-estacao-4'];
const INVASAO_FASE_9 = {
  npc: 'homem',
  fala: FALAS_FASE_9.curioso,
  prazo: 2,
  soNasSalas: SALAS_FASE_9_NOMES,
  entra: { x: 128, y: 190 },
  rota: [{ x: 128, y: 168 }],
};

// a ampulheta no alto da tela, depois que o trabalhador entrega o relógio (nas salas com
// tanques, ela vai junto do contador da água: ver criarSalaFase9)
function hudAmpulhetaFase9(ctx) {
  if (!OCORRENCIA_FASE_9.relogio) return;
  const x = Math.floor((WORLD_W - AMPULHETA_HUD.width) / 2);
  molduraHud(ctx, x - 2, 5, AMPULHETA_HUD.width + 4, 10);
  ctx.drawImage(AMPULHETA_HUD, x, 5);
}

const ESTACAO_FASE_9 = (function () {
  const T = 16;
  const K = PAL.contorno;
  const PORTA = { x: 7 * T, w: 2 * T }; // o vão das portas, no meio das paredes de cima e de baixo

  // o piso: ladrilho cerâmico cinza-azulado, com rejunte
  function pintarPiso(ctx) {
    for (let y = T; y < WORLD_H - T; y++) {
      for (let x = T; x < WORLD_W - T; x++) {
        const h = hash2(x * 7, y * 11);
        const junta = x % 16 === 0 || y % 16 === 0;
        px(ctx, x, y, junta ? '#8c96a0' : h > 0.95 ? '#a8b2bc' : h < 0.04 ? '#c8d0d8' : '#b8c2cc');
      }
    }
  }

  // a parede do fundo (a de cima): a face de azulejo branco, o rodapé azul e os canos
  function pintarFundo(ctx, portaFechada) {
    for (let y = 0; y < T; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        let c;
        if (y < 3) c = '#4a5060';
        else if (y >= 13) c = '#2858a8';
        else c = (x % 8 === 0 || (y - 3) % 5 === 0) ? '#c0c8d0' : '#e8ecf0';
        px(ctx, x, y, c);
      }
    }
    rect(ctx, 0, 3, WORLD_W, 1, K);
    // o cano azul correndo pela parede, com as braçadeiras
    rect(ctx, 0, 6, WORLD_W, 3, '#3878d8');
    rect(ctx, 0, 6, WORLD_W, 1, '#78b0f0');
    rect(ctx, 0, 8, WORLD_W, 1, '#1c4c98');
    for (let x = 10; x < WORLD_W; x += 30) rect(ctx, x, 5, 2, 5, '#5c6474');
    // o vão da porta: a moldura e o corredor escuro (ou a porta fechada da sala 4)
    const { x, w } = PORTA;
    rect(ctx, x - 2, 0, w + 4, T, K);
    rect(ctx, x - 1, 0, w + 2, T, '#8a8e98');
    if (portaFechada) {
      rect(ctx, x, 1, w, T - 1, '#5c6474');
      rect(ctx, x + 1, 2, w / 2 - 2, T - 3, '#7c8494');
      rect(ctx, x + w / 2 + 1, 2, w / 2 - 2, T - 3, '#7c8494');
      rect(ctx, x + w / 2 - 1, 1, 2, T - 1, K);
      // a placa amarela de "perigo, alta tensão" (o gerador fica lá)
      rect(ctx, x + w / 2 - 4, 4, 8, 7, K);
      rect(ctx, x + w / 2 - 3, 5, 6, 5, '#f8d030');
      px(ctx, x + w / 2, 6, K);
      px(ctx, x + w / 2 - 1, 7, K);
      px(ctx, x + w / 2, 8, K);
    } else {
      rect(ctx, x, 1, w, T - 1, '#141820');
      rect(ctx, x, T - 3, w, 3, '#202630');
    }
  }

  // as paredes dos lados e a de baixo (vistas de cima: o topo escuro)
  function pintarParedes(ctx) {
    const topo = (x0, y0, w, h) => {
      for (let y = y0; y < y0 + h; y++) {
        for (let x = x0; x < x0 + w; x++) {
          px(ctx, x, y, hash2(x * 9, y * 7) > 0.9 ? '#3e4452' : '#4a5060');
        }
      }
    };
    topo(0, T, T, WORLD_H - T);
    topo(WORLD_W - T, T, T, WORLD_H - T);
    topo(0, WORLD_H - T, PORTA.x, T);
    topo(PORTA.x + PORTA.w, WORLD_H - T, WORLD_W - PORTA.x - PORTA.w, T);
    rect(ctx, T - 1, T, 1, WORLD_H - 2 * T, K);
    rect(ctx, WORLD_W - T, T, 1, WORLD_H - 2 * T, K);
    rect(ctx, T - 1, WORLD_H - T, PORTA.x - T + 1, 1, K);
    rect(ctx, PORTA.x + PORTA.w, WORLD_H - T, WORLD_W - T - PORTA.x - PORTA.w + 1, 1, K);
    rect(ctx, PORTA.x - 1, WORLD_H - T, 1, T, K);
    rect(ctx, PORTA.x + PORTA.w, WORLD_H - T, 1, T, K);
    // a soleira do vão de baixo
    for (let y = WORLD_H - T; y < WORLD_H; y++) {
      for (let x = PORTA.x; x < PORTA.x + PORTA.w; x++) px(ctx, x, y, hash2(x, y) > 0.9 ? '#8c96a0' : '#a0aab4');
    }
  }

  // a boca do cano que enche cada tanque, na parede da esquerda, e o registro na da direita
  function pintarCanos(ctx, piscinas) {
    piscinas.forEach((p) => {
      const cy = p.y + Math.floor(p.h / 2);
      rect(ctx, T - 5, cy - 4, 6, 8, K);
      rect(ctx, T - 4, cy - 3, 5, 6, '#7c8494');
      rect(ctx, T - 4, cy - 3, 5, 1, '#a8b0bc');
      rect(ctx, T, cy - 2, 1, 4, '#141820');
      // o registro (o volante vermelho) na parede da direita
      const rx = WORLD_W - T + 3;
      rect(ctx, rx, cy - 4, 9, 9, K);
      rect(ctx, rx + 1, cy - 3, 7, 7, '#c83028');
      rect(ctx, rx + 3, cy - 1, 3, 3, '#5c6474');
      px(ctx, rx + 1, cy - 3, '#f06050');
    });
  }

  function solidos(portaFechada) {
    return [
      { x: 0, y: 0, w: PORTA.x, h: T },
      { x: PORTA.x + PORTA.w, y: 0, w: WORLD_W - PORTA.x - PORTA.w, h: T },
      ...(portaFechada ? [{ x: PORTA.x, y: 0, w: PORTA.w, h: T }] : []),
      { x: 0, y: T, w: T, h: WORLD_H - T },
      { x: WORLD_W - T, y: T, w: T, h: WORLD_H - T },
      { x: 0, y: WORLD_H - T, w: PORTA.x, h: T },
      { x: PORTA.x + PORTA.w, y: WORLD_H - T, w: WORLD_W - PORTA.x - PORTA.w, h: T },
    ];
  }

  return { T, PORTA, pintarPiso, pintarFundo, pintarParedes, pintarCanos, solidos };
}());

function criarSalaFase9(numero) {
  const E = ESTACAO_FASE_9;
  const cfg = SALAS_FASE_9[numero];
  const agua = criarPiscinas({ x0: E.T, x1: WORLD_W - E.T, ...cfg });
  const portaFechada = false; // (a porta de cima da sala 3 dá na sala 4, a do registro)
  // chegando por baixo (da rua ou da sala anterior) e por cima (voltando da sala seguinte)
  const DE_BAIXO = { x: 123, y: 170 };
  const DE_CIMA = { x: 123, y: 18 };
  const anterior = numero === 1
    ? { mapa: 'fase-9-rua', x: 123, y: 84, dir: 'down' }
    : { mapa: `fase-9-estacao-${numero - 1}`, ...DE_CIMA, dir: 'down' };
  const passagens = [
    { area: { x: E.PORTA.x, y: WORLD_H - 12, w: E.PORTA.w, h: 12 }, dir: 'down', destino: anterior },
  ];
  if (!portaFechada) {
    passagens.push({
      area: { x: E.PORTA.x, y: 0, w: E.PORTA.w, h: 14 },
      dir: 'up',
      destino: { mapa: `fase-9-estacao-${numero + 1}`, ...DE_BAIXO, dir: 'up' },
    });
  }

  return {
    nome: `fase-9-estacao-${numero}`,
    tileset: TILESET_URBANO,
    grade: Array.from({ length: WORLD_ROWS }, () => 's'.repeat(WORLD_COLS)),
    focos: [],
    props: [],
    solidos: E.solidos(portaFechada),
    passagens,
    spawn: DE_BAIXO,
    // o andamento da fase (o registro da sala 4), em qualquer sala de onde ela comece
    get sorteio() { return OCORRENCIA_FASE_9; },
    // a água que vai e volta (o ciclo recomeça cheio a cada entrada na sala)
    agua,
    pintarChao: (ctx) => agua.pintar(ctx),
    // o contador da água (com a ampulheta) só aparece depois que o trabalhador entrega o relógio
    hud: (ctx) => {
      if (OCORRENCIA_FASE_9.relogio) agua.hud(ctx, AMPULHETA_HUD);
    },
    isolar: 'fase-9-rua',
    invasao: INVASAO_FASE_9,
    pintarFundo(ctx) {
      E.pintarPiso(ctx);
      agua.pintarTanques(ctx);
      E.pintarFundo(ctx, portaFechada);
      E.pintarParedes(ctx);
      E.pintarCanos(ctx, cfg.piscinas);
    },
  };
}

const FASES_9_ESTACAO = [1, 2, 3].map(criarSalaFase9);

// ---------- a rua: a fachada da estação ----------
const FASE_9_RUA = (function () {
  const BASE = 80; // o pé da fachada
  const PORTA = { x: 112, w: 32 };
  const K = PAL.contorno;

  function pintarPredio(ctx) {
    // o céu e, atrás, o reservatório redondo (a caixa d'água da estação), à direita
    rect(ctx, 0, 0, WORLD_W, BASE, '#88c0f0');
    for (let x = 0; x < WORLD_W; x += 1) if (hash2(x, 3) > 0.7) px(ctx, x, 1 + Math.floor(hash2(x, 9) * 4), '#a8d4f8');
    const rx = 184;
    const rw = 64;
    for (let y = 6; y < BASE; y++) {
      for (let x = rx; x < rx + rw; x++) {
        const d = (x - rx) / rw;
        px(ctx, x, y, d < 0.15 ? '#e8ecf0' : d > 0.8 ? '#a8b0bc' : (y % 10 === 0 ? '#b8c0cc' : '#d0d6de'));
      }
    }
    rect(ctx, rx, 4, rw, 3, '#7c8494');
    rect(ctx, rx - 1, 4, 1, BASE - 4, K);
    rect(ctx, rx + rw, 4, 1, BASE - 4, K);
    rect(ctx, rx, 3, rw, 1, K);
    // a escada de marinheiro do reservatório
    for (let y = 8; y < BASE; y += 3) rect(ctx, rx + 46, y, 6, 1, '#5c6474');
    rect(ctx, rx + 46, 8, 1, BASE - 8, '#5c6474');
    rect(ctx, rx + 51, 8, 1, BASE - 8, '#5c6474');
    // a gota azul pintada no reservatório
    const gx = rx + 22;
    const gy = 20;
    [[3, 0, 1], [2, 1, 3], [2, 2, 3], [1, 3, 5], [0, 4, 7], [0, 5, 7], [0, 6, 7], [1, 7, 5], [2, 8, 3]]
      .forEach(([dx, dy, w]) => rect(ctx, gx + dx, gy + dy, w, 1, '#2a78d0'));
    px(ctx, gx + 2, gy + 4, '#c8e8f8');

    // o prédio da estação: azulejo branco com a faixa azul
    const px1 = 176;
    for (let y = 16; y < BASE; y++) {
      for (let x = 0; x < px1; x++) {
        const junta = x % 8 === 0 || y % 8 === 0;
        px(ctx, x, y, junta ? '#c8d0d8' : hash2(x * 3, y * 5) > 0.95 ? '#d8dee4' : '#eef2f6');
      }
    }
    rect(ctx, 0, 12, px1 + 2, 4, '#5c6474');
    rect(ctx, 0, 12, px1 + 2, 1, '#8a929e');
    rect(ctx, 0, 16, px1, 1, K);
    rect(ctx, px1, 12, 1, BASE - 12, K);
    rect(ctx, 0, 52, px1, 5, '#2a78d0');
    rect(ctx, 0, 52, px1, 1, '#58a4f0');
    rect(ctx, 0, 57, px1, 1, K);
    // as janelas basculantes
    [12, 44, 152].forEach((x) => {
      rect(ctx, x - 1, 25, 18, 20, K);
      rect(ctx, x, 26, 16, 18, '#30485c');
      for (let y = 26; y < 44; y += 6) rect(ctx, x, y, 16, 1, '#c8d0d8');
      px(ctx, x + 3, 28, '#6c90b0');
      px(ctx, x + 4, 29, '#6c90b0');
    });
    // o embasamento
    for (let y = 72; y < BASE; y++) {
      for (let x = 0; x < px1; x++) px(ctx, x, y, hash2(x * 3, y * 7) > 0.85 ? '#7a746c' : '#8a847c');
    }
    rect(ctx, 0, 71, px1, 1, K);
    rect(ctx, 0, BASE, WORLD_W, 2, PAL.sombra);
    // o cano grosso que sai do prédio e entra no reservatório
    rect(ctx, px1, 60, rx - px1, 6, '#3878d8');
    rect(ctx, px1, 60, rx - px1, 1, '#78b0f0');
    rect(ctx, px1, 65, rx - px1, 1, K);
  }

  // o letreiro: "ESTAÇÃO DE TRATAMENTO" / "DE ÁGUA", em placa azul
  function pintarLetreiro(ctx) {
    const l1 = 'ESTAÇÃO DE TRATAMENTO';
    const l2 = 'DE ÁGUA';
    // uma chapa de aço escovado, parafusada na parede, com as letras azul-marinho em relevo
    // (nada de fundo azul liso: parecia a janela de diálogo do jogo)
    const w = FONTE.medir(l1) + 14;
    const h = FONTE.ALTURA_LINHA * 2 + 4;
    const x = Math.floor((176 - w) / 2) + 12;
    const y = 22;
    // a sombra na parede e o contorno
    rect(ctx, x + 1, y + 1, w + 2, h + 2, 'rgba(40,48,64,0.35)');
    rect(ctx, x - 1, y - 1, w + 2, h + 2, K);
    // o aço: listras finas do escovado, com um reflexo diagonal
    for (let yy = y; yy < y + h; yy++) {
      for (let xx = x; xx < x + w; xx++) {
        const reflexo = ((xx - x) - (yy - y) * 2 + 400) % 60;
        let c = hash2(xx, yy * 3) > 0.6 ? '#b4bac4' : '#a6adb8';
        if (reflexo < 10) c = hash2(xx, yy * 3) > 0.5 ? '#d4d9e0' : '#c6ccd4';
        px(ctx, xx, yy, c);
      }
    }
    // o chanfro: claro em cima e à esquerda, escuro embaixo e à direita
    rect(ctx, x, y, w, 1, '#e8ecf0');
    rect(ctx, x, y, 1, h, '#dce0e6');
    rect(ctx, x, y + h - 1, w, 1, '#6c7480');
    rect(ctx, x + w - 1, y, 1, h, '#7c8490');
    // os parafusos nos cantos
    [[x + 2, y + 2], [x + w - 4, y + 2], [x + 2, y + h - 4], [x + w - 4, y + h - 4]].forEach(([bx, by]) => {
      rect(ctx, bx, by, 2, 2, '#5c6474');
      px(ctx, bx, by, '#f0f4f8');
    });
    // as letras: o relevo (clarinho embaixo) e o azul-marinho por cima
    const escrever = (texto, tx, ty, cor) => {
      FONTE.escrever(ctx, texto, tx, ty + 1, '#e8ecf0', { sombra: null });
      FONTE.escrever(ctx, texto, tx, ty, cor, { sombra: null });
    };
    escrever(l1, x + 7, y + 2, '#183c78');
    escrever(l2, x + Math.floor((w - FONTE.medir(l2)) / 2), y + 2 + FONTE.ALTURA_LINHA, '#1c6cc0');
  }

  // a entrada: as duas folhas azuis abertas para dentro e o corredor escuro
  function pintarPorta(ctx) {
    const { x, w } = PORTA;
    const topo = BASE - 26;
    rect(ctx, x - 3, topo - 3, w + 6, BASE - topo + 3, K);
    rect(ctx, x - 2, topo - 2, w + 4, BASE - topo + 2, '#8a8e98');
    rect(ctx, x, topo, w, BASE - topo, '#141820');
    rect(ctx, x, topo, 5, BASE - topo, '#2858a8');
    rect(ctx, x + w - 5, topo, 5, BASE - topo, '#2858a8');
    rect(ctx, x + 4, topo, 1, BASE - topo, '#1c3c78');
    rect(ctx, x + w - 5, topo, 1, BASE - topo, '#1c3c78');
    rect(ctx, x + 6, BASE - 6, w - 12, 6, '#202630');
  }

  // ---------- o vazamento do reservatório ----------
  // Com o registro quebrado (sala 4), o reservatório racha: um jorro grosso cai na calçada,
  // empoça e a enxurrada desce o meio-fio e corre pela sarjeta até o bueiro. Consertado o
  // registro, o jorro para e só fica a mancha molhada no chão.
  const FURO = { x: 208, y: 58 }; // a rachadura, de onde a água jorra
  const PE = 86; // onde o jorro bate na calçada
  const vazando = () => !OCORRENCIA_FASE_9.consertado;
  let tAgua = 0;
  let somT = 0;

  // o chão molhado: a poça no pé do reservatório, a enxurrada descendo a calçada e o meio-fio,
  // a poça na rua e a sarjeta até o bueiro (bordas recortadas pelo ruído, para parecer poça)
  function molhado(x, y) {
    const n = hash2(Math.floor(x / 3) + 7, Math.floor(y / 3) + 3) * 0.45;
    if (((x - 210) / 38) ** 2 + ((y - 92) / 10) ** 2 < 1 - n) return true;
    const meio = 204 + Math.sin(y / 6) * 3;
    if (y >= 92 && y < 132 && Math.abs(x - meio) < 6 - n * 4) return true;
    if (((x - 198) / 30) ** 2 + ((y - 136) / 8) ** 2 < 1 - n) return true;
    if (x >= 58 && x < 200 && y >= 128 && y < 133 + n * 6) return true;
    return false;
  }
  const MOLHADO = [];
  for (let y = BASE; y < 150; y++) {
    for (let x = 50; x < WORLD_W; x++) if (molhado(x, y)) MOLHADO.push([x, y]);
  }
  const MOLHADO_SET = new Set(MOLHADO.map(([x, y]) => y * WORLD_W + x));
  const borda = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !MOLHADO_SET.has((y + dy) * WORLD_W + x + dx));

  // quatro quadros da água correndo: na sarjeta ela anda para a esquerda; descendo, para baixo
  const QUADROS_AGUA = Array.from({ length: 4 }, (_, q) => makeCanvas(WORLD_W, WORLD_H, (ctx) => {
    MOLHADO.forEach(([x, y]) => {
      let c = '#3a78c8';
      if (borda(x, y)) c = '#a8d8f8';
      else {
        const sarjeta = y >= 128 && x < 172;
        const descendo = y >= 92 && y < 128;
        const fase = sarjeta ? x + q * 4 + y * 3 : descendo ? -y + q * 4 + x : x * 0.5 + y * 2 + q * 3;
        const m = ((Math.floor(fase) % 9) + 9) % 9;
        if (m === 0 && hash2(x, y + q) > 0.3) c = '#c8e8f8';
        else if (m < 3) c = '#5898e0';
        else if (hash2(x * 3, y) > 0.93) c = '#2a60a8';
      }
      px(ctx, x, y, c);
    });
  }));
  const MANCHA = makeCanvas(WORLD_W, WORLD_H, (ctx) => {
    MOLHADO.forEach(([x, y]) => px(ctx, x, y, borda(x, y) ? '#3a4458' : '#2a3448'));
  });

  // a rachadura no reservatório (aparece nos dois casos; consertado, só não jorra mais)
  function pintarRachadura(ctx) {
    [[0, -6], [1, -5], [1, -4], [0, -3], [-1, -2], [0, -1], [0, 0], [1, 1], [2, 2], [1, 3]]
      .forEach(([dx, dy]) => px(ctx, FURO.x + dx, FURO.y + dy, '#3a4050'));
    rect(ctx, FURO.x - 3, FURO.y - 1, 6, 3, '#1c2028');
  }

  // o jorro: uma coluna d'água que vai engrossando até a calçada, com as listras descendo
  function pintarJorro(ctx) {
    const alto = PE - FURO.y;
    for (let y = FURO.y; y < PE; y++) {
      const p = (y - FURO.y) / alto;
      const w = Math.round(6 + p * 9);
      const x0 = FURO.x - Math.floor(w / 2) + Math.round(Math.sin(y / 4 + tAgua * 9) * p);
      const listra = ((Math.floor(y - tAgua * 140) % 7) + 7) % 7;
      rect(ctx, x0, y, w, 1, listra < 2 ? '#c8e8f8' : '#4a90e0');
      px(ctx, x0, y, '#2a60a8');
      px(ctx, x0 + w - 1, y, '#2a60a8');
      if (listra === 3) px(ctx, x0 + 1, y, '#f0f8ff');
    }
  }

  function pintarChao(ctx) {
    if (!vazando()) {
      ctx.globalAlpha = 0.3;
      ctx.drawImage(MANCHA, 0, 0);
      ctx.globalAlpha = 1;
      pintarRachadura(ctx);
      return;
    }
    ctx.globalAlpha = 0.75;
    ctx.drawImage(QUADROS_AGUA[Math.floor(tAgua * 6) % 4], 0, 0);
    ctx.globalAlpha = 1;
    pintarRachadura(ctx);
    pintarJorro(ctx);
  }

  function efeitos(dt, ps) {
    tAgua += dt;
    // fechada a conversa com o trabalhador: "Você obteve o relógio."
    OCORRENCIA_FASE_9.entregarRelogio();
    if (!vazando()) return;
    const cores = ['#f0f8ff', '#c8e8f8', '#78b8f0'];
    // os respingos saindo da rachadura, para os lados
    for (let i = 0; i < 2; i++) {
      emit(ps, {
        x: FURO.x + rand(-2, 2), y: FURO.y + rand(-1, 1),
        vx: rand(-45, 45), vy: rand(-25, 10), ay: 260,
        life: rand(0.2, 0.4), colors: cores, fade: false,
      });
    }
    // o borrifo onde o jorro bate na calçada
    for (let i = 0; i < 6; i++) {
      emit(ps, {
        x: FURO.x + rand(-9, 9), y: PE + rand(-2, 2),
        vx: rand(-55, 55), vy: rand(-60, -15), ay: 280,
        life: rand(0.18, 0.4), size: Math.random() < 0.25 ? 2 : 1, colors: cores, fade: false,
      });
    }
    // o barulho da água caindo, sem parar
    somT -= dt;
    if (somT <= 0) {
      somT = 0.28;
      Som.ruido({ dur: 0.4, volume: 0.03, tipoFiltro: 'lowpass', freq: rand(900, 1400) });
    }
  }

  return {
    nome: 'fase-9-rua',
    pintarChao,
    efeitos,
    local: ENDERECO_FASE_9,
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
    solidos: [{ x: 0, y: 0, w: PORTA.x, h: BASE }, { x: PORTA.x + PORTA.w, y: 0, w: WORLD_W, h: BASE },
      { x: PORTA.x, y: 0, w: PORTA.w, h: BASE - 4 }],
    props: [
      { tipo: 'hidrante', x: 76, y: 106 },
      { tipo: 'poste', x: 28, y: 110 },
    ],
    passagens: [
      {
        area: { x: PORTA.x + 4, y: BASE - 4, w: PORTA.w - 8, h: 8 },
        dir: 'up',
        destino: { mapa: 'fase-9-estacao-1', x: 123, y: 170, dir: 'up' },
      },
    ],
    focos: [],
    spawn: { x: 123, y: 180 },
    get sorteio() { return OCORRENCIA_FASE_9; },
    // o trabalhador da estação: conta o problema e entrega o relógio; com o registro fechado,
    // agradece e é MISSÃO CONCLUÍDA
    get npcs() {
      const OC = OCORRENCIA_FASE_9;
      return [{
        tipo: 'trabalhadorEstacao', x: 52, y: 100,
        get fala() { return OC.falaTrabalhador; },
        get encerra() { return OC.encerraTrabalhador; },
        aoFalar: () => OC.orientar(),
      }];
    },
    // a interdição: os cones fecham a porta e o trecho da calçada onde cai o vazamento (o
    // lado da fachada fica aberto). Na ordem do traçado da fita
    cones: [
      { x: PORTA.x - 14, y: BASE + 6 },
      { x: PORTA.x - 14, y: BASE + 28 },
      { x: 150, y: BASE + 28 },
      { x: 196, y: BASE + 28 },
      { x: 248, y: BASE + 28 },
      { x: 248, y: BASE + 6 },
    ],
    hud: (ctx) => hudAmpulhetaFase9(ctx),
    // a fase tem 10 minutos, contados daqui (como nas fases 4 a 8): vencidos, tudo congela e é
    // fim de jogo; o relógio para com a missão concluída
    tempoLimite: { segundos: 600, fala: FALAS_FASE_9.demorou },
    pintarFundo(ctx) {
      pintarPredio(ctx);
      pintarLetreiro(ctx);
      pintarPorta(ctx);
      pintarBueiro(ctx, 64, 136);
    },
  };
}());
