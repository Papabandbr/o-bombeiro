// Caixa metálica (o quadro elétrico da simulação do treinamento): um armário de aço cinza com
// a porta, as dobradiças, o puxador, a etiqueta de alta tensão e as aletas de ventilação.
// Três golpes de machado: no primeiro a porta amassa; no segundo um canto dela se solta e
// aparecem os fios lá dentro; no terceiro a caixa desmorona — a porta cai na frente e fica a
// carcaça amassada, com os fios para fora. Os golpes soltam fagulhas de metal.
// Na simulação ela fica energizada até o serviço de energia cortar a luz (ver o mapa
// quartel-simulacao e "simulação" em engine/scenes/fase.js).

const METAL_COR = {
  K: '#101018',
  tampaClara: '#e8ecf4',
  tampa: '#b8c0cc',
  claro: '#c8d0dc',
  face: '#9aa4b2',
  escuro: '#6c7684',
  sombra: '#4a5260',
  interior: '#1c1c24',
  aviso: '#f8d030',
  avisoEsc: '#b08818',
  fioV: '#d83820',
  fioA: '#e8c030',
  fioB: '#3878d0',
  cobre: '#e09048',
};

const CAIXA_METALICA_W = 30;
const CAIXA_METALICA_H = 34;
const CAIXA_METALICA_GOLPES = 3;

// estagio: 0 inteira, 1 amassada, 2 com o canto da porta solto
function pintarCaixaMetalica(ctx, estagio) {
  const C = METAL_COR;
  const K = C.K;
  const r = (x, y, w, h, cor) => rect(ctx, x, y, w, h, cor);
  const p = (x, y, cor) => px(ctx, x, y, cor);

  // silhueta e os pés
  r(1, 1, 28, 31, K);
  r(3, 32, 5, 2, K);
  r(22, 32, 5, 2, K);
  r(4, 32, 3, 1, C.sombra);
  r(23, 32, 3, 1, C.sombra);

  // a tampa, vista de cima
  r(2, 2, 26, 4, C.tampa);
  r(2, 2, 26, 1, C.tampaClara);
  r(2, 5, 26, 1, C.escuro);
  for (let x = 3; x < 27; x += 4) p(x, 3, C.claro);

  // a frente
  r(2, 6, 26, 25, C.face);
  r(2, 6, 1, 25, C.claro);
  r(27, 6, 1, 25, C.escuro);
  r(2, 30, 26, 1, C.sombra);
  // granulado do aço
  for (let y = 7; y < 30; y++) {
    for (let x = 3; x < 27; x++) if (hash2(x * 5, y * 3) > 0.93) p(x, y, C.claro);
  }

  // a porta: o vão em volta (escuro em cima e à esquerda, claro embaixo e à direita)
  r(5, 8, 19, 1, C.sombra);
  r(5, 8, 1, 20, C.sombra);
  r(5, 28, 20, 1, C.claro);
  r(24, 8, 1, 21, C.claro);
  // dobradiças à esquerda
  [10, 22].forEach((y) => {
    r(3, y, 2, 3, C.escuro);
    p(3, y, C.tampaClara);
  });
  // o puxador com a fechadura, à direita
  r(21, 15, 2, 6, K);
  p(21, 15, C.tampaClara);
  p(22, 18, C.aviso);

  // a etiqueta de alta tensão: o triângulo amarelo com o raio, no meio da porta
  const ex = 13;
  for (let i = 0; i < 7; i++) {
    const w = Math.floor(i * 0.7);
    r(ex - w - 1, 10 + i, w * 2 + 3, 1, K);
  }
  for (let i = 1; i < 6; i++) {
    const w = Math.floor((i - 1) * 0.7);
    r(ex - w, 10 + i, w * 2 + 1, 1, C.aviso);
  }
  [[ex, 12], [ex - 1, 13], [ex, 13], [ex, 14], [ex + 1, 14], [ex, 15]].forEach(([x, y]) => p(x, y, K));

  // aletas de ventilação, embaixo
  [21, 23, 25].forEach((y) => {
    r(8, y, 12, 1, K);
    r(8, y + 1, 12, 1, C.claro);
  });

  // rebites nos cantos
  [[4, 7], [25, 7], [4, 29], [25, 29]].forEach(([x, y]) => p(x, y, C.tampaClara));

  if (estagio < 1) return;

  // --- primeiro golpe: a porta afunda num amassado, a tampa entorta num canto ---
  const amassado = [[9, 17], [10, 16], [11, 16], [12, 17], [12, 18], [11, 19], [10, 19], [9, 18], [10, 17], [11, 17], [10, 18], [11, 18]];
  amassado.forEach(([x, y], i) => p(x, y, i < 8 ? C.escuro : C.sombra));
  [[8, 16], [9, 15], [12, 15], [13, 16]].forEach(([x, y]) => p(x, y, C.tampaClara));
  // risco de raspão
  [[15, 22], [16, 21], [17, 20], [18, 19]].forEach(([x, y]) => p(x, y, C.tampaClara));
  // canto da tampa dobrado
  ctx.clearRect(26, 1, 3, 2);
  r(25, 1, 1, 2, K);
  r(26, 3, 2, 1, K);
  p(25, 3, C.escuro);

  if (estagio < 2) return;

  // --- segundo golpe: o canto de baixo da porta solta e mostra os fios ---
  for (let y = 20; y < 28; y++) {
    const x0 = 24 - (y - 20);
    r(x0, y, 24 - x0, 1, C.interior);
  }
  // a beirada da chapa dobrada para fora
  for (let i = 0; i <= 7; i++) p(24 - i, 20 + i, C.tampaClara);
  // os fios saindo do buraco
  [[22, 23, C.fioV], [23, 25, C.fioA], [21, 26, C.fioB]].forEach(([x, y, cor]) => {
    p(x, y, cor);
    p(x + 1, y + 1, cor);
    p(x + 2, y + 1, C.cobre);
  });
  // segundo amassado, mais fundo
  [[16, 11], [17, 11], [17, 12], [18, 12], [16, 12]].forEach(([x, y]) => p(x, y, C.sombra));
  p(15, 10, C.tampaClara);
}

// a carcaça depois do terceiro golpe: a caixa desmoronada, aberta, com os fios para fora, e a
// porta caída no chão, na frente
function pintarCaixaMetalicaDestruida(ctx) {
  const C = METAL_COR;
  const K = C.K;
  const r = (x, y, w, h, cor) => rect(ctx, x, y, w, h, cor);
  const p = (x, y, cor) => px(ctx, x, y, cor);
  // o corpo desabado: a carcaça afundou e entortou, o alto ficou serrilhado (a tampa amassada
  // para dentro) e a frente rasgada mostra o miolo, com os fios pendurados
  const alto = [16, 15, 15, 14, 16, 17, 16, 15, 14, 14, 15, 17, 18, 17, 16, 15, 15, 16, 18, 19, 18, 17, 16, 16, 17, 18];
  for (let i = 0; i < alto.length; i++) {
    const x = 2 + i;
    r(x, alto[i], 1, 30 - alto[i], K);
    r(x, alto[i] + 1, 1, 2, i % 5 === 1 ? C.tampaClara : C.tampa);
    r(x, alto[i] + 3, 1, 26 - alto[i], C.face);
  }
  r(3, 18, 1, 11, C.claro);
  r(26, 19, 1, 10, C.escuro);
  // o rasgo na frente: o miolo escuro, com as bordas da chapa dobradas para fora
  const rasgo = [[8, 21, 13], [7, 22, 15], [7, 23, 16], [8, 24, 15], [9, 25, 13], [11, 26, 9]];
  rasgo.forEach(([x, y, w]) => r(x, y, w, 1, C.interior));
  [[8, 20], [9, 20], [12, 20], [17, 20], [20, 20], [6, 23], [23, 23], [22, 25]].forEach(([x, y]) => p(x, y, C.tampaClara));
  // os fios pendurados, com as pontas de cobre
  [[10, 22, C.fioV], [13, 21, C.fioA], [16, 22, C.fioB], [19, 21, C.fioV]].forEach(([x, y, cor], i) => {
    p(x, y, cor);
    p(x + (i % 2 ? 1 : -1), y + 1, cor);
    p(x, y + 2, cor);
    p(x + (i % 2 ? 1 : -1), y + 3, cor);
    p(x, y + 4, C.cobre);
  });
  // a porta caída, inclinada no chão à frente, com a etiqueta
  for (let i = 0; i < 5; i++) {
    r(6 + i, 29 + i, 20, 1, K);
    if (i > 0 && i < 4) r(7 + i, 29 + i, 18, 1, i === 1 ? C.claro : C.face);
  }
  r(15, 31, 3, 1, C.aviso);
  p(16, 30, C.aviso);
  // a sombra no pé da carcaça e os parafusos espalhados
  r(2, 29, 26, 1, C.sombra);
  [[1, 32], [28, 31], [4, 33]].forEach(([x, y]) => p(x, y, C.claro));
}

const SPRITES_CAIXA_METALICA = (function () {
  const estagios = [0, 1, 2].map((e) => makeCanvas(CAIXA_METALICA_W, CAIXA_METALICA_H, (ctx) => pintarCaixaMetalica(ctx, e)));
  return {
    estagios,
    brancas: estagios.map(silhuetaBranca),
    destruida: makeCanvas(CAIXA_METALICA_W, CAIXA_METALICA_H, pintarCaixaMetalicaDestruida),
  };
}());

function createCaixaMetalica(x, y) {
  return { x, y, golpes: 0, destruida: false, tremor: 0, flash: 0 };
}

// pegada no chão (colisão) e corpo inteiro (para o machado acertar)
function solidoCaixaMetalica(c) {
  return c.destruida
    ? { x: c.x - 12, y: c.y - 8, w: 24, h: 6 }
    : { x: c.x - 13, y: c.y - 9, w: 26, h: 9 };
}

function corpoCaixaMetalica(c) {
  return { x: c.x - 14, y: c.y - 33, w: 28, h: 33 };
}

function emitirFagulhasMetal(c, ps, qtd, dir) {
  for (let i = 0; i < qtd; i++) {
    emit(ps, {
      x: c.x + rand(-8, 8) - dir.x * 10,
      y: c.y - rand(8, 24),
      vx: rand(-60, 60) - dir.x * 30,
      vy: rand(-90, -30),
      ay: 280,
      drag: 1,
      life: rand(0.2, 0.45),
      // lascas de aço (cinza e branco, sem o amarelo das faíscas elétricas)
      colors: ['#ffffff', '#e8ecf4', '#b8c0cc', '#8890a0'],
      fade: false,
    });
  }
}

// um golpe de machado na caixa metálica; dir: para onde o golpe empurra
function baterNaCaixaMetalica(c, ps, dir) {
  if (c.destruida) return;
  c.golpes += 1;
  c.tremor = 0.25;
  c.flash = 0.07;
  emitirFagulhasMetal(c, ps, c.golpes < CAIXA_METALICA_GOLPES ? 8 : 18, dir);
  // o "clang" do aço: o golpe do machado e um tom metálico agudo que some
  Som.machadoAcerto();
  Som.tom({ freq: 1760, freqFinal: 1400, dur: 0.25, tipo: 'pulso12', volume: 0.05 });
  if (c.golpes < CAIXA_METALICA_GOLPES) return;
  c.destruida = true;
  c.tremor = 0.4;
  Som.caixaQuebra();
  Som.tom({ freq: 880, freqFinal: 220, dur: 0.5, tipo: 'pulso25', volume: 0.06 });
  for (let i = 0; i < 12; i++) {
    emit(ps, {
      x: c.x + rand(-12, 12),
      y: c.y - rand(2, 20),
      vx: rand(-50, 50),
      vy: rand(-60, -10),
      ay: 240,
      life: rand(0.4, 0.8),
      size: Math.random() < 0.4 ? 2 : 1,
      colors: [METAL_COR.claro, METAL_COR.face, METAL_COR.escuro, METAL_COR.tampaClara],
      fade: false,
    });
  }
}

function updateCaixaMetalica(c, dt) {
  c.tremor = Math.max(0, c.tremor - dt);
  c.flash = Math.max(0, c.flash - dt);
}

function drawCaixaMetalicaChao(ctx, c) {
  fillEllipse(ctx, c.x, c.y - 1, 15, 3, 'rgba(16,16,24,0.3)');
}

function desenharCaixaMetalica(ctx, c) {
  const S = SPRITES_CAIXA_METALICA;
  const treme = c.tremor > 0 ? (Math.floor(c.tremor * 40) % 2 ? 1 : -1) : 0;
  const x = Math.round(c.x - CAIXA_METALICA_W / 2) + treme;
  const y = Math.round(c.y - CAIXA_METALICA_H);
  if (c.destruida) {
    ctx.drawImage(S.destruida, x, y);
    return;
  }
  const e = Math.min(c.golpes, 2);
  ctx.drawImage(c.flash > 0 ? S.brancas[e] : S.estagios[e], x, y);
}
