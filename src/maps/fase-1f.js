// fase-1f — fase 1 - F: a rua com casas da sala de testes (sem a saída para a lateral),
// tomada por vários focos de incêndio, cada grupo pedindo um jeito de jogar a água:
// - nas frentes das casas: fogo no chão, encostado nas paredes (o jato normal apaga);
// - nos telhados: a parede barra os jatos retos, só o jato alto chega lá em cima;
// - no canto de baixo, à direita: a rua está interditada para uma obra, cercada de barreiras
//   (cavaletes e barreiras plásticas), e debaixo da árvore frondosa pegam fogo os restos da
//   obra. As barreiras não deixam o herói chegar perto o bastante para o jato normal, e o
//   jato alto bate na copa da árvore: só o jato longo, passando por cima das barreiras e por
//   baixo das folhas, apaga.
//
// Apagados todos os focos, depois de 2 segundos vem o "MISSÃO CONCLUÍDA". Os focos apagados
// deixam seus resquícios: cinza, tições, brasas, fuligem nas paredes e telhas queimadas.

const FASE_1F_RUA = (function () {
  const casas = [
    {
      x: 0, w: 80, porta: 40, janelas: [10, 56],
      parede: { base: '#e8d8a8', esc: '#c0a878', clara: '#f8ecc8' },
      telhado: { base: '#c85830', esc: '#8c3420', clara: '#e8804c' },
      portaCor: { base: '#3c8048', esc: '#285c34' },
    },
    {
      x: 96, w: 80, porta: 40, janelas: [10, 56],
      parede: { base: '#a0c4e0', esc: '#7098c0', clara: '#c8e0f0' },
      telhado: { base: '#5a6a94', esc: '#3a4670', clara: '#8090b8' },
      portaCor: { base: '#b03828', esc: '#7c2418' },
    },
    {
      x: 192, w: 80, porta: 40, janelas: [10, 56], chamine: true,
      parede: { base: '#f0b0a0', esc: '#c88070', clara: '#f8d0c4' },
      telhado: { base: '#8c5a38', esc: '#5c3820', clara: '#b07c54' },
      portaCor: { base: '#3858a0', esc: '#243c74' },
    },
  ];

  // a obra interditada: cavaletes na beira de cima (da esquerda até a borda da tela) e
  // barreiras plásticas na beira da esquerda (até a borda de baixo). São baixos: o herói
  // não passa, mas o jato passa por cima.
  const OBRA = { x: 172, y: 112 };
  const cavaletes = [
    ...[0, 1, 2, 3, 4, 5].map((i) => ({ tipo: 'cavalete', x: OBRA.x + 8 + i * 16, y: OBRA.y + 5 })),
    ...[1, 2, 3, 4, 5].map((i) => ({ tipo: 'barreiraLado', x: OBRA.x + 4, y: OBRA.y + i * 16 })),
  ];

  // entulho da obra no asfalto: tijolos e cacos de concreto espalhados
  function pintarEntulho(ctx, cx, cy) {
    fillEllipse(ctx, cx, cy + 1, 12, 4, PAL.sombra);
    [[-9, 0], [-4, -2], [2, -1], [7, 1], [-6, 2], [0, 2], [5, -3], [-1, -4]].forEach(([ox, oy], i) => {
      const tijolo = i % 3 !== 2;
      const w = tijolo ? 5 : 3;
      rect(ctx, cx + ox - 1, cy + oy - 1, w + 2, 4, PAL.contorno);
      rect(ctx, cx + ox, cy + oy, w, 2, tijolo ? '#b05038' : PAL.calcadaEsc);
      rect(ctx, cx + ox, cy + oy, w, 1, tijolo ? '#d07050' : PAL.calcadaClara);
    });
  }

  return {
    nome: 'fase-1f-rua',
    grade: [
      'gggggggggggggggg',
      'gggggggggggggggg',
      'gggggggggggggggg',
      'gggggggggggggggg',
      'ffpffgggpffgffpf',
      'ssssssssssssssss',
      'ssssssssssssssss',
      'cccccccccccccccc',
      'rrrrrrrrrrrrrrrr',
      'dddddddddddddddd',
      'bbbbbbbbbbbbbbbb',
      'ssssssssssssssss',
    ],
    tileset: TILESET_URBANO,
    solidos: casas.map((c) => ({ x: c.x, y: 0, w: c.w, h: 64 })),
    props: [
      { tipo: 'arvore', x: 88, y: 70 },
      { tipo: 'hidrante', x: 60, y: 106 },
      { tipo: 'arvoreGrande', x: 226, y: 184 },
      ...cavaletes,
    ],
    focos: [
      // nas frentes das casas, encostados nas paredes (deixam fuligem nelas)
      { x: 17, y: 77, classe: 'A', fuligem: 26 },
      { x: 63, y: 76, classe: 'A', fuligem: 24 },
      { x: 112, y: 77, classe: 'A', fuligem: 26 },
      { x: 159, y: 76, classe: 'A', fuligem: 24 },
      { x: 209, y: 77, classe: 'A', fuligem: 26 },
      { x: 250, y: 76, classe: 'A', fuligem: 24 },
      // no gramado entre a casa azul e a rosa
      { x: 184, y: 77, classe: 'A' },
      // nos telhados: só o jato alto
      { x: 58, y: 22, classe: 'A', telhado: true, tamanho: 0.9 },
      { x: 148, y: 20, classe: 'A', telhado: true, tamanho: 0.9 },
      { x: 212, y: 22, classe: 'A', telhado: true, tamanho: 0.9 },
      // na obra, debaixo da árvore frondosa: só o jato longo
      { x: 236, y: 191, classe: 'A' },
      { x: 252, y: 187, classe: 'A' },
    ],
    // apagado o último foco, depois de 2 segundos vem o "MISSÃO CONCLUÍDA"
    concluiApagando: true,
    tempoLimite: { segundos: 600, fala: FALAS_FASE_1.demorouF },
    spawn: { x: 123, y: 180 },
    pintarFundo(ctx) {
      pintarFaixaPedestre(ctx, 136, 120, 28, 50);
      pintarBueiro(ctx, 64, 136);
      pintarEntulho(ctx, 200, 150);
      pintarEntulho(ctx, 244, 136);
      casas.forEach((c) => pintarCasa(ctx, c));
    },
  };
}());
