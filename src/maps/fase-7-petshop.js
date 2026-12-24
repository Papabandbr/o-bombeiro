// fase-7-petshop — o pet shop da fase 7, por dentro (o desenho do usuário):
//
//  (gatil 4)--[corredor]--(gatil 1)
//             [        ]--(gatil 2)
//   [sala 1]--[        ]--(gatil 3)
//     rua
//
// - Corredor: comprido, de pé. Na parede da esquerda, em cima, a porta do gatil 4 e, embaixo,
//   a da sala principal; na da direita, as portas dos gatis 1, 2 e 3.
// - Sala principal (1): a porta da rua na parede de baixo (o sul), o balcão do caixa, a gôndola, os sacos de ração, a trabalhadora
//   ferida e o padrão de energia na parede do fundo. No canto de cima, o cercadinho dos
//   filhotes, com a mesa de banho e tosa: o fogo debaixo dela fica longe demais para o jato
//   normal (o cercadinho não deixa chegar perto), o jato alto bate no tampo da mesa e só o
//   jato longo, por cima do cercadinho e por baixo do tampo, apaga.
// - Gatis: quatro salas iguais, com a porta na parede virada para o corredor.
//
// Energia: fornecedora (o serviço de energia, pelo rádio) -> padrão geral -> sala principal,
// corredor e gatil, independentes entre si. A sala principal apagada, por qualquer razão,
// faz a trabalhadora pedir "não me deixe no escuro" e ela não deixa o herói sair da sala.
//
// Interdição: sem a fita em volta da porta da rua, 2 segundos depois de o herói entrar em
// qualquer sala do pet shop, um curioso entra atrás e é fim de jogo (na rua, a contagem zera).

const SALAS_FASE_7 = [
  'fase-7-petshop-sala', 'fase-7-petshop-corredor',
  'fase-7-petshop-gatil-1', 'fase-7-petshop-gatil-2', 'fase-7-petshop-gatil-3', 'fase-7-petshop-gatil-4',
];

// as portas dos gatis no corredor (lado: a parede do corredor em que fica a porta; y, h: o vão)
const PORTAS_GATIS_FASE_7 = [
  { numero: 1, lado: 'leste', y: 52, h: 28 },
  { numero: 2, lado: 'leste', y: 100, h: 28 },
  { numero: 3, lado: 'leste', y: 148, h: 28 },
  { numero: 4, lado: 'oeste', y: 58, h: 32 },
];

const PETSHOP = (function () {
  const K = PAL.contorno;
  const C = CIRCUITOS_FASE_7;
  const FUNDO = 40; // o pé da parede do fundo
  const FRENTE = 6; // a parede de baixo
  const LADO = 8; // a espessura das paredes dos lados

  // o piso de cerâmica clara, em xadrez (x0..x1)
  function pintarPiso(ctx, x0, x1, tons = ['#f0e8d8', '#e0d6c2']) {
    for (let y = FUNDO; y < WORLD_H; y++) {
      for (let x = x0; x < x1; x++) {
        const junta = x % 16 === 0 || y % 16 === 8;
        const casa = (Math.floor(x / 16) + Math.floor((y - 8) / 16)) % 2;
        const h = hash2(x * 7, y * 11);
        px(ctx, x, y, junta ? '#c8bca8' : h > 0.95 ? '#d8ccb8' : tons[casa]);
      }
    }
  }

  // a parede do fundo (x0..x1): pintura e rodapé
  function pintarFundo(ctx, x0, x1, cor, clara, rodape) {
    for (let y = 0; y < FUNDO; y++) {
      for (let x = x0; x < x1; x++) {
        const h = hash2(x * 3, y * 5);
        px(ctx, x, y, h > 0.94 ? clara : cor);
      }
    }
    rect(ctx, x0, 0, x1 - x0, 3, '#5c6676');
    rect(ctx, x0, FUNDO - 5, x1 - x0, 4, rodape);
    rect(ctx, x0, FUNDO - 5, x1 - x0, 1, 'rgba(255,255,255,0.35)');
    rect(ctx, x0, FUNDO - 1, x1 - x0, 1, K);
    rect(ctx, x0, FUNDO, x1 - x0, 2, PAL.sombra);
  }

  // uma parede lateral de x (com vãos: [{ y, h }])
  function pintarLado(ctx, x, vaos, piso) {
    rect(ctx, x, 0, LADO, WORLD_H, '#5c6676');
    rect(ctx, x, 0, LADO, 1, '#7c8694');
    rect(ctx, x, 0, 1, WORLD_H, K);
    rect(ctx, x + LADO - 1, 0, 1, WORLD_H, K);
    vaos.forEach((v) => {
      for (let y = v.y; y < v.y + v.h; y++) {
        for (let xx = x; xx < x + LADO; xx++) px(ctx, xx, y, piso);
      }
      rect(ctx, x, v.y - 3, LADO, 3, K);
      rect(ctx, x, v.y - 2, LADO, 1, '#f8f0e0');
      rect(ctx, x, v.y + v.h, LADO, 3, K);
      rect(ctx, x, v.y + v.h + 1, LADO, 1, '#c8c0b0');
    });
  }

  // a parede de baixo (x0..x1)
  function pintarFrente(ctx, x0, x1) {
    const y = WORLD_H - FRENTE;
    rect(ctx, x0, y, x1 - x0, FRENTE, '#5c6676');
    rect(ctx, x0, y - 1, x1 - x0, 1, K);
    rect(ctx, x0, y, x1 - x0, 1, '#7c8694');
  }

  // os sólidos de uma parede lateral de x, com os vãos
  function solidosLado(x, vaos) {
    const lista = [];
    let y = 0;
    vaos.slice().sort((a, b) => a.y - b.y).forEach((v) => {
      if (v.y > y) lista.push({ x, y, w: LADO, h: v.y - y });
      y = v.y + v.h;
    });
    lista.push({ x, y, w: LADO, h: WORLD_H - y });
    return lista;
  }

  // uma prateleira de parede com produtos (coleiras, brinquedos, potes)
  function pintarPrateleira(ctx, x, y, w) {
    const cores = ['#d82818', '#3878d8', '#f8c020', '#40a050', '#e868a8', '#f87818'];
    for (let i = 0; i < Math.floor((w - 4) / 7); i++) {
      const cor = cores[(i * 5 + x) % cores.length];
      const gx = x + 3 + i * 7;
      const alto = (i + x) % 3 === 0 ? 7 : 5;
      rect(ctx, gx, y - alto - 1, 6, alto + 1, K);
      rect(ctx, gx + 1, y - alto, 4, alto, cor);
      px(ctx, gx + 1, y - alto, '#f8f8f8');
    }
    rect(ctx, x, y, w, 3, K);
    rect(ctx, x + 1, y, w - 2, 2, '#c08850');
    rect(ctx, x + 1, y, w - 2, 1, '#e0b078');
  }

  // o aquário de parede, com os peixinhos
  function pintarAquario(ctx, x, y) {
    rect(ctx, x - 1, y - 1, 30, 20, K);
    rect(ctx, x, y, 28, 18, '#3890c8');
    rect(ctx, x, y, 28, 3, '#68b8e8');
    rect(ctx, x, y + 15, 28, 3, '#d8c088');
    [[6, 8, '#f87818'], [17, 10, '#f8d030'], [11, 5, '#e84858']].forEach(([dx, dy, cor]) => {
      rect(ctx, x + dx, y + dy, 3, 2, cor);
      px(ctx, x + dx - 1, y + dy, cor);
    });
    rect(ctx, x + 22, y + 9, 1, 6, '#40a050');
    rect(ctx, x + 4, y + 11, 1, 4, '#40a050');
    rect(ctx, x - 1, y + 19, 30, 2, '#5c6676');
  }

  return {
    K, C, FUNDO, FRENTE, LADO,
    pintarPiso, pintarFundo, pintarLado, pintarFrente, solidosLado, pintarPrateleira, pintarAquario,
  };
}());

// o que vale em todas as salas do pet shop: a interdição da porta da rua (o curioso entra
// pela porta de cada sala, por onde o herói veio) e a rede do serviço de energia
function petshopComum(invasao) {
  return {
    tileset: TILESET_URBANO,
    grade: Array.from({ length: WORLD_ROWS }, () => 's'.repeat(WORLD_COLS)),
    focos: [],
    redeEletrica: true,
    circuitoGeral: CIRCUITOS_FASE_7.geral,
    enderecoRede: ENDERECO_FASE_7,
    sorteio: OCORRENCIA_FASE_7,
    hud: hudGatosFase7,
    isolar: 'fase-7-rua',
    invasao: {
      npc: 'homem',
      fala: FALAS_FASE_7.curioso,
      prazo: 2,
      soNasSalas: SALAS_FASE_7,
      ...invasao,
    },
  };
}

// a janela alta da parede do fundo, com o vidro estourado pelo fogo (o foco "telhado" dela só
// o jato alto alcança). x, w: o vão
function pintarJanelaAltaPetshop(ctx, x, w) {
  const K = PAL.contorno;
  const y = 8;
  rect(ctx, x - 1, y - 1, w + 2, 18, K);
  rect(ctx, x, y, w, 16, '#382c30');
  rect(ctx, x + Math.floor(w / 2) - 1, y, 2, 16, '#f8f0e0');
  rect(ctx, x, y + 7, w, 2, '#f8f0e0');
  // os cacos de vidro que sobraram nos cantos
  [[1, 1], [2, 1], [1, 2], [w - 2, 1], [w - 3, 1], [w - 2, 2]].forEach(([dx, dy]) => px(ctx, x + dx, y + dy, '#a8d8f0'));
  // a fuligem subindo da janela
  for (let i = 0; i < 14; i++) px(ctx, x + 2 + ((i * 5) % (w - 4)), y - 2 - ((i * 3) % 4), '#5c5458');
  rect(ctx, x - 2, y + 16, w + 4, 2, '#f8f0e0');
}

// no canto de cima, à direita (o meio fica livre para as janelas com fogo), depois do primeiro
// gato pego: o rostinho do gato e quantos já foram pegos
function hudGatosFase7(ctx) {
  const pegos = OCORRENCIA_FASE_7.gatosPegos;
  if (!pegos) return;
  const img = SPRITES_GATO.rosto;
  const texto = `${pegos}/3`;
  const w = img.width + 3 + FONTE.medir(texto);
  const x = WORLD_W - w - 6;
  const y = 5;
  molduraHud(ctx, x, y, w, 13);
  ctx.drawImage(img, x, y + 2);
  FONTE.escrever(ctx, texto, x + img.width + 3, y + 1, '#f8f8f8');
}

// a claridade que entra por um vão de porta, vinda de uma sala acesa ao lado
const luzDaPorta = (x, y) => ({ x, y, rx: 14, ry: 22, forca: 0.8 });
// as setas da rota de fuga ([x, y, direção]: o canto de cima da seta, de 7x7), as mesmas do
// prédio da fase 2 e da fábrica da fase 6: pintadas no chão e brilhando no escuro
const setasFase7 = (lista) => lista.map(([x, y, dir]) => ({ x, y, dir }));

// a sala (pelos circuitos dela) tem energia
const petshopComLuz = (estado, chave) => !estado.desligados[CIRCUITOS_FASE_7.geral] && !estado.desligados[chave];

// ---------- a sala principal ----------
const FASE_7_SALA = (function () {
  const P = PETSHOP;
  const K = PAL.contorno;
  const OC = OCORRENCIA_FASE_7;
  const PORTA = { y: 128, h: 36 }; // na parede da direita, para o corredor
  const RUA = { x: 112, w: 32 }; // a porta da rua, na parede de baixo (o sul)
  const PADRAO = { x: 124, y: 8 };
  // as setas fotoluminescentes da rota de fuga, até a porta da rua: uma fila descendo pelo meio
  // da loja e outra vindo da porta do corredor, por baixo da gôndola
  const SETAS = setasFase7([
    [114, 52, 'down'], [114, 76, 'down'], [114, 100, 'down'], [114, 124, 'down'], [114, 148, 'down'],
    [228, 148, 'left'], [204, 148, 'left'], [180, 148, 'left'], [156, 148, 'left'], [132, 148, 'left'],
    [124, 166, 'down'],
  ]);
  // o cercadinho dos filhotes, no canto de cima à esquerda (até x = CERCA.x, y = CERCA.y)
  const CERCA = { x: 104, y: 120 };
  const cercado = [
    ...[16, 32, 48, 64, 80, 96].map((x) => ({ tipo: 'cercadoH', x, y: CERCA.y })),
    ...[56, 72, 88, 104, 120].map((y) => ({ tipo: 'cercadoV', x: CERCA.x, y })),
  ];

  function pintar(ctx, estado) {
    P.pintarPiso(ctx, 0, WORLD_W);
    // dentro do cercadinho: o jornal no chão, a caminha, o pote de água e a bolinha
    rect(ctx, 14, 92, 22, 14, '#d8d4c8');
    for (let y = 94; y < 104; y += 2) rect(ctx, 16, y, 18, 1, '#a8a498');
    fillEllipse(ctx, 76, 98, 12, 6, K);
    fillEllipse(ctx, 76, 98, 11, 5, '#c84868');
    fillEllipse(ctx, 76, 98, 7, 3, '#f0a0b8');
    fillEllipse(ctx, 86, 64, 5, 3, K);
    fillEllipse(ctx, 86, 64, 4, 2, '#58b8e8');
    fillEllipse(ctx, 62, 82, 2, 2, '#f8d030');
    // patinhas sujas de fuligem pelo chão
    [[150, 96], [160, 90], [168, 98], [100, 160], [92, 152]].forEach(([x, y]) => pintarPatinha(ctx, x, y, '#b8ac98'));
    // o tapete de entrada, diante da porta da rua
    rect(ctx, RUA.x + 2, WORLD_H - 30, RUA.w - 4, 22, '#8c4030');
    rect(ctx, RUA.x + 3, WORLD_H - 29, RUA.w - 6, 20, '#b05038');
    pintarPatinha(ctx, RUA.x + 13, WORLD_H - 22, '#f0c8a0');
    pintarSetasRota(ctx, SETAS);

    P.pintarFundo(ctx, 0, WORLD_W, '#f8e8a8', '#fff4c8', '#2c9c6c');
    P.pintarPrateleira(ctx, 20, 18, 64);
    P.pintarPrateleira(ctx, 20, 30, 64);
    P.pintarPrateleira(ctx, 170, 20, 66);
    P.pintarAquario(ctx, 196, 26 - 22);
    pintarPadraoPetshop(ctx, PADRAO.x, PADRAO.y, estado, CIRCUITOS_FASE_7);
    P.pintarLado(ctx, 0, [], '#f0e8d8');
    P.pintarLado(ctx, WORLD_W - P.LADO, [PORTA], '#f0e8d8');
    // a parede de baixo, com o vão da porta da rua
    P.pintarFrente(ctx, 0, RUA.x);
    P.pintarFrente(ctx, RUA.x + RUA.w, WORLD_W);
    if (!estado.semEnergia) fillEllipse(ctx, RUA.x + RUA.w / 2, WORLD_H - 2, 22, 10, 'rgba(255,248,220,0.18)');
  }

  return {
    nome: 'fase-7-petshop-sala',
    ...petshopComum({ entra: { x: 128, y: 190 }, rota: [{ x: 128, y: 160 }] }),
    solidos: [
      { x: 0, y: 0, w: WORLD_W, h: P.FUNDO },
      ...P.solidosLado(0, []),
      ...P.solidosLado(WORLD_W - P.LADO, [PORTA]),
      { x: 0, y: WORLD_H - P.FRENTE, w: RUA.x, h: P.FRENTE },
      { x: RUA.x + RUA.w, y: WORLD_H - P.FRENTE, w: WORLD_W - RUA.x - RUA.w, h: P.FRENTE },
    ],
    props: [
      ...cercado,
      { tipo: 'mesaTosa', x: 40, y: 64 },
      { tipo: 'balcaoPet', x: 200, y: 72 },
      { tipo: 'gondolaPet', x: 150, y: 140 },
      { tipo: 'sacosRacao', x: 28, y: 176 },
      { tipo: 'sacosRacao', x: 54, y: 178 },
    ],
    get npcs() {
      return [{
        tipo: 'atendentePet', x: 200, y: 102,
        get fala() { return OC.falaFerida; },
        aoFalar: () => OC.falarComFerida(),
      }];
    },
    focos: [
      // debaixo da mesa de banho e tosa, no cercadinho: só o jato longo
      { x: 40, y: 59, classe: 'A', tamanho: 0.7 },
      // mais para o fundo da loja, longe da porta da rua: entre o cercadinho e o balcão, ao pé
      // do cercadinho e perto da porta do corredor
      { x: 136, y: 96, classe: 'A' },
      { x: 62, y: 142, classe: 'A' },
      { x: 212, y: 128, classe: 'A' },
    ],
    passagens: [
      {
        area: { x: RUA.x, y: WORLD_H - 12, w: RUA.w, h: 12 },
        dir: 'down',
        destino: { mapa: 'fase-7-rua', x: 123, y: 84, dir: 'down' },
      },
      {
        area: { x: WORLD_W - 14, y: PORTA.y, w: 14, h: PORTA.h },
        dir: 'right',
        destino: { mapa: 'fase-7-petshop-corredor', x: 92, y: 143, dir: 'right' },
      },
    ],
    // o padrão de energia: a chave geral e as três que ela alimenta
    pontos: [{
      x: PADRAO.x - 2, y: P.FUNDO - 12, w: 34, h: 12,
      interacao: 'quadroEnergia',
      circuitos: [
        { nome: 'Padrão geral', chave: CIRCUITOS_FASE_7.geral },
        { nome: 'Sala principal', chave: CIRCUITOS_FASE_7.sala },
        { nome: 'Corredor', chave: CIRCUITOS_FASE_7.corredor },
        { nome: 'Gatil', chave: CIRCUITOS_FASE_7.gatil },
      ],
    }],
    circuitos: [CIRCUITOS_FASE_7.geral, CIRCUITOS_FASE_7.sala],
    // no escuro: a claridade da rua pela porta de baixo e a do corredor (se aceso) pela dele
    luzes: (estado) => [
      ...luzesDasSetas(SETAS),
      { x: RUA.x + RUA.w / 2, y: WORLD_H - 2, rx: 22, ry: 30, forca: 0.9 },
      ...(petshopComLuz(estado, CIRCUITOS_FASE_7.corredor) ? [luzDaPorta(250, 146)] : []),
    ],
    // a sala apagou (por qualquer razão): a trabalhadora pede para não ficar no escuro e
    // não deixa o herói sair
    aoEntrar: () => OC.entrouNaSala(),
    efeitos(dt, ps, ctx) { OC.vigiarEscuro(ctx.semLuz); },
    saidaBloqueada: () => OC.saidaBloqueada,
    spawn: { x: 123, y: 168 },
    pintarFundo: pintar,
  };
}());

// ---------- o corredor ----------
const FASE_7_CORREDOR = (function () {
  const P = PETSHOP;
  const X0 = 88; // o piso do corredor vai de X0 a X1
  const X1 = 168;
  const SALA = { y: 128, h: 36 }; // a porta da sala principal, na parede da esquerda
  // as portas dos gatis: as três da direita e a de cima, na esquerda
  const GATIS = PORTAS_GATIS_FASE_7;
  const doLado = (lado) => GATIS.filter((g) => g.lado === lado);
  // a rota de fuga: descendo pelo meio do corredor e virando para a porta da sala principal
  const SETAS = setasFase7([
    [124, 50, 'down'], [124, 74, 'down'], [124, 98, 'down'], [124, 122, 'down'],
    [112, 146, 'left'], [94, 146, 'left'],
  ]);
  const JANELA = { x: 144, w: 20 }; // a janela alta do fundo, tomada pelo fogo

  // fora do corredor: o alto das paredes do prédio, visto de cima
  function pintarMacico(ctx, x0, x1) {
    for (let y = 0; y < WORLD_H; y++) {
      for (let x = x0; x < x1; x++) {
        const h = hash2(x * 9, y * 7);
        px(ctx, x, y, h > 0.9 ? '#3a3e4a' : h < 0.06 ? '#525866' : '#454a56');
      }
    }
  }

  function pintar(ctx, estado) {
    pintarMacico(ctx, 0, X0 - P.LADO);
    pintarMacico(ctx, X1 + P.LADO, WORLD_W);
    P.pintarPiso(ctx, X0, X1);
    pintarSetasRota(ctx, SETAS);
    P.pintarFundo(ctx, X0, X1, '#f8e8a8', '#fff4c8', '#2c9c6c');
    P.pintarAquario(ctx, X0 + 20, 8);
    pintarJanelaAltaPetshop(ctx, JANELA.x, JANELA.w);
    P.pintarLado(ctx, X0 - P.LADO, [SALA, ...doLado('oeste')], '#f0e8d8');
    P.pintarLado(ctx, X1, doLado('leste'), '#f0e8d8');
    // as plaquinhas dos gatis, na parede, logo acima de cada porta
    GATIS.forEach((g) => {
      const y = g.y - 16;
      const x = g.lado === 'leste' ? X1 - 2 : X0 - P.LADO - 2;
      rect(ctx, x - 1, y - 1, 14, 13, P.K);
      rect(ctx, x, y, 12, 11, '#e868a8');
      rect(ctx, x, y, 12, 1, '#f8a8d0');
      FONTE.escrever(ctx, String(g.numero), x + 3, y, '#f8f8f8', { sombra: null });
    });
    P.pintarFrente(ctx, X0 - P.LADO, X1 + P.LADO);
  }

  return {
    nome: 'fase-7-petshop-corredor',
    // o curioso vem da rua pela sala principal: entra pela porta dela
    ...petshopComum({ entra: { x: 84, y: 146 }, rota: [{ x: 110, y: 146 }] }),
    solidos: [
      { x: 0, y: 0, w: X0 - P.LADO, h: WORLD_H },
      { x: X1 + P.LADO, y: 0, w: WORLD_W - X1 - P.LADO, h: WORLD_H },
      { x: X0, y: 0, w: X1 - X0, h: P.FUNDO },
      ...P.solidosLado(X0 - P.LADO, [SALA, ...doLado('oeste')]),
      ...P.solidosLado(X1, doLado('leste')),
      { x: X0, y: WORLD_H - P.FRENTE, w: X1 - X0, h: P.FRENTE },
    ],
    props: [],
    npcs: [],
    focos: [
      // na janela alta do fundo: só o jato alto
      { x: JANELA.x + JANELA.w / 2, y: 18, classe: 'A', telhado: true, tamanho: 0.6 },
      // no chão, um de cada lado das setas (sobra passagem dos dois lados)
      { x: 100, y: 104, classe: 'A' },
      { x: 150, y: 178, classe: 'A' },
    ],
    passagens: [
      {
        area: { x: X0 - P.LADO, y: SALA.y, w: 14, h: SALA.h },
        dir: 'left',
        destino: { mapa: 'fase-7-petshop-sala', x: 234, y: 143, dir: 'left' },
      },
      ...GATIS.map((g) => ({
        area: g.lado === 'leste' ? { x: X1 - 6, y: g.y, w: 14, h: g.h } : { x: X0 - P.LADO, y: g.y, w: 14, h: g.h },
        dir: g.lado === 'leste' ? 'right' : 'left',
        destino: g.lado === 'leste'
          ? { mapa: `fase-7-petshop-gatil-${g.numero}`, x: 12, y: 107, dir: 'right' }
          : { mapa: `fase-7-petshop-gatil-${g.numero}`, x: 234, y: 107, dir: 'left' },
      })),
    ],
    circuitos: [CIRCUITOS_FASE_7.geral, CIRCUITOS_FASE_7.corredor],
    // no escuro: as setas da rota de fuga e a claridade das salas acesas ao lado, pelas portas
    luzes(estado) {
      const lista = luzesDasSetas(SETAS);
      if (petshopComLuz(estado, CIRCUITOS_FASE_7.sala)) lista.push(luzDaPorta(X0 - 2, SALA.y + 18));
      if (petshopComLuz(estado, CIRCUITOS_FASE_7.gatil)) {
        GATIS.forEach((g) => lista.push(luzDaPorta(g.lado === 'leste' ? X1 + 2 : X0 - 2, g.y + 14)));
      }
      return lista;
    },
    spawn: { x: 92, y: 143 },
    pintarFundo: pintar,
  };
}());

// ---------- os gatis (quatro salas iguais) ----------
// A porta de cada gatil fica na parede virada para o corredor: na esquerda, para os gatis
// da direita do corredor; na direita, para o da esquerda.
//
// Cada um tem 4 focos (o da janela alta só com o jato alto) e as mesmas 13 caixas. Em 3 dos 4
// gatis (sorteados em OCORRENCIA_FASE_7) há um gato escondido numa das caixas; entrando no
// gatil dele, logo se ouve o miado. Quebrada a caixa, ele pula para fora: com a luz do gatil
// acesa, foge do herói pela sala (rápido, difícil de pegar); no escuro, fica parado. Basta
// encostar nele para pegá-lo.

// as caixas dos gatis (as mesmas nos quatro), longe das portas e da fileira de setas
const CAIXAS_GATIL_FASE_7 = [
  [40, 64], [104, 62], [122, 62], [176, 72], [226, 90], [140, 106],
  [20, 172], [92, 160], [100, 182], [118, 182], [150, 166], [214, 150], [236, 182],
].map(([x, y]) => ({ x, y }));
const JANELA_GATIL = { x: 152, w: 22 };

function criarGatil({ numero, lado, y }) {
  const P = PETSHOP;
  const OC = OCORRENCIA_FASE_7;
  const PORTA = { y: 92, h: 36 };
  const portaNaEsquerda = lado === 'leste';
  const PROPS_GATIL = [
    { tipo: 'arranhador', x: 72, y: 96 },
    { tipo: 'arranhador', x: 196, y: 120 },
  ];
  // a rota de fuga: uma fileira de setas na altura da porta, apontando para ela
  const SETAS = setasFase7([32, 56, 80, 104, 128, 152, 176, 200, 224]
    .slice(portaNaEsquerda ? 0 : 1, portaNaEsquerda ? 8 : 9)
    .map((x) => [x, 122, portaNaEsquerda ? 'left' : 'right']));

  function pintar(ctx) {
    P.pintarPiso(ctx, 0, WORLD_W, ['#e8e0f0', '#d8cce4']);
    pintarSetasRota(ctx, SETAS);
    // as caminhas, os potes de ração e de água e a caixa de areia
    [[60, 150], [196, 156]].forEach(([x, yy]) => {
      fillEllipse(ctx, x, yy, 13, 7, P.K);
      fillEllipse(ctx, x, yy, 12, 6, '#5878c8');
      fillEllipse(ctx, x, yy, 8, 3, '#a8c0f0');
    });
    [[132, 58, '#c87838'], [146, 58, '#58b8e8']].forEach(([x, yy, cor]) => {
      fillEllipse(ctx, x, yy, 5, 3, P.K);
      fillEllipse(ctx, x, yy, 4, 2, cor);
    });
    rect(ctx, 210, 50, 30, 20, P.K);
    rect(ctx, 211, 51, 28, 18, '#38a878');
    rect(ctx, 214, 54, 22, 12, '#e8d8a8');
    for (let i = 0; i < 12; i++) px(ctx, 215 + ((i * 7) % 20), 55 + ((i * 3) % 10), '#c8b888');
    // os novelos de lã
    fillEllipse(ctx, 110, 120, 3, 3, '#e84858');
    fillEllipse(ctx, 170, 100, 3, 3, '#f8d030');

    P.pintarFundo(ctx, 0, WORLD_W, '#d8c8f0', '#ece0fc', '#e868a8');
    // as prateleiras de gato em escadinha, na parede
    [[30, 32], [56, 24], [82, 16], [202, 24], [228, 32]].forEach(([x, yy]) => {
      rect(ctx, x - 1, yy - 1, 20, 5, P.K);
      rect(ctx, x, yy, 18, 3, '#c08850');
      rect(ctx, x, yy, 18, 1, '#e0b078');
    });
    pintarJanelaAltaPetshop(ctx, JANELA_GATIL.x, JANELA_GATIL.w);
    // o número do gatil, na parede
    const placa = { x: 120, y: 10 };
    rect(ctx, placa.x - 1, placa.y - 1, 18, 14, P.K);
    rect(ctx, placa.x, placa.y, 16, 12, '#e868a8');
    FONTE.escrever(ctx, String(numero), placa.x + 6, placa.y + 1, '#f8f8f8', { sombra: null });
    P.pintarLado(ctx, 0, portaNaEsquerda ? [PORTA] : [], '#e8e0f0');
    P.pintarLado(ctx, WORLD_W - P.LADO, portaNaEsquerda ? [] : [PORTA], '#e8e0f0');
    P.pintarFrente(ctx, 0, WORLD_W);
  }

  // a porta (na esquerda ou na direita), por onde se volta ao corredor
  const xPorta = portaNaEsquerda ? 0 : WORLD_W - 14;
  const chegada = portaNaEsquerda ? { x: 154, dir: 'left' } : { x: 92, dir: 'right' };
  const solidos = [
    { x: 0, y: 0, w: WORLD_W, h: P.FUNDO },
    ...P.solidosLado(0, portaNaEsquerda ? [PORTA] : []),
    ...P.solidosLado(WORLD_W - P.LADO, portaNaEsquerda ? [] : [PORTA]),
    { x: 0, y: WORLD_H - P.FRENTE, w: WORLD_W, h: P.FRENTE },
  ];
  // o que não muda e o gato não atravessa: paredes e arranhadores
  const fixos = [
    ...solidos,
    ...PROPS_GATIL.map((p) => {
      const s = PROPS[p.tipo].solido;
      return { x: p.x + s.ox, y: p.y + s.oy, w: s.w, h: s.h };
    }),
  ];

  // o gato solto, como NPC da sala (n.gato: o estado dele na ocorrência)
  const npcGato = (g) => ({ tipo: 'gatoPet', x: g.x, y: g.y, gato: g });

  return {
    nome: `fase-7-petshop-gatil-${numero}`,
    ...petshopComum(portaNaEsquerda
      ? { entra: { x: 4, y: 108 }, rota: [{ x: 32, y: 108 }] }
      : { entra: { x: 252, y: 108 }, rota: [{ x: 224, y: 108 }] }),
    solidos,
    props: PROPS_GATIL,
    caixas: CAIXAS_GATIL_FASE_7,
    get npcs() {
      const g = OC.gatoDe(numero);
      return g && g.estado === 'solto' ? [npcGato(g)] : [];
    },
    focos: [
      // na janela alta do fundo: só o jato alto
      { x: JANELA_GATIL.x + JANELA_GATIL.w / 2, y: 18, classe: 'A', telhado: true, tamanho: 0.6 },
      // no chão: junto ao arranhador, na caminha da esquerda e na da direita
      { x: 110, y: 84, classe: 'A' },
      { x: 60, y: 160, classe: 'A' },
      { x: 200, y: 170, classe: 'A' },
    ],
    // entrando no gatil com gato, logo vem o miado de dica
    aoEntrar: () => OC.entrouNoGatil(),
    // a cada quadro: o miado; a caixa do gato quebrada o solta; solto, ele corre (luz acesa)
    // ou fica parado (escuro); encostando nele, o herói o pega
    efeitos(dt, ps, ctx) {
      const g = OC.gatoDe(numero);
      if (!g || g.estado === 'pego') return;
      OC.miar(numero, dt);
      if (g.estado === 'escondido') {
        const c = ctx.caixas[g.caixa];
        if (c && c.quebrada) {
          OC.soltar(numero, c);
          ctx.adicionarNpc(npcGato(g));
        }
        return;
      }
      // onde o pé do gato cabe: longe das paredes, dos arranhadores, das caixas inteiras e do fogo
      const ocupado = [
        ...fixos,
        ...ctx.caixas.filter(caixaInteira).map(solidoCaixa),
        ...ctx.focos.filter(focoBloqueia).map(solidoFoco),
      ];
      const livre = (x, yy) => {
        const pe = { x: x - 6, y: yy - 4, w: 12, h: 5 };
        return x > 14 && x < WORLD_W - 14 && yy > P.FUNDO + 8 && yy < WORLD_H - P.FRENTE - 2
          && !ocupado.some((s) => rectsIntersect(pe, s));
      };
      OC.moverGato(numero, dt, ctx.semLuz, ctx.heroi, livre);
      const i = ctx.npcs.findIndex((n) => n.tipo === 'gatoPet');
      const n = ctx.npcs[i];
      if (n) {
        n.gato = g;
        n.x = g.x;
        n.y = g.y;
        n.sortY = g.y;
      }
      const h = ctx.heroi;
      if (g.pulo <= 0 && !(g.vantagem > 0) && rectsIntersect({ x: h.x, y: h.y, w: h.w, h: h.h }, areaGato(g))) {
        OC.pegar(numero);
        if (i >= 0) ctx.npcs.splice(i, 1);
        CaixaTexto.abrir(FALAS_FASE_7.gatoPego);
      }
    },
    passagens: [{
      area: { x: xPorta, y: PORTA.y, w: 14, h: PORTA.h },
      dir: portaNaEsquerda ? 'left' : 'right',
      destino: { mapa: 'fase-7-petshop-corredor', x: chegada.x, y: y + 9, dir: chegada.dir },
    }],
    circuitos: [CIRCUITOS_FASE_7.geral, CIRCUITOS_FASE_7.gatil],
    // no escuro: as setas da rota de fuga e a claridade do corredor (se aceso) pela porta
    luzes: (estado) => [
      ...luzesDasSetas(SETAS),
      ...(petshopComLuz(estado, CIRCUITOS_FASE_7.corredor)
        ? [luzDaPorta(portaNaEsquerda ? 4 : WORLD_W - 4, PORTA.y + 18)] : []),
    ],
    spawn: portaNaEsquerda ? { x: 14, y: 107 } : { x: 232, y: 107 },
    pintarFundo: pintar,
  };
}

const FASES_7_PETSHOP = [FASE_7_SALA, FASE_7_CORREDOR, ...PORTAS_GATIS_FASE_7.map(criarGatil)];
