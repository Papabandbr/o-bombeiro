// Foco de fogo: chama procedural em pixel art, brasas, fumaça e vapor.
// Apaga com EXTINGUISH_MS de agente contínuo, se o agente servir para a classe do fogo.
// Com o agente errado ele faz o contrário: cresce e, com EXPLOSAO_MS seguidos, explode.
//
// O foco pode estar em cima de um móvel (ex.: a cama, o abajur do criado-mudo): "elevacao"
// sobe a chama acima do chão (o y continua sendo o pé do móvel, para a ordem de desenho) e
// ele não tem lenha nem bloqueia a passagem (o móvel já faz isso). "tamanho" encolhe a chama.
//
// FOGO ELÉTRICO ("eletrico: true", classe C): um aparelho energizado pegando fogo. Tem tudo
// do fogo comum, mas o miolo da chama é branco-azulado e ele solta arcos e faíscas azuis.
// Só o pó químico apaga; a água o atiça até explodir, como qualquer agente errado.
//
// FOGO NO TELHADO ("telhado: true"): a chama fica em cima das telhas, sem lenha. A parede
// da casa barra os jatos retos, então só o jato alto (que cai em arco) chega nele.
//
// FOGO LÁ NO ALTO ("alto: true", com "elevacao"): em cima de uma máquina alta (ex.: a coroa
// da prensa, no galpão da fase 4). O jato reto passa por baixo; só o jato alto chega.
//
// FULIGEM ("fuligem: N"): o foco está encostado numa parede e deixa nela uma mancha de
// fuligem de N px de altura, subindo do pé da chama.
//
// Apagado, o foco deixa resquícios: no chão, cinza, tições e brasas que ainda piscam um
// tempo; no telhado, um buraco chamuscado. Nos dois, um fiozinho de fumaça demora a sumir.

const FOGO_CORES = ['#fff8d0', '#f8d838', '#f89020', '#e03818', '#8c1810'];
const FOGO_CORES_ELETRICO = ['#f8fcff', '#a8e0f8', '#f8d838', '#f89020', '#c02818'];
const FOGO_LIMIARES = [0.95, 0.72, 0.48, 0.26, 0.14];
const FAISCA_CORES = ['#f8fcff', '#b8e8ff', '#68b0f8', '#3868e0'];
const BRASAS_S = 7; // segundos que as brasas do foco apagado ainda piscam
const FUMACINHA_S = 12; // segundos até o último fiozinho de fumaça do foco apagado sumir
const CINZA = ['#4a4448', '#6a6468', '#8a8488'];
const TICAO = { escuro: '#1c1410', claro: '#302420' };

// opcoes (os dados do foco no mapa): { eletrico, elevacao, tamanho, telhado, alto, fuligem, duracao }
// duracao: segundos de agente certo, sem parar, para apagar (o padrão é EXTINGUISH_MS; ex.: as
// máquinas em chamas da fase 8, que gastam bem mais extintor)
function createFoco(x, y, classe, opcoes = {}) {
  const eletrico = !!opcoes.eletrico;
  const elevacao = opcoes.elevacao || 0;
  const tamanho = opcoes.tamanho || 1;
  return {
    x,
    y,
    yb: y - elevacao, // onde a chama nasce, na tela
    cy: y - elevacao - Math.round(9 * tamanho),
    r: Math.max(5, Math.round(7 * tamanho)),
    classe: classe || (eletrico ? 'C' : 'A'),
    eletrico,
    elevacao,
    tamanho,
    telhado: !!opcoes.telhado,
    alto: !!opcoes.alto,
    fuligem: opcoes.fuligem || 0,
    apagarMs: opcoes.duracao ? opcoes.duracao * 1000 : EXTINGUISH_MS,
    // em cima de um móvel, o jato é barrado pela frente dele antes de chegar à chama: o
    // tanto que ele pode avançar por cima do móvel até alcançá-la
    fundo: elevacao ? elevacao + 12 : 0,
    progress: 0,
    agravo: 0, // ms de agente errado: o fogo cresce até explodir
    extinto: false,
    explodiu: false,
    t: Math.random() * 10,
    seed: Math.random() * 100,
    acc: { brasa: 0, fumaca: 0, vapor: 0, fagulha: 0, faisca: 0 },
    fimT: 0,
  };
}

// um foco em cima de um móvel (ou no telhado) não ocupa o chão
function focoBloqueia(f) {
  return !f.extinto && !f.elevacao && !f.telhado;
}

function solidoFoco(f) {
  return { x: f.x - 7, y: f.y - 5, w: 14, h: 6 };
}

function escalaFoco(f) {
  return f.tamanho * (1 - (f.progress / f.apagarMs) * 0.75 + (f.agravo / EXPLOSAO_MS) * 1.3);
}

function emitirFumaca(ps, f, alpha, altura) {
  emit(ps, {
    x: f.x + rand(-3, 3),
    y: f.yb - altura,
    vx: rand(2, 6),
    vy: rand(-16, -10),
    life: rand(1.4, 2.2),
    size: 2,
    grow: 2.5,
    colors: ['#4a4a58', '#606070', '#7a7a88'],
    alpha,
  });
}

// atingido: o jato certo chegou no foco; errado: chegou um agente que não serve para
// esta classe. Devolve true no quadro em que o foco explode.
function updateFoco(f, dt, atingido, errado, ps) {
  f.t += dt;
  if (f.explodiu) return false;

  if (f.extinto) {
    f.fimT += dt;
    if (f.fimT < 3) {
      f.acc.fumaca += dt * 4 * (1 - f.fimT / 3);
      while (f.acc.fumaca >= 1) {
        f.acc.fumaca -= 1;
        emitirFumaca(ps, f, 0.35, 4);
      }
    } else if (f.fimT < FUMACINHA_S) {
      // depois, só um fiozinho de fumaça subindo dos restos, cada vez mais raro
      f.acc.fumaca += dt * 1.6 * (1 - (f.fimT - 3) / (FUMACINHA_S - 3));
      while (f.acc.fumaca >= 1) {
        f.acc.fumaca -= 1;
        emit(ps, {
          x: f.x + rand(-2, 2),
          y: f.yb - 3,
          vx: rand(1, 4),
          vy: rand(-12, -8),
          life: rand(1.2, 1.8),
          grow: 1.2,
          colors: ['#606070', '#7a7a88', '#8a8a98'],
          alpha: 0.3,
        });
      }
    }
    return false;
  }

  // f.apoio: um soldado da equipe de apoio também joga água nele (1 = o ritmo do herói; vale
  // por este quadro, ver equipe-apoio.js)
  const ajuda = f.apoio || 0;
  f.apoio = 0;
  if (atingido || ajuda) f.progress += dt * 1000 * ((atingido ? 1 : 0) + ajuda);
  else f.progress -= dt * 1000 * EXTINGUISH_DECAY_RATE;
  f.progress = clamp(f.progress, 0, f.apagarMs);
  // sem o agente errado, o fogo atiçado vai se acalmando devagar
  if (errado) f.agravo += dt * 1000;
  else f.agravo -= dt * 1000 * EXTINGUISH_DECAY_RATE;
  f.agravo = clamp(f.agravo, 0, EXPLOSAO_MS);

  const pct = f.progress / f.apagarMs;
  const fur = f.agravo / EXPLOSAO_MS;
  const s = escalaFoco(f);

  f.acc.brasa += dt * 7 * s;
  while (f.acc.brasa >= 1) {
    f.acc.brasa -= 1;
    emit(ps, {
      x: f.x + rand(-4, 4),
      y: f.yb - rand(6, 16) * s,
      vx: rand(-10, 10),
      vy: rand(-45, -25),
      drag: 1,
      life: rand(0.4, 0.8),
      colors: ['#fff8d0', '#f8d838', '#f89020', '#e03818'],
      fade: false,
    });
  }

  f.acc.fumaca += dt * (1.5 + pct * 5 + fur * 6);
  while (f.acc.fumaca >= 1) {
    f.acc.fumaca -= 1;
    emitirFumaca(ps, f, 0.5 + fur * 0.25, 22 * s);
  }

  // atiçado pelo agente errado: fagulhas espirrando para os lados, cada vez mais
  f.acc.fagulha += dt * fur * 40;
  while (f.acc.fagulha >= 1) {
    f.acc.fagulha -= 1;
    const ang = -Math.PI / 2 + rand(-1.3, 1.3);
    const v = rand(30, 60) * (0.6 + fur);
    emit(ps, {
      x: f.x + rand(-6, 6) * s,
      y: f.yb - rand(4, 14) * s,
      vx: Math.cos(ang) * v,
      vy: Math.sin(ang) * v,
      drag: 1.5,
      ay: 40,
      life: rand(0.35, 0.7),
      size: Math.random() < fur * 0.4 ? 2 : 1,
      colors: ['#fff8d0', '#f8d838', '#f89020', '#e03818'],
      fade: false,
    });
  }

  // fogo elétrico: faíscas azuis pipocando do aparelho (bem mais com o agente errado)
  if (f.eletrico) {
    f.acc.faisca += dt * (5 + fur * 30);
    while (f.acc.faisca >= 1) {
      f.acc.faisca -= 1;
      const ang = -Math.PI / 2 + rand(-1.6, 1.6);
      const v = rand(25, 55);
      emit(ps, {
        x: f.x + rand(-3, 3),
        y: f.yb - rand(1, 5),
        vx: Math.cos(ang) * v,
        vy: Math.sin(ang) * v,
        drag: 2,
        ay: 90,
        life: rand(0.2, 0.45),
        colors: FAISCA_CORES,
        fade: false,
      });
    }
  }

  if (f.agravo >= EXPLOSAO_MS) {
    f.explodiu = true;
    return true;
  }

  if (atingido || ajuda) {
    f.acc.vapor += dt * 22;
    while (f.acc.vapor >= 1) {
      f.acc.vapor -= 1;
      emit(ps, {
        x: f.x + rand(-5, 5),
        y: f.yb - rand(4, 12),
        vx: rand(-10, 10),
        vy: rand(-30, -18),
        drag: 1.5,
        life: rand(0.5, 0.8),
        size: 2,
        grow: 5,
        colors: ['#f8f8f8', '#d8e0e8'],
        alpha: 0.8,
      });
    }
  }

  if (f.progress >= f.apagarMs) {
    f.extinto = true;
    f.fimT = 0;
    for (let i = 0; i < 12; i++) {
      const ang = (i / 12) * Math.PI * 2;
      const v = rand(35, 55);
      emit(ps, {
        x: f.x,
        y: f.cy,
        vx: Math.cos(ang) * v,
        vy: Math.sin(ang) * v,
        drag: 4,
        life: rand(0.5, 0.8),
        size: i % 3 === 0 ? 2 : 1,
        colors: ['#f8f8f8', '#f8e060', '#f8f8f8'],
      });
    }
  }
  return false;
}

// Explosão do foco: bola de fogo em anel, estilhaços de brasa e um rolo de fumaça escura
function explodirFoco(f, ps) {
  for (let i = 0; i < 48; i++) {
    const ang = (i / 48) * Math.PI * 2 + rand(-0.06, 0.06);
    const v = rand(60, 130);
    emit(ps, {
      x: f.x,
      y: f.cy,
      vx: Math.cos(ang) * v,
      vy: Math.sin(ang) * v * 0.7,
      drag: 3.2,
      life: rand(0.6, 1.1),
      size: rand(3, 6),
      grow: -2,
      colors: ['#fff8d0', '#f8d838', '#f89020', '#e03818', '#8c1810'],
      fade: false,
    });
  }
  for (let i = 0; i < 40; i++) {
    const ang = rand(0, Math.PI * 2);
    const v = rand(80, 200);
    emit(ps, {
      x: f.x,
      y: f.cy,
      vx: Math.cos(ang) * v,
      vy: Math.sin(ang) * v - 40,
      drag: 1.2,
      ay: 120,
      life: rand(0.6, 1.4),
      colors: ['#fff8d0', '#f8d838', '#f89020'],
      fade: false,
    });
  }
  for (let i = 0; i < 26; i++) {
    const ang = rand(0, Math.PI * 2);
    const v = rand(20, 55);
    emit(ps, {
      x: f.x + rand(-6, 6),
      y: f.cy + rand(-6, 4),
      vx: Math.cos(ang) * v,
      vy: Math.sin(ang) * v * 0.6 - 18,
      drag: 1.5,
      life: rand(1.6, 2.6),
      size: rand(3, 5),
      grow: 6,
      colors: ['#e03818', '#4a3a40', '#3a3a48', '#4a4a58'],
      alpha: 0.75,
    });
  }
}

// brilho pontilhado da chama, em volta de (x, y)
function brilhoFoco(ctx, f, x, y, rx, ry, cor) {
  const fase = Math.floor(f.t * 8) % 2;
  ctx.fillStyle = cor;
  for (let yy = -ry; yy <= ry; yy++) {
    for (let xx = -rx; xx <= rx; xx++) {
      if ((xx * xx) / (rx * rx) + (yy * yy) / (ry * ry) > 1) continue;
      if (((xx + yy + fase) & 1) !== 0) continue;
      ctx.fillRect(x + xx, y + yy, 1, 1);
    }
  }
}

// Camada do chão: marca queimada, brilho do fogo e lenha (o foco em cima de um móvel
// desenha a marca e o brilho junto com a chama, por cima do móvel)
function drawFocoChao(ctx, f) {
  if (f.fuligem) drawFuligem(ctx, f);
  if (f.telhado) {
    drawFocoTelhado(ctx, f);
    return;
  }
  if (f.elevacao) return;
  const x = Math.round(f.x);
  const y = Math.round(f.y);

  if (f.extinto) {
    drawRestoChao(ctx, f, x, y);
    return;
  }

  fillEllipse(ctx, x, y - 1, 9, 3, 'rgba(20,12,12,0.45)');
  const s = escalaFoco(f);
  brilhoFoco(ctx, f, x, y - 6, Math.round(18 * s), Math.round(8 * s), 'rgba(248,176,72,0.30)');

  rect(ctx, x - 7, y - 3, 14, 2, '#4a2c18');
  rect(ctx, x - 7, y - 3, 14, 1, '#6a4424');
  for (let i = 0; i < 9; i++) px(ctx, x - 4 + i, y - 6 + Math.floor(i / 3), '#4a2c18');
}

// brasas do foco apagado: pontinhos que piscam e vão se apagando um a um
function drawBrasas(ctx, f, pontos) {
  const vivas = 1 - f.fimT / BRASAS_S;
  pontos.forEach(([bx, by], i) => {
    if (sorteFoco(f, i + 90) > vivas) return;
    const aceso = (Math.floor(f.t * 3 + sorteFoco(f, i + 70) * 6) % 4) !== 0;
    px(ctx, bx, by, aceso ? '#f89020' : '#c02818');
    if (aceso && vivas > 0.6) px(ctx, bx, by - 1, '#e03818');
  });
}

// o que sobra de um foco apagado no chão: a marca queimada, cinza espalhada, os tições
// partidos e algumas brasas que ainda piscam
function drawRestoChao(ctx, f, x, y) {
  fillEllipse(ctx, x, y - 1, 12, 4, 'rgba(20,12,12,0.55)');
  fillEllipse(ctx, x, y - 1, 8, 2, 'rgba(12,8,8,0.45)');
  for (let i = 0; i < 18; i++) {
    const cx = x + Math.round((sorteFoco(f, i) - 0.5) * 24);
    const cy = y - 1 + Math.round((sorteFoco(f, i + 40) - 0.5) * 8);
    px(ctx, cx, cy, CINZA[i % 3]);
  }
  // tições: a lenha carbonizada, partida em dois
  rect(ctx, x - 8, y - 3, 7, 2, TICAO.escuro);
  rect(ctx, x - 8, y - 3, 7, 1, TICAO.claro);
  rect(ctx, x + 1, y - 2, 7, 2, TICAO.escuro);
  rect(ctx, x + 1, y - 2, 7, 1, TICAO.claro);
  px(ctx, x - 1, y - 2, TICAO.escuro);
  // o montinho de cinza no meio
  rect(ctx, x - 3, y - 4, 6, 2, CINZA[1]);
  rect(ctx, x - 2, y - 5, 4, 1, CINZA[2]);
  px(ctx, x - 3, y - 2, CINZA[0]);
  px(ctx, x + 2, y - 2, CINZA[0]);
  drawBrasas(ctx, f, [[x - 6, y - 3], [x - 2, y - 4], [x + 1, y - 5], [x + 4, y - 2], [x + 7, y - 2]]);
}

// fuligem na parede atrás do foco: uma mancha escura em forma de labareda, subindo do pé
// da chama, mais fechada embaixo e esfiapada em cima
function drawFuligem(ctx, f) {
  const x0 = Math.round(f.x);
  const yPe = Math.round(f.yb) - 11;
  const H = f.fuligem;
  for (let i = 0; i < H; i++) {
    const v = i / H;
    const meia = Math.max(2, Math.round(3 + Math.sin(v * Math.PI * 0.9) * 7 * f.tamanho));
    const torto = Math.round(Math.sin(v * 5 + f.seed) * 1.5);
    for (let dx = -meia; dx <= meia; dx++) {
      const x = x0 + dx + torto;
      const y = yPe - i;
      const dens = (1 - Math.abs(dx) / (meia + 1)) * (1.25 - v);
      // miolo cheio, borda em xadrez e, na franja, uns pontinhos soltos
      if (dens > 0.7) px(ctx, x, y, 'rgba(16,10,10,0.6)');
      else if (dens > 0.38) px(ctx, x, y, (x + y) & 1 ? 'rgba(16,10,10,0.5)' : 'rgba(24,18,18,0.25)');
      else if (hash2(x * 3, y) < dens * 1.5) px(ctx, x, y, 'rgba(24,18,18,0.35)');
    }
  }
}

// buraco das telhas queimadas, com os caibros carbonizados aparecendo
const BURACO_TELHADO = makeSprite([
  '...KKKKKK....',
  '.KKdccddKKK..',
  'KdcDDDDcddK..',
  'KcDDwDDDDcdK.',
  'KdDDwDDDwDcK.',
  '.KcDwDDDwDdK.',
  '.KdcDDDDDcK..',
  '..KKdcdcKK...',
  '....KKKK.....',
], { K: '#1c1410', d: '#3a2018', c: '#5a3a2a', D: '#100808', w: '#4a2c18' });

// Fogo no telhado: as telhas em volta chamuscadas; apagado, fica o buraco queimado
function drawFocoTelhado(ctx, f) {
  const x = Math.round(f.x);
  const y = Math.round(f.y);
  for (let yy = -5; yy <= 3; yy++) {
    for (let xx = -12; xx <= 12; xx++) {
      const d = (xx * xx) / 144 + (yy * yy) / 25;
      if (d > 1 || hash2(x + xx, y + yy) > 1.15 - d) continue;
      px(ctx, x + xx, y + yy, d < 0.45 ? 'rgba(20,10,8,0.6)' : 'rgba(40,20,12,0.4)');
    }
  }
  if (f.extinto) {
    ctx.drawImage(BURACO_TELHADO, x - 6, y - 6);
    for (let i = 0; i < 8; i++) {
      px(ctx, x + Math.round((sorteFoco(f, i) - 0.5) * 20), y + Math.round((sorteFoco(f, i + 40) - 0.5) * 6), CINZA[i % 3]);
    }
    drawBrasas(ctx, f, [[x - 3, y - 2], [x + 2, y - 3], [x + 1, y]]);
    return;
  }
  const s = escalaFoco(f);
  brilhoFoco(ctx, f, x, y - 5, Math.round(16 * s), Math.round(7 * s), 'rgba(248,176,72,0.30)');
}

// em cima do móvel: a mancha chamuscada que fica onde a chama está (ou esteve)
function drawFocoMarca(ctx, f) {
  const x = Math.round(f.x);
  const y = Math.round(f.yb);
  const w = Math.max(3, Math.round(5 * f.tamanho));
  fillEllipse(ctx, x, y - 1, w + 1, 2, 'rgba(28,18,16,0.55)');
  for (let i = -w; i <= w; i += 2) px(ctx, x + i, y - 1 - (i & 2 ? 1 : 0), '#1c1410');
}

// número pseudoaleatório fixo para (foco, n): os arcos mudam de forma aos saltos, não a cada quadro
function sorteFoco(f, n) {
  const v = Math.sin(n * 127.1 + f.seed * 311.7) * 43758.5453;
  return v - Math.floor(v);
}

// arcos elétricos: zigue-zagues azuis que saltam do aparelho e somem
function drawArcosEletricos(ctx, f, s) {
  const passo = Math.floor(f.t * 14);
  const quantos = 1 + Math.floor(f.agravo / EXPLOSAO_MS * 3);
  for (let a = 0; a < quantos + 1; a++) {
    const n = passo * 7 + a * 31;
    if (sorteFoco(f, n) < 0.35) continue; // de vez em quando, um arco some
    let x = Math.round(f.x + (sorteFoco(f, n + 1) - 0.5) * 6);
    let y = Math.round(f.yb - 1);
    const lado = sorteFoco(f, n + 2) < 0.5 ? -1 : 1;
    const comp = 4 + Math.floor(sorteFoco(f, n + 3) * 6 * Math.max(1, s));
    for (let i = 0; i < comp; i++) {
      // o arco sobe torto, puxando para um lado
      const r = sorteFoco(f, n + 10 + i);
      if (r < 0.45) x += lado;
      else if (r > 0.85) x -= lado;
      y -= r < 0.7 ? 1 : 0;
      px(ctx, x, y, i < comp - 2 ? FAISCA_CORES[0] : FAISCA_CORES[1]);
      px(ctx, x + 1, y, FAISCA_CORES[2]);
    }
  }
}

// Chama (entra na ordenação por profundidade junto com o jogador)
function drawFocoChama(ctx, f) {
  if (f.elevacao) drawFocoMarca(ctx, f);
  if (f.extinto) return;

  const s = escalaFoco(f);
  if (f.elevacao) {
    const cor = f.eletrico ? 'rgba(168,224,248,0.30)' : 'rgba(248,176,72,0.30)';
    brilhoFoco(ctx, f, Math.round(f.x), Math.round(f.yb) - 3, Math.round(12 * s), Math.round(6 * s), cor);
  }
  const cores = f.eletrico ? FOGO_CORES_ELETRICO : FOGO_CORES;
  const W = Math.max(5, Math.round(16 * s));
  const H = Math.max(6, Math.round(24 * s));
  const tq = Math.floor(f.t * 12) / 12;
  const x0 = Math.round(f.x) - Math.floor(W / 2);
  const yBase = Math.round(f.yb) - 2;
  const meio = (W - 1) / 2;

  for (let py = 0; py < H; py++) {
    const v = py / H;
    const largura = Math.max(0.08, 1 - v * 0.85);
    for (let i = 0; i < W; i++) {
      const forma = 1 - (Math.abs(i - meio) / (W / 2)) / largura;
      const n1 = valueNoise(i * 0.45 + f.seed, py * 0.32 - tq * 7);
      const n2 = valueNoise(i * 0.9 + f.seed + 17, py * 0.6 - tq * 11);
      const valor = forma * 0.9 + (1 - v) * 0.35 - v * v * 0.55 + (n1 - 0.5) * 0.8 + (n2 - 0.5) * 0.35;
      for (let k = 0; k < FOGO_LIMIARES.length; k++) {
        if (valor > FOGO_LIMIARES[k]) {
          ctx.fillStyle = cores[k];
          ctx.fillRect(x0 + i, yBase - py, 1, 1);
          break;
        }
      }
    }
  }
  if (f.eletrico) drawArcosEletricos(ctx, f, s);
}
