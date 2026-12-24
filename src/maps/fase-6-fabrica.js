// fase-6-fabrica — a fábrica de produtos inflamáveis da fase 6, por dentro, em quatro salas
// (vistas de cima, como no desenho do usuário):
//
//     [4][3]
//     [1][2]
//
// Sala 1: entra-se pela porta da rua, embaixo. Na parede do fundo, o padrão de energia, que
// liga e desliga a luz da fábrica inteira. A porta para a 2 fica na parede da direita; a
// passagem do fundo, para a 4, existe só em tese: está bloqueada por latas de produto
// inflamável, que não saem do lugar (o "A" de frente para uma só dá o aviso de perigo).
// Machado numa lata é explosão e fim de jogo. Sem a interdição da porta da rua, 2 segundos depois de o herói
// entrar um curioso entra atrás e é fim de jogo (saindo antes, a contagem zera).
// Sala 2: portas para a 1 (esquerda) e para a 3 (fundo).
// Sala 3: portas para a 2 (embaixo) e para a 4 (esquerda).
// Sala 4: porta para a 3 (direita) e a passagem bloqueada para a 1 (embaixo). O ladrão corre
// por ela, sempre fugindo do herói.
//
// Caixas e latas espalhadas por todas as salas; numa das caixas das salas 2, 3 ou 4 (sorteada)
// está o trabalhador preso. Quebrada a caixa, ele sai e vai esperar lá fora.

// o pé da parede do fundo, o contorno e o padrão de energia (a caixa cinza com o raio amarelo)
const FUNDO_FABRICA = 40;
const K_FABRICA = PAL.contorno;
const SPRITE_PADRAO_FASE_6 = makeSprite([
  ".KKKKKKKKKKK.",
  "KLLLLLLLLLLLK",
  "KLGGGGGGGGGDK",
  "KLGGGGGKKKGDK",
  "KLGGGGKYYKGDK",
  "KLGGGKYYKGGDK",
  "KLGGKYYKKKGDK",
  "KLGKYYYYYKGDK",
  "KLGKKKYYKGGDK",
  "KLGGKYYKGGGDK",
  "KLGGKYKGGGGDK",
  "KLGGKKGGGGGDK",
  "KLGGGGGGGGGDK",
  "KLGGGGGGGGGDK",
  "KDDDDDDDDDDDK",
  ".KKKKKKKKKKK.",
], { K: K_FABRICA, L: "#c8ced8", G: "#8890a0", D: "#5c6474", Y: "#f8d030" });

// as caixas de cada sala (o trabalhador fica numa delas, sorteada em OCORRENCIA_FASE_6)
// (pilhas: duas caixas ou latas com 8 px de diferença no y ficam uma "atrás" da outra)
const CAIXAS_FASE_6 = Object.fromEntries(Object.entries({
  'fase-6-fabrica-1': [
    [40, 150], [40, 158], [62, 158], [100, 140], [150, 140], [168, 140],
    [196, 66], [214, 66], [232, 66], [214, 86],
  ],
  'fase-6-fabrica-2': [
    [64, 70], [82, 70], [200, 96], [218, 96], [218, 104], [96, 150], [96, 158],
    [214, 170], [40, 140], [150, 170], [170, 120], [60, 110],
  ],
  'fase-6-fabrica-3': [
    [40, 64], [40, 72], [40, 88], [130, 64], [148, 64], [150, 110], [214, 72], [214, 150], [214, 158],
    [70, 160], [80, 180], [150, 140], [168, 140], [200, 120], [60, 110],
  ],
  'fase-6-fabrica-4': [
    [50, 76], [196, 72], [120, 112], [60, 160], [228, 170], [130, 64], [150, 130], [80, 100],
    [180, 124], [22, 176], [228, 80],
  ],
}).map(([sala, lista]) => [sala, lista.map(([x, y]) => ({ x, y }))]));

// setas: a rota de fuga até a porta da rua ([x, y, direção]: o canto de cima da seta, de 7x7),
// num caminho livre de caixas e latas
function criarSalaFabrica({ numero, portas, latas, setas = [], placas = [84, 172], extra = {}, pintarExtra = null }) {
  const nome = `fase-6-fabrica-${numero}`;
  const rotaDeFuga = setas.map(([x, y, dir]) => ({ x, y, dir }));
  const OC = OCORRENCIA_FASE_6;
  const LADO = 8;
  const FUNDO = 40;
  const FRENTE = 6;
  const VAO = { x: 112, w: 32 }; // as portas do fundo e da frente
  const VAO_LADO = { y: 92, h: 36 }; // as portas das paredes dos lados
  const K = PAL.contorno;

  // ---------- o cenário ----------
  function pintarPiso(ctx) {
    for (let y = FUNDO; y < WORLD_H; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        const h = hash2(x * 7 + numero * 31, y * 13);
        px(ctx, x, y, h > 0.92 ? '#62786e' : h < 0.05 ? '#8aa094' : '#72887e');
      }
    }
    // as juntas do piso de epóxi e as faixas amarelas do corredor de circulação
    [64, 128, 192].forEach((x) => rect(ctx, x, FUNDO, 1, WORLD_H - FUNDO, '#5a6e64'));
    rect(ctx, 0, 116, WORLD_W, 1, '#5a6e64');
    [[20, 50, 216, 2], [20, 176, 216, 2], [20, 50, 2, 128], [234, 50, 2, 128]].forEach(([x, y, w, h]) => {
      rect(ctx, x, y, w, h, '#d8b830');
    });
    // a área zebrada de "não pare aqui" diante de cada porta
    const zebra = (x0, y0, w, h) => {
      for (let y = y0; y < y0 + h; y++) {
        for (let x = x0; x < x0 + w; x++) if (Math.floor((x + y) / 3) % 2 === 0) px(ctx, x, y, '#c8a828');
      }
    };
    if (portas.norte) zebra(VAO.x, FUNDO + 2, VAO.w, 6);
    if (portas.sul) zebra(VAO.x, WORLD_H - FRENTE - 8, VAO.w, 6);
    // manchas de produto derramado
    fillEllipse(ctx, 84 + numero * 20, 132, 9, 3, 'rgba(90,40,24,0.25)');
    fillEllipse(ctx, 190 - numero * 14, 64, 6, 2, 'rgba(90,40,24,0.25)');
    // as setas fotoluminescentes da rota de fuga, no chão (as mesmas do prédio da fase 2)
    pintarSetasRota(ctx, rotaDeFuga);
  }

  // uma prateleira de aço encostada no fundo, com galões e frascos coloridos
  function pintarPrateleira(ctx, x) {
    rect(ctx, x - 1, 8, 42, 30, K);
    rect(ctx, x, 9, 40, 28, '#3c4450');
    [9, 18, 27].forEach((y) => {
      rect(ctx, x, y + 8, 40, 2, '#a8b0bc');
      rect(ctx, x, y + 8, 40, 1, '#d0d6de');
    });
    rect(ctx, x, 9, 2, 28, '#6c7684');
    rect(ctx, x + 38, 9, 2, 28, '#6c7684');
    const cores = ['#d82818', '#f8c020', '#3878d8', '#9a4028', '#40a050', '#f87818'];
    [10, 19, 28].forEach((y, fileira) => {
      for (let i = 0; i < 5; i++) {
        const cor = cores[(i + fileira * 2 + x) % cores.length];
        const gx = x + 4 + i * 7;
        rect(ctx, gx, y + 1, 5, 7, K);
        rect(ctx, gx + 1, y + 2, 3, 5, cor);
        px(ctx, gx + 1, y + 2, '#f8f8f8');
        rect(ctx, gx + 2, y, 1, 1, K);
      }
    });
  }

  function pintarParedes(ctx, estado) {
    // o fundo: blocos de concreto pintados de verde-claro, com a barra cinza embaixo
    for (let y = 0; y < FUNDO; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        const fiada = Math.floor(y / 6);
        const junta = y % 6 === 5 || (x + (fiada % 2) * 8) % 16 === 0;
        px(ctx, x, y, junta ? '#8a9c8e' : hash2(x * 3, y * 5) > 0.9 ? '#a8bcae' : '#b8ccbe');
      }
    }
    rect(ctx, 0, 0, WORLD_W, 3, '#4c5462');
    for (let x = 0; x < WORLD_W; x++) rect(ctx, x, FUNDO - 4, 1, 3, Math.floor(x / 3) % 2 ? '#f8d030' : '#201c20');
    rect(ctx, 0, FUNDO - 1, WORLD_W, 1, K);
    rect(ctx, 0, FUNDO, WORLD_W, 2, PAL.sombra);

    // as prateleiras e as placas de perigo, longe das portas
    [24, 192].forEach((x) => pintarPrateleira(ctx, x));
    placas.forEach((x) => pintarPlacaInflamavel(ctx, x, 18, false));

    // a porta do fundo: o vão escuro com o batente de aço
    if (portas.norte) {
      rect(ctx, VAO.x - 2, 8, VAO.w + 4, FUNDO - 8, K);
      rect(ctx, VAO.x - 1, 9, 1, FUNDO - 10, '#d0d6de');
      rect(ctx, VAO.x + VAO.w, 9, 1, FUNDO - 10, '#707a88');
      rect(ctx, VAO.x, 9, VAO.w, FUNDO - 9, '#14121a');
      rect(ctx, VAO.x, FUNDO - 6, VAO.w, 6, '#24202a');
      // o número da sala do outro lado, na plaquinha em cima
      const p = { x: VAO.x + 11, y: 1 };
      rect(ctx, p.x - 1, p.y - 1, 12, 8, K);
      rect(ctx, p.x, p.y, 10, 6, '#20a050');
      FONTE.escrever(ctx, String(portas.norte.sala), p.x + 3, p.y - 1, '#f8f8f8');
    }

    // as paredes dos lados (com o vão da porta, quando há)
    const lado = (x, comPorta) => {
      rect(ctx, x, 0, LADO, WORLD_H, '#5c6676');
      rect(ctx, x === 0 ? LADO - 1 : x, 0, 1, WORLD_H, K);
      if (!comPorta) return;
      // o vão: o piso continua e o batente de aço fecha em cima e embaixo
      for (let y = VAO_LADO.y; y < VAO_LADO.y + VAO_LADO.h; y++) {
        for (let xx = x; xx < x + LADO; xx++) px(ctx, xx, y, hash2(xx * 7, y * 13) > 0.9 ? '#62786e' : '#72887e');
      }
      rect(ctx, x, VAO_LADO.y - 3, LADO, 3, K);
      rect(ctx, x, VAO_LADO.y - 2, LADO, 1, '#d0d6de');
      rect(ctx, x, VAO_LADO.y + VAO_LADO.h, LADO, 3, K);
      rect(ctx, x, VAO_LADO.y + VAO_LADO.h + 1, LADO, 1, '#a8b0bc');
    };
    lado(0, !!portas.oeste);
    lado(WORLD_W - LADO, !!portas.leste);

    // a parede da frente, com o vão embaixo
    const yf = WORLD_H - FRENTE;
    const pedacos = portas.sul ? [[0, VAO.x], [VAO.x + VAO.w, WORLD_W - VAO.x - VAO.w]] : [[0, WORLD_W]];
    pedacos.forEach(([x, w]) => {
      rect(ctx, x, yf, w, FRENTE, '#5c6676');
      rect(ctx, x, yf - 1, w, 1, K);
      rect(ctx, x, yf, w, 1, '#7c8694');
    });
    if (portas.sul && portas.sul.mapa === 'fase-6-rua' && !estado.semEnergia) {
      fillEllipse(ctx, VAO.x + VAO.w / 2, WORLD_H - 2, 22, 10, 'rgba(255,248,220,0.18)');
    }
    if (pintarExtra) pintarExtra(ctx, estado);
  }

  // ---------- paredes e passagens ----------
  const solidos = [{ x: 0, y: 0, w: WORLD_W, h: FUNDO }];
  const paredeLado = (x, comPorta) => {
    if (!comPorta) {
      solidos.push({ x, y: 0, w: LADO, h: WORLD_H });
      return;
    }
    solidos.push({ x, y: 0, w: LADO, h: VAO_LADO.y });
    solidos.push({ x, y: VAO_LADO.y + VAO_LADO.h, w: LADO, h: WORLD_H - VAO_LADO.y - VAO_LADO.h });
  };
  paredeLado(0, !!portas.oeste);
  paredeLado(WORLD_W - LADO, !!portas.leste);
  if (portas.sul) {
    solidos.push({ x: 0, y: WORLD_H - FRENTE, w: VAO.x, h: FRENTE });
    solidos.push({ x: VAO.x + VAO.w, y: WORLD_H - FRENTE, w: WORLD_W - VAO.x - VAO.w, h: FRENTE });
  } else solidos.push({ x: 0, y: WORLD_H - FRENTE, w: WORLD_W, h: FRENTE });

  const passagens = [];
  if (portas.norte) passagens.push({ area: { x: VAO.x + 8, y: FUNDO - 2, w: VAO.w - 16, h: 8 }, dir: 'up', destino: portas.norte });
  if (portas.sul) passagens.push({ area: { x: VAO.x, y: WORLD_H - 12, w: VAO.w, h: 12 }, dir: 'down', destino: portas.sul });
  if (portas.leste) {
    passagens.push({ area: { x: WORLD_W - 14, y: VAO_LADO.y, w: 14, h: VAO_LADO.h }, dir: 'right', destino: portas.leste });
  }
  if (portas.oeste) passagens.push({ area: { x: 0, y: VAO_LADO.y, w: 14, h: VAO_LADO.h }, dir: 'left', destino: portas.oeste });

  return {
    nome,
    grade: Array.from({ length: WORLD_ROWS }, () => 's'.repeat(WORLD_COLS)),
    tileset: TILESET_URBANO,
    solidos,
    props: latas.map(([x, y]) => ({ tipo: 'lataInflamavel', x, y })),
    caixas: CAIXAS_FASE_6[nome],
    passagens,
    focos: [],
    // a luz da fábrica inteira depende do padrão de energia da sala 1
    circuitos: [CIRCUITO_FASE_6],
    // no escuro, as setas da rota de fuga brilham e, na sala 1, entra a claridade da rua pela
    // porta (fora isso, só a lanterna do capacete)
    luzes: [
      ...luzesDasSetas(rotaDeFuga),
      ...(portas.sul && portas.sul.mapa === 'fase-6-rua'
        ? [{ x: VAO.x + VAO.w / 2, y: WORLD_H - 2, rx: 22, ry: 30, forca: 0.7 }] : []),
    ],
    // o serviço de energia atende, mas não corta a luz da fábrica
    energiaRecusada: FALAS_FASE_6.energia,
    sorteio: OC,
    // o trabalhador preso pede socorro quando o herói entra na sala dele
    aoEntrar() {
      const t = OC.trabalhador;
      if (t.estado === 'preso' && t.sala === nome) CaixaTexto.abrir(FALAS_FASE_6.socorro);
    },
    spawn: { x: 123, y: 168 },
    pintarFundo(ctx, estado) {
      pintarPiso(ctx);
      pintarParedes(ctx, estado || {});
    },
    // a cada quadro: a luz apagada assusta o ladrão; a caixa do trabalhador quebrada o solta;
    // e, na sala 4, a corrida do ladrão
    efeitos(dt, ps, ctx) {
      if (ctx.semLuz) OC.assustar();
      const t = OC.trabalhador;
      if (t.estado === 'preso' && t.sala === nome && ctx.caixas[t.caixa] && ctx.caixas[t.caixa].quebrada) {
        const c = ctx.caixas[t.caixa];
        OC.soltar();
        // no lugar exato da caixa (a pegada dele cabe na dela, onde o herói não estava)
        ctx.adicionarNpc({ tipo: 'operarioPreso', x: c.x, y: c.y, fala: FALAS_FASE_6.salvo });
        CaixaTexto.abrir(FALAS_FASE_6.saiu);
      }
      const n = ctx.npcs.find((npc) => npc.tipo === 'ladraoSolto');
      if (!n) return;
      OC.moverLadrao(dt, n, ctx.heroi);
      const L = OC.ladrao;
      n.x = L.x;
      n.y = L.y;
      n.sortY = L.y;
      n.medo = L.medo;
      n.fala = OC.falaLadrao;
      n.areaFala.x = L.x + n.def.areaFala.ox;
      n.areaFala.y = L.y + n.def.areaFala.oy;
    },
    ...extra,
  };
}

// a sala 1: o padrão de energia no fundo, à esquerda da passagem bloqueada
const PADRAO_FASE_6 = { x: 166, y: 14 };

const FASE_6_FABRICA_1 = criarSalaFabrica({
  numero: 1,
  setas: [
    [228, 106, 'left'], [204, 106, 'left'], [180, 106, 'left'], [156, 106, 'left'],
    [124, 106, 'down'], [124, 130, 'down'], [124, 154, 'down'],
  ],
  placas: [84],
  portas: {
    norte: { mapa: 'fase-6-fabrica-4', x: 123, y: 168, dir: 'up', sala: 4 },
    sul: { mapa: 'fase-6-rua', x: 123, y: 84, dir: 'down' },
    leste: { mapa: 'fase-6-fabrica-2', x: 12, y: 106, dir: 'right' },
  },
  // as latas que fecham a passagem para a sala 4: uma fileira na frente e duas colunas dos
  // lados, até a parede (sem vão por onde o herói passe); e algumas espalhadas
  latas: [
    [103, 68], [117, 68], [131, 68], [145, 68], [159, 68],
    [103, 60], [103, 52], [159, 60], [159, 52],
    [22, 60], [36, 60], [22, 68], [36, 68],
    [56, 100], [70, 100], [56, 108],
    [200, 160], [214, 160], [228, 160], [228, 152],
    [84, 176], [176, 176],
  ],
  pintarExtra(ctx, estado) {
    // o padrão de energia: a caixa cinza com o raio amarelo, a luzinha (verde ligada,
    // vermelha desligada) e o eletroduto subindo
    const { x, y } = PADRAO_FASE_6;
    rect(ctx, x + 5, 3, 3, y - 3, K_FABRICA);
    rect(ctx, x + 6, 3, 1, y - 3, '#a8b0bc');
    ctx.drawImage(SPRITE_PADRAO_FASE_6, x, y);
    px(ctx, x + 10, y + 12, estado.semEnergia ? '#e02818' : '#40c040');
  },
  extra: {
    pontos: [{
      x: PADRAO_FASE_6.x - 2, y: FUNDO_FABRICA - 12, w: 17, h: 12,
      interacao: 'quadroEnergia',
      circuitos: [{ nome: 'Luz da fábrica', chave: CIRCUITO_FASE_6 }],
    }],
    // a interdição é a da porta, lá na rua: sem ela, 2 segundos depois de o herói entrar,
    // um curioso entra pela porta e é fim de jogo (saindo antes, a contagem zera)
    isolar: 'fase-6-rua',
    invasao: {
      npc: 'homem',
      fala: FALAS_FASE_6.curioso,
      prazo: 2,
      soNaSala: true,
      entra: { x: 128, y: 188 },
      rota: [{ x: 128, y: 156 }],
    },
  },
});

const FASE_6_FABRICA_2 = criarSalaFabrica({
  numero: 2,
  setas: [
    [124, 48, 'left'], [100, 48, 'left'], [94, 62, 'down'], [78, 74, 'left'], [54, 74, 'left'], [30, 74, 'left'],
    [12, 80, 'down'], [12, 104, 'left'],
  ],
  portas: {
    norte: { mapa: 'fase-6-fabrica-3', x: 123, y: 168, dir: 'up', sala: 3 },
    oeste: { mapa: 'fase-6-fabrica-1', x: 232, y: 106, dir: 'left' },
  },
  latas: [
    [28, 60], [42, 60], [28, 68],
    [176, 62], [190, 62], [204, 62], [190, 70],
    [226, 140], [226, 148], [212, 148],
    [60, 172], [74, 172],
    [118, 128], [132, 128], [118, 136],
    [160, 96],
  ],
});

const FASE_6_FABRICA_3 = criarSalaFabrica({
  numero: 3,
  setas: [
    [12, 106, 'right'], [36, 106, 'right'], [52, 114, 'right'], [76, 114, 'up'], [86, 100, 'right'], [110, 100, 'right'],
    [124, 110, 'down'], [124, 134, 'down'], [124, 158, 'down'],
  ],
  portas: {
    sul: { mapa: 'fase-6-fabrica-2', x: 123, y: 46, dir: 'down' },
    oeste: { mapa: 'fase-6-fabrica-4', x: 232, y: 106, dir: 'left' },
  },
  latas: [
    [60, 64], [74, 64], [60, 72],
    [176, 90], [190, 90], [176, 98],
    [96, 130], [110, 130],
    [180, 160], [194, 160],
    [30, 150], [30, 158],
    [220, 56], [234, 56],
  ],
});

const FASE_6_FABRICA_4 = criarSalaFabrica({
  numero: 4,
  setas: [
    [40, 164, 'right'], [64, 164, 'right'], [80, 156, 'up'], [82, 134, 'up'], [92, 120, 'right'], [116, 120, 'right'],
    [150, 134, 'right'], [174, 134, 'right'], [192, 128, 'up'], [208, 120, 'right'], [232, 114, 'right'],
  ],
  portas: {
    sul: { mapa: 'fase-6-fabrica-1', x: 123, y: 44, dir: 'down' },
    leste: { mapa: 'fase-6-fabrica-3', x: 12, y: 106, dir: 'right' },
  },
  latas: [
    // a fileira que fecha, deste lado, a passagem para a sala 1 (entre ela e a parede da
    // frente não sobra vão por onde o herói passe)
    [103, 182], [117, 182], [131, 182], [145, 182], [159, 182],
    [60, 60], [90, 64], [104, 64], [200, 60], [214, 60],
    [160, 84], [174, 88],
    [36, 120], [36, 128], [50, 128],
    [210, 150], [100, 150],
    [150, 170], [164, 170],
  ],
});

// o ladrão, correndo pela sala (a posição dele vem da ocorrência, ver "efeitos"). A lista é
// montada na hora em que o herói entra (um getter: não dá para pô-lo no "extra", que é
// espalhado na criação da sala, antes de a ocorrência começar)
Object.defineProperty(FASE_6_FABRICA_4, 'npcs', {
  get() {
    const L = OCORRENCIA_FASE_6.ladrao;
    return [{
      tipo: 'ladraoSolto', x: L.x, y: L.y, medo: L.medo,
      fala: OCORRENCIA_FASE_6.falaLadrao,
      atendeMachado: true,
      aoFalar: () => OCORRENCIA_FASE_6.falarLadrao(),
    }];
  },
});

const FASES_6_FABRICA = [FASE_6_FABRICA_1, FASE_6_FABRICA_2, FASE_6_FABRICA_3, FASE_6_FABRICA_4];
