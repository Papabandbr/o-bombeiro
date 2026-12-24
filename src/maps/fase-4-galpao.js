// fase-4-galpao — o galpão da fase 4, por dentro, em duas salas parecidas: piso de concreto,
// paredes de chapa ondulada e o maquinário (tornos, prensas e quadros de força), cada máquina
// com um foco de fogo elétrico (só o pó químico apaga). Pelo chão, vários focos de fogo comum.
// Lá no alto, focos de fogo comum que só o jato alto alcança: saindo pelas janelas da parede
// do fundo e em cima das máquinas mais altas.
//
// Sala 1 (fase-4-galpao): entra-se pelo portão da rua, embaixo. No meio da sala, uma
// fileira de focos entre as máquinas fecha a passagem; no fundo, a saída para a sala 2 está
// tomada pelo fogo. Sem a interdição do portão (os cones da rua), 2 segundos depois de o herói
// entrar um curioso entra atrás e é fim de jogo; saindo da sala antes disso, a contagem zera.
//
// Sala 2 (fase-4-galpao-2): entra-se por baixo, vindo da sala 1. Mais focos de fogo comum e
// as máquinas em outros lugares.

// a sala: parede do fundo (com ou sem a saída), as laterais e a parede da frente com o vão
// embaixo. maquinas: [{ tipo, x, y }] (cada uma com o seu fogo elétrico, ver FOGO_DA_MAQUINA);
// tambores: [{ x, y }]; focos: os de fogo comum; norte/sul: os destinos das passagens
function criarSalaGalpao({ nome, maquinas, tambores, focos, norte = null, sul, extra = {} }) {
  const LADO = 8;
  const FUNDO = 40;
  const FRENTE = 6;
  const vao = { x: 112, w: 32 }; // o vão das portas, no fundo e na frente
  const K = PAL.contorno;

  function pintarPiso(ctx) {
    for (let y = FUNDO; y < WORLD_H; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        const h = hash2(x * 7 + nome.length, y * 13);
        px(ctx, x, y, h > 0.9 ? '#7c7872' : h < 0.05 ? '#9a968e' : '#8a8680');
      }
    }
    [64, 128, 192].forEach((x) => rect(ctx, x, FUNDO, 1, WORLD_H - FUNDO, '#6c6862'));
    rect(ctx, 0, 116, WORLD_W, 1, '#6c6862');
    // manchas de óleo perto das máquinas
    maquinas.forEach((m, i) => {
      fillEllipse(ctx, m.x + (i % 2 ? 10 : -12), m.y + 6, 7, 2, 'rgba(32,28,40,0.22)');
    });
  }

  function pintarParedes(ctx) {
    // o fundo, de chapa ondulada, com as janelas lá no alto e a zebra no rodapé
    const vinco = ['#9aa4b2', '#76808e', '#5a6472', '#76808e'];
    for (let x = 0; x < WORLD_W; x++) rect(ctx, x, 0, 1, FUNDO, vinco[x % 4]);
    rect(ctx, 0, 0, WORLD_W, 3, '#3c4450');
    [28, 68, 172, 212].forEach((x) => {
      rect(ctx, x - 1, 6, 18, 7, K);
      rect(ctx, x, 7, 16, 5, '#90b8d0');
      rect(ctx, x, 7, 16, 1, '#c0e0f0');
      rect(ctx, x + 8, 7, 1, 5, K);
    });
    for (let x = 0; x < WORLD_W; x++) rect(ctx, x, FUNDO - 4, 1, 3, Math.floor(x / 3) % 2 ? '#f8d030' : '#201c20');
    rect(ctx, 0, FUNDO - 1, WORLD_W, 1, K);
    rect(ctx, 0, FUNDO, WORLD_W, 2, PAL.sombra);

    // a saída do fundo: o vão escuro com o batente de aço e a plaquinha verde de saída
    if (norte) {
      rect(ctx, vao.x - 2, 14, vao.w + 4, FUNDO - 14, K);
      rect(ctx, vao.x - 1, 15, 1, FUNDO - 16, '#d0d6de');
      rect(ctx, vao.x + vao.w, 15, 1, FUNDO - 16, '#707a88');
      rect(ctx, vao.x, 15, vao.w, FUNDO - 15, '#14121a');
      rect(ctx, vao.x, FUNDO - 6, vao.w, 6, '#24202a');
      const p = { x: vao.x + 9, y: 5 };
      rect(ctx, p.x - 1, p.y - 1, 16, 8, K);
      rect(ctx, p.x, p.y, 14, 6, '#20a050');
      rect(ctx, p.x, p.y, 14, 1, '#60d080');
      // o bonequinho correndo para a porta
      [[3, 1], [3, 2], [2, 3], [4, 3], [3, 3], [2, 4], [4, 4], [8, 1], [9, 1], [8, 2], [9, 2], [8, 3], [9, 3], [8, 4], [9, 4]]
        .forEach(([x, y]) => px(ctx, p.x + x, p.y + y, '#f8f8f8'));
    }

    // as laterais
    rect(ctx, 0, 0, LADO, WORLD_H, '#4c5462');
    rect(ctx, WORLD_W - LADO, 0, LADO, WORLD_H, '#4c5462');
    rect(ctx, LADO - 1, 0, 1, WORLD_H, K);
    rect(ctx, WORLD_W - LADO, 0, 1, WORLD_H, K);

    // a parede da frente, dos dois lados do vão
    const yf = WORLD_H - FRENTE;
    [[0, vao.x], [vao.x + vao.w, WORLD_W - vao.x - vao.w]].forEach(([x, w]) => {
      rect(ctx, x, yf, w, FRENTE, '#4c5462');
      rect(ctx, x, yf - 1, w, 1, K);
      rect(ctx, x, yf, w, 1, '#6c7684');
    });
    fillEllipse(ctx, vao.x + vao.w / 2, WORLD_H - 2, 22, 10, 'rgba(255,248,220,0.18)');
  }

  const passagens = [
    {
      area: { x: vao.x, y: WORLD_H - 12, w: vao.w, h: 12 },
      dir: 'down',
      destino: sul,
    },
  ];
  // a saída do fundo só pega com o herói bem no meio do vão (os focos na frente dela ocupam
  // a largura toda: enquanto estiverem acesos, não há como chegar)
  if (norte) passagens.push({ area: { x: vao.x + 8, y: FUNDO - 2, w: vao.w - 16, h: 8 }, dir: 'up', destino: norte });

  return {
    nome,
    grade: Array.from({ length: WORLD_ROWS }, () => 's'.repeat(WORLD_COLS)),
    tileset: TILESET_URBANO,
    solidos: [
      { x: 0, y: 0, w: WORLD_W, h: FUNDO },
      { x: 0, y: 0, w: LADO, h: WORLD_H },
      { x: WORLD_W - LADO, y: 0, w: LADO, h: WORLD_H },
      { x: 0, y: WORLD_H - FRENTE, w: vao.x, h: FRENTE },
      { x: vao.x + vao.w, y: WORLD_H - FRENTE, w: WORLD_W - vao.x - vao.w, h: FRENTE },
    ],
    props: [
      ...maquinas.map((m) => ({ tipo: m.tipo, x: m.x, y: m.y })),
      ...tambores.map((t) => ({ tipo: 'tambor', x: t.x, y: t.y })),
    ],
    passagens,
    focos: [
      ...maquinas.map((m) => FOGO_DA_MAQUINA[m.tipo](m.x, m.y)),
      ...focos.map((f) => ({ classe: 'A', ...f })),
    ],
    spawn: { x: 123, y: 168 },
    pintarFundo(ctx) {
      pintarPiso(ctx);
      pintarParedes(ctx);
    },
    ...extra,
  };
}

// focos que só o jato alto alcança: o fogo saindo por uma das janelas lá no alto da parede
// do fundo (centros em x 36, 76, 180 e 220; a parede barra o jato reto) e o fogo em cima da
// coroa de uma prensa ou no tampo de um quadro de força postos em (x, y) (o jato reto passa
// por baixo)
const fogoNaJanela = (x) => ({ x, y: 16, telhado: true, tamanho: 0.65 });
const fogoNaPrensa = (x, y) => ({ x, y: y + 1, elevacao: 37, tamanho: 0.75, alto: true });
const fogoNoQuadro = (x, y) => ({ x: x + 3, y: y + 1, elevacao: 33, tamanho: 0.7, alto: true });

const FASE_4_GALPAO = criarSalaGalpao({
  nome: 'fase-4-galpao',
  // a fileira do meio: torno, tambores, prensa e torno, com os focos tapando os vãos
  maquinas: [
    { tipo: 'torno', x: 34, y: 118 },
    { tipo: 'prensa', x: 162, y: 118 },
    { tipo: 'torno', x: 224, y: 118 },
    { tipo: 'quadroForca', x: 40, y: 74 },
  ],
  tambores: [{ x: 90, y: 118 }, { x: 102, y: 118 }, { x: 212, y: 70 }, { x: 224, y: 73 }],
  focos: [
    // fechando a passagem no meio da sala
    { x: 64, y: 115 },
    { x: 76, y: 113, tamanho: 0.9 },
    { x: 116, y: 114 },
    { x: 128, y: 112, tamanho: 1.1 },
    { x: 140, y: 115 },
    { x: 184, y: 113, tamanho: 0.9 },
    { x: 196, y: 115 },
    // tomando a saída do fundo
    { x: 116, y: 52 },
    { x: 128, y: 50, tamanho: 1.1 },
    { x: 140, y: 52 },
    // espalhados
    { x: 92, y: 70, tamanho: 0.8 },
    { x: 170, y: 82, tamanho: 0.9 },
    { x: 54, y: 164, tamanho: 0.8 },
    { x: 200, y: 156 },
    // lá no alto: só o jato alto
    fogoNaJanela(76),
    fogoNaJanela(220),
    fogoNaPrensa(162, 118),
  ],
  norte: { mapa: 'fase-4-galpao-2', x: 123, y: 168, dir: 'up' },
  sul: { mapa: 'fase-4-rua', x: 123, y: 84, dir: 'down' },
  extra: {
    concluiApagando: SALAS_FASE_4,
    // a interdição é a do portão, lá na rua: sem ela, 2 segundos depois de o herói entrar,
    // um curioso entra pelo portão e é fim de jogo (saindo antes, a contagem zera)
    isolar: 'fase-4-rua',
    invasao: {
      npc: 'homem',
      fala: FALAS_FASE_4.curioso,
      prazo: 2,
      soNaSala: true,
      entra: { x: 128, y: 188 },
      rota: [{ x: 128, y: 150 }],
    },
  },
});

const FASE_4_GALPAO_2 = criarSalaGalpao({
  nome: 'fase-4-galpao-2',
  maquinas: [
    { tipo: 'prensa', x: 52, y: 96 },
    { tipo: 'quadroForca', x: 208, y: 70 },
    { tipo: 'torno', x: 150, y: 132 },
    { tipo: 'torno', x: 64, y: 160 },
    { tipo: 'prensa', x: 216, y: 160 },
  ],
  tambores: [{ x: 176, y: 64 }, { x: 188, y: 67 }, { x: 22, y: 132 }, { x: 234, y: 106 }],
  focos: [
    { x: 104, y: 60 },
    { x: 128, y: 70, tamanho: 1.1 },
    { x: 156, y: 60, tamanho: 0.9 },
    { x: 30, y: 62, tamanho: 0.8 },
    { x: 96, y: 104 },
    { x: 116, y: 96, tamanho: 0.9 },
    { x: 180, y: 96 },
    { x: 200, y: 108, tamanho: 0.8 },
    { x: 30, y: 112 },
    { x: 104, y: 140, tamanho: 0.9 },
    { x: 192, y: 136 },
    { x: 226, y: 128, tamanho: 0.8 },
    { x: 94, y: 176, tamanho: 0.8 },
    { x: 170, y: 172 },
    // lá no alto: só o jato alto
    fogoNaJanela(76),
    fogoNaJanela(220),
    fogoNaPrensa(52, 96),
    fogoNoQuadro(208, 70),
  ],
  sul: { mapa: 'fase-4-galpao', x: 123, y: 58, dir: 'down' },
  extra: { concluiApagando: SALAS_FASE_4 },
});
