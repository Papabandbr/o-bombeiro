// fase-8-fabrica — a fábrica de eletrônicos da fase 8, por dentro: três salas que são
// labirintos, por causa das máquinas (o desenho do usuário).
//
//   rua -> (sul) [sala 1] (leste) -> (oeste) [sala 2] (leste) -> (oeste) [sala 3]
//
// Cada sala é uma grade de 16 x 12 casas de 16 px (PLANTAS_FASE_8): '#' é máquina (ou a
// parede, na borda), '.' é chão, 'X' é onde está um trabalhador ferido e 'O' é o ponto
// marcado com O no desenho: o lugar do extintor de pó químico, sempre pendurado na parede da
// direita, na altura do O (de frente para ele, "A" recarrega o pó químico).
//
// Os trabalhadores feridos (FERIDOS_FASE_8) ficam sentados no chão. Falando com um deles, o
// herói não sai mais da sala ("Oh, não me deixe aqui...") enquanto não chamar a ambulância
// pelo rádio: uma ligação só atende todos os da sala, e o SAMU confirma quantos são e a sala.
// As falas deles saem devagar (falaLenta).

const SALAS_FASE_8 = ['fase-8-fabrica-1', 'fase-8-fabrica-2', 'fase-8-fabrica-3'];

const PLANTAS_FASE_8 = {
  1: [
    '################',
    '#..............#',
    '#.#####.####.#.#',
    '#.###X#.#....#X#',
    '#.....#.########',
    '#.#####....#####',
    '#.########.#....',
    '#.#........#.###',
    '#.####.......#O#',
    '#.#####..#####.#',
    '#..............#',
    '#######..#######',
  ],
  2: [
    '################',
    '#..............#',
    '#.#..#.####....#',
    '#.#..#......#..#',
    '#.#..####.#.#..#',
    '#.#.#####.#.#..#',
    '..#.....#.#.#...',
    '#.#####.#.#.####',
    '#.#.....#.#...O#',
    '#.#####.#.#.##.#',
    '#.......#X#.#..#',
    '################',
  ],
  3: [
    '################',
    '#..............#',
    '#....#.........#',
    '####.#.###.#.#.#',
    '#......#.#.#.#.#',
    '#####..#.#.#.#.#',
    '.........#.#.#X#',
    '######.#.#.#.###',
    '#......#.#...#O#',
    '######.#.#####.#',
    '#X.....#.......#',
    '################',
  ],
};

// os trabalhadores feridos: a sala e a casa (c, r) da grade
const FERIDOS_FASE_8 = [
  { id: '1a', sala: 1, c: 5, r: 3 },
  { id: '1b', sala: 1, c: 14, r: 3 },
  { id: '2', sala: 2, c: 9, r: 10 },
  { id: '3a', sala: 3, c: 14, r: 6 },
  { id: '3b', sala: 3, c: 1, r: 10 },
];

// o incêndio: as máquinas em chamas (fogo elétrico, só o pó químico apaga), em casas de máquina
// com chão logo abaixo (a chama em cima da máquina, alcançada pela frente). Cada uma leva
// DURACAO_FOCO_FASE_8 segundos de pó para apagar: os 14 somam 112 s, mais que o extintor
// cheio (100 s, ver EXTINTOR_CAPACIDADE_S). Sem recarregar no extintor de parede, não dá para
// apagar todos.
const DURACAO_FOCO_FASE_8 = 8;
const FOCOS_FASE_8 = {
  1: [[3, 3], [9, 2], [5, 6], [4, 9], [11, 9]],
  2: [[8, 2], [5, 5], [4, 7], [13, 7]],
  3: [[2, 3], [8, 3], [3, 7], [11, 7], [11, 9]],
};

const FABRICA_FASE_8 = (function () {
  const T = 16;
  const COLS = 16;
  const LINHAS = 12;
  const K = PAL.contorno;
  const FRENTE = 5; // a altura da frente de uma máquina (ou parede) com chão logo abaixo

  // as cores de cada sala: o piso de epóxi e as máquinas
  const ESTILOS = {
    1: {
      piso: '#8c9c94', pisoClaro: '#9caca4', pisoEscuro: '#7c8c84',
      corpo: '#3c74c8', claro: '#6ca0e8', escuro: '#244c8c',
    },
    2: {
      piso: '#949aa8', pisoClaro: '#a4aab8', pisoEscuro: '#848a98',
      corpo: '#e07828', claro: '#f8a858', escuro: '#a04c14',
    },
    3: {
      piso: '#a29a88', pisoClaro: '#b2aa98', pisoEscuro: '#928a78',
      corpo: '#7c58b8', claro: '#a888e0', escuro: '#503480',
    },
  };

  const maquina = (g, c, r) => c >= 0 && r >= 0 && c < COLS && r < LINHAS && g[r][c] === '#';
  const borda = (c, r) => c === 0 || r === 0 || c === COLS - 1 || r === LINHAS - 1;
  const interna = (g, c, r) => maquina(g, c, r) && !borda(c, r);

  // ---------- o chão ----------
  function pintarChao(ctx, g, c, r, e) {
    const x0 = c * T;
    const y0 = r * T;
    for (let y = y0; y < y0 + T; y++) {
      for (let x = x0; x < x0 + T; x++) {
        const h = hash2(x * 7, y * 13);
        const junta = x % 32 === 0 || y % 32 === 0;
        px(ctx, x, y, junta ? e.pisoEscuro : h > 0.94 ? e.pisoEscuro : h < 0.04 ? e.pisoClaro : e.piso);
      }
    }
    // a faixa amarela de segurança, a 2 px das máquinas (não da parede)
    const amarelo = '#e8c020';
    if (interna(g, c, r - 1)) rect(ctx, x0, y0 + 2, T, 1, amarelo);
    if (interna(g, c, r + 1)) rect(ctx, x0, y0 + T - 3, T, 1, amarelo);
    if (interna(g, c - 1, r)) rect(ctx, x0 + 2, y0, 1, T, amarelo);
    if (interna(g, c + 1, r)) rect(ctx, x0 + T - 3, y0, 1, T, amarelo);
    // a sombra de quem está logo acima (máquina ou parede)
    if (maquina(g, c, r - 1)) rect(ctx, x0, y0, T, 2, PAL.sombra);
  }

  // ---------- as paredes (a borda da sala) ----------
  function pintarParede(ctx, g, c, r) {
    const x0 = c * T;
    const y0 = r * T;
    const comFrente = !maquina(g, c, r + 1) && r < LINHAS - 1;
    const alto = comFrente ? T - FRENTE : T;
    if (r === 0) {
      // a parede do fundo: o alto, a face de chapas e a faixa zebrada no pé
      for (let y = y0; y < y0 + T; y++) {
        for (let x = x0; x < x0 + T; x++) {
          const h = hash2(x * 9, y * 7);
          if (y < 5) px(ctx, x, y, h > 0.9 ? '#2e323c' : '#3a3e4a');
          else if (y >= 13) px(ctx, x, y, Math.floor((x + y) / 3) % 2 ? '#f8d030' : '#201c20');
          else px(ctx, x, y, x % 8 === 0 ? '#5c6474' : y === 5 ? '#9ca4b4' : '#7c8494');
        }
      }
      rect(ctx, x0, y0 + 4, T, 1, K);
      return;
    }
    for (let y = y0; y < y0 + alto; y++) {
      for (let x = x0; x < x0 + T; x++) {
        const h = hash2(x * 9, y * 7);
        px(ctx, x, y, h > 0.9 ? '#3a3e4a' : h < 0.06 ? '#525866' : '#454a56');
      }
    }
    if (comFrente) {
      rect(ctx, x0, y0 + alto, T, FRENTE, '#7c8494');
      rect(ctx, x0, y0 + alto, T, 1, '#9ca4b4');
      rect(ctx, x0, y0 + T - 1, T, 1, K);
    }
    // o contorno do lado de dentro (onde há chão ao lado)
    if (!maquina(g, c + 1, r) && c < COLS - 1) rect(ctx, x0 + T - 1, y0, 1, T, K);
    if (!maquina(g, c - 1, r) && c > 0) rect(ctx, x0, y0, 1, T, K);
    if (!maquina(g, c, r - 1) && r > 0) rect(ctx, x0, y0, T, 1, K);
  }

  // ---------- as máquinas ----------
  // as linhas de montagem (as máquinas em fileira deitada): a esteira com as placas de circuito
  function pintarEsteira(ctx, g, c, r, alto) {
    const x0 = c * T;
    const y0 = r * T;
    const esq = interna(g, c - 1, r);
    const dir = interna(g, c + 1, r);
    // os trilhos amarelos e a lona preta, com os roletes
    rect(ctx, x0, y0, T, alto, '#c8a018');
    rect(ctx, x0, y0, T, 1, '#f8d848');
    for (let x = x0; x < x0 + T; x++) {
      for (let y = y0 + 3; y < y0 + alto - 2; y++) px(ctx, x, y, x % 4 === 0 ? '#383c46' : '#262a32');
    }
    // a placa verde de circuito sobre a esteira, com os chips e os pontos de solda
    const h = hash2(c * 31 + r, r * 17 + c);
    const bx = x0 + 2 + Math.floor(h * 5);
    const by = y0 + 3;
    const bh = Math.max(3, alto - 6);
    rect(ctx, bx, by, 9, bh, '#1c6c3c');
    rect(ctx, bx, by, 9, 1, '#40a060');
    rect(ctx, bx + 2, by + 1, 3, Math.min(2, bh - 1), '#101018');
    px(ctx, bx + 6, by + 1, '#f8d030');
    px(ctx, bx + 7, by + bh - 1, '#f8d030');
    px(ctx, bx + 1, by + bh - 1, '#c8c8d0');
    // as pontas da linha: o motor de cada lado
    if (!esq) {
      rect(ctx, x0, y0, 3, alto, '#5c6474');
      rect(ctx, x0, y0, 3, 1, '#9ca4b4');
    }
    if (!dir) {
      rect(ctx, x0 + T - 3, y0, 3, alto, '#5c6474');
      rect(ctx, x0 + T - 3, y0, 3, 1, '#9ca4b4');
    }
  }

  // os armários e os painéis de controle (as máquinas em pé ou sozinhas)
  function pintarArmario(ctx, g, c, r, alto, e) {
    const x0 = c * T;
    const y0 = r * T;
    rect(ctx, x0, y0, T, alto, e.corpo);
    rect(ctx, x0, y0, 1, alto, e.claro);
    rect(ctx, x0 + T - 1, y0, 1, alto, e.escuro);
    // emenda com o armário de cima
    if (interna(g, c, r - 1)) rect(ctx, x0, y0, T, 1, e.escuro);
    else rect(ctx, x0, y0, T, 1, e.claro);
    const h = hash2(c * 13 + r * 5, r * 29 + c * 3);
    if (h < 0.45) {
      // as luzinhas e o visor
      rect(ctx, x0 + 3, y0 + 3, 10, 4, '#101018');
      rect(ctx, x0 + 4, y0 + 4, 8, 2, '#58d858');
      ['#58d858', '#f8d030', '#e83828'].forEach((cor, i) => px(ctx, x0 + 4 + i * 3, y0 + alto - 3, cor));
    } else {
      // as grades de ventilação
      for (let y = y0 + 3; y < y0 + alto - 2; y += 2) rect(ctx, x0 + 3, y, 10, 1, e.escuro);
    }
  }

  function pintarMaquina(ctx, g, c, r, e) {
    const x0 = c * T;
    const y0 = r * T;
    const comFrente = !maquina(g, c, r + 1);
    const alto = comFrente ? T - FRENTE : T;
    const deitada = interna(g, c - 1, r) || interna(g, c + 1, r);
    if (deitada) pintarEsteira(ctx, g, c, r, alto);
    else pintarArmario(ctx, g, c, r, alto, e);
    if (comFrente) {
      // a frente: na esteira, a armação cinza com os pés; no armário, a porta
      if (deitada) {
        rect(ctx, x0, y0 + alto, T, FRENTE, '#5c6474');
        rect(ctx, x0, y0 + alto, T, 1, '#7c8494');
        rect(ctx, x0 + 2, y0 + alto + 1, 2, FRENTE - 1, '#3a3e4a');
        rect(ctx, x0 + T - 4, y0 + alto + 1, 2, FRENTE - 1, '#3a3e4a');
      } else {
        rect(ctx, x0, y0 + alto, T, FRENTE, e.escuro);
        rect(ctx, x0 + 2, y0 + alto + 1, T - 4, FRENTE - 2, e.corpo);
        px(ctx, x0 + T - 5, y0 + alto + 2, '#c8c8d0');
      }
    }
    // o contorno onde há chão (ou parede) ao lado
    if (!interna(g, c, r - 1)) rect(ctx, x0, y0, T, 1, K);
    if (comFrente) rect(ctx, x0, y0 + T - 1, T, 1, K);
    if (!interna(g, c - 1, r)) rect(ctx, x0, y0, 1, T, K);
    if (!interna(g, c + 1, r)) rect(ctx, x0 + T - 1, y0, 1, T, K);
  }

  function pintarSala(ctx, numero) {
    const g = PLANTAS_FASE_8[numero];
    const e = ESTILOS[numero];
    for (let r = 0; r < LINHAS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (!maquina(g, c, r)) pintarChao(ctx, g, c, r, e);
      }
    }
    for (let r = 0; r < LINHAS; r++) {
      for (let c = 0; c < COLS; c++) {
        if (!maquina(g, c, r)) continue;
        if (borda(c, r)) pintarParede(ctx, g, c, r);
        else pintarMaquina(ctx, g, c, r, e);
      }
    }
  }

  // os sólidos: as máquinas e as paredes, juntando as casas seguidas de cada linha
  function solidos(numero) {
    const g = PLANTAS_FASE_8[numero];
    const lista = [];
    for (let r = 0; r < LINHAS; r++) {
      let ini = -1;
      for (let c = 0; c <= COLS; c++) {
        const m = c < COLS && maquina(g, c, r);
        if (m && ini < 0) ini = c;
        if (!m && ini >= 0) {
          lista.push({ x: ini * T, y: r * T, w: (c - ini) * T, h: T });
          ini = -1;
        }
      }
    }
    return lista;
  }

  // o herói (o canto de cima da caixa de colisão, de 10 x 6) parado na casa (c, r)
  const naCasa = (c, r) => ({ x: c * T + 3, y: r * T + 5 });

  return { T, pintarSala, solidos, naCasa };
}());

// a linha da planta em que está o "O" (o extintor de parede vai nessa altura, sempre na parede
// da direita)
const linhaDoPostoFase8 = (numero) => PLANTAS_FASE_8[numero].findIndex((l) => l.includes('O'));

function criarSalaFase8(numero) {
  const F = FABRICA_FASE_8;
  const OC = OCORRENCIA_FASE_8;
  const feridos = FERIDOS_FASE_8.filter((f) => f.sala === numero);
  // as portas: [área, direção, destino]
  const leste = { area: { x: 242, y: 6 * F.T, w: 14, h: F.T }, dir: 'right' };
  const oeste = { area: { x: 0, y: 6 * F.T, w: 14, h: F.T }, dir: 'left' };
  const PASSAGENS = {
    1: [
      {
        area: { x: 7 * F.T, y: 11 * F.T + 4, w: 2 * F.T, h: 12 },
        dir: 'down',
        destino: { mapa: 'fase-8-rua', x: 123, y: 84, dir: 'down' },
      },
      { ...leste, destino: { mapa: 'fase-8-fabrica-2', ...F.naCasa(1, 6), dir: 'right' } },
    ],
    2: [
      { ...oeste, destino: { mapa: 'fase-8-fabrica-1', ...F.naCasa(14, 6), dir: 'left' } },
      { ...leste, destino: { mapa: 'fase-8-fabrica-3', ...F.naCasa(1, 6), dir: 'right' } },
    ],
    3: [
      { ...oeste, destino: { mapa: 'fase-8-fabrica-2', ...F.naCasa(14, 6), dir: 'left' } },
    ],
  };
  const SPAWN = { 1: { x: 123, y: 165 }, 2: F.naCasa(1, 6), 3: F.naCasa(1, 6) };
  // o curioso entra pela porta por onde o herói veio: a do sul, na sala 1; a do oeste, nas outras
  const CURIOSO = {
    1: { entra: { x: 128, y: 190 }, rota: [{ x: 128, y: 166 }] },
    2: { entra: { x: 4, y: 104 }, rota: [{ x: 24, y: 104 }] },
    3: { entra: { x: 4, y: 104 }, rota: [{ x: 24, y: 104 }] },
  };

  return {
    nome: `fase-8-fabrica-${numero}`,
    tileset: TILESET_URBANO,
    grade: Array.from({ length: WORLD_ROWS }, () => 's'.repeat(WORLD_COLS)),
    // o pé de cada chama é o pé da frente da máquina (+1, para desenhar na frente dela)
    focos: FOCOS_FASE_8[numero].map(([c, r]) => ({
      x: c * F.T + 8, y: (r + 1) * F.T + 1, elevacao: 9, tamanho: 0.7, eletrico: true, duracao: DURACAO_FOCO_FASE_8,
    })),
    // o extintor de pó químico na parede da direita, na altura do "O" da planta: de frente
    // para ele, segurando "A", recarrega o pó químico (como o hidrante faz com a água)
    props: [{ tipo: 'extintorParedePo', x: 15 * F.T + 1, y: linhaDoPostoFase8(numero) * F.T + 13 }],
    sorteio: OC,
    // a interdição do portão, lá na rua: sem a fita, 2 s depois de o herói entrar em qualquer
    // sala da fábrica, um curioso entra atrás e é fim de jogo (na rua, a contagem zera)
    isolar: 'fase-8-rua',
    invasao: {
      npc: 'homem', fala: FALAS_FASE_8.curioso, prazo: 2, soNasSalas: SALAS_FASE_8, ...CURIOSO[numero],
    },
    // a luz da fábrica vem da rede da rua: cortada pelo serviço de energia, as salas ficam no
    // escuro (só a lanterna do capacete, as chamas e as claridades abaixo)
    circuitoGeral: CIRCUITO_FASE_8,
    circuitos: [CIRCUITO_FASE_8],
    // no escuro: a placa do extintor de parede (fotoluminescente) e, na sala 1, a claridade
    // da rua entrando pelo portão
    luzes: [
      { x: 15 * F.T + 5, y: linhaDoPostoFase8(numero) * F.T - 5, rx: 8, ry: 8, forca: 0.8 },
      ...(numero === 1 ? [{ x: 8 * F.T, y: WORLD_H - 2, rx: 22, ry: 30, forca: 0.9 }] : []),
    ],
    solidos: F.solidos(numero),
    // os trabalhadores feridos desta sala, sentados no chão
    get npcs() {
      return feridos.map((f) => ({
        tipo: 'operarioFerido',
        x: f.c * F.T + 8,
        y: f.r * F.T + 15,
        get fala() { return OC.falaFerido(f.id); },
        aoFalar: () => OC.falarComFerido(f.id),
      }));
    },
    // falou com um ferido daqui e ainda não chamou a ambulância: ele não deixa o herói sair
    saidaBloqueada: () => OC.saidaBloqueada(numero),
    passagens: PASSAGENS[numero],
    spawn: SPAWN[numero],
    pintarFundo: (ctx) => F.pintarSala(ctx, numero),
  };
}

const FASES_8_FABRICA = [1, 2, 3].map(criarSalaFase8);
