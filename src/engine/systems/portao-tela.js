// Portão de tela de arame (fase 4): duas folhas de tubo galvanizado com a tela de losangos,
// fechadas no meio por uma corrente e um cadeado. Três golpes de machado: no primeiro o
// cadeado amassa; no segundo a alça entorta e um elo da corrente abre; no terceiro o
// cadeado estoura, a corrente cai e as folhas se abrem para dentro, deixando o vão livre.
// Entra em SPRITES_PORTA como 'portaoTela' e usa o resto do sistema de portas (porta.js).

const PORTAO_GOLPES = 3;
const PORTAO_W = 32;
const PORTAO_H = 40;
const PORTAO_MARGEM = 6; // abertas, as folhas sobem um pouco na tela (vão para dentro do pátio)

const TELA = {
  K: PAL.contorno,
  tuboClaro: '#d8e0e8',
  tubo: '#98a2b0',
  tuboEsc: '#5c6676',
  arame: '#a0aab6',
  arameEsc: '#6c7684',
  arameClaro: '#d0d8e0',
};

const CADEADO = { claro: '#f8d878', base: '#d8a830', medio: '#f0c850', esc: '#987018', alca: '#d0d4dc', alcaEsc: '#9098a8' };

// a trama de losangos da tela, alinhada pelas coordenadas do mapa (o muro e o portão
// usam a mesma, para a tela continuar de um para o outro); null onde não passa arame
function corMalhaTela(gx, gy) {
  const a = (((gx + gy) % 6) + 6) % 6 === 0;
  const b = (((gx - gy) % 6) + 6) % 6 === 0;
  if (a && b) return TELA.arameClaro;
  if (a) return TELA.arame;
  if (b) return TELA.arameEsc;
  return null;
}

// (gx, gy): onde fica o canto de cima do portão no mapa, para alinhar a tela com a do muro
function pintarFolhaDoPortao(ctx, estrago, gx, gy) {
  const T = TELA;
  const K = T.K;
  const o = PORTAO_MARGEM;
  const r = (x, y, w, h, cor) => rect(ctx, x, y + o, w, h, cor);
  const p = (x, y, cor) => px(ctx, x, y + o, cor);

  [0, 16].forEach((x0) => {
    // a tela, por trás dos tubos
    for (let y = 3; y < 37; y++) {
      for (let x = x0 + 3; x < x0 + 13; x++) {
        const cor = corMalhaTela(gx + x, gy + y);
        if (cor) p(x, y, cor);
      }
    }
    // os tubos do quadro: luz em cima e à esquerda, sombra à direita e embaixo
    r(x0, 0, 1, PORTAO_H, K);
    r(x0 + 1, 0, 1, PORTAO_H, T.tuboClaro);
    r(x0 + 2, 0, 1, PORTAO_H, T.tubo);
    r(x0 + 13, 0, 1, PORTAO_H, T.tubo);
    r(x0 + 14, 0, 1, PORTAO_H, T.tuboEsc);
    r(x0 + 15, 0, 1, PORTAO_H, K);
    [[0, 3], [19, 3], [37, 3]].forEach(([y]) => {
      r(x0 + 1, y, 14, 1, K);
      r(x0 + 1, y + 1, 14, 1, T.tuboClaro);
      r(x0 + 1, y + 2, 14, 1, y === 37 ? T.tuboEsc : T.tubo);
    });
    r(x0, PORTAO_H - 1, 16, 1, K);
    // as emendas soldadas nos cantos
    [[x0 + 2, 3], [x0 + 13, 3], [x0 + 2, 22], [x0 + 13, 22]].forEach(([x, y]) => p(x, y, T.tuboEsc));
  });

  pintarCorrenteECadeado(r, p, estrago);
}

// a corrente enrolada nos dois tubos do meio de um portão de 32 px (em duas voltas) e o
// cadeado pendurado nela; r e p já pintam no lugar do portão (serve também ao portão de
// ferro do Parque Florestal, na fase 12)
function pintarCorrenteECadeado(r, p, estrago) {
  const T = TELA;
  const K = T.K;
  const elos = ['#e0e4ec', T.tubo];
  r(10, 13, 12, 6, K);
  for (let x = 11; x < 21; x++) {
    p(x, 14, elos[x % 2]);
    p(x, 16, elos[(x + 1) % 2]);
    p(x, 17, x % 2 ? T.tuboEsc : K);
  }
  if (estrago >= 1) p(19, 14, K); // um elo torto
  if (estrago >= 2) {
    // um elo abriu: a volta de cima fica com um buraco
    p(16, 14, K);
    p(17, 14, T.tuboClaro);
  }

  // o cadeado, pendurado na corrente
  const c = CADEADO;
  const cai = estrago >= 2 ? 1 : 0; // com a alça torta, ele desce um pouco
  r(13, 18, 6, 1, K);
  r(13, 19, 1, 4, K);
  if (estrago >= 2) {
    // a alça soltou de um lado e ficou torta para cima
    r(18, 16, 1, 4, K);
    p(17, 17, c.alca);
    p(17, 18, c.alcaEsc);
  } else {
    r(18, 19, 1, 4, K);
    r(17, 20, 1, 3, c.alcaEsc);
  }
  r(14, 19, 4, 1, c.alca);
  r(14, 20, 1, 3 + cai, c.alca);
  r(15, 20, 2, 3, K);
  const by = 23 + cai;
  r(12, by, 8, 7, K);
  r(13, by + 1, 6, 5, c.base);
  r(13, by + 1, 6, 1, c.claro);
  r(13, by + 1, 1, 5, c.medio);
  r(18, by + 1, 1, 5, c.esc);
  r(13, by + 5, 6, 1, c.esc);
  p(15, by + 2, K);
  p(15, by + 3, K);
  p(16, by + 3, '#5a4010');

  if (estrago < 1) return;
  // amassado e risco do machado no corpo do cadeado
  p(14, by + 2, c.esc);
  p(16, by + 1, c.esc);
  r(16, by + 4, 2, 1, K);
  p(17, by + 3, '#fff8d0');
  if (estrago < 2) return;
  r(13, by + 3, 2, 1, c.esc);
  p(13, by + 4, K);
  p(18, by + 2, '#fff8d0');
}

// as folhas abertas para dentro do pátio, presas nas dobradiças dos lados: de lado, cada
// uma vira uma faixa estreita que sobe um pouco na tela (o fundo dela está mais longe)
function pintarPortaoAberto(ctx) {
  const T = TELA;
  const K = T.K;
  const L = 6; // largura da folha vista de lado
  const folha = (lado) => {
    for (let c = 0; c < L; c++) {
      const x = lado < 0 ? c : PORTAO_W - 1 - c;
      const topo = PORTAO_MARGEM - c;
      for (let y = 0; y < PORTAO_H; y++) {
        let cor = corMalhaTela(c * 3, y);
        if (y === 0 || y === PORTAO_H - 1 || y === 19) cor = K;
        else if (y < 3 || (y > 19 && y < 22)) cor = T.tuboClaro;
        else if (y > PORTAO_H - 4) cor = T.tuboEsc;
        if (c === 0) cor = y % 13 === 5 ? T.tuboEsc : T.tuboClaro; // o tubo da dobradiça
        if (c === L - 1) cor = y === 0 || y === PORTAO_H - 1 ? K : T.tubo; // o tubo da ponta
        if (cor) px(ctx, x, topo + y, cor);
      }
      px(ctx, x, topo - 1, K);
      px(ctx, x, topo + PORTAO_H, K);
    }
    // a ponta solta da corrente, ainda presa na folha da esquerda
    if (lado < 0) {
      const x = L;
      [[0, 14], [1, 15], [1, 16], [0, 17], [1, 18]].forEach(([dx, y], i) => {
        px(ctx, x + dx, PORTAO_MARGEM - L + y, i % 2 ? '#e0e4ec' : T.tubo);
      });
    }
  };
  folha(-1);
  folha(1);
}

// os pedaços que voam quando o cadeado estoura
function criarCadeadoSolto() {
  return makeCanvas(8, 11, (ctx) => {
    const c = CADEADO;
    const K = TELA.K;
    rect(ctx, 1, 0, 1, 4, K);
    rect(ctx, 2, 0, 1, 4, c.alca);
    rect(ctx, 3, 0, 2, 1, K);
    rect(ctx, 0, 4, 8, 7, K);
    rect(ctx, 1, 5, 6, 5, c.base);
    rect(ctx, 1, 5, 6, 1, c.claro);
    rect(ctx, 6, 5, 1, 5, c.esc);
    px(ctx, 3, 7, K);
    px(ctx, 3, 8, K);
  });
}

function criarCorrenteSolta() {
  return makeCanvas(12, 4, (ctx) => {
    rect(ctx, 0, 0, 12, 4, TELA.K);
    for (let x = 1; x < 11; x++) {
      px(ctx, x, 1, x % 2 ? '#e0e4ec' : TELA.tubo);
      px(ctx, x, 2, x % 2 ? TELA.tuboEsc : TELA.K);
    }
  });
}

const FAGULHAS_PORTAO = ['#f8f8f8', '#fff8d0', '#f8d030', '#d0d6e0'];

// um golpe de machado no cadeado: faíscas a cada pancada; no último, o cadeado e a
// corrente voam para a calçada e sobram uns elos no chão
function baterNoPortao(p, ps, dir) {
  p.golpes += 1;
  p.tremor = 0.22;
  p.flash = 0.07;
  const fim = p.golpes >= PORTAO_GOLPES;
  for (let i = 0; i < (fim ? 26 : 8 + p.golpes * 4); i++) {
    emit(ps, {
      x: p.x + rand(-4, 4),
      y: p.y - rand(10, 18),
      vx: rand(-50, 50) + dir.x * 20,
      vy: rand(-60, -10),
      ay: 220,
      life: rand(0.2, 0.45),
      colors: FAGULHAS_PORTAO,
      fade: false,
    });
  }
  Som.machadoAcerto();
  if (!fim) return;

  p.quebrada = true;
  Som.tom({ freq: 1600, freqFinal: 520, dur: 0.35, tipo: 'square', volume: 0.05 });
  const s = p.sprites;
  lancarParte(p, s.partes.cadeado, 0, 12, rand(-15, 15) + dir.x * 20, rand(30, 46), 95);
  lancarParte(p, s.partes.corrente, -3, 18, rand(-35, -12), rand(18, 34), 70);
  lancarParte(p, s.partes.corrente, 3, 18, rand(12, 35), rand(18, 34), 70);
  const cores = ['#e0e4ec', TELA.tubo, TELA.tuboEsc];
  for (let i = 0; i < 10; i++) {
    p.lascas.push({
      x: Math.round(p.x + rand(-10, 10)),
      y: Math.round(p.y + rand(1, 8)),
      w: Math.random() < 0.4 ? 2 : 1,
      cor: cores[i % cores.length],
    });
  }
}

// gx, gy: o canto de cima do portão no mapa (a tela é alinhada com a do muro)
function criarSpritesPortaoTela(gx, gy) {
  const folhas = [0, 1, 2].map((e) => makeCanvas(PORTAO_W, PORTAO_H + PORTAO_MARGEM,
    (ctx) => pintarFolhaDoPortao(ctx, e, gx, gy)));
  return {
    w: PORTAO_W,
    h: PORTAO_H,
    margem: PORTAO_MARGEM,
    bater: baterNoPortao,
    golpes: PORTAO_GOLPES,
    folhas,
    brancas: folhas.map(silhuetaBranca),
    restos: makeCanvas(PORTAO_W, PORTAO_H + PORTAO_MARGEM, pintarPortaoAberto),
    partes: { cadeado: criarCadeadoSolto(), corrente: criarCorrenteSolta() },
  };
}

// o portão da fase 4 fica no meio da tela (x 112 a 144) e sobe da base do muro (y 80)
SPRITES_PORTA.portaoTela = criarSpritesPortaoTela(112, 40);
