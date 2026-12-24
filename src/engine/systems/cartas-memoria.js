// Jogo da memória: caixas-surpresa com um "?" na frente. De frente para uma delas, o "A"
// a vira: o painel gira (estreita até sumir e volta já mostrando a figura). Viradas duas,
// se as figuras forem iguais o par pula de alegria, pisca e some numa nuvem de estrelinhas;
// se forem diferentes, depois de um instante as duas desviram. Tudo virado, o jogo acaba.
//
// O mapa traz "memoria": { cartas: [{ x, y }], figuras: { nome: sprite } }. Cada figura
// aparece em duas caixas, sorteadas a cada jogo. (x, y) é o meio da base da caixa. Com
// "maxErros", errar esse tanto de vezes perde o jogo (as caixas param de virar).

const CARTA_COR = {
  K: '#101018',
  tampo: '#f8e070',
  tampoClaro: '#fff8c0',
  tampoEsc: '#d8a828',
  frente: '#f0a020',
  frenteClara: '#f8c850',
  frenteEsc: '#b86810',
  base: '#7a4008',
  rebite: '#fff0b0',
  painel: '#c05808',
  painelEsc: '#7a3404',
  interrogacao: '#fff8e0',
  interrogacaoSombra: '#6a2c04',
  aberto: '#f8f0d8',
  abertoEsc: '#d8c8a0',
  verso: '#5a2a04',
};

const CARTA_W = 24;
const CARTA_H = 26;
const CARTA_ANCORA = { x: 12, y: 26 };
const CARTA_PAINEL = { x: 3, y: 9, w: 18, h: 15 }; // a parte da frente que gira
const CARTA_GIRO_S = 0.28; // segundos para virar (ou desvirar) uma caixa
const CARTA_ESPERA_ACERTO = 0.35; // as duas abertas e iguais: um instante antes de comemorar
const CARTA_ESPERA_ERRO = 1.1; // as duas abertas e diferentes: tempo para decorar antes de desvirar
const CARTA_FESTA_S = 0.8; // o par certo pula e pisca antes de sumir
const CARTA_ESTRELAS = ['#f8f8f8', '#fff0a0', '#f8d030', '#f898c8', '#78d8f8'];

// o corpo da caixa (tampo, moldura e base), sem o painel que gira
const CARTA_CORPO = makeCanvas(CARTA_W, CARTA_H, (ctx) => {
  const C = CARTA_COR;
  // silhueta
  rect(ctx, 1, 0, 22, 26, C.K);
  rect(ctx, 0, 1, 24, 24, C.K);
  // tampo, visto de cima
  rect(ctx, 1, 1, 22, 7, C.tampo);
  rect(ctx, 1, 1, 22, 1, C.tampoClaro);
  rect(ctx, 1, 1, 1, 7, C.tampoClaro);
  rect(ctx, 1, 7, 22, 1, C.tampoEsc);
  rect(ctx, 22, 2, 1, 6, C.tampoEsc);
  // reflexo no tampo
  rect(ctx, 3, 3, 4, 1, C.tampoClaro);
  px(ctx, 3, 4, C.tampoClaro);
  // frente
  rect(ctx, 1, 8, 22, 17, C.frente);
  rect(ctx, 1, 8, 22, 1, C.frenteClara);
  rect(ctx, 1, 8, 1, 17, C.frenteClara);
  rect(ctx, 22, 8, 1, 17, C.frenteEsc);
  rect(ctx, 1, 24, 22, 1, C.base);
  rect(ctx, 2, 23, 20, 1, C.frenteEsc);
  // rebites nos quatro cantos da moldura
  [[1, 9], [21, 9], [1, 22], [21, 22]].forEach(([x, y]) => {
    px(ctx, x, y, C.rebite);
    px(ctx, x + 1, y + 1, C.frenteEsc);
  });
  // o vão onde o painel se encaixa
  rect(ctx, CARTA_PAINEL.x - 1, CARTA_PAINEL.y - 1, CARTA_PAINEL.w + 2, CARTA_PAINEL.h + 2, C.frenteEsc);
  rect(ctx, CARTA_PAINEL.x, CARTA_PAINEL.y, CARTA_PAINEL.w, CARTA_PAINEL.h, C.verso);
});

// painel fechado: o "?" grande, com sombra, num fundo alaranjado com brilho nas bordas
const CARTA_FECHADA = makeCanvas(CARTA_PAINEL.w, CARTA_PAINEL.h, (ctx) => {
  const C = CARTA_COR;
  const { w, h } = CARTA_PAINEL;
  rect(ctx, 0, 0, w, h, C.painel);
  rect(ctx, 0, 0, w, 1, C.frenteClara);
  rect(ctx, 0, 0, 1, h, C.frenteClara);
  rect(ctx, 0, h - 1, w, 1, C.painelEsc);
  rect(ctx, w - 1, 0, 1, h, C.painelEsc);
  const ponto = [
    '.XXXXX.',
    'XXXXXXX',
    'XX...XX',
    '....XXX',
    '...XXX.',
    '...XX..',
    '.......',
    '...XX..',
    '...XX..',
  ];
  const ox = Math.floor((w - 7) / 2);
  const oy = 3;
  [[1, 1, C.interrogacaoSombra], [0, 0, C.interrogacao]].forEach(([dx, dy, cor]) => {
    ponto.forEach((linha, y) => {
      for (let x = 0; x < linha.length; x++) {
        if (linha[x] === 'X') px(ctx, ox + x + dx, oy + y + dy, cor);
      }
    });
  });
});

// painel aberto: fundo creme com a figura no meio
function criarPainelAberto(figura) {
  return makeCanvas(CARTA_PAINEL.w, CARTA_PAINEL.h, (ctx) => {
    const C = CARTA_COR;
    const { w, h } = CARTA_PAINEL;
    rect(ctx, 0, 0, w, h, C.aberto);
    rect(ctx, 0, h - 1, w, 1, C.abertoEsc);
    rect(ctx, w - 1, 0, 1, h, C.abertoEsc);
    ctx.drawImage(figura, Math.floor((w - figura.width) / 2), Math.floor((h - figura.height) / 2));
  });
}

function embaralhar(lista) {
  const a = lista.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function criarJogoMemoria(def) {
  const nomes = Object.keys(def.figuras);
  const sorteio = embaralhar(nomes.concat(nomes)).slice(0, def.cartas.length);
  const paineis = Object.fromEntries(nomes.map((n) => [n, criarPainelAberto(def.figuras[n])]));
  return {
    cartas: def.cartas.map((c, i) => ({
      x: c.x,
      y: c.y,
      figura: sorteio[i],
      painel: paineis[sorteio[i]],
      imagem: def.figuras[sorteio[i]],
      aberta: false, // para que lado ela está virando
      giro: 0, // 0 = "?" de frente; 1 = figura de frente
      festa: 0, // segundos de comemoração (par certo)
      fora: false, // o par foi achado e a caixa sumiu
      t: 0, // relógio da caixa (para a fruta flutuar)
    })),
    viradas: [],
    espera: 0,
    pares: 0,
    total: Math.floor(def.cartas.length / 2),
    completo: false,
    erros: 0,
    maxErros: def.maxErros || Infinity,
    perdeu: false,
  };
}

function solidoCarta(c) {
  return { x: c.x - 10, y: c.y - 8, w: 20, h: 8 };
}


// onde o herói precisa "alcançar" para mexer na caixa: o pé dela, com uma folguinha
function areaCarta(c) {
  return { x: c.x - 13, y: c.y - 14, w: 26, h: 18 };
}

function cartasNoJogo(jogo) {
  return jogo ? jogo.cartas.filter((c) => !c.fora) : [];
}

function solidosJogoMemoria(jogo) {
  return cartasNoJogo(jogo).map(solidoCarta);
}


function cartaEmFrente(jogo, x, y) {
  return cartasNoJogo(jogo).find((c) => pointInRect(x, y, areaCarta(c))) || null;
}

// vira a caixa, se der: devolve true quando ela começou a virar
function virarCarta(jogo, c) {
  if (jogo.completo || jogo.perdeu || c.aberta || c.festa > 0 || jogo.viradas.length >= 2) return false;
  c.aberta = true;
  jogo.viradas.push(c);
  jogo.espera = 0;
  return true;
}

function emitirEstrelas(c, ps) {
  for (let i = 0; i < 18; i++) {
    const ang = (i / 18) * Math.PI * 2 + rand(-0.2, 0.2);
    const v = rand(30, 70);
    emit(ps, {
      x: c.x + rand(-4, 4),
      y: c.y - 12 + rand(-4, 4),
      vx: Math.cos(ang) * v,
      vy: Math.sin(ang) * v - 10,
      drag: 3,
      life: rand(0.4, 0.8),
      size: i % 3 === 0 ? 2 : 1,
      colors: CARTA_ESTRELAS,
    });
  }
  // nuvenzinha de "puf" no chão
  for (let i = 0; i < 10; i++) {
    emit(ps, {
      x: c.x + rand(-9, 9),
      y: c.y - rand(0, 6),
      vx: rand(-20, 20),
      vy: rand(-18, -4),
      drag: 2.5,
      life: rand(0.35, 0.6),
      size: 2,
      grow: 2,
      colors: ['#f8f8f8', '#e0e0e8', '#c8c8d4'],
    });
  }
}

// devolve o que aconteceu neste quadro: 'acertou', 'errou', 'perdeu' (o erro que esgotou as
// chances), 'sumiu', 'completo' ou null
function atualizarJogoMemoria(jogo, dt, ps) {
  if (!jogo) return null;
  let evento = null;
  jogo.cartas.forEach((c) => {
    if (c.fora) return;
    const alvo = c.aberta ? 1 : 0;
    c.t += dt;
    const passo = dt / CARTA_GIRO_S;
    c.giro = c.giro < alvo ? Math.min(alvo, c.giro + passo) : Math.max(alvo, c.giro - passo);
    if (c.festa > 0) {
      c.festa += dt;
      if (c.festa >= CARTA_FESTA_S) {
        c.fora = true;
        emitirEstrelas(c, ps);
        evento = 'sumiu';
      }
    }
  });

  const [a, b] = jogo.viradas;
  if (b && a.giro >= 1 && b.giro >= 1) {
    const iguais = a.figura === b.figura;
    const antes = jogo.espera;
    jogo.espera += dt;
    if (antes === 0 && !iguais) {
      jogo.erros += 1;
      jogo.perdeu = jogo.erros >= jogo.maxErros;
      evento = jogo.perdeu ? 'perdeu' : 'errou';
    }
    if (iguais && jogo.espera >= CARTA_ESPERA_ACERTO) {
      a.festa = b.festa = 0.0001;
      jogo.viradas = [];
      jogo.pares += 1;
      evento = 'acertou';
    } else if (!iguais && jogo.espera >= CARTA_ESPERA_ERRO) {
      a.aberta = b.aberta = false;
      jogo.viradas = [];
    }
  }

  if (!jogo.completo && jogo.cartas.every((c) => c.fora)) {
    jogo.completo = true;
    evento = 'completo';
  }
  return evento;
}

function drawJogoMemoriaChao(ctx, jogo) {
  cartasNoJogo(jogo).forEach((c) => fillEllipse(ctx, c.x, c.y - 1, 12, 3, COR_SOMBRA));
}

function drawCarta(ctx, c) {
  // virando, a caixa dá um pulinho; comemorando, ela quica e pisca
  const meio = c.giro > 0 && c.giro < 1;
  let pulo = meio ? Math.round(Math.sin(c.giro * Math.PI) * 3) : 0;
  if (c.festa > 0) {
    pulo = Math.round(Math.abs(Math.sin(c.festa * 14)) * 4);
    if (Math.floor(c.festa * 16) % 2) return;
  }
  const x = c.x - CARTA_ANCORA.x;
  const y = c.y - CARTA_ANCORA.y - pulo;
  ctx.drawImage(CARTA_CORPO, x, y);
  // o painel estreita até virar uma linha e volta já com a outra face
  const face = c.giro >= 0.5 ? c.painel : CARTA_FECHADA;
  const larg = Math.round(CARTA_PAINEL.w * Math.abs(Math.cos(c.giro * Math.PI)));
  if (larg <= 0) return;
  const px0 = x + CARTA_PAINEL.x + Math.floor((CARTA_PAINEL.w - larg) / 2);
  ctx.drawImage(face, 0, 0, CARTA_PAINEL.w, CARTA_PAINEL.h, px0, y + CARTA_PAINEL.y, larg, CARTA_PAINEL.h);
  desenharFrutaFlutuando(ctx, c, y);
}

// aberta, a figura também salta para cima da caixa e fica boiando ali: assim dá para vê-la
// mesmo com o herói parado na frente
function desenharFrutaFlutuando(ctx, c, topo) {
  if (c.giro <= 0.5) return;
  const fig = c.imagem;
  const sobe = Math.round(Math.min(1, (c.giro - 0.5) * 2) * 14);
  const boia = c.giro >= 1 ? Math.round(Math.sin(c.t * 5)) : 0;
  const fx = c.x - Math.floor(fig.width / 2);
  const fy = topo + 2 - sobe - boia - fig.height + 8;
  fillEllipse(ctx, c.x, topo + 3, 4, 1, COR_SOMBRA);
  ctx.drawImage(fig, fx, fy);
}

function camadasJogoMemoria(ctx, jogo) {
  return cartasNoJogo(jogo).map((c) => ({ y: c.y, draw: () => drawCarta(ctx, c) }));
}

// as chances do jogo, no alto da tela: um coração para cada erro que ainda pode acontecer;
// o que acabou de se perder pisca antes de apagar
const CORACAO = ['.KK.KK.', 'KRhRRRK', 'KRRRRrK', '.KRRrK.', '..KrK..', '...K...'];
const CORACAO_CHEIO = makeSprite(CORACAO, { K: '#101018', R: '#e82838', r: '#a01828', h: '#f8a0a0' });
const CORACAO_VAZIO = makeSprite(CORACAO, { K: '#101018', R: '#484858', r: '#383848', h: '#585868' });

function drawChancesMemoria(ctx, jogo, piscar) {
  if (!jogo || jogo.maxErros === Infinity) return;
  const n = jogo.maxErros;
  const w = n * 7 + (n - 1) * 2;
  const x = Math.floor((WORLD_W - w) / 2);
  const y = 5;
  molduraHud(ctx, x, y, w, 13);
  for (let i = 0; i < n; i++) {
    const restam = n - jogo.erros;
    let cheio = i < restam;
    // o coração que acabou de ser perdido ainda pisca um pouco
    if (i === restam && piscar > 0 && Math.floor(piscar * 10) % 2) cheio = true;
    ctx.drawImage(cheio ? CORACAO_CHEIO : CORACAO_VAZIO, x + i * 9, y + 4);
  }
}
