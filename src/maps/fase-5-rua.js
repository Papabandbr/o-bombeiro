// fase-5-rua — parte externa da fase 5, na Rua Nossa Senhora das Graças: a calçada diante
// de uma cafeteria. A máquina de café pegou fogo lá dentro e deu um curto-circuito: a placa
// em cima da porta ficou jogando faíscas e a porta, energizada. Encostar nela é choque:
// antes, é preciso pedir pelo rádio o desligamento ao serviço de energia (que cita a Rua
// Nossa Senhora das Graças). Com a energia cortada, a placa apaga e as faíscas param.
//
// Antes de entrar, o herói precisa interditar a porta: os cones ficam na calçada, em volta
// dela, e a fita tem que passar por todos. Sem isso, 2 segundos depois de ele entrar na
// cafeteria, um curioso entra atrás e é fim de jogo (ver fase-5-cafeteria.js).
//
// Na calçada fica o trabalhador da cafeteria, que conta o que houve. Apagado o fogo lá
// dentro (três focos de fogo elétrico, só o pó químico apaga), o serviço de energia aceita
// religar a rua; religada, a placa acende de vez, mas lá dentro o padrão de energia está com
// problemas: é o joguinho das lâmpadas e dos interruptores. Com as seis lâmpadas acesas,
// falar com o trabalhador encerra a missão.

// O andamento da ocorrência (guardado no jogo salvo, via "sorteio" em fase.js)
const OCORRENCIA_FASE_5 = (function () {
  // o que cada interruptor liga/desliga: 1 → 1 e 4; 2 → 2 e 5; 3 → 3 e 6; 4 → 2 e 4
  const INTERRUPTORES = [[0, 3], [1, 4], [2, 5], [1, 3]];

  // As lâmpadas acesas quando a energia volta são sorteadas a cada jogo: parte-se de tudo
  // aceso e "aperta-se" uma combinação sorteada de interruptores. Assim sempre há solução
  // (apertar de novo os mesmos). Ficam fora as combinações que deixariam tudo apagado ou
  // tudo aceso: começa sempre com algumas luzes acesas. Ficam fora também os inícios
  // banais, em que basta apertar os interruptores cujas lâmpadas estão apagadas (cada
  // aperto só acende, ex.: só a 3 e a 6 acesas). Só entra o início cuja solução obriga a
  // apagar alguma lâmpada acesa no caminho: uma lâmpada mexida por dois interruptores.
  function sortearInicio() {
    const opcoes = [];
    for (let combo = 1; combo < 16; combo++) {
      const l = [true, true, true, true, true, true];
      const mexidas = [0, 0, 0, 0, 0, 0];
      INTERRUPTORES.forEach((par, i) => {
        if (combo & (1 << i)) par.forEach((k) => { l[k] = !l[k]; mexidas[k]++; });
      });
      const banal = mexidas.every((m) => m < 2);
      if (l.some(Boolean) && !l.every(Boolean) && !banal) opcoes.push(l);
    }
    return opcoes[Math.floor(Math.random() * opcoes.length)];
  }

  let consertado = false; // o fogo foi apagado e o serviço de energia religou a rua
  let lampadas = sortearInicio();
  let alavancas = [false, false, false, false]; // a posição de cada interruptor (só o desenho)

  const tudoAceso = () => consertado && lampadas.every(Boolean);

  return {
    INTERRUPTORES,
    iniciar(salvo) {
      consertado = !!(salvo && salvo.consertado);
      lampadas = salvo && salvo.lampadas ? salvo.lampadas.slice() : sortearInicio();
      alavancas = salvo && salvo.alavancas ? salvo.alavancas.slice() : [false, false, false, false];
    },
    ler: () => ({ consertado, lampadas: lampadas.slice(), alavancas: alavancas.slice() }),
    apoioRadio: null,
    get consertado() { return consertado; },
    consertar() { consertado = true; },
    // os três focos da cafeteria apagados
    get apagado() { return Fase.focosApagados(['fase-5-cafeteria']); },
    get tudoAceso() { return tudoAceso(); },
    acesa: (i) => consertado && lampadas[i],
    alavanca: (i) => alavancas[i],
    // "A" no interruptor n (0 a 3)
    acionar(n) {
      if (!consertado) {
        CaixaTexto.abrir(FALAS_FASE_5.semEnergia);
        return;
      }
      if (tudoAceso()) {
        CaixaTexto.abrir(FALAS_FASE_5.tudoAceso);
        return;
      }
      alavancas[n] = !alavancas[n];
      INTERRUPTORES[n].forEach((l) => { lampadas[l] = !lampadas[l]; });
      Som.botaoAlarme();
      if (tudoAceso()) Som.conquista();
    },
    // o que o trabalhador diz, conforme a ocorrência anda
    get falaTrabalhador() {
      if (!this.apagado) return FALAS_FASE_5.fogo;
      if (!consertado) return FALAS_FASE_5.restabelecer;
      return FALAS_FASE_5.padrao;
    },
    get encerraTrabalhador() {
      return tudoAceso() ? FALAS_FASE_5.obrigado : null;
    },
  };
}());

// algarismos de 3 x 5, para os números das lâmpadas e dos interruptores
const DIGITOS_PEQUENOS = {
  1: ['.#.', '##.', '.#.', '.#.', '###'],
  2: ['##.', '..#', '.#.', '#..', '###'],
  3: ['##.', '..#', '.#.', '..#', '##.'],
  4: ['#.#', '#.#', '###', '..#', '..#'],
  5: ['###', '#..', '##.', '..#', '##.'],
  6: ['.##', '#..', '###', '#.#', '###'],
};

// escala: 2 desenha cada pixel do algarismo como um bloquinho de 2 x 2 (fica com 6 x 10)
function pintarDigitoPequeno(ctx, n, x, y, cor, escala = 1) {
  DIGITOS_PEQUENOS[n].forEach((linha, dy) => {
    for (let dx = 0; dx < 3; dx++) {
      if (linha[dx] === '#') rect(ctx, x + dx * escala, y + dy * escala, escala, escala, cor);
    }
  });
}

const FASE_5_RUA = (function () {
  const OC = OCORRENCIA_FASE_5;
  const BASE = 80; // o pé da fachada
  const PORTA = { x: 116, w: 24 };
  const PLACA = { x: 98, y: 7, w: 60, h: 20 };
  const JANELAS = [{ x: 14, w: 86 }, { x: 156, w: 86 }];
  const K = PAL.contorno;
  // as pontas do curto: o canto da placa e a ponta do fio arrebentado
  const PONTAS = [{ x: 157, y: 24 }, { x: 165, y: 33 }];

  let t = 0;
  let proxFaisca = 0.3;
  let proxFumaca = 0;

  // ---------- a fachada ----------
  function pintarParede(ctx) {
    for (let y = 4; y < 72; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        const h = hash2(x * 5, y * 9);
        px(ctx, x, y, h > 0.93 ? '#d4bc94' : h < 0.05 ? '#f2e2c0' : '#e6d2aa');
      }
    }
    // a cornija lá no alto
    rect(ctx, 0, 0, WORLD_W, 4, '#9a6a44');
    rect(ctx, 0, 0, WORLD_W, 1, '#b8885c');
    rect(ctx, 0, 4, WORLD_W, 1, K);
    rect(ctx, 0, 5, WORLD_W, 1, '#c4ac84');
    // o embasamento de pedra
    rect(ctx, 0, 71, WORLD_W, 1, K);
    for (let y = 72; y < BASE; y++) {
      for (let x = 0; x < WORLD_W; x++) {
        const junta = y === 75 || (x + (y < 75 ? 0 : 8)) % 16 === 0;
        px(ctx, x, y, junta ? '#6c645a' : hash2(x * 3, y * 7) > 0.85 ? '#9c9488' : '#8c8478');
      }
    }
    rect(ctx, 0, BASE, WORLD_W, 2, PAL.sombra);
  }

  // o toldo listrado, com a barra recortada em ondas e a sombra por baixo
  function pintarToldo(ctx, x, w) {
    const y = 27;
    rect(ctx, x - 1, y - 1, w + 2, 11, K);
    for (let xx = x; xx < x + w; xx++) {
      const listra = Math.floor((xx - x) / 6) % 2;
      const cor = listra ? '#f4ecd8' : '#c83828';
      const sombra = listra ? '#d0c4ac' : '#982418';
      rect(ctx, xx, y, 1, 8, cor);
      px(ctx, xx, y, listra ? '#ffffff' : '#e86048');
      px(ctx, xx, y + 7, sombra);
      // a barra em ondinhas, uma por listra
      const meio = Math.abs(((xx - x) % 6) - 2.5);
      if (meio < 2.5) px(ctx, xx, y + 8, cor);
      if (meio < 1.5) px(ctx, xx, y + 9, sombra);
      if (meio >= 2.5) px(ctx, xx, y + 8, K);
      else if (meio >= 1.5) px(ctx, xx, y + 9, K);
      else px(ctx, xx, y + 10, K);
    }
    ctx.globalAlpha = 0.22;
    rect(ctx, x, y + 11, w, 3, '#201820');
    ctx.globalAlpha = 1;
  }

  // a vitrine às escuras: lá dentro, só as sombras das mesas e das cadeiras
  function pintarJanela(ctx, x, w) {
    const y = 38;
    const h = 32;
    rect(ctx, x - 2, y - 2, w + 4, h + 4, K);
    rect(ctx, x - 1, y - 1, w + 2, h + 2, '#5a3a24');
    rect(ctx, x, y, w, h, '#161c26');
    // as silhuetas lá dentro
    [x + 14, x + w - 22].forEach((mx) => {
      rect(ctx, mx, y + 20, 14, 3, '#0c1018');
      rect(ctx, mx + 6, y + 23, 2, 8, '#0c1018');
      rect(ctx, mx - 6, y + 16, 2, 15, '#0c1018');
      rect(ctx, mx - 6, y + 24, 5, 2, '#0c1018');
    });
    // reflexos na vidraça, em diagonal
    for (let i = 0; i < 14; i++) {
      px(ctx, x + 6 + i, y + 2 + i, '#2c3a4c');
      px(ctx, x + 10 + i, y + 2 + i, '#243040');
      if (i < 8) px(ctx, x + w - 22 + i, y + 3 + i, '#2c3a4c');
    }
    // o montante do meio e o peitoril
    rect(ctx, x + Math.floor(w / 2) - 1, y, 3, h, '#5a3a24');
    rect(ctx, x + Math.floor(w / 2) - 1, y, 1, h, '#7a5236');
    rect(ctx, x - 3, y + h + 1, w + 6, 2, '#b8b0a4');
    rect(ctx, x - 3, y + h + 1, w + 6, 1, '#d8d0c4');
  }

  function pintarPorta(ctx) {
    const { x, w } = PORTA;
    const y = 34;
    rect(ctx, x - 2, y - 2, w + 4, BASE - y + 2, K);
    rect(ctx, x - 1, y - 1, w + 2, BASE - y + 1, '#5a3a24');
    rect(ctx, x - 1, y - 1, 1, BASE - y + 1, '#7a5236');
    // o vidro, escuro, com o clarão alaranjado do fogo lá no fundo
    rect(ctx, x + 2, y + 2, w - 4, BASE - y - 5, '#141a24');
    for (let yy = 58; yy < BASE - 3; yy++) {
      const k = (yy - 58) / (BASE - 61);
      for (let xx = x + 2; xx < x + w - 2; xx++) {
        if (hash2(xx * 7, yy * 3) < k * 0.8) px(ctx, xx, yy, k > 0.6 ? '#5a2c18' : '#3a2018');
      }
    }
    for (let i = 0; i < 10; i++) px(ctx, x + 4 + i, y + 4 + i, '#2c3a4c');
    // a plaquinha de "fechado" pendurada e a maçaneta
    rect(ctx, x + 6, y + 6, 12, 7, K);
    rect(ctx, x + 7, y + 7, 10, 5, '#f0ece0');
    rect(ctx, x + 8, y + 9, 8, 1, '#c02818');
    px(ctx, x + 9, y + 4, '#8a8a98');
    px(ctx, x + 14, y + 4, '#8a8a98');
    rect(ctx, x + w - 6, y + 22, 2, 6, K);
    px(ctx, x + w - 6, y + 23, '#e0c060');
    // a soleira
    rect(ctx, x - 4, BASE - 2, w + 8, 2, '#b8b0a4');
  }

  // a placa da cafeteria (o letreiro em si muda a cada quadro: ver pintarLetreiro)
  function pintarPlaca(ctx) {
    const p = PLACA;
    // a fuligem do curto, subindo pela parede atrás do canto direito da placa
    for (let y = 2; y < p.y + p.h + 6; y++) {
      for (let x = p.x + p.w - 22; x < p.x + p.w + 14; x++) {
        const d = Math.hypot((x - (p.x + p.w)) / 16, (y - (p.y + p.h)) / 22);
        if (d < 1 && hash2(x * 5, y * 11) > 0.3 + d * 0.6) px(ctx, x, y, 'rgba(30,20,20,0.45)');
      }
    }
    // os suportes de ferro
    [p.x + 8, p.x + p.w - 9].forEach((x) => rect(ctx, x, p.y - 3, 2, 3, '#3c3440'));
    rect(ctx, p.x - 1, p.y - 1, p.w + 2, p.h + 2, K);
    rect(ctx, p.x, p.y, p.w, p.h, '#3a2418');
    rect(ctx, p.x, p.y, p.w, 1, '#5c3c28');
    rect(ctx, p.x + 2, p.y + 2, p.w - 4, p.h - 4, '#2a180e');
    // as xicrinhas pintadas dos dois lados
    [p.x + 5, p.x + p.w - 12].forEach((x) => {
      rect(ctx, x, p.y + 9, 6, 4, '#e8dcc4');
      px(ctx, x + 6, p.y + 10, '#e8dcc4');
      rect(ctx, x - 1, p.y + 13, 8, 1, '#e8dcc4');
      px(ctx, x + 2, p.y + 6, '#a89c88');
      px(ctx, x + 3, p.y + 5, '#a89c88');
    });
    // o letreiro apagado
    pintarLetreiro(ctx, '#5c4430');
    // o fio arrebentado, pendendo do canto direito, com a ponta de cobre
    const fio = [[157, 22], [159, 25], [161, 28], [163, 31], [164, 33]];
    fio.forEach(([x, y]) => {
      px(ctx, x, y, '#201c24');
      px(ctx, x + 1, y, '#484050');
    });
    px(ctx, 165, 34, '#d88040');
    px(ctx, 166, 34, '#f8b060');
    // o canto da placa chamuscado
    rect(ctx, p.x + p.w - 6, p.y + p.h - 4, 5, 3, '#181010');
  }

  function pintarLetreiro(ctx, cor) {
    const texto = 'CAFÉ';
    const x = PLACA.x + Math.floor((PLACA.w - FONTE.medir(texto)) / 2);
    FONTE.escrever(ctx, texto, x, PLACA.y + 6, cor);
  }

  return {
    nome: 'fase-5-rua',
    local: ENDERECO_FASE_5,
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
    // a fachada da cafeteria: o herói fica do lado de cá
    solidos: [{ x: 0, y: 0, w: WORLD_W, h: BASE }],
    props: [
      { tipo: 'vasoPlanta', x: 14, y: 100 },
      { tipo: 'vasoPlanta', x: 242, y: 100 },
      { tipo: 'hidrante', x: 76, y: 106 },
      { tipo: 'poste', x: 220, y: 110 },
    ],
    // o trabalhador da cafeteria, na calçada, ao lado da porta
    npcs: [
      {
        tipo: 'barista', x: 186, y: 100,
        get fala() { return OC.falaTrabalhador; },
        get encerra() { return OC.encerraTrabalhador; },
      },
    ],
    // com a energia cortada, empurrando para cima na porta o herói entra na cafeteria
    passagens: [
      {
        area: { x: PORTA.x + 4, y: BASE - 2, w: PORTA.w - 8, h: 8 },
        dir: 'up',
        destino: { mapa: 'fase-5-cafeteria', x: 123, y: 168, dir: 'up' },
      },
    ],
    // cones da interdição em volta da porta, na ordem do traçado da fita: o lado da
    // fachada fica aberto
    cones: [
      { x: PORTA.x - 14, y: BASE + 6 },
      { x: PORTA.x - 14, y: BASE + 28 },
      { x: PORTA.x + PORTA.w + 14, y: BASE + 28 },
      { x: PORTA.x + PORTA.w + 14, y: BASE + 6 },
    ],
    // o curto deixou a porta e a placa energizadas, até o conserto (a energia religada com
    // o fogo apagado)
    get eletrificados() {
      // (desce até a soleira, para o choque vir antes da passagem da porta)
      return OC.consertado ? null : [{ x: PORTA.x - 4, y: 0, w: PORTA.w + 8, h: BASE + 9 }];
    },
    enderecoRede: ENDERECO_FASE_5,
    // o serviço de energia só religa a rua com o fogo da cafeteria apagado
    podeReligar: () => OC.apagado,
    confirmarReligar: FALAS_FASE_5.confirmarReligar,
    falaReligar: FALAS_FASE_5.religar,
    aoReligar: () => OC.consertar(),
    sorteio: OC,
    // a fase tem 5 minutos, contados daqui (como na fase 4): vencidos, tudo congela e é fim
    // de jogo; o relógio para com a missão concluída
    tempoLimite: { segundos: 300, fala: FALAS_FASE_5.demorou },
    focos: [],
    spawn: { x: 123, y: 180 },
    pintarFundo(ctx) {
      pintarParede(ctx);
      JANELAS.forEach((j) => {
        pintarJanela(ctx, j.x, j.w);
        pintarToldo(ctx, j.x - 4, j.w + 8);
      });
      pintarPorta(ctx);
      pintarPlaca(ctx);
      pintarBueiro(ctx, 64, 136);
    },
    // as faíscas do curto (até a energia ser cortada de fato: pedido feito e telefone ainda tocando contam como ligada; nem depois do conserto) e a fumaça que
    // escapa pela fresta da porta enquanto houver fogo lá dentro
    efeitos(dt, ps, { rede }) {
      t += dt;
      if (rede !== 'desligada' && !OC.consertado) {
        proxFaisca -= dt;
        if (proxFaisca <= 0) {
          proxFaisca = rand(0.12, 0.7);
          const p = PONTAS[Math.random() < 0.5 ? 0 : 1];
          const n = 3 + Math.floor(Math.random() * 6);
          for (let i = 0; i < n; i++) {
            emit(ps, {
              x: p.x + rand(-1, 1),
              y: p.y + rand(-1, 1),
              vx: rand(-45, 45),
              vy: rand(-55, 5),
              ay: 180,
              drag: 1,
              life: rand(0.2, 0.55),
              colors: ['#ffffff', '#fff4a0', '#f8d030', '#68b0f8'],
              fade: false,
            });
          }
          Som.ruido({ dur: 0.03, volume: 0.035, fonte: 'nes', tipoFiltro: 'highpass', freq: 2600 });
        }
      }
      if (!OC.apagado) {
        proxFumaca -= dt;
        if (proxFumaca <= 0) {
          proxFumaca = rand(0.25, 0.5);
          emit(ps, {
            x: PORTA.x + rand(4, PORTA.w - 4),
            y: 34,
            vx: rand(-3, 3),
            vy: rand(-14, -8),
            life: rand(1.2, 1.8),
            size: 2,
            grow: 2.5,
            colors: ['#4a4a58', '#606070', '#7a7a88'],
            alpha: 0.45,
          });
        }
      }
    },
    // o letreiro: piscando com o curto, apagado sem energia e aceso de vez depois do conserto
    pintarLuzes(ctx, { rede }) {
      if (OC.consertado) {
        pintarLetreiro(ctx, '#f8d878');
        return;
      }
      if (rede === 'desligada') return;
      const quadro = Math.floor(t * 14);
      if (hash2(quadro, 7) < 0.45) return;
      pintarLetreiro(ctx, hash2(quadro, 3) > 0.5 ? '#fff4c0' : '#f8b848');
    },
  };
}());
