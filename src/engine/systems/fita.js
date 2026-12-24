// Fita de isolamento (item do botão B): cones no chão da sala e a fita zebrada, amarela e
// preta, esticada de um cone ao outro. Com a fita equipada, os cones da sala aparecem
// amarelos; "B" perto de um cone marca esse cone (ele fica listrado de preto). A ordem dos
// cones na lista do mapa é o traçado da fita: ela só liga cones vizinhos nessa lista, assim
// que os dois estiverem marcados — em qualquer ordem que o jogador marque, o desenho final é
// o mesmo, e o primeiro cone nunca se liga ao último (o cerco fica aberto).
// Nem os cones nem a fita seguram o herói: ele passa por cima.

const FITA_PALETA = {
  K: '#101018', // contorno
  Y: '#f8d030', // amarelo
  y: '#c89818',
  W: '#fff8b0', // brilho
  B: '#282830', // preto
  b: '#585868',
  g: '#8e8a9a', // miolo do rolo
};

// Rolo de fita com a ponta solta, para a grade do menu
const FITA_ICONE = [
  '....KKKKKK......',
  '..KKYYBBYYKK....',
  '.KYYBBYYBBYYK...',
  '.KBBYKKKKYBBK...',
  'KYYBKggggKBYYK..',
  'KYBBKg..gKYYBK..',
  'KBBYKg..gKYBBK..',
  'KBYYKggggKBBYK..',
  '.KYBBKKKKBBYYK..',
  '.KYYBBYYBBYYBKKK',
  '..KKYYBBYYBBYYBK',
  '....KKKKKKKKKKKK',
];

// Versão pequena, para o HUD
const FITA_MINI = [
  '..KKKKK...',
  '.KYYBBYK..',
  'KYBKKKYBK.',
  'KBYKgKBYK.',
  'KBYKgKYBK.',
  'KYBKKKBYK.',
  '.KYYBBYYKK',
  '..KKYYBBYK',
  '....KKKKKK',
];

const CONE_AMARELO = [
  '....KK....',
  '...KWyK...',
  '...KWyK...',
  '..KYWYyK..',
  '..KYWYyK..',
  '..KYWYyK..',
  '.KYYWYYyK.',
  '.KYYWYYyK.',
  '.KYYWYYyK.',
  'KKYYWYYyKK',
  'KYYYYYYYyK',
  'KyyyyyyyyK',
  '.KKKKKKKK.',
];

// Cone marcado: metade preto, metade amarelo, em faixas
const CONE_ZEBRADO = [
  '....KK....',
  '...KWyK...',
  '...KWyK...',
  '..KBbBBK..',
  '..KBbBBK..',
  '..KYWYyK..',
  '.KYYWYYyK.',
  '.KBBbBBBK.',
  '.KBBbBBBK.',
  'KKYYWYYyKK',
  'KYYYYYYYyK',
  'KyyyyyyyyK',
  '.KKKKKKKK.',
];

const SPRITES_FITA = {
  icone: makeSprite(FITA_ICONE, FITA_PALETA),
  mini: makeSprite(FITA_MINI, FITA_PALETA),
  cone: makeSprite(CONE_AMARELO, FITA_PALETA),
  coneZebrado: makeSprite(CONE_ZEBRADO, FITA_PALETA),
};

const CONE_ANCORA = { x: 5, y: 12 }; // pixel do sprite que fica sobre o ponto do cone no chão
const FITA_ALTURA = 8; // altura em que a fita fica presa no cone
const FITA_ALCANCE = 14; // distância máxima (um pouco à frente dos pés) para marcar um cone
const FITA_VELOCIDADE = 260; // pixels por segundo com que a fita se estica até o cone novo
const FITA_LISTRA = 3; // largura de cada listra
const FITA_TRECHO = 4; // a fita entra na ordem de desenho em trechos deste tamanho

function criarIsolamento(m) {
  return {
    cones: (m.cones || []).map((c) => ({ x: c.x, y: c.y, marcado: false })),
    fitas: [],
    uso: 0,
  };
}

// cone ainda não marcado mais perto do herói (olhando um pouco à frente dos pés)
function coneAoAlcance(iso, p) {
  const dir = DIRS[p.dir];
  const x = p.x + p.w / 2 + dir.x * 6;
  const y = p.y + p.h / 2 + dir.y * 6;
  let melhor = null;
  let menor = FITA_ALCANCE;
  iso.cones.forEach((c) => {
    const d = Math.hypot(c.x - x, c.y - y);
    if (c.marcado || d > menor) return;
    menor = d;
    melhor = c;
  });
  return melhor;
}

// "B" com a fita equipada: marca o cone ao alcance e estica a fita até ele, a partir dos
// vizinhos de traçado que já estiverem marcados.
// Devolve true se marcou algum.
function usarFita(iso, p) {
  const cone = coneAoAlcance(iso, p);
  if (!cone) return false;
  cone.marcado = true;
  iso.uso = 0.12;
  const i = iso.cones.indexOf(cone);
  const vizinhos = [iso.cones[i - 1], iso.cones[i + 1]].filter((v) => v && v.marcado);
  vizinhos.forEach((a) => {
    iso.fitas.push({ a, b: cone, len: 0, total: Math.max(Math.abs(cone.x - a.x), Math.abs(cone.y - a.y)) });
  });
  if (vizinhos.length) Som.fitaEsticar();
  Som.fitaCone();
  return true;
}

function updateIsolamento(iso, dt) {
  iso.uso = Math.max(0, iso.uso - dt);
  iso.fitas.forEach((f) => { f.len = Math.min(f.total, f.len + FITA_VELOCIDADE * dt); });
}

// ponto do chão sob o passo i da fita
function pontoDaFita(f, i) {
  const k = f.total ? i / f.total : 0;
  return { x: Math.round(f.a.x + (f.b.x - f.a.x) * k), y: Math.round(f.a.y + (f.b.y - f.a.y) * k) };
}

// Um trecho da fita (passos i0..i1). Deitada, ela tem 3px de altura; indo para o fundo da
// cena, é vista de quina e fica com 2px. As listras correm na diagonal.
function desenharTrechoFita(ctx, f, i0, i1) {
  const deitada = Math.abs(f.b.x - f.a.x) >= Math.abs(f.b.y - f.a.y);
  for (let i = i0; i <= i1; i++) {
    const p = pontoDaFita(f, i);
    const y = p.y - FITA_ALTURA;
    for (let j = 0; j < (deitada ? 3 : 2); j++) {
      const amarela = Math.floor((i + j) / FITA_LISTRA) % 2 === 0;
      const sombra = j === (deitada ? 2 : 1);
      let cor = amarela ? FITA_PALETA.Y : FITA_PALETA.B;
      if (sombra) cor = amarela ? FITA_PALETA.y : FITA_PALETA.K;
      if (deitada) px(ctx, p.x, y - 1 + j, cor);
      else px(ctx, p.x - 1 + j, y, cor);
    }
  }
}

// sombras no chão: dos cones à vista e da fita já esticada
function drawIsolamentoChao(ctx, iso, equipada) {
  iso.cones.forEach((c) => {
    if (c.marcado || equipada) fillEllipse(ctx, c.x, c.y - 1, 5, 2, COR_SOMBRA);
  });
  iso.fitas.forEach((f) => {
    const fim = Math.floor(f.len);
    let antes = null;
    for (let i = 0; i <= fim; i++) {
      const p = pontoDaFita(f, i);
      // sem repetir pixel, para a sombra translúcida não escurecer em dobro
      if (!antes || antes.x !== p.x || antes.y !== p.y) px(ctx, p.x, p.y, COR_SOMBRA);
      antes = p;
    }
  });
}

// Cones e fita na ordem de profundidade da cena. Os cones sem marca só aparecem com a
// fita equipada; os marcados (e a fita) ficam à vista sempre.
function camadasIsolamento(ctx, iso, equipada) {
  const camadas = [];
  iso.fitas.forEach((f) => {
    const fim = Math.floor(f.len);
    for (let i0 = 0; i0 <= fim; i0 += FITA_TRECHO) {
      const i1 = Math.min(fim, i0 + FITA_TRECHO - 1);
      const y = Math.max(pontoDaFita(f, i0).y, pontoDaFita(f, i1).y);
      camadas.push({ y, draw: () => desenharTrechoFita(ctx, f, i0, i1) });
    }
  });
  iso.cones.forEach((c) => {
    if (!c.marcado && !equipada) return;
    const sprite = c.marcado ? SPRITES_FITA.coneZebrado : SPRITES_FITA.cone;
    camadas.push({ y: c.y, draw: () => ctx.drawImage(sprite, c.x - CONE_ANCORA.x, c.y - CONE_ANCORA.y) });
  });
  return camadas;
}
