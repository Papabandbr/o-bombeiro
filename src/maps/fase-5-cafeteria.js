// fase-5-cafeteria — a cafeteria da fase 5, por dentro: piso xadrez, parede de tijolinho
// pintado com lambri de madeira, o balcão com a máquina de café e as mesinhas. Entra-se pela
// porta de vidro, embaixo, vindo da rua.
//
// Com o curto-circuito, está tudo às escuras (só a lanterna do capacete, a claridade da porta
// e o próprio fogo clareiam). Há três focos de fogo elétrico (classe C, só o pó químico
// apaga): na máquina de café, no moedor e na extensão ligada à tomada da parede.
//
// Apagado o fogo e religada a energia (pelo rádio), as seis lâmpadas do teto voltam, mas o
// padrão de energia está com problemas: só algumas acendem (sorteadas a cada jogo, sempre
// com solução). Na parede do fundo, quatro interruptores numerados ligam e desligam as
// lâmpadas aos pares (ver OCORRENCIA_FASE_5 em fase-5-rua.js). Cada lâmpada clareia a sua
// parte da cafeteria; com as seis acesas, o escuro acaba.
//
// Sem a interdição da porta (os cones da rua), 2 segundos depois de o herói entrar um curioso
// entra atrás e é fim de jogo; saindo antes disso, a contagem zera.

const FASE_5_CAFETERIA = (function () {
  const OC = OCORRENCIA_FASE_5;
  const K = PAL.contorno;
  const FUNDO = 40; // o pé da parede do fundo
  const LADO = 8;
  const FRENTE = 180; // o alto da parede da frente
  const PORTA = { x: 116, w: 24 };
  // o meio de cada lâmpada (1 a 3 na metade de cima, 4 a 6 na de baixo)
  const LAMPADAS = [[48, 82], [128, 82], [208, 82], [48, 146], [128, 146], [208, 146]];
  // o meio de cada interruptor, na parede do fundo
  // (espaçados para caber, em cima de cada um, a placa grande com as lâmpadas que ele comanda;
  // o último fica longe do quadro do botão B, no canto da tela)
  const INTERRUPTORES = [146, 169, 192, 215];
  const TOMADA = { x: 138, y: 31 };

  // ---------- o cenário ----------
  function pintarPiso(ctx) {
    for (let y = FUNDO; y < FRENTE; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        const claro = (Math.floor(x / 8) + Math.floor(y / 8)) % 2 === 0;
        const h = hash2(x * 7, y * 13);
        let cor = claro ? '#d8ccb0' : '#3a3036';
        if (h > 0.92) cor = claro ? '#c4b898' : '#2c242a';
        else if (h < 0.04) cor = claro ? '#e8dec8' : '#4a3e44';
        px(ctx, x, y, cor);
      }
    }
    // a fuligem do curto, espalhada pelo chão em frente ao balcão e à tomada
    for (let y = FUNDO; y < 96; y++) {
      for (let x = 20; x < 176; x++) {
        const d = Math.min(
          Math.hypot((x - 64) / 52, (y - 74) / 16),
          Math.hypot((x - TOMADA.x) / 18, (y - 50) / 12),
        );
        if (d < 1 && hash2(x * 3, y * 5) > 0.45 + d * 0.5) px(ctx, x, y, 'rgba(20,14,16,0.4)');
      }
    }
  }

  function pintarParedeFundo(ctx) {
    // o tijolinho pintado de terracota, lá em cima
    for (let y = 0; y < 26; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        const fiada = Math.floor(y / 4);
        const junta = y % 4 === 3 || (x + (fiada % 2) * 6) % 12 === 0;
        const h = hash2(x * 3, y * 11);
        px(ctx, x, y, junta ? '#5c3024' : h > 0.85 ? '#8a5442' : h < 0.1 ? '#6c3a2c' : '#7a4636');
      }
    }
    // o lambri de madeira, com a moldura em cima e o rodapé
    rect(ctx, 0, 25, WORLD_W, 1, K);
    rect(ctx, 0, 26, WORLD_W, 2, '#8a5a3c');
    rect(ctx, 0, 26, WORLD_W, 1, '#a8744e');
    rect(ctx, 0, 28, WORLD_W, 9, '#5a3824');
    for (let x = 4; x < WORLD_W; x += 16) {
      rect(ctx, x, 29, 12, 7, '#4a2c1c');
      rect(ctx, x, 29, 12, 1, '#3a2016');
      rect(ctx, x, 35, 12, 1, '#6c4630');
    }
    rect(ctx, 0, 37, WORLD_W, 3, '#2a1a14');
    rect(ctx, 0, FUNDO - 1, WORLD_W, 1, K);
    rect(ctx, 0, FUNDO, WORLD_W, 2, PAL.sombra);

    // a prateleira de vidros de café e potes, atrás do balcão
    rect(ctx, 26, 11, 108, 1, K);
    rect(ctx, 26, 12, 108, 2, '#8a5a3c');
    rect(ctx, 26, 14, 108, 1, '#3a2016');
    [32, 44, 56, 92, 104, 116, 126].forEach((x, i) => {
      const alto = i % 2 ? 7 : 9;
      rect(ctx, x - 1, 11 - alto, 8, alto + 1, K);
      rect(ctx, x, 12 - alto, 6, alto, i % 3 === 0 ? '#c8d0d8' : '#5a3018');
      rect(ctx, x, 12 - alto, 6, 1, '#e8ecf0');
      px(ctx, x + 1, 13 - alto, '#ffffff');
    });

    // a tomada, com a extensão (o "benjamim") e os fios correndo até o balcão
    const tm = TOMADA;
    rect(ctx, tm.x - 3, tm.y - 3, 7, 7, K);
    rect(ctx, tm.x - 2, tm.y - 2, 5, 5, '#e8e4d8');
    px(ctx, tm.x - 1, tm.y, K);
    px(ctx, tm.x + 1, tm.y, K);
    rect(ctx, tm.x, tm.y + 3, 1, 10, '#201c24');
    rect(ctx, tm.x - 5, 44, 11, 5, K);
    rect(ctx, tm.x - 4, 45, 9, 3, '#d8d4c8');
    [tm.x - 3, tm.x, tm.x + 3].forEach((x) => rect(ctx, x, 43, 1, 2, '#201c24'));
    for (let x = 136; x < tm.x - 5; x++) {
      px(ctx, x, 46 + (x % 5 === 0 ? 1 : 0), '#201c24');
      px(ctx, x, 48 + (x % 7 === 0 ? 1 : 0), '#302830');
    }
    // a parede chamuscada atrás da tomada
    for (let y = 18; y < 40; y++) {
      for (let x = tm.x - 10; x < tm.x + 10; x++) {
        const d = Math.hypot((x - tm.x) / 10, (y - 38) / 20);
        if (d < 1 && hash2(x * 5, y * 7) > 0.35 + d * 0.55) px(ctx, x, y, 'rgba(20,12,12,0.5)');
      }
    }
  }

  function pintarParedes(ctx) {
    // as laterais
    [[0, LADO], [WORLD_W - LADO, LADO]].forEach(([x, w]) => {
      rect(ctx, x, 0, w, WORLD_H, '#4a2c20');
      rect(ctx, x + (x ? 1 : w - 3), 0, 2, WORLD_H, '#5c3a2a');
    });
    rect(ctx, LADO - 1, 0, 1, WORLD_H, K);
    rect(ctx, WORLD_W - LADO, 0, 1, WORLD_H, K);
    // a parede da frente, dos dois lados da porta
    [[0, PORTA.x], [PORTA.x + PORTA.w, WORLD_W - PORTA.x - PORTA.w]].forEach(([x, w]) => {
      rect(ctx, x, FRENTE, w, WORLD_H - FRENTE, '#4a2c20');
      rect(ctx, x, FRENTE - 1, w, 1, K);
      rect(ctx, x, FRENTE, w, 2, '#6c4630');
    });
    // o vão da porta: a calçada lá fora
    rect(ctx, PORTA.x, FRENTE, PORTA.w, WORLD_H - FRENTE, '#bcb4a8');
    rect(ctx, PORTA.x, FRENTE, PORTA.w, 1, '#8c8478');
    rect(ctx, PORTA.x - 1, FRENTE, 1, WORLD_H - FRENTE, K);
    rect(ctx, PORTA.x + PORTA.w, FRENTE, 1, WORLD_H - FRENTE, K);
  }

  // ---------- o que muda a cada quadro ----------
  // o interruptor i: em cima, a placa amarela com as lâmpadas que ele acende e apaga, em
  // algarismos grandes ("1-4", do mesmo tamanho dos números das lâmpadas); embaixo, a
  // alavanca para cima ou para baixo e, com energia, a luzinha de neon
  function pintarInterruptor(ctx, i) {
    const x = INTERRUPTORES[i];
    const [a, b] = OC.INTERRUPTORES[i];
    rect(ctx, x - 10, 9, 20, 14, K);
    rect(ctx, x - 9, 10, 18, 12, '#f8d030');
    rect(ctx, x - 9, 10, 18, 1, '#fff0a0');
    pintarDigitoPequeno(ctx, a + 1, x - 8, 11, '#201c20', 2);
    rect(ctx, x - 1, 15, 2, 2, '#201c20');
    pintarDigitoPequeno(ctx, b + 1, x + 2, 11, '#201c20', 2);
    // o fiozinho da placa até o espelho
    rect(ctx, x, 23, 1, 2, '#201c20');
    // o espelho do interruptor, logo abaixo da placa
    rect(ctx, x - 4, 25, 9, 12, K);
    rect(ctx, x - 3, 26, 7, 10, '#e8e4d8');
    rect(ctx, x - 3, 35, 7, 1, '#b8b4a8');
    rect(ctx, x - 1, 28, 3, 6, '#8a8678');
    const cima = OC.alavanca(i);
    rect(ctx, x - 1, cima ? 28 : 31, 3, 3, K);
    rect(ctx, x, cima ? 28 : 31, 1, 2, '#ffffff');
    px(ctx, x + 2, 27, OC.consertado ? '#f86848' : '#5a3a34');
  }

  function pintarLampada(ctx, i) {
    const [x, y] = LAMPADAS[i];
    const acesa = OC.acesa(i);
    // o fio, descendo do teto
    rect(ctx, x, y - 20, 1, 11, '#201c20');
    // a cúpula de metal verde
    for (let r = 0; r < 6; r++) {
      const w = 2 + r;
      rect(ctx, x - w - 1, y - 9 + r, w * 2 + 3, 1, K);
      rect(ctx, x - w, y - 9 + r, w * 2 + 1, 1, r < 2 ? '#4c8c64' : '#2c5c44');
      px(ctx, x - w, y - 9 + r, '#6cb084');
    }
    rect(ctx, x - 8, y - 3, 17, 1, K);
    // a lâmpada, por baixo da cúpula
    rect(ctx, x - 2, y - 2, 5, 3, K);
    rect(ctx, x - 1, y - 2, 3, 2, acesa ? '#fff8d0' : '#7a7a86');
    if (acesa) {
      px(ctx, x, y - 2, '#ffffff');
      [[-5, 1], [5, 1], [-3, 3], [3, 3], [0, 4]].forEach(([dx, dy]) => px(ctx, x + dx, y + dy, '#f8e8a0'));
    }
    // a plaquinha com o número (em algarismo grande), pendurada ao lado
    const tx = x + 10;
    const ty = y - 17;
    rect(ctx, tx + 4, ty - 3, 1, 3, '#201c20');
    rect(ctx, tx, ty, 10, 14, K);
    rect(ctx, tx + 1, ty + 1, 8, 12, acesa ? '#f8d030' : '#e8e4d8');
    pintarDigitoPequeno(ctx, i + 1, tx + 2, ty + 2, '#201c20', 2);
  }

  function pintarLuzesDaSala(ctx) {
    INTERRUPTORES.forEach((x, i) => pintarInterruptor(ctx, i));
    LAMPADAS.forEach((l, i) => pintarLampada(ctx, i));
  }

  return {
    nome: 'fase-5-cafeteria',
    titulo: 'Cafeteria',
    grade: Array.from({ length: WORLD_ROWS }, () => '.'.repeat(WORLD_COLS)),
    tileset: {},
    solidos: [
      { x: 0, y: 0, w: WORLD_W, h: FUNDO },
      { x: 0, y: 0, w: LADO, h: WORLD_H },
      { x: WORLD_W - LADO, y: 0, w: LADO, h: WORLD_H },
      { x: 0, y: FRENTE, w: PORTA.x, h: WORLD_H - FRENTE },
      { x: PORTA.x + PORTA.w, y: FRENTE, w: WORLD_W - PORTA.x - PORTA.w, h: WORLD_H - FRENTE },
    ],
    props: [
      { tipo: 'balcaoCafe', x: 80, y: 72 },
      { tipo: 'mesaPequena', x: 64, y: 162 },
      { tipo: 'cadeiraDir', x: 39, y: 160 },
      { tipo: 'cadeiraEsq', x: 88, y: 160 },
      { tipo: 'mesaPequena', x: 192, y: 162 },
      { tipo: 'cadeiraDir', x: 167, y: 160 },
      { tipo: 'cadeiraEsq', x: 216, y: 160 },
      { tipo: 'mesaPequena', x: 192, y: 114 },
      { tipo: 'cadeiraDir', x: 167, y: 112 },
      { tipo: 'cadeiraEsq', x: 216, y: 112 },
      { tipo: 'vasoPlanta', x: 20, y: 112 },
      { tipo: 'vasoPlanta', x: 236, y: 72 },
    ],
    // os interruptores: de frente para um deles, "A" o aciona
    pontos: INTERRUPTORES.map((x, i) => ({
      x: x - 7, y: FUNDO - 12, w: 14, h: 12, interacao: 'doMapa', usar: () => OC.acionar(i),
    })),
    // empurrando para baixo na porta, o herói sai para a rua
    passagens: [
      {
        area: { x: PORTA.x, y: FRENTE - 4, w: PORTA.w, h: 16 },
        dir: 'down',
        destino: { mapa: 'fase-5-rua', x: 123, y: 84, dir: 'down' },
      },
    ],
    // fogo elétrico (só o pó químico apaga): a máquina de café e o moedor, em cima do
    // balcão (o y é o pé do balcão, para a chama ser desenhada na frente dele), e a extensão
    // ligada na tomada, no chão
    focos: [
      { x: 51, y: 73, elevacao: 38, tamanho: 0.9, eletrico: true },
      { x: 80, y: 73, elevacao: 30, tamanho: 0.6, eletrico: true },
      { x: TOMADA.x, y: 50, tamanho: 0.8, eletrico: true, fuligem: 10 },
    ],
    // às escuras enquanto as seis lâmpadas não estiverem acesas
    get escuro() { return !OC.tudoAceso; },
    // a claridade da rua pela porta e a de cada lâmpada acesa, na sua parte da cafeteria
    luzes() {
      const lista = [{ x: PORTA.x + PORTA.w / 2, y: WORLD_H - 2, rx: 22, ry: 34, forca: 0.7 }];
      LAMPADAS.forEach(([x, y], i) => {
        if (OC.acesa(i)) lista.push({ x, y: y + 6, rx: 54, ry: 42, forca: 2.4 });
      });
      return lista;
    },
    // a rede ainda tem o que pedir ao serviço de energia até o conserto
    get redeEletrica() { return !OC.consertado; },
    enderecoRede: ENDERECO_FASE_5,
    podeReligar: () => OC.apagado,
    confirmarReligar: FALAS_FASE_5.confirmarReligar,
    falaReligar: FALAS_FASE_5.religar,
    aoReligar: () => OC.consertar(),
    sorteio: OC,
    // a interdição é a da porta, lá na rua: sem ela, 2 segundos depois de o herói entrar,
    // um curioso entra pela porta e é fim de jogo (saindo antes, a contagem zera)
    isolar: 'fase-5-rua',
    invasao: {
      npc: 'homem',
      fala: FALAS_FASE_5.curioso,
      prazo: 2,
      soNaSala: true,
      entra: { x: 128, y: 188 },
      rota: [{ x: 128, y: 156 }],
    },
    spawn: { x: 123, y: 168 },
    pintarFundo(ctx) {
      pintarPiso(ctx);
      pintarParedeFundo(ctx);
      pintarParedes(ctx);
    },
    // os interruptores e as lâmpadas: com fogo, só à luz da lanterna; com o fogo controlado,
    // ficam à vista por cima do breu (para dar para ler os números das plaquinhas)
    pintarLuzes(ctx) {
      pintarLuzesDaSala(ctx);
    },
    pintarSobreEscuro(ctx) {
      if (OC.apagado && !OC.tudoAceso) pintarLuzesDaSala(ctx);
    },
  };
}());
