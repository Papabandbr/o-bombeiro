// Móveis do andar de cima do quartel: o vestiário com a sala dos equipamentos (bancos de
// madeira, o painel de ferramentas com o machado, as fitas de isolamento e a mangueira, e o
// suporte com os extintores) e o escritório do sargento (a estante de livros, a mesa com o
// computador, a cadeira de escritório e a bandeira do Império do Brasil no mastro).

// ---------- vestiário ----------

// banco comprido de vestiário: duas tábuas de madeira sobre pés de metal
function criarSpriteBancoVestiario() {
  const q = QUARTEL;
  const K = PAL.contorno;
  const W = 40;
  return makeCanvas(W, 14, (ctx) => {
    // assento
    rect(ctx, 0, 0, W, 10, K);
    rect(ctx, 1, 1, W - 2, 4, q.madeiraClara);
    rect(ctx, 1, 1, W - 2, 1, '#d8a878');
    rect(ctx, 1, 5, W - 2, 1, q.madeiraEsc);
    rect(ctx, 1, 6, W - 2, 3, q.madeira);
    rect(ctx, 1, 8, W - 2, 1, q.madeiraEsc);
    for (let x = 2; x < W - 2; x++) {
      if (hash2(x, 31) < 0.14) px(ctx, x, 3, q.madeira);
      if (hash2(x, 47) < 0.14) px(ctx, x, 7, q.madeiraEsc);
    }
    // parafusos nas pontas das tábuas
    [3, W - 4].forEach((x) => {
      px(ctx, x, 2, '#e0e0e8');
      px(ctx, x, 6, '#a8a8b8');
    });
    // pés de metal
    [3, W - 6].forEach((x) => {
      rect(ctx, x, 10, 3, 4, K);
      px(ctx, x + 1, 10, '#a8a8b8');
      px(ctx, x + 1, 11, '#787888');
      px(ctx, x + 1, 12, '#787888');
    });
  });
}

// um extintor em pé (o desenho é o mesmo para todos; muda a faixa do rótulo e o bico)
const EXTINTOR_EM_PE = [
  '...KKK...',
  '..KMMMKK.',
  '..KKMKKMK',
  '.KKRRKKMK',
  '.KRlRRrKM',
  '.KRlRRrKM',
  '.KWWWWWKM',
  '.KWBBBWKM',
  '.KWWWWWKM',
  '.KRlRRrKM',
  '.KRlRRrKM',
  '.KRlRRrK.',
  '.KRlRRrK.',
  '.KrrrrrK.',
  '..KKKKK..',
];

function spriteExtintorEmPe(rotulo, mangueira = '#282830') {
  return makeSprite(EXTINTOR_EM_PE, {
    K: PAL.contorno, M: mangueira, R: '#e02818', r: '#901010', l: '#f88870', W: '#f8f8f8', B: rotulo,
  });
}

// suporte de chão com três extintores: água (rótulo azul), pó químico (amarelo) e gás
// carbônico (preto, com a mangueira grossa do difusor); em cima, a placa de sinalização
function criarSpriteSuporteExtintores() {
  const K = PAL.contorno;
  const W = 36;
  const tipos = [spriteExtintorEmPe('#3878d8'), spriteExtintorEmPe('#e8b020'), spriteExtintorEmPe('#383848', '#505060')];
  return makeCanvas(W, 30, (ctx) => {
    // placa vermelha de sinalização, presa por duas hastes
    [5, W - 6].forEach((x) => rect(ctx, x, 4, 1, 4, '#707080'));
    rect(ctx, 2, 0, W - 4, 6, K);
    rect(ctx, 3, 1, W - 6, 4, '#e02818');
    rect(ctx, 3, 1, W - 6, 1, '#f86050');
    for (let x = 6; x < W - 6; x += 4) rect(ctx, x, 3, 2, 1, '#f8f8f8');
    // os três extintores
    tipos.forEach((s, i) => ctx.drawImage(s, 1 + i * 11, 8));
    // a base de metal com a borda dobrada
    rect(ctx, 0, 22, W, 8, K);
    rect(ctx, 1, 23, W - 2, 2, '#c8d0dc');
    rect(ctx, 1, 23, W - 2, 1, '#e8eef4');
    rect(ctx, 1, 25, W - 2, 4, '#8890a0');
    rect(ctx, 1, 28, W - 2, 1, '#5c6474');
    // faixas zebradas na frente (equipamento de emergência)
    for (let x = 2; x < W - 2; x++) if (((x >> 1) & 1) === 0) px(ctx, x, 26, '#f8d030');
  });
}

// painel de ferramentas encostado na parede: placa perfurada numa moldura de metal, com o
// machado pendurado, os rolos de fita zebrada de isolamento (um com a ponta solta), a
// mangueira enrolada com o esguicho de bronze e a lanterna; embaixo, a prateleira
function criarSpritePainelFerramentas() {
  const K = PAL.contorno;
  const W = 46;
  const H = 58;
  return makeCanvas(W, H, (ctx) => {
    // moldura e placa perfurada
    rect(ctx, 0, 0, W, H - 4, K);
    rect(ctx, 1, 1, W - 2, H - 6, '#a8b0bc');
    rect(ctx, 1, 1, W - 2, 1, '#d0d6de');
    rect(ctx, 3, 4, W - 6, H - 14, '#c89a68');
    rect(ctx, 3, 4, W - 6, 1, '#a07448');
    for (let y = 7; y < H - 11; y += 4) {
      for (let x = 5 + ((y >> 2) & 1) * 2; x < W - 4; x += 4) px(ctx, x, y, '#8a6438');
    }
    // faixa vermelha no alto da moldura
    rect(ctx, 1, 1, W - 2, 3, '#e02818');
    rect(ctx, 1, 1, W - 2, 1, '#f86050');
    for (let x = 4; x < W - 4; x += 6) rect(ctx, x, 2, 3, 1, '#f8f8f8');

    // machado: cabo de madeira em pé e a cabeça vermelha, com o fio de aço e a picareta
    const mx = 9;
    rect(ctx, mx, 9, 3, 30, K);
    rect(ctx, mx + 1, 10, 1, 28, '#b88058');
    px(ctx, mx + 1, 30, '#6a3c20');
    px(ctx, mx + 1, 33, '#6a3c20');
    rect(ctx, mx, 36, 3, 3, K); // empunhadura
    rect(ctx, mx + 1, 36, 1, 2, '#282830');
    rect(ctx, mx - 4, 8, 12, 6, K);
    rect(ctx, mx - 3, 9, 10, 4, '#e02818');
    rect(ctx, mx - 3, 9, 10, 1, '#f86050');
    // a lâmina, bem mais alta que a cabeça, abrindo em leque até o fio de aço
    rect(ctx, mx + 4, 7, 3, 8, K);
    rect(ctx, mx + 6, 5, 4, 12, K);
    rect(ctx, mx + 5, 8, 2, 6, '#e02818');
    rect(ctx, mx + 7, 6, 1, 10, '#e02818');
    rect(ctx, mx + 8, 6, 1, 10, '#e0e0ea');
    px(ctx, mx + 8, 6, '#ffffff');
    px(ctx, mx + 8, 7, '#ffffff');
    rect(ctx, mx - 6, 10, 3, 2, K); // a ponta da picareta
    px(ctx, mx - 5, 10, '#c8c8d0');
    px(ctx, mx, 6, '#707080'); // o gancho

    // os dois rolos de fita de isolamento (zebrada, vermelha e branca)
    [[24, 12], [36, 12]].forEach(([cx, cy], i) => {
      px(ctx, cx, cy - 6, '#707080');
      fillEllipse(ctx, cx, cy, 5, 5, K);
      fillEllipse(ctx, cx, cy, 4, 4, '#f8f8f8');
      for (let a = 0; a < 8; a += 2) {
        const ang = (a / 8) * Math.PI * 2 + i;
        px(ctx, cx + Math.round(Math.cos(ang) * 3), cy + Math.round(Math.sin(ang) * 3), '#e02818');
        px(ctx, cx + Math.round(Math.cos(ang + 0.3) * 3), cy + Math.round(Math.sin(ang + 0.3) * 3), '#e02818');
      }
      fillEllipse(ctx, cx, cy, 1, 1, '#8a6438');
      px(ctx, cx, cy, K);
    });
    // a ponta solta da fita do segundo rolo, descendo em zigue-zague
    for (let y = 17; y < 27; y++) {
      const x = 40 + ((y >> 2) & 1);
      px(ctx, x - 1, y, K);
      px(ctx, x, y, ((y >> 1) & 1) ? '#e02818' : '#f8f8f8');
      px(ctx, x + 1, y, K);
    }

    // a mangueira enrolada (lona bege) com o esguicho de bronze
    const hx = 28;
    const hy = 33;
    fillEllipse(ctx, hx, hy, 8, 7, K);
    fillEllipse(ctx, hx, hy, 7, 6, '#e8d8b0');
    fillEllipse(ctx, hx, hy, 5, 4, '#b8a47c');
    fillEllipse(ctx, hx, hy, 4, 3, '#e8d8b0');
    fillEllipse(ctx, hx, hy, 2, 1, '#8a6438');
    px(ctx, hx - 5, hy - 3, '#fff8e0');
    px(ctx, hx - 6, hy - 1, '#fff8e0');
    rect(ctx, hx + 6, hy + 2, 6, 3, K);
    rect(ctx, hx + 7, hy + 3, 4, 1, '#f8c040');
    rect(ctx, hx + 11, hy + 2, 2, 3, '#b07818');

    // a lanterna amarela, pendurada no canto
    rect(ctx, 15, 22, 5, 9, K);
    rect(ctx, 16, 23, 3, 7, '#f8d030');
    rect(ctx, 16, 23, 1, 7, '#fff0a0');
    rect(ctx, 15, 31, 5, 2, K);
    rect(ctx, 16, 31, 3, 1, '#e0f0ff');

    // prateleira de baixo, com dois capacetes
    rect(ctx, 0, H - 11, W, 3, K);
    rect(ctx, 1, H - 10, W - 2, 1, '#d0d6de');
    [[6, '#f8d030', '#fff8b0', '#c08810'], [24, '#e02818', '#f86050', '#901010']].forEach(([x, cor, clara, esc]) => {
      rect(ctx, x + 2, H - 18, 10, 7, K);
      rect(ctx, x + 3, H - 17, 8, 6, cor);
      rect(ctx, x + 4, H - 17, 3, 2, clara);
      rect(ctx, x + 9, H - 16, 2, 5, esc);
      rect(ctx, x, H - 13, 14, 2, K);
      rect(ctx, x + 1, H - 13, 12, 1, esc);
    });
    // caixa de primeiros socorros na prateleira
    rect(ctx, 38, H - 17, 7, 6, K);
    rect(ctx, 39, H - 16, 5, 4, '#f8f8f8');
    rect(ctx, 41, H - 16, 1, 4, '#e02818');
    rect(ctx, 40, H - 15, 3, 1, '#e02818');
    // pés
    [2, W - 6].forEach((x) => {
      rect(ctx, x, H - 6, 4, 6, K);
      rect(ctx, x + 1, H - 6, 2, 5, '#8890a0');
    });
    rect(ctx, 4, H - 8, W - 8, 2, K);
    rect(ctx, 5, H - 8, W - 10, 1, '#8890a0');
  });
}

// piso do vestiário: cerâmica pequena, azul-acinzentada e antiderrapante, com rejunte claro
function pintarPisoVestiario(ctx, x0, y0, tx, ty) {
  rect(ctx, x0, y0, 16, 16, '#8c9cb0');
  for (let i = 0; i < 4; i++) {
    const qx = x0 + (i % 2) * 8;
    const qy = y0 + Math.floor(i / 2) * 8;
    const tom = hash2(tx * 2 + (i % 2), ty * 2 + (i >> 1)) > 0.6 ? '#94a4b8' : '#8898ac';
    rect(ctx, qx + 1, qy + 1, 7, 7, tom);
    rect(ctx, qx + 1, qy + 1, 7, 1, '#a8b8cc');
    rect(ctx, qx + 1, qy + 1, 1, 7, '#a8b8cc');
    rect(ctx, qx + 7, qy + 2, 1, 6, '#74849a');
    rect(ctx, qx + 2, qy + 7, 6, 1, '#74849a');
    // o pontilhado antiderrapante
    px(ctx, qx + 3, qy + 3, '#7c8ca2');
    px(ctx, qx + 5, qy + 5, '#7c8ca2');
    rect(ctx, qx, qy, 8, 1, '#c8d0dc');
    rect(ctx, qx, qy, 1, 8, '#c8d0dc');
  }
}

TILESET_QUARTEL.v = pintarPisoVestiario;

// tapete de borracha preta, com a listra amarela, na frente dos armários e do cabide
function pintarTapeteBorracha(ctx, x, y, w, h) {
  const K = PAL.contorno;
  rect(ctx, x, y, w, h, K);
  rect(ctx, x + 1, y + 1, w - 2, h - 2, '#383844');
  for (let yy = y + 2; yy < y + h - 2; yy += 3) {
    for (let xx = x + 2 + (yy % 2); xx < x + w - 2; xx += 3) px(ctx, xx, yy, '#4c4c5c');
  }
  rect(ctx, x + 1, y + 1, w - 2, 1, '#505060');
  rect(ctx, x + 2, y + h - 3, w - 4, 1, '#c8a020');
}

// placa de sinalização na parede: verde, com o boneco correndo para a porta (rota de fuga)
function pintarPlacaSaida(ctx, x, y) {
  const s = makeSprite([
    'KKKKKKKKKKKKKK',
    'KGGGGGGGGGGGGK',
    'KGGGWWGGGGWGGK',
    'KGGGWWGGGWWWGK',
    'KGGWWWWGGGWGGK',
    'KGWGWWGWGGWGGK',
    'KGGGWWGGWWWWWK',
    'KGGWGGWGGGWGGK',
    'KGWGGGGWGGGGGK',
    'KGGGGGGGGGGGGK',
    'KKKKKKKKKKKKKK',
  ], { K: PAL.contorno, G: '#20a050', W: '#f8f8f8' });
  ctx.drawImage(s, x, y);
  rect(ctx, x + 1, y + 11, 12, 1, 'rgba(16,16,40,0.25)');
}

// ---------- escritório do sargento ----------

const CORES_LIVROS_ESCRITORIO = [
  { base: '#24346c', clara: '#3c5098', esc: '#141c44', friso: '#f8d030' },
  { base: '#7c1c20', clara: '#b03838', esc: '#4c0c10' },
  { base: '#2c5a34', clara: '#48844c', esc: '#18381c', friso: '#f8d030' },
  { base: '#e8dcc0', clara: '#fff8e8', esc: '#b0a080', friso: '#e02818' },
  { base: '#383848', clara: '#5c5c70', esc: '#202028' },
  { base: '#e02818', clara: '#f86050', esc: '#901010', friso: '#f8f8f8' },
];

// estante do escritório: manuais, regulamentos e pastas; na plaquinha, o escudo do
// quartel; em cima, um troféu e as pastas-arquivo (pintarTopo muda de uma para a outra)
function criarSpriteEstanteEscritorio(semente, comTrofeu) {
  const q = QUARTEL;
  const K = PAL.contorno;
  return criarSpriteEstanteLivros(CORES_LIVROS_ESCRITORIO, semente, (ctx, cx, y) => {
    pintarPlaquinha(ctx, cx, y, q.faixa, () => {
      rect(ctx, cx - 2, y + 1, 5, 3, q.ouro);
      rect(ctx, cx - 1, y + 4, 3, 1, q.ouro);
      px(ctx, cx, y + 2, q.faixa);
    });
  }, (ctx, W, y0) => {
    if (comTrofeu) {
      // troféu dourado num pedestal de madeira
      const tx = 7;
      rect(ctx, tx, y0 - 3, 10, 3, K);
      rect(ctx, tx + 1, y0 - 2, 8, 1, BIBLIOTECA.madeiraClara);
      rect(ctx, tx + 4, y0 - 6, 2, 3, K);
      rect(ctx, tx + 1, y0 - 12, 8, 6, K);
      rect(ctx, tx + 2, y0 - 11, 6, 4, q.ouro);
      rect(ctx, tx + 2, y0 - 11, 2, 3, q.ouroClaro);
      rect(ctx, tx + 7, y0 - 10, 1, 3, q.ouroEsc);
      px(ctx, tx, y0 - 11, K);
      px(ctx, tx, y0 - 10, q.ouro);
      px(ctx, tx + 9, y0 - 11, K);
      px(ctx, tx + 9, y0 - 10, q.ouro);
    } else {
      // porta-retrato com a foto do caminhão
      const fx = 6;
      rect(ctx, fx, y0 - 11, 12, 11, K);
      rect(ctx, fx + 1, y0 - 10, 10, 9, BIBLIOTECA.madeiraClara);
      rect(ctx, fx + 2, y0 - 9, 8, 7, '#88c8f0');
      rect(ctx, fx + 2, y0 - 4, 8, 2, '#58a048');
      rect(ctx, fx + 3, y0 - 6, 5, 2, '#e02818');
    }
    // pastas-arquivo em pé, de lombada colorida
    const px0 = W - 20;
    ['#3868c0', '#f8d030', '#e02818', '#38a048'].forEach((cor, i) => {
      const x = px0 + i * 4;
      rect(ctx, x, y0 - 10, 4, 10, K);
      rect(ctx, x + 1, y0 - 9, 2, 9, cor);
      rect(ctx, x + 1, y0 - 6, 2, 2, '#f8f8f8');
    });
  });
}

// mesa do sargento, encostada na parede do fundo: o computador com a tela voltada para a
// sala (acesa, com uma janela aberta e o cursor), o teclado, o mouse, a luminária, a caneca
// e a pilha de papéis; na frente, as gavetas de mogno e a plaquinha SARGENTO
function criarSpriteMesaSargento() {
  const q = QUARTEL;
  const K = PAL.contorno;
  const W = 80;
  const mogno = { base: '#6a3424', clara: '#8c4c34', brilho: '#a8644a', esc: '#40180c' };
  return makeCanvas(W, 46, (ctx) => {
    // tampo (linhas 18 a 30)
    rect(ctx, 0, 18, W, 13, K);
    rect(ctx, 1, 19, W - 2, 11, mogno.clara);
    rect(ctx, 1, 19, W - 2, 1, mogno.brilho);
    for (let y = 21; y < 29; y += 2) {
      for (let x = 2; x < W - 2; x++) {
        if (valueNoise(x * 0.18 + 90, y * 0.9) > 0.62) px(ctx, x, y, mogno.base);
      }
    }
    rect(ctx, 1, 29, W - 2, 1, mogno.esc);
    // o mata-borrão verde no meio do tampo
    rect(ctx, 24, 21, 32, 8, K);
    rect(ctx, 25, 22, 30, 6, '#2c6a3c');
    rect(ctx, 25, 22, 30, 1, '#48884c');

    // frente (linhas 30 a 45): gavetas nas pontas e a plaquinha dourada no meio
    rect(ctx, 0, 30, W, 16, K);
    rect(ctx, 1, 30, W - 2, 14, mogno.base);
    rect(ctx, 1, 30, W - 2, 1, mogno.esc);
    rect(ctx, 1, 31, W - 2, 1, mogno.brilho);
    rect(ctx, 1, 43, W - 2, 2, mogno.esc);
    [3, W - 18].forEach((x) => {
      [33, 38].forEach((y) => {
        rect(ctx, x, y, 15, 5, K);
        rect(ctx, x + 1, y + 1, 13, 3, mogno.clara);
        rect(ctx, x + 1, y + 3, 13, 1, mogno.base);
        rect(ctx, x + 5, y + 2, 5, 1, K);
        rect(ctx, x + 6, y + 2, 3, 1, q.ouro);
      });
    });
    rect(ctx, 20, 33, 40, 9, K);
    rect(ctx, 21, 34, 38, 7, q.ouroEsc);
    rect(ctx, 21, 34, 38, 1, q.ouro);
    const texto = 'SARGENTO';
    FONTE.escrever(ctx, texto, 21 + Math.floor((38 - FONTE.medir(texto)) / 2), 33, q.ouroClaro);

    // o monitor, de frente para a sala
    const mx = 28;
    rect(ctx, mx, 0, 24, 18, K);
    rect(ctx, mx + 1, 1, 22, 16, '#404050');
    rect(ctx, mx + 1, 1, 22, 1, '#606078');
    pintarDegrade(ctx, mx + 3, 3, 18, 11, ['#3070d0', '#2858b8', '#2048a0', '#183c8c']);
    // a janela aberta na tela, com a barra de título e as linhas de texto
    rect(ctx, mx + 5, 4, 14, 9, '#e8f0f8');
    rect(ctx, mx + 5, 4, 14, 2, '#1c2c68');
    px(ctx, mx + 17, 4, '#e02818');
    [7, 9, 11].forEach((y, i) => rect(ctx, mx + 6, y, 10 - i * 3, 1, '#7890b0'));
    px(ctx, mx + 7 + 4, 11, '#101018'); // o cursor
    // reflexo no vidro
    px(ctx, mx + 4, 3, '#a0d0ff');
    px(ctx, mx + 3, 4, '#a0d0ff');
    // o botão de ligar aceso e o pé
    px(ctx, mx + 20, 15, '#58d858');
    rect(ctx, mx + 9, 17, 6, 2, K);
    rect(ctx, mx + 6, 19, 12, 2, K);
    rect(ctx, mx + 7, 19, 10, 1, '#606078');
    // a luz da tela sobre o tampo
    rect(ctx, mx + 2, 21, 20, 1, 'rgba(128,192,248,0.35)');

    // teclado e mouse
    rect(ctx, mx + 1, 22, 20, 5, K);
    rect(ctx, mx + 2, 23, 18, 3, '#c8c8d0');
    for (let x = mx + 3; x < mx + 19; x += 2) {
      px(ctx, x, 23, '#f0f0f8');
      px(ctx, x + 1, 24, '#9898a8');
    }
    rect(ctx, mx + 24, 22, 4, 5, K);
    rect(ctx, mx + 25, 23, 2, 3, '#e8e8f0');
    px(ctx, mx + 25, 23, '#ffffff');

    // luminária de braço, à esquerda, acesa
    rect(ctx, 4, 25, 9, 3, K);
    rect(ctx, 5, 25, 7, 1, '#40a060');
    rect(ctx, 7, 14, 2, 11, K);
    rect(ctx, 7, 10, 9, 5, K);
    rect(ctx, 8, 11, 7, 3, '#38a048');
    rect(ctx, 8, 11, 7, 1, '#68d070');
    rect(ctx, 9, 15, 5, 1, '#fff0a0');
    rect(ctx, 8, 19, 8, 2, 'rgba(255,240,160,0.30)');

    // caneca de café
    rect(ctx, 15, 21, 6, 7, K);
    rect(ctx, 16, 22, 4, 5, '#f8f8f8');
    rect(ctx, 16, 22, 4, 1, '#5a3420');
    px(ctx, 18, 24, '#e02818');
    px(ctx, 21, 23, K);
    px(ctx, 21, 25, K);

    // a pilha de papéis e a caneta, à direita
    rect(ctx, 63, 16, 13, 10, K);
    rect(ctx, 64, 17, 11, 8, '#e8e8f0');
    rect(ctx, 62, 18, 12, 10, K);
    rect(ctx, 63, 19, 10, 8, '#f8f8f8');
    for (let y = 21; y < 26; y += 2) rect(ctx, 64, y, 7, 1, '#9898b0');
    px(ctx, 70, 25, '#e02818');
    rect(ctx, 65, 28, 9, 1, K);
    rect(ctx, 66, 27, 8, 1, '#3868c0');
  });
}

// cadeira de escritório de couro preto, de frente, num pé giratório de cinco rodinhas
function criarSpriteCadeiraEscritorio() {
  return makeSprite([
    '...KKKKKKKKK...',
    '..KcCCCCCCCcK..',
    '..KCcCCCCCcCK..',
    '..KCCCCCCCCCK..',
    '..KCCcCCCcCCK..',
    '..KCCCCCCCCCK..',
    '..KCCCCCCCCCK..',
    '..KCCCCCCCCdK..',
    '.KKKdddddddKKK.',
    'KaKcCCCCCCCcKaK',
    'KaKCCCCCCCCCKaK',
    'KKKdddddddddKKK',
    '..KKKKKKKKKKK..',
    '......KgK......',
    '......KgK......',
    '.KKKKKKgKKKKKK.',
    'KgggggggggggggK',
    'KKKKKKKKKKKKKKK',
    'KbK...KbK...KbK',
    '.K.....K.....K.',
  ], {
    K: PAL.contorno, C: '#303040', c: '#50506a', d: '#1c1c28', a: '#383848',
    g: '#a8a8b8', b: '#585868',
  });
}

// bandeira do Império do Brasil no mastro, com a ponteira dourada e o pé de metal: o pano
// verde com o losango amarelo e, no meio, o brasão imperial (a coroa, o escudo verde com a
// esfera armilar dourada e a cruz da Ordem de Cristo, o anel azul com as estrelas de prata
// e os ramos de café e de tabaco)
// o mastro com a ponteira dourada e o pé de metal, centrado na coluna mx
function pintarMastro(ctx, mx) {
  const K = PAL.contorno;
  const q = QUARTEL;
  fillEllipse(ctx, mx, 2, 2, 2, K);
  px(ctx, mx, 2, q.ouro);
  px(ctx, mx - 1, 1, q.ouroClaro);
  rect(ctx, mx - 1, 4, 3, 40, K);
  rect(ctx, mx, 4, 1, 40, '#d0d0d8');
  // pé
  rect(ctx, mx - 3, 43, 7, 4, K);
  rect(ctx, mx - 2, 43, 5, 1, '#a8a8b8');
  rect(ctx, mx - 2, 44, 5, 2, '#686878');
}

function criarSpriteBandeira() {
  const K = PAL.contorno;
  return makeCanvas(26, 48, (ctx) => {
    pintarMastro(ctx, 3);
    // o pano, caindo um pouco ondulado
    const fx = 5;
    const fy = 5;
    const fw = 20;
    const fh = 16;
    rect(ctx, fx, fy, fw, fh, K);
    rect(ctx, fx, fy + 1, fw - 1, fh - 2, '#109848');
    // losango amarelo
    const cx = fx + Math.floor(fw / 2);
    const cy = fy + Math.floor(fh / 2);
    for (let y = fy + 2; y < fy + fh - 2; y++) {
      const meia = Math.floor((1 - Math.abs(y + 0.5 - cy) / (fh / 2 - 2)) * (fw / 2 - 2));
      if (meia > 0) rect(ctx, cx - meia, y, meia * 2, 1, '#f8d030');
    }
    // dobras do pano (antes do brasão, para não riscar o desenho dele)
    for (let y = fy + 1; y < fy + fh - 1; y++) {
      px(ctx, fx + 4, y, 'rgba(0,0,0,0.18)');
      px(ctx, fx + 16, y, 'rgba(0,0,0,0.18)');
      px(ctx, fx + 6, y, 'rgba(255,255,255,0.12)');
    }
    // o brasão imperial, com o centro do escudo um pouco abaixo do meio do losango
    const ex = cx;
    const ey = cy + 1;
    const OURO = '#c89010';
    const VERM = '#c02020';
    const PRATA = '#f8f8f8';
    const RAMO = '#0c5c28';
    // ramos: café à esquerda (com os frutos vermelhos), tabaco à direita (flores rosadas),
    // cruzados embaixo do escudo
    [[-4, -1], [-4, 0], [-4, 1], [-3, 2], [-2, 3]].forEach(([dx, dy]) => px(ctx, ex + dx, ey + dy, RAMO));
    [[4, -1], [4, 0], [4, 1], [3, 2], [2, 3]].forEach(([dx, dy]) => px(ctx, ex + dx, ey + dy, RAMO));
    px(ctx, ex - 5, ey, VERM);
    px(ctx, ex - 5, ey + 2, VERM);
    px(ctx, ex + 5, ey, '#e890a8');
    px(ctx, ex + 5, ey + 2, '#e890a8');
    // laço azul onde os ramos se cruzam
    rect(ctx, ex - 1, ey + 4, 3, 1, '#203880');
    // anel azul com as estrelas de prata
    fillEllipse(ctx, ex, ey, 3, 3, '#203880');
    [[-3, 0], [3, 0], [-2, -2], [2, -2], [-2, 2], [2, 2], [0, 3]].forEach(([dx, dy]) =>
      px(ctx, ex + dx, ey + dy, PRATA));
    // escudo verde com a esfera armilar dourada e a cruz vermelha no meio
    fillEllipse(ctx, ex, ey, 2, 2, '#109848');
    [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => px(ctx, ex + dx, ey + dy, OURO));
    px(ctx, ex, ey, VERM);
    // a coroa imperial em cima do anel: as pontas douradas, a faixa vermelha com a pérola
    // de prata no meio e a base dourada
    [-2, 0, 2].forEach((dx) => px(ctx, ex + dx, ey - 6, OURO));
    rect(ctx, ex - 2, ey - 5, 5, 1, VERM);
    px(ctx, ex, ey - 5, PRATA);
    rect(ctx, ex - 2, ey - 4, 5, 1, OURO);
  });
}

// bandeira do Vaticano no mastro: o pano quadrado, amarelo do lado do mastro e branco do
// outro, com as chaves de São Pedro cruzadas (a de ouro e a de prata, presas pelo cordão
// vermelho) embaixo da tiara papal. O mastro fica à direita, para o pano cair para a esquerda
function criarSpriteBandeiraVaticano() {
  const K = PAL.contorno;
  return makeCanvas(22, 48, (ctx) => {
    pintarMastro(ctx, 19);
    const fx = 2;
    const fy = 5;
    const fw = 16;
    const fh = 16;
    rect(ctx, fx, fy, fw, fh, K);
    // metade branca (a de fora) e metade amarela (a do mastro)
    rect(ctx, fx + 1, fy + 1, 7, fh - 2, '#f8f8f8');
    rect(ctx, fx + 8, fy + 1, fw - 8, fh - 2, '#f8d030');
    // dobras do pano
    for (let y = fy + 1; y < fy + fh - 1; y++) {
      px(ctx, fx + 11, y, 'rgba(0,0,0,0.16)');
      px(ctx, fx + 13, y, 'rgba(255,255,255,0.18)');
      px(ctx, fx + 1, y, 'rgba(0,0,0,0.10)');
    }
    // o brasão, no meio da metade branca
    const ex = fx + 4;
    const ey = fy + 8;
    const OURO = '#c89010';
    const PRATA = '#8890a0';
    const CINZA = '#b8b8c8';
    // a tiara: a cruzinha em cima, a cúpula de prata com as três coroas douradas
    px(ctx, ex, ey - 6, OURO);
    rect(ctx, ex - 1, ey - 5, 3, 1, CINZA);
    rect(ctx, ex - 1, ey - 4, 3, 1, OURO);
    px(ctx, ex - 2, ey - 4, PRATA);
    px(ctx, ex + 2, ey - 4, PRATA);
    rect(ctx, ex - 2, ey - 3, 5, 1, CINZA);
    rect(ctx, ex - 2, ey - 2, 5, 1, OURO);
    // a chave de prata (de cima à esquerda até embaixo à direita), com o palhetão em cima
    [[-2, 0], [-1, 1], [1, 3], [2, 4]].forEach(([dx, dy]) => px(ctx, ex + dx, ey + dy, PRATA));
    px(ctx, ex - 3, ey, PRATA);
    px(ctx, ex + 3, ey + 5, PRATA);
    // a chave de ouro por cima (de cima à direita até embaixo à esquerda)
    [[2, 0], [1, 1], [0, 2], [-1, 3], [-2, 4]].forEach(([dx, dy]) => px(ctx, ex + dx, ey + dy, OURO));
    px(ctx, ex + 3, ey, OURO);
    px(ctx, ex - 3, ey + 5, OURO);
    // o cordão vermelho que prende as duas
    px(ctx, ex, ey + 4, '#c02020');
    px(ctx, ex, ey + 5, '#c02020');
  });
}

// diploma emoldurado na parede
function pintarDiploma(ctx, x, y) {
  const K = PAL.contorno;
  const q = QUARTEL;
  rect(ctx, x, y, 20, 15, K);
  rect(ctx, x + 1, y + 1, 18, 13, BIBLIOTECA.madeira);
  rect(ctx, x + 2, y + 2, 16, 11, '#f8f0d8');
  rect(ctx, x + 4, y + 3, 12, 1, '#7c1c20');
  [6, 8].forEach((ly) => rect(ctx, x + 4, y + ly, 12, 1, '#a09078'));
  rect(ctx, x + 4, y + 10, 5, 1, '#a09078');
  fillEllipse(ctx, x + 14, y + 10, 2, 2, q.faixa);
  px(ctx, x + 14, y + 10, q.ouro);
  rect(ctx, x + 1, y + 15, 18, 1, 'rgba(16,16,40,0.25)');
}

Object.assign(PROPS, {
  bancoVestiario: {
    sprite: criarSpriteBancoVestiario(),
    ancora: { x: 20, y: 13 },
    solido: { ox: -20, oy: -9, w: 40, h: 9 },
    sombra: { rx: 19, ry: 2 },
  },
  suporteExtintores: {
    sprite: criarSpriteSuporteExtintores(),
    ancora: { x: 18, y: 29 },
    solido: { ox: -18, oy: -8, w: 36, h: 8 },
    sombra: { rx: 18, ry: 2 },
  },
  painelFerramentas: {
    sprite: criarSpritePainelFerramentas(),
    ancora: { x: 23, y: 57 },
    solido: { ox: -23, oy: -8, w: 46, h: 8 },
    sombra: { rx: 22, ry: 2 },
  },
  estanteEscritorio: {
    sprite: criarSpriteEstanteEscritorio(23, true),
    ancora: { x: 23, y: 63 },
    solido: { ox: -23, oy: -10, w: 46, h: 10 },
    sombra: { rx: 22, ry: 2 },
  },
  estanteEscritorio2: {
    sprite: criarSpriteEstanteEscritorio(41, false),
    ancora: { x: 23, y: 63 },
    solido: { ox: -23, oy: -10, w: 46, h: 10 },
    sombra: { rx: 22, ry: 2 },
  },
  // o computador do sargento: o "A" de frente para a mesa pede a senha (e nenhuma serve)
  mesaSargento: {
    sprite: criarSpriteMesaSargento(),
    interacao: 'computadorSargento',
    ancora: { x: 40, y: 45 },
    solido: { ox: -40, oy: -18, w: 80, h: 18 },
    sombra: { rx: 39, ry: 2 },
  },
  cadeiraEscritorio: {
    sprite: criarSpriteCadeiraEscritorio(),
    ancora: { x: 7, y: 19 },
    solido: { ox: -6, oy: -6, w: 12, h: 6 },
    sombra: { rx: 7, ry: 2 },
  },
  bandeira: {
    sprite: criarSpriteBandeira(),
    ancora: { x: 3, y: 46 },
    solido: { ox: -3, oy: -4, w: 7, h: 4 },
    sombra: { rx: 4, ry: 1 },
  },
  bandeiraVaticano: {
    sprite: criarSpriteBandeiraVaticano(),
    ancora: { x: 19, y: 46 },
    solido: { ox: -3, oy: -4, w: 7, h: 4 },
    sombra: { rx: 4, ry: 1 },
  },
});
