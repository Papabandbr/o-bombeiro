// Terço: desenho em pixel art (contas de pérola, correntinha dourada, medalha e crucifixo).
// O desenho é feito só com as cores; o contorno escuro é gerado em volta de tudo que foi
// pintado, para as contas e a corrente ficarem nítidas sobre qualquer fundo.

const TERCO_PALETA = {
  K: '#101018', // contorno
  w: '#ffffff', // brilho da pérola
  B: '#dcd4ec', // pérola
  b: '#9890b8', // sombra da pérola
  c: '#d0a840', // correntinha
  l: '#fff0a0', // ouro (luz)
  Y: '#f8c830', // ouro
  y: '#b07818', // ouro (sombra)
};

// Cada conta é um 2x2 (brilho, pérola, pérola, sombra). A volta de contas se fecha na
// medalha, e dela desce o crucifixo.
const TERCO_DESENHO = [
  '................',
  '.....wBccwB.....',
  '....cBb..Bbc....',
  '..wB........wB..',
  '..Bb........Bb..',
  '..c..........c..',
  '.wB..........wB.',
  '.Bb..........Bb.',
  '..c..........c..',
  '..wB........wB..',
  '..Bb........Bb..',
  '...cwB....wBc...',
  '....BbclYcBb....',
  '......lYYy......',
  '.......Yy.......',
  '.......cc.......',
  '.......lY.......',
  '.....lllYll.....',
  '.....yylYyy.....',
  '.......lY.......',
  '.......lY.......',
  '.......lY.......',
  '.......yy.......',
  '................',
];

// Acrescenta o contorno 'K' em volta (nas 4 direções) de todo pixel pintado
function comContorno(linhas) {
  const pintado = (x, y) => y >= 0 && y < linhas.length && x >= 0 && x < linhas[y].length && linhas[y][x] !== '.';
  return linhas.map((linha, y) => [...linha].map((ch, x) => {
    if (ch !== '.') return ch;
    return pintado(x - 1, y) || pintado(x + 1, y) || pintado(x, y - 1) || pintado(x, y + 1) ? 'K' : '.';
  }).join(''));
}

// Versão grande (para a janela do menu), montada peça por peça numa grade de letras:
// uma dezena de contas (10) em volta, a medalha de Nossa Senhora embaixo e, descendo dela,
// três contas e o crucifixo com o Cristo.
const TERCO_GRANDE = (function () {
  const W = 34;
  const H = 65;
  const CX = 17;
  const grade = Array.from({ length: H }, () => Array(W).fill('.'));

  function carimbar(desenho, x0, y0) {
    desenho.forEach((linha, y) => {
      for (let x = 0; x < linha.length; x++) if (linha[x] !== '.') grade[y0 + y][x0 + x] = linha[x];
    });
  }

  // conta redondinha de 5x5, com brilho no alto à esquerda
  const CONTA = [
    '.wBB.',
    'wwBBb',
    'BBBbb',
    'BBbbb',
    '.bbb.',
  ];

  const MEDALHA = [
    '..lYy..',
    '.lYwYy.',
    'lYmmmyy',
    'lYmMmyy',
    'lYmMmyy',
    '.Yymyy.',
    '..yyy..',
  ];

  const CRUCIFIXO = [
    '....lYy....',
    '....lYy....',
    '....lpy....',
    'lllllplllll',
    'YppppPppppy',
    'yyyylPyyyyy',
    '....lPy....',
    '....lpy....',
    '....lpy....',
    '....lpy....',
    '....lYy....',
    '....lYy....',
    '....lYy....',
    '....lYy....',
    '....yyy....',
  ];

  // volta de corrente (elipse) com as 10 contas; a medalha fecha a volta embaixo
  const cy = 14;
  const rx = 13;
  const ry = 11;
  for (let a = 0; a < Math.PI * 2; a += 0.01) {
    grade[Math.round(cy + ry * Math.sin(a))][Math.round(CX + rx * Math.cos(a))] = 'c';
  }
  const folga = 0.62; // espaço vazio de cada lado da medalha
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + folga + (i * (Math.PI * 2 - folga * 2)) / 9;
    carimbar(CONTA, Math.round(CX + rx * Math.cos(a)) - 2, Math.round(cy + ry * Math.sin(a)) - 2);
  }
  carimbar(MEDALHA, CX - 3, cy + ry - 3);

  // cauda: corrente, três contas e o crucifixo
  for (let y = cy + ry + 4; y < 49; y++) grade[y][CX] = 'c';
  [31, 37, 43].forEach((y) => carimbar(CONTA, CX - 2, y));
  carimbar(CRUCIFIXO, CX - 5, 49);

  return comContorno(grade.map((linha) => linha.join('')));
}());

const SPRITES_TERCO = {
  icone: makeSprite(comContorno(TERCO_DESENHO), TERCO_PALETA),
  grande: makeSprite(TERCO_GRANDE, {
    ...TERCO_PALETA,
    m: '#3860c8', // manto de Nossa Senhora
    M: '#203c90',
    p: '#f0f0f8', // Cristo (prata)
    P: '#a8a8c0',
  }),
};
