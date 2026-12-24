// Quartel dos Bombeiros — Área de treinamento (ao ar livre)
// Fica nos fundos do quartel, ao norte do vestiário. É um pátio gramado cercado pelo muro
// de concreto, com a placa TREINAMENTO; no meio, a laje de concreto com as faixas amarelas
// e a bandeja de queima (onde vão os exercícios de fogo), os cones, os tambores e a pilha
// de paletes. Do lado esquerdo, o hidrante (recarga da água); do direito, o extintor de pó
// químico no poste (recarga do pó). Embaixo, o telhado do quartel e a porta do vestiário:
// a entrada e a saída são com o fade, como as portas dos prédios (ver "passagens"), e não
// com a rolagem das salas de dentro do quartel.

const QUARTEL_TREINAMENTO = (function () {
  const MURO = { topo: 22, lado: 8 }; // até onde vai o muro de cima e a grossura dos laterais
  const PREDIO = 170; // onde começa o telhado do quartel
  const PORTA = { x: 112, w: 32 }; // a porta do vestiário, na parede do quartel
  const LAJE = { x: 48, y: 48, w: 160, h: 112 }; // a laje de concreto (em lajotas inteiras)
  const QUEIMA = { x: 128, y: 98 }; // o meio da bandeja de queima

  // ---------- o muro de concreto ----------
  function pintarMuro(ctx) {
    const K = PAL.contorno;
    // muro de cima: o topo (a "tampa") e a face de blocos voltada para o pátio
    rect(ctx, 0, 0, WORLD_W, 5, '#d8d4dc');
    rect(ctx, 0, 4, WORLD_W, 1, '#a8a4b0');
    rect(ctx, 0, 5, WORLD_W, MURO.topo - 5, PAL.calcada);
    for (let y = 5; y < MURO.topo - 1; y++) {
      const fila = Math.floor((y - 5) / 6);
      for (let x = 0; x < WORLD_W; x++) {
        if ((y - 5) % 6 === 5 || (x + fila * 7) % 14 === 13) px(ctx, x, y, PAL.calcadaEsc);
        else if ((y - 5) % 6 === 0) px(ctx, x, y, PAL.calcadaClara);
        else if (hash2(x, y + 3) < 0.04) px(ctx, x, y, PAL.calcadaEsc);
      }
    }
    rect(ctx, 0, MURO.topo - 1, WORLD_W, 1, K);
    // a sombra do muro na grama
    rect(ctx, 0, MURO.topo, WORLD_W, 3, 'rgba(16,40,16,0.28)');
    rect(ctx, 0, MURO.topo + 3, WORLD_W, 2, 'rgba(16,40,16,0.14)');
    // muros dos lados: só o topo, visto de cima, com a beirada escura e a sombra
    [0, WORLD_W - MURO.lado].forEach((x, lado) => {
      rect(ctx, x, 0, MURO.lado, PREDIO, '#cecad4');
      for (let y = 0; y < PREDIO; y++) {
        if (y % 8 === 7) rect(ctx, x, y, MURO.lado, 1, PAL.calcadaEsc);
        else if (hash2(x + 5, y) < 0.08) px(ctx, x + 2 + (y % 4), y, PAL.calcadaEsc);
      }
      rect(ctx, lado ? x : x + MURO.lado - 1, MURO.topo, 1, PREDIO - MURO.topo, K);
      rect(ctx, lado ? x - 3 : x + MURO.lado, MURO.topo, 3, PREDIO - MURO.topo, 'rgba(16,40,16,0.2)');
    });
    // a placa vermelha de TREINAMENTO, presa no muro
    const texto = 'TREINAMENTO';
    const w = FONTE.medir(texto) + 9;
    const x = Math.floor((WORLD_W - w) / 2);
    rect(ctx, x, 6, w, 13, K);
    rect(ctx, x + 1, 7, w - 2, 11, QUARTEL.faixa);
    rect(ctx, x + 1, 7, w - 2, 1, QUARTEL.faixaClara);
    rect(ctx, x + 1, 17, w - 2, 1, QUARTEL.faixaEsc);
    [x + 2, x + w - 3].forEach((p) => px(ctx, p, 9, '#d8d8e0'));
    FONTE.escrever(ctx, texto, x + 5, 7, '#f8f8f8');
    rect(ctx, x + 1, 19, w - 2, 1, 'rgba(16,16,40,0.25)');
  }

  // ---------- a laje de treinamento ----------
  function pintarMarcasLaje(ctx) {
    const { x, y, w, h } = LAJE;
    // faixa amarela tracejada em volta da laje
    for (let i = 0; i < w - 8; i++) {
      if ((i >> 2) % 2 === 0) {
        px(ctx, x + 4 + i, y + 4, '#f8d030');
        px(ctx, x + 4 + i, y + h - 5, '#f8d030');
      }
    }
    for (let i = 0; i < h - 8; i++) {
      if ((i >> 2) % 2 === 0) {
        px(ctx, x + 4, y + 4 + i, '#f8d030');
        px(ctx, x + w - 5, y + 4 + i, '#f8d030');
      }
    }
    // a linha de onde se ataca o fogo, na frente da bandeja
    rect(ctx, QUEIMA.x - 28, QUEIMA.y + 30, 56, 2, '#f8d030');
    rect(ctx, QUEIMA.x - 28, QUEIMA.y + 32, 56, 1, '#b08818');
    // a fuligem em volta da bandeja de queima
    for (let yy = -22; yy <= 22; yy++) {
      for (let xx = -30; xx <= 30; xx++) {
        const d = Math.hypot(xx / 30, yy / 22);
        if (d < 1 && hash2(QUEIMA.x + xx, QUEIMA.y + yy) < 0.5 * (1 - d)) {
          px(ctx, QUEIMA.x + xx, QUEIMA.y + yy, d < 0.6 ? '#5c5864' : '#7c7884');
        }
      }
    }
    // a bandeja de aço, redonda, com a borda e o fundo enegrecido
    const { x: cx, y: cy } = QUEIMA;
    fillEllipse(ctx, cx, cy + 1, 17, 10, 'rgba(16,16,24,0.35)');
    fillEllipse(ctx, cx, cy, 17, 10, PAL.contorno);
    fillEllipse(ctx, cx, cy, 16, 9, '#8890a0');
    fillEllipse(ctx, cx, cy - 1, 15, 8, '#c8d0dc');
    fillEllipse(ctx, cx, cy, 13, 7, PAL.contorno);
    fillEllipse(ctx, cx, cy, 12, 6, '#2c2830');
    fillEllipse(ctx, cx + 1, cy + 1, 8, 4, '#3c3640');
    // brasas apagadas e restos de madeira queimada no fundo
    [[-6, -1], [-2, 2], [3, -2], [6, 1], [0, 0]].forEach(([dx, dy], i) => {
      rect(ctx, cx + dx, cy + dy, 3, 1, i % 2 ? '#181418' : '#4a3c34');
    });
    px(ctx, cx - 3, cy + 1, '#a03818');
    px(ctx, cx + 4, cy, '#a03818');
  }

  // ---------- o fundo do quartel (embaixo) ----------
  function pintarQuartel(ctx) {
    const K = PAL.contorno;
    const h = WORLD_H - PREDIO;
    const trechos = [[0, PORTA.x - 4], [PORTA.x + PORTA.w + 4, WORLD_W]];
    trechos.forEach(([x1, x2]) => {
      // a calha de metal na beirada e o telhado de telhas
      rect(ctx, x1, PREDIO, x2 - x1, 1, K);
      rect(ctx, x1, PREDIO + 1, x2 - x1, 2, '#a8a8b8');
      rect(ctx, x1, PREDIO + 3, x2 - x1, 1, '#686878');
      for (let y = PREDIO + 4; y < WORLD_H; y++) {
        const fila = Math.floor((y - PREDIO - 4) / 4);
        for (let x = x1; x < x2; x++) {
          const k = (x + fila * 3) % 6;
          let cor = '#b83820';
          if ((y - PREDIO - 4) % 4 === 3) cor = '#701810';
          else if (k === 0) cor = '#801c10';
          else if (k === 1 || (y - PREDIO - 4) % 4 === 0) cor = '#d85030';
          px(ctx, x, y, cor);
        }
      }
    });
    // o vão da porta do vestiário: o piso de lá de dentro, escurecendo telhado adentro
    pintarDegrade(ctx, PORTA.x, PREDIO, PORTA.w, h,
      ['#a8b8cc', '#8c9cb0', '#74849a', '#5c6a7e', '#465060']);
    rect(ctx, PORTA.x, PREDIO, PORTA.w, 1, '#c8c8d8');
    rect(ctx, PORTA.x, PREDIO + 1, PORTA.w, 1, '#8888a0');
    // batentes de madeira, vistos de cima
    [PORTA.x - 4, PORTA.x + PORTA.w].forEach((bx, i) => {
      rect(ctx, bx, PREDIO, 4, h, K);
      rect(ctx, bx + 1, PREDIO + 1, 2, h - 1, QUARTEL.madeira);
      rect(ctx, bx + (i ? 1 : 2), PREDIO + 1, 1, h - 1, QUARTEL.madeiraClara);
    });
    // o capacho na frente da porta
    pintarCapacho(ctx, PORTA.x + 2, PREDIO - 14, PORTA.w - 4, 12);
  }

  const grade = Array.from({ length: WORLD_ROWS }, (_, ty) => Array.from({ length: WORLD_COLS }, (__, tx) => {
    const x = tx * TILE;
    const y = ty * TILE;
    const naLaje = x >= LAJE.x && x < LAJE.x + LAJE.w && y >= LAJE.y && y < LAJE.y + LAJE.h;
    const caminho = x >= PORTA.x && x < PORTA.x + PORTA.w && y >= LAJE.y + LAJE.h;
    return naLaje || caminho ? 's' : 'g';
  }).join(''));

  return {
    nome: 'quartel-treinamento',
    local: 'Área de Treinamento',
    grade,
    tileset: TILESET_URBANO,
    solidos: [
      // o muro de cima e os dos lados
      { x: 0, y: 0, w: WORLD_W, h: MURO.topo },
      { x: 0, y: 0, w: MURO.lado, h: WORLD_H },
      { x: WORLD_W - MURO.lado, y: 0, w: MURO.lado, h: WORLD_H },
      // o quartel, dos dois lados da porta, e o fundo do vão
      { x: 0, y: PREDIO, w: PORTA.x, h: WORLD_H - PREDIO },
      { x: PORTA.x + PORTA.w, y: PREDIO, w: WORLD_W - PORTA.x - PORTA.w, h: WORLD_H - PREDIO },
      { x: PORTA.x, y: PREDIO + 10, w: PORTA.w, h: WORLD_H - PREDIO - 10 },
      // a bandeja de queima (baixa: o jato passa por cima)
      { x: QUEIMA.x - 16, y: QUEIMA.y - 7, w: 32, h: 15, baixo: true },
    ],
    props: [
      { tipo: 'arvore', x: 22, y: 58 },
      { tipo: 'arvore', x: 234, y: 58 },
      { tipo: 'arbusto', x: 22, y: 152 },
      { tipo: 'arbusto', x: 234, y: 152 },
      { tipo: 'hidrante', x: 30, y: 108 },
      { tipo: 'extintorPoste', x: 226, y: 112 },
      { tipo: 'tambor', x: 66, y: 70 },
      { tipo: 'tambor', x: 80, y: 70 },
      { tipo: 'tambor', x: 73, y: 80 },
      { tipo: 'paletes', x: 186, y: 76 },
      { tipo: 'coneTreino', x: 76, y: 150 },
      { tipo: 'coneTreino', x: 100, y: 150 },
      { tipo: 'coneTreino', x: 156, y: 150 },
      { tipo: 'coneTreino', x: 180, y: 150 },
    ],
    // o sargento, no treinamento do recruta (soNoPatio: só a partir da ida para o pátio)
    npcs: [
      { tipo: 'sargento', x: 204, y: 140, soNoPatio: true, instrutorPatio: true, fala: FALAS_RECRUTAMENTO.lembreteFita },
    ],
    // os cones da fita de isolamento em volta da bandeja de queima (o exercício do recruta),
    // na ordem do traçado: a frente, de onde se ataca o fogo, fica aberta
    cones: [
      { x: 98, y: 124 },
      { x: 98, y: 76 },
      { x: 158, y: 76 },
      { x: 158, y: 124 },
    ],
    // empurrando para baixo na porta, o herói volta para o vestiário
    passagens: [
      {
        area: { x: PORTA.x + 4, y: PREDIO - 2, w: PORTA.w - 8, h: 10 },
        dir: 'down',
        destino: { mapa: 'quartel-vestiario', x: 123, y: 44, dir: 'down' },
      },
    ],
    // a caixa de madeira do exercício do machado (o recruta a quebra depois do isolamento)
    caixas: [
      { x: 62, y: 134 },
    ],
    focos: [],
    spawn: { x: 123, y: 156 },
    pintarFundo(ctx) {
      pintarMarcasLaje(ctx);
      pintarMuro(ctx);
      pintarQuartel(ctx);
    },
  };
}());
