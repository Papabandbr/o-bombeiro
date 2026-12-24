// Frutas do jogo da memória (fase 3): cada uma é um sprite de 14x14 pintado à mão,
// com contorno escuro, sombra e brilho, para aparecer na frente das caixas viradas.

const FRUTA_K = '#101018';

function criarSpriteBanana() {
  return makeSprite([
    '..............',
    '.........KK...',
    '........KgK...',
    '........KYK...',
    '........KYyK..',
    '.......KhYyK..',
    '.......KhYyK..',
    '......KhYYyK..',
    '.....KhYYyK...',
    '...KKhYYYyK...',
    'KKKhhYYYyK....',
    'KbYYYYyyK.....',
    '.KyyyyKK......',
    '..KKKK........',
  ], { K: FRUTA_K, Y: '#f8d838', y: '#c89818', h: '#fff4a0', b: '#6a4020', g: '#88b030' });
}

// abacate cortado ao meio: casca verde-escura, polpa clarinha e o caroço marrom
function criarSpriteAbacate() {
  return makeSprite([
    '.....KKKK.....',
    '....KDDDDK....',
    '...KDGGGGDK...',
    '...KDGllGDK...',
    '..KDGllllGDK..',
    '..KDGllllGDK..',
    '.KDGllSSllGDK.',
    '.KDGlShsSlGDK.',
    '.KDGlSssSlGDK.',
    '.KDGlSssSlGDK.',
    '.KDGllSSllGDK.',
    '..KDGllllGDK..',
    '...KDDGGDDK...',
    '....KKKKKK....',
  ], { K: FRUTA_K, D: '#2c5a1c', G: '#a8d048', l: '#eef498', S: '#8a5028', s: '#5e3418', h: '#d09058' });
}

function criarSpriteMorango() {
  return makeSprite([
    '......KK......',
    '....KKgKKK....',
    '..KKgggggggK..',
    '.KRgGgggGgRRK.',
    '.KhRRgRRgRRrK.',
    'KhRRyRRRRyRRrK',
    'KhRRRRRyRRRRrK',
    'KRRyRRRRRRyRrK',
    '.KRRRRyRRRRrK.',
    '.KRRRRRRRyRrK.',
    '..KRyRRRRRrK..',
    '...KRRRRRrK...',
    '....KRRrrK....',
    '.....KKKK.....',
  ], { K: FRUTA_K, R: '#e82838', r: '#a01828', h: '#f88878', y: '#f8e070', g: '#2f8a34', G: '#7cd058' });
}

// cacho de uva (roxa ou verde, conforme as cores): as bolinhas de trás são pintadas
// primeiro, e as da frente por cima,
// cada uma com o seu contorno, para o cacho ter volume
const UVA_ROXA = { P: '#8848c8', p: '#562a8a', h: '#d0a0f8' };
const UVA_VERDE = { P: '#a8d850', p: '#689828', h: '#eaf8b0' };

function criarSpriteUva(cores = UVA_ROXA) {
  const C = { ...cores, b: '#7a4a24', L: '#52b048', l: '#2f7a2c' };
  const bolinha = ['.KKK.', 'KhPPK', 'KPPpK', 'KPppK', '.KKK.'];
  const centros = [[1, 3], [5, 3], [9, 3], [3, 6], [7, 6], [1, 6], [5, 9], [9, 6], [3, 9], [7, 9], [5, 10]];
  return makeCanvas(14, 14, (ctx) => {
    // cabinho e folha
    rect(ctx, 6, 0, 2, 4, FRUTA_K);
    px(ctx, 7, 0, C.b);
    px(ctx, 6, 1, C.b);
    px(ctx, 6, 2, C.b);
    rect(ctx, 8, 0, 5, 3, FRUTA_K);
    rect(ctx, 9, 1, 3, 1, C.L);
    px(ctx, 8, 1, C.l);
    px(ctx, 12, 1, FRUTA_K);
    centros.forEach(([x, y]) => {
      bolinha.forEach((linha, yy) => {
        for (let xx = 0; xx < 5; xx++) {
          const ch = linha[xx];
          if (ch === '.') continue;
          px(ctx, x + xx - 1, y + yy - 1, ch === 'K' ? FRUTA_K : C[ch]);
        }
      });
    });
  });
}

// laranja: bola com sombra do lado de baixo, brilho em cima, poros na casca e a folhinha
function criarSpriteLaranja() {
  const C = { O: '#f89020', o: '#c85c10', h: '#ffc860', w: '#fff0c0', g: '#2f8a34', G: '#7cd058' };
  return makeCanvas(14, 14, (ctx) => {
    const cx = 6.5;
    const cy = 8;
    const r = 5.6;
    for (let y = 0; y < 14; y++) {
      for (let x = 0; x < 14; x++) {
        const d = Math.hypot(x - cx, y - cy);
        if (d > r + 1) continue;
        if (d > r) {
          px(ctx, x, y, FRUTA_K);
          continue;
        }
        const luz = Math.hypot(x - (cx - 2), y - (cy - 2.5)) / (r * 2);
        let cor = C.O;
        if (luz < 0.12) cor = C.w;
        else if (luz < 0.3) cor = C.h;
        else if (luz > 0.62) cor = C.o;
        // poros da casca
        if (cor === C.O && hash2(x * 5, y * 7) > 0.84) cor = C.o;
        px(ctx, x, y, cor);
      }
    }
    // cabinho e folha
    rect(ctx, 6, 1, 2, 2, FRUTA_K);
    px(ctx, 6, 2, '#6a4020');
    rect(ctx, 8, 0, 5, 3, FRUTA_K);
    rect(ctx, 8, 1, 4, 1, C.G);
    px(ctx, 9, 2, C.g);
    px(ctx, 10, 2, C.g);
  });
}

const FRUTAS = {
  banana: criarSpriteBanana(),
  abacate: criarSpriteAbacate(),
  morango: criarSpriteMorango(),
  uva: criarSpriteUva(),
  laranja: criarSpriteLaranja(),
  uvaVerde: criarSpriteUva(UVA_VERDE),
};

// só as frutas pedidas, na ordem dada (cada fase do jogo da memória usa as suas)
function escolherFrutas(nomes) {
  return Object.fromEntries(nomes.map((n) => [n, FRUTAS[n]]));
}
