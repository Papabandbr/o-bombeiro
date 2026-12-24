// Móveis do Quartel dos Bombeiros: balcões de atendimento, mesa da central de rádio,
// banco de espera, vasos, bebedouro, arquivo e armário de aço e cabideiro com o capacete
// e a jaqueta de bombeiro.

// Balcão de atendimento: tampo de madeira (linhas 12 a 24) e frente vermelha com frisos
// dourados, painéis nas pontas e o nome no meio (linhas 24 a 39). pintarItens desenha o
// que fica em cima do tampo.
function criarSpriteBalcao(W, texto, pintarItens) {
  const q = QUARTEL;
  const K = PAL.contorno;
  return makeCanvas(W, 40, (ctx) => {
    // tampo
    rect(ctx, 0, 12, W, 13, K);
    rect(ctx, 1, 13, W - 2, 11, '#c89868');
    rect(ctx, 1, 13, W - 2, 1, '#e8c090');
    for (let y = 15; y < 23; y += 2) {
      for (let x = 2; x < W - 2; x++) {
        if (valueNoise(x * 0.18, y * 0.9) > 0.62) px(ctx, x, y, '#b8865a');
      }
    }
    rect(ctx, 1, 23, W - 2, 1, '#a07048');

    // frente
    rect(ctx, 0, 24, W, 16, K);
    rect(ctx, 1, 24, W - 2, 14, q.faixa);
    rect(ctx, 1, 24, W - 2, 1, '#601410');
    rect(ctx, 1, 25, W - 2, 1, q.ouro);
    rect(ctx, 1, 36, W - 2, 1, q.ouroEsc);
    rect(ctx, 1, 37, W - 2, 2, q.madeiraEsc);
    // painéis nas pontas
    [3, W - 13].forEach((x) => {
      rect(ctx, x, 27, 10, 8, q.faixaEsc);
      rect(ctx, x + 1, 28, 8, 6, q.faixa);
      rect(ctx, x + 1, 28, 8, 1, q.faixaClara);
    });
    FONTE.escrever(ctx, texto, Math.floor((W - FONTE.medir(texto)) / 2), 25, q.ouro);

    pintarItens(ctx);
  });
}

// computador visto por trás, de frente para quem está sentado no balcão
function desenharComputador(ctx, x) {
  const K = PAL.contorno;
  rect(ctx, x, 2, 19, 18, K);
  rect(ctx, x + 1, 3, 17, 16, '#d8d0b8');
  rect(ctx, x + 1, 3, 17, 1, '#f0ead8');
  rect(ctx, x + 15, 4, 3, 15, '#b0a890');
  for (let y = 6; y < 14; y += 2) rect(ctx, x + 4, y, 8, 1, '#a09880');
  px(ctx, x + 3, 16, '#58d858');
  rect(ctx, x + 4, 19, 11, 3, K);
  rect(ctx, x + 5, 19, 9, 2, '#b0a890');
  // o brilho azulado da tela nas beiradas
  px(ctx, x, 4, '#80c0f8');
  px(ctx, x + 18, 4, '#80c0f8');
}

// teclado, em frente às mãos de quem está sentado
function desenharTeclado(ctx, x) {
  const K = PAL.contorno;
  rect(ctx, x, 15, 20, 5, K);
  rect(ctx, x + 1, 16, 18, 3, '#c8c8d0');
  for (let tx = x + 2; tx < x + 18; tx += 2) {
    px(ctx, tx, 16, '#f0f0f8');
    px(ctx, tx + 1, 17, '#9898a8');
  }
}

function desenharPortaLapis(ctx, x) {
  const K = PAL.contorno;
  rect(ctx, x, 12, 5, 8, K);
  rect(ctx, x + 1, 14, 3, 5, '#3868c0');
  px(ctx, x + 1, 13, '#f8d030');
  px(ctx, x + 3, 12, '#e02818');
  px(ctx, x + 2, 11, K);
  px(ctx, x + 4, 11, K);
}

function desenharCampainha(ctx, x) {
  const q = QUARTEL;
  const K = PAL.contorno;
  fillEllipse(ctx, x + 4, 20, 5, 1, K);
  rect(ctx, x, 17, 9, 3, K);
  rect(ctx, x + 1, 16, 7, 3, q.ouro);
  rect(ctx, x + 2, 15, 5, 1, K);
  rect(ctx, x + 2, 16, 2, 1, q.ouroClaro);
  rect(ctx, x + 6, 17, 2, 2, q.ouroEsc);
  rect(ctx, x + 3, 13, 3, 2, K);
  px(ctx, x + 4, 13, '#c8c8d8');
  rect(ctx, x, 20, 9, 1, '#585868');
}

// dois papéis empilhados e uma caneta
function desenharPapeis(ctx, x) {
  const K = PAL.contorno;
  rect(ctx, x + 1, 14, 11, 8, K);
  rect(ctx, x + 2, 15, 9, 6, '#e8e8f0');
  rect(ctx, x, 13, 10, 8, K);
  rect(ctx, x + 1, 14, 8, 6, '#f8f8f8');
  for (let y = 15; y < 20; y += 2) rect(ctx, x + 2, y, 6, 1, '#9898b0');
  rect(ctx, x + 3, 21, 7, 1, K);
  rect(ctx, x + 4, 20, 6, 1, '#3868c0');
}

// Balcão da recepção: computador, teclado, porta-lápis, campainha e papéis; na frente, RECEPÇÃO
function criarSpriteMesaRecepcao() {
  return criarSpriteBalcao(84, 'RECEPÇÃO', (ctx) => {
    desenharComputador(ctx, 4);
    desenharTeclado(ctx, 28);
    desenharPortaLapis(ctx, 51);
    desenharCampainha(ctx, 58);
    desenharPapeis(ctx, 69);
  });
}

// Mesa do soldado de plantão, no salão geral: a mesma linha do balcão da recepção, menor
function criarSpriteMesaPlantao() {
  return criarSpriteBalcao(72, 'PLANTÃO', (ctx) => {
    desenharComputador(ctx, 4);
    desenharTeclado(ctx, 28);
    desenharPortaLapis(ctx, 50);
    desenharPapeis(ctx, 57);
  });
}


// banco de espera: três cadeiras de plástico azul presas numa barra de metal
function criarSpriteBancoEspera() {
  const K = PAL.contorno;
  return makeCanvas(46, 22, (ctx) => {
    // barra e pés
    rect(ctx, 1, 14, 44, 3, K);
    rect(ctx, 2, 15, 42, 1, '#a8a8b8');
    [3, 21, 40].forEach((x) => {
      rect(ctx, x, 16, 3, 6, K);
      px(ctx, x + 1, 16, '#a8a8b8');
      px(ctx, x + 1, 17, '#a8a8b8');
      px(ctx, x + 1, 18, '#787888');
      px(ctx, x + 1, 19, '#787888');
      rect(ctx, x - 1, 20, 5, 2, K);
    });
    for (let i = 0; i < 3; i++) {
      const x = 1 + i * 15;
      // encosto
      rect(ctx, x, 0, 14, 9, K);
      rect(ctx, x + 1, 1, 12, 7, '#3868c0');
      rect(ctx, x + 1, 1, 12, 1, '#78a8f0');
      rect(ctx, x + 1, 2, 1, 6, '#5890e0');
      rect(ctx, x + 12, 2, 1, 6, '#20448c');
      rect(ctx, x + 4, 3, 6, 2, '#20448c');
      // assento
      rect(ctx, x, 8, 14, 7, K);
      rect(ctx, x + 1, 9, 12, 5, '#5890e0');
      rect(ctx, x + 1, 9, 12, 1, '#98c0f8');
      rect(ctx, x + 1, 13, 12, 1, '#20448c');
    }
  });
}

// vaso de barro com uma planta bem cheia
function criarSpriteVasoPlanta() {
  const K = PAL.contorno;
  return makeCanvas(20, 30, (ctx) => {
    pintarCopa(ctx, [
      { x: 10, y: 10, r: 7 },
      { x: 5, y: 14, r: 5 },
      { x: 15, y: 14, r: 5 },
      { x: 10, y: 4, r: 4 },
      { x: 4, y: 7, r: 3 },
      { x: 16, y: 7, r: 3 },
    ], 20, 21);
    // vaso
    rect(ctx, 3, 18, 14, 3, K);
    rect(ctx, 4, 19, 12, 1, '#e8905c');
    rect(ctx, 4, 21, 12, 8, K);
    rect(ctx, 5, 21, 10, 7, '#c86838');
    rect(ctx, 5, 21, 2, 7, '#e8905c');
    rect(ctx, 13, 21, 2, 7, '#8c4020');
    rect(ctx, 5, 24, 10, 1, '#8c4020');
    rect(ctx, 5, 29, 10, 1, K);
    rect(ctx, 4, 28, 1, 1, K);
    rect(ctx, 15, 28, 1, 1, K);
  });
}

// bebedouro com o galão d'água azul em cima
function criarSpriteBebedouro() {
  return makeSprite([
    '...KKKKKK...',
    '...KbbbbK...',
    '..KKKKKKKK..',
    '.KaWaaaaaAK.',
    'KaWaaaaaaaAK',
    'KaWaaaaaaaAK',
    'KaaaaaaaaaAK',
    'KaWaaaaaaaAK',
    '.KaaaaaaaAK.',
    '..KKKKKKKK..',
    '.KwwwwwwwwK.',
    'KWwwwwwwwwsK',
    'KWwwwwwwwwsK',
    'KWwwwwwwwwsK',
    'KWwwbwwrwwsK',
    'KWwwKwwKwwsK',
    'KWwKggggKwsK',
    'KWwKggggKwsK',
    'KWwKKKKKKwsK',
    'KWwwwwwwwwsK',
    'KWwwwwwwwwsK',
    'KWwwwwwwwwsK',
    'KWwwwwwwwwsK',
    'KsssssssssK.',
    '.KKKKKKKKKK.',
  ], {
    K: PAL.contorno, b: '#3868c0', a: '#78b8e8', A: '#4888c0', W: '#f8f8f8',
    w: '#e0e0ea', s: '#a8a8bc', r: '#e02818', g: '#707080',
  });
}

// arquivo de aço com três gavetas
function criarSpriteArquivo() {
  const K = PAL.contorno;
  return makeCanvas(20, 32, (ctx) => {
    rect(ctx, 0, 0, 20, 32, K);
    rect(ctx, 1, 1, 18, 4, '#c8d0e0');
    rect(ctx, 1, 1, 18, 1, '#e0e8f4');
    rect(ctx, 1, 5, 18, 26, '#98a0b0');
    rect(ctx, 17, 5, 2, 26, '#687080');
    rect(ctx, 1, 5, 1, 26, '#b8c0d0');
    for (let i = 0; i < 3; i++) {
      const y = 6 + i * 8;
      rect(ctx, 2, y + 7, 16, 1, '#586070');
      rect(ctx, 6, y + 1, 8, 3, K);
      rect(ctx, 7, y + 2, 6, 1, '#f8f8f8');
      rect(ctx, 7, y + 5, 6, 1, K);
      rect(ctx, 8, y + 5, 4, 1, '#d8d8e0');
    }
    // um vasinho de flor em cima do arquivo
    rect(ctx, 13, 0, 1, 1, '#f84868');
  });
}

// cabideiro com o capacete amarelo e a jaqueta preta com faixas refletivas
// (comRoupa = false: só o cabide, depois que o herói veste a roupa)
function criarSpriteCabideiro(comRoupa = true) {
  const K = PAL.contorno;
  return makeCanvas(18, 42, (ctx) => {
    // haste
    rect(ctx, 8, 2, 3, 36, K);
    rect(ctx, 9, 3, 1, 34, '#9a6440');
    // ganchos
    rect(ctx, 4, 4, 11, 2, K);
    px(ctx, 5, 4, '#b88058');
    px(ctx, 13, 4, '#b88058');
    // pés
    rect(ctx, 3, 38, 13, 2, K);
    rect(ctx, 2, 40, 4, 2, K);
    rect(ctx, 13, 40, 4, 2, K);
    rect(ctx, 4, 38, 11, 1, '#9a6440');
    if (!comRoupa) {
      // topo da haste, que fica à mostra sem o capacete
      rect(ctx, 7, 0, 5, 3, K);
      rect(ctx, 8, 1, 3, 1, '#b88058');
      return;
    }
    // jaqueta pendurada
    rect(ctx, 3, 8, 13, 20, K);
    rect(ctx, 4, 9, 11, 18, '#282830');
    rect(ctx, 4, 9, 2, 18, '#484858');
    rect(ctx, 4, 15, 11, 2, '#f8d030');
    rect(ctx, 4, 17, 11, 1, '#c89818');
    rect(ctx, 4, 23, 11, 2, '#f8d030');
    rect(ctx, 4, 25, 11, 1, '#c89818');
    rect(ctx, 9, 9, 1, 18, K);
    // capacete no alto do cabide
    rect(ctx, 4, 0, 11, 7, K);
    rect(ctx, 5, 1, 9, 5, '#f8d030');
    rect(ctx, 6, 1, 3, 2, '#fff8b0');
    rect(ctx, 2, 5, 15, 3, K);
    rect(ctx, 3, 6, 13, 1, '#c08810');
    rect(ctx, 8, 2, 2, 2, '#e02818');
  });
}

// mesa da central de rádio: o rádio de base com antena e microfone de mão, um telefone
// vermelho (o das emergências) e um bege, e dois rádios portáteis no carregador
function criarSpriteMesaRadio() {
  const q = QUARTEL;
  const K = PAL.contorno;
  const W = 72;
  return makeCanvas(W, 42, (ctx) => {
    // tampo (linhas 14 a 26)
    rect(ctx, 0, 14, W, 13, K);
    rect(ctx, 1, 15, W - 2, 11, '#c89868');
    rect(ctx, 1, 15, W - 2, 1, '#e8c090');
    for (let y = 17; y < 25; y += 2) {
      for (let x = 2; x < W - 2; x++) {
        if (valueNoise(x * 0.18 + 40, y * 0.9) > 0.62) px(ctx, x, y, '#b8865a');
      }
    }
    rect(ctx, 1, 25, W - 2, 1, '#a07048');

    // frente (linhas 26 a 41): gavetas de madeira e a placa vermelha no meio
    rect(ctx, 0, 26, W, 16, K);
    rect(ctx, 1, 26, W - 2, 14, q.madeira);
    rect(ctx, 1, 26, W - 2, 1, q.madeiraEsc);
    rect(ctx, 1, 27, W - 2, 1, q.madeiraClara);
    rect(ctx, 1, 39, W - 2, 2, q.madeiraEsc);
    [3, W - 20].forEach((x) => {
      [29, 34].forEach((y) => {
        rect(ctx, x, y, 17, 5, K);
        rect(ctx, x + 1, y + 1, 15, 3, q.madeiraClara);
        rect(ctx, x + 1, y + 3, 15, 1, q.madeira);
        rect(ctx, x + 6, y + 2, 5, 1, K);
        rect(ctx, x + 7, y + 2, 3, 1, '#d8d8e0');
      });
    });
    rect(ctx, 22, 28, 28, 11, K);
    rect(ctx, 23, 29, 26, 9, q.faixa);
    rect(ctx, 23, 29, 26, 1, q.faixaClara);
    rect(ctx, 23, 37, 26, 1, q.faixaEsc);
    const texto = 'RÁDIO';
    FONTE.escrever(ctx, texto, 23 + Math.floor((26 - FONTE.medir(texto)) / 2), 28, q.ouro);

    // rádio de base (transceptor), com a antena subindo
    rect(ctx, 19, 0, 1, 1, '#e02818');
    rect(ctx, 19, 1, 1, 7, K);
    rect(ctx, 18, 7, 3, 2, K);
    rect(ctx, 3, 8, 22, 13, K);
    rect(ctx, 4, 9, 20, 11, '#3a3a4c');
    rect(ctx, 4, 9, 20, 1, '#60607a');
    rect(ctx, 23, 10, 1, 10, '#24242e');
    // visor verde
    rect(ctx, 6, 11, 10, 5, K);
    rect(ctx, 7, 12, 8, 3, '#58d858');
    rect(ctx, 7, 12, 8, 1, '#a8f8a0');
    [8, 10, 13].forEach((x) => px(ctx, x, 13, '#207830'));
    px(ctx, 11, 13, '#207830');
    // botões de volume e canal
    [18, 21].forEach((x) => {
      rect(ctx, x - 1, 11, 3, 3, K);
      px(ctx, x, 12, '#b8b8c8');
    });
    // teclinhas e o alto-falante
    [6, 8, 10, 12, 14].forEach((x, i) => px(ctx, x, 18, ['#e02818', '#f8d030', '#f8f8f8', '#f8f8f8', '#58d858'][i]));
    for (let y = 16; y < 20; y += 2) rect(ctx, 17, y, 6, 1, '#20202a');
    // microfone de mão pendurado do lado, com o fio enrolado
    rect(ctx, 25, 12, 5, 7, K);
    rect(ctx, 26, 13, 3, 5, '#2c2c38');
    px(ctx, 26, 13, '#6a6a80');
    px(ctx, 27, 16, '#e02818');
    [[24, 20], [25, 21], [26, 20], [27, 21], [28, 20]].forEach(([x, y]) => px(ctx, x, y, K));

    // (o telefone vermelho é um sprite à parte, em x 31, para poder vibrar quando toca)
    // telefone bege
    desenharTelefone(ctx, 47, { base: '#d8d0b8', clara: '#f0ead8', esc: '#a09880' });

    // dois rádios portáteis no carregador
    rect(ctx, 60, 17, 11, 5, K);
    rect(ctx, 61, 18, 9, 3, '#585868');
    rect(ctx, 61, 18, 9, 1, '#8888a0');
    [61, 66].forEach((x, i) => {
      rect(ctx, x + 1, 4 + i, 1, 5, K);
      rect(ctx, x, 8 + i, 4, 10 - i, K);
      rect(ctx, x + 1, 9 + i, 2, 8 - i, '#383848');
      px(ctx, x + 1, 9 + i, '#6a6a80');
      rect(ctx, x + 1, 11 + i, 2, 2, '#78b8e8');
      px(ctx, x + 2, 18, i ? '#f8d030' : '#58d858');
    });
  });
}

// telefone vermelho (o das emergências), separado da mesa: fica em cima dela e treme ao tocar
function criarSpriteTelefoneVermelho() {
  return makeCanvas(15, 22, (ctx) => {
    desenharTelefone(ctx, 1, { base: '#e02818', clara: '#f86050', esc: '#901010' });
  });
}

// telefone de mesa visto de frente: a base com o teclado e o fone deitado por cima
function desenharTelefone(ctx, x, cor) {
  const K = PAL.contorno;
  rect(ctx, x, 14, 13, 8, K);
  rect(ctx, x + 1, 15, 11, 6, cor.base);
  rect(ctx, x + 1, 15, 11, 1, cor.clara);
  rect(ctx, x + 1, 20, 11, 1, cor.esc);
  // teclado
  for (let ty = 0; ty < 2; ty++) {
    for (let tx = 0; tx < 3; tx++) px(ctx, x + 4 + tx * 2, 17 + ty * 2, '#f8f8f8');
  }
  // fone
  rect(ctx, x - 1, 10, 15, 4, K);
  rect(ctx, x, 11, 13, 2, cor.base);
  rect(ctx, x, 11, 13, 1, cor.clara);
  rect(ctx, x - 1, 9, 4, 2, K);
  rect(ctx, x + 10, 9, 4, 2, K);
  rect(ctx, x + 4, 13, 5, 1, cor.esc);
}

// armário de aço de duas portas, com respiros, puxadores e a plaquinha de nome
function criarSpriteArmario() {
  const K = PAL.contorno;
  return makeCanvas(24, 38, (ctx) => {
    rect(ctx, 0, 0, 24, 38, K);
    rect(ctx, 1, 1, 22, 3, '#a8b8c8');
    rect(ctx, 1, 1, 22, 1, '#d0dce8');
    for (let i = 0; i < 2; i++) {
      const x = 1 + i * 11;
      const w = 10 + i;
      rect(ctx, x, 4, w, 32, '#7890a8');
      rect(ctx, x, 4, 1, 32, '#98b0c8');
      rect(ctx, x + w - 1, 4, 1, 32, '#586e88');
      // respiros
      [7, 9, 11].forEach((y) => rect(ctx, x + 3, y, 5, 1, '#3c4c64'));
      // plaquinha de nome
      rect(ctx, x + 3, 15, 5, 3, K);
      rect(ctx, x + 4, 16, 3, 1, '#f8f8f8');
      // puxador, perto do meio
      const hx = i ? x + 1 : x + 7;
      rect(ctx, hx, 20, 2, 6, K);
      px(ctx, hx, 21, '#e0e0e8');
      px(ctx, hx, 22, '#e0e0e8');
      px(ctx, hx, 23, '#a0a0b0');
    }
    rect(ctx, 11, 4, 1, 32, K);
    rect(ctx, 1, 36, 22, 1, '#3c4c64');
  });
}

Object.assign(PROPS, {
  mesaPlantao: {
    sprite: criarSpriteMesaPlantao(),
    ancora: { x: 36, y: 39 },
    solido: { ox: -36, oy: -18, w: 72, h: 18 },
  },
  mesaRadio: {
    sprite: criarSpriteMesaRadio(),
    ancora: { x: 36, y: 41 },
    solido: { ox: -36, oy: -18, w: 72, h: 18 },
    interacao: 'centralRadio', // "A" de frente para a mesa mexe na estação (ou atende o telefone)
    telefone: { sprite: criarSpriteTelefoneVermelho(), x: 31, y: 0 },
  },
  armario: {
    sprite: criarSpriteArmario(),
    ancora: { x: 12, y: 37 },
    solido: { ox: -12, oy: -8, w: 24, h: 8 },
    sombra: { rx: 12, ry: 2 },
  },

  mesaRecepcao: {
    sprite: criarSpriteMesaRecepcao(),
    ancora: { x: 42, y: 39 },
    solido: { ox: -42, oy: -18, w: 84, h: 18 },
  },
  bancoEspera: {
    sprite: criarSpriteBancoEspera(),
    ancora: { x: 23, y: 21 },
    solido: { ox: -23, oy: -12, w: 46, h: 12 },
    sombra: { rx: 22, ry: 2 },
  },
  vasoPlanta: {
    sprite: criarSpriteVasoPlanta(),
    ancora: { x: 10, y: 29 },
    solido: { ox: -6, oy: -6, w: 12, h: 6 },
    sombra: { rx: 7, ry: 2 },
  },
  bebedouro: {
    sprite: criarSpriteBebedouro(),
    ancora: { x: 6, y: 24 },
    solido: { ox: -6, oy: -7, w: 12, h: 7 },
    sombra: { rx: 6, ry: 2 },
  },
  arquivo: {
    sprite: criarSpriteArquivo(),
    ancora: { x: 10, y: 31 },
    solido: { ox: -10, oy: -8, w: 20, h: 8 },
    sombra: { rx: 10, ry: 2 },
  },
  // o arquivo do escritório do sargento: o mesmo, mas com o papel da senha do computador numa
  // das gavetas ("A" de frente para ele; só abre para o sargento)
  arquivoSargento: {
    sprite: criarSpriteArquivo(),
    ancora: { x: 10, y: 31 },
    solido: { ox: -10, oy: -8, w: 20, h: 8 },
    interacao: 'gavetaSargento',
    sombra: { rx: 10, ry: 2 },
  },
  cabideiro: {
    sprite: criarSpriteCabideiro(),
    spriteVazio: criarSpriteCabideiro(false), // o herói já vestiu a roupa
    ancora: { x: 9, y: 41 },
    solido: { ox: -6, oy: -6, w: 12, h: 6 },
    interacao: 'cabideiro', // "A" de frente para o cabide: vestir a roupa de combate ao incêndio
    sombra: { rx: 7, ry: 2 },
  },
});
