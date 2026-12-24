// Fonte bitmap em pixel (estilo NES), maiúsculas e minúsculas, com os acentos do português.
// Cada linha de texto tem 10px: 2 para o acento, 1 de folga, 5 da letra e 2 abaixo (vírgula, cedilha, g, p...).
// Nas minúsculas o acento desce 1px, já que o corpo da letra é mais baixo.

const FONTE = (function () {
  const ALTURA_LINHA = 10;
  const TOPO_LETRA = 3;

  const GLIFOS = {
    A: ['.##.', '#..#', '####', '#..#', '#..#'],
    B: ['###.', '#..#', '###.', '#..#', '###.'],
    C: ['.###', '#...', '#...', '#...', '.###'],
    D: ['###.', '#..#', '#..#', '#..#', '###.'],
    E: ['####', '#...', '###.', '#...', '####'],
    F: ['####', '#...', '###.', '#...', '#...'],
    G: ['.###', '#...', '#.##', '#..#', '.###'],
    H: ['#..#', '#..#', '####', '#..#', '#..#'],
    I: ['###', '.#.', '.#.', '.#.', '###'],
    J: ['..##', '...#', '...#', '#..#', '.##.'],
    K: ['#..#', '#.#.', '##..', '#.#.', '#..#'],
    L: ['#...', '#...', '#...', '#...', '####'],
    M: ['#...#', '##.##', '#.#.#', '#...#', '#...#'],
    N: ['#..#', '##.#', '#.##', '#..#', '#..#'],
    O: ['.##.', '#..#', '#..#', '#..#', '.##.'],
    P: ['###.', '#..#', '###.', '#...', '#...'],
    Q: ['.##.', '#..#', '#..#', '#.#.', '.#.#'],
    R: ['###.', '#..#', '###.', '#.#.', '#..#'],
    S: ['.###', '#...', '.##.', '...#', '###.'],
    T: ['###', '.#.', '.#.', '.#.', '.#.'],
    U: ['#..#', '#..#', '#..#', '#..#', '.##.'],
    V: ['#...#', '#...#', '.#.#.', '.#.#.', '..#..'],
    W: ['#...#', '#...#', '#.#.#', '##.##', '#...#'],
    X: ['#..#', '#..#', '.##.', '#..#', '#..#'],
    Y: ['#.#', '#.#', '.#.', '.#.', '.#.'],
    Z: ['####', '...#', '.##.', '#...', '####'],
    // minúsculas: linha 0 é a das hastes (b, d, l...); o corpo ocupa as linhas 1 a 4
    a: ['....', '.###', '#..#', '#..#', '.###'],
    b: ['#...', '###.', '#..#', '#..#', '###.'],
    c: ['....', '.###', '#...', '#...', '.###'],
    d: ['...#', '.###', '#..#', '#..#', '.###'],
    e: ['....', '.##.', '####', '#...', '.###'],
    f: ['..##', '.#..', '###.', '.#..', '.#..'],
    g: ['....', '.###', '#..#', '#..#', '.###', '...#', '.##.'],
    h: ['#...', '###.', '#..#', '#..#', '#..#'],
    i: ['#', '.', '#', '#', '#'],
    'ı': ['..', '#.', '#.', '#.', '#.'],
    j: ['.#', '..', '.#', '.#', '.#', '.#', '#.'],
    k: ['#...', '#..#', '#.#.', '###.', '#..#'],
    l: ['#.', '#.', '#.', '#.', '.#'],
    m: ['.....', '####.', '#.#.#', '#.#.#', '#.#.#'],
    n: ['....', '###.', '#..#', '#..#', '#..#'],
    o: ['....', '.##.', '#..#', '#..#', '.##.'],
    p: ['....', '###.', '#..#', '#..#', '###.', '#...', '#...'],
    q: ['....', '.###', '#..#', '#..#', '.###', '...#', '...#'],
    r: ['...', '#.#', '##.', '#..', '#..'],
    s: ['....', '.###', '##..', '..##', '###.'],
    t: ['.#.', '###', '.#.', '.#.', '..#'],
    u: ['....', '#..#', '#..#', '#..#', '.###'],
    v: ['...', '#.#', '#.#', '#.#', '.#.'],
    w: ['.....', '#...#', '#.#.#', '#.#.#', '.#.#.'],
    x: ['....', '#..#', '.##.', '.##.', '#..#'],
    y: ['....', '#..#', '#..#', '#..#', '.###', '...#', '.##.'],
    z: ['....', '####', '..#.', '.#..', '####'],
    0: ['.##.', '#.##', '#..#', '##.#', '.##.'],
    1: ['.#.', '##.', '.#.', '.#.', '###'],
    2: ['###.', '...#', '.##.', '#...', '####'],
    3: ['###.', '...#', '.##.', '...#', '###.'],
    4: ['#..#', '#..#', '####', '...#', '...#'],
    5: ['####', '#...', '###.', '...#', '###.'],
    6: ['.##.', '#...', '###.', '#..#', '.##.'],
    7: ['####', '...#', '..#.', '.#..', '.#..'],
    8: ['.##.', '#..#', '.##.', '#..#', '.##.'],
    9: ['.##.', '#..#', '.###', '...#', '.##.'],
    '.': ['.', '.', '.', '.', '#'],
    ',': ['..', '..', '..', '..', '.#', '#.'],
    ':': ['.', '#', '.', '#', '.'],
    ';': ['..', '.#', '..', '.#', '#.'],
    '!': ['#', '#', '#', '.', '#'],
    '?': ['###.', '...#', '.##.', '....', '.#..'],
    '@': ['.#####.', '#.....#', '#.###.#', '#.#.#.#', '#.#####', '#......', '.#####.'],
    // setas (ex.: os pontos cardeais, na apresentação do quartel)
    '↑': ['..#..', '.###.', '#.#.#', '..#..', '..#..'],
    '↓': ['..#..', '..#..', '#.#.#', '.###.', '..#..'],
    '→': ['..#..', '...#.', '#####', '...#.', '..#..'],
    '←': ['..#..', '.#...', '#####', '.#...', '..#..'],
    '"': ['#.#', '#.#', '...', '...', '...'],
    "'": ['#', '#', '.', '.', '.'],
    '-': ['...', '...', '###', '...', '...'],
    '+': ['...', '.#.', '###', '.#.', '...'],
    '(': ['.#', '#.', '#.', '#.', '.#'],
    ')': ['#.', '.#', '.#', '.#', '#.'],
    '/': ['..#', '..#', '.#.', '#..', '#..'],
    // cifrão (os preços da loja Rondon): o traço vertical desce abaixo da linha
    $: ['.####', '#.#..', '.###.', '..#.#', '####.', '..#..'],
    // ordinais (3ª, 4ª, 2º...): a letrinha no alto, sublinhada
    'ª': ['.##', '#.#', '.##', '###', '...'],
    'º': ['.#.', '#.#', '.#.', '###', '...'],
  };

  const ACENTOS = {
    agudo: ['..#.', '.#..'],
    grave: ['.#..', '..#.'],
    circunflexo: ['.##.', '#..#'],
    til: ['.#.#', '#.#.'],
    trema: ['#..#', '....'],
  };

  const ACENTOS_ESTREITOS = {
    agudo: ['.#', '#.'],
  };

  const COMPOSTAS = {
    'Á': ['A', 'agudo'], 'À': ['A', 'grave'], 'Â': ['A', 'circunflexo'], 'Ã': ['A', 'til'],
    'É': ['E', 'agudo'], 'Ê': ['E', 'circunflexo'],
    'Í': ['I', 'agudo'],
    'Ó': ['O', 'agudo'], 'Ô': ['O', 'circunflexo'], 'Õ': ['O', 'til'],
    'Ú': ['U', 'agudo'], 'Ü': ['U', 'trema'],
    'Ç': ['C', 'cedilha'],
    'á': ['a', 'agudo'], 'à': ['a', 'grave'], 'â': ['a', 'circunflexo'], 'ã': ['a', 'til'],
    'é': ['e', 'agudo'], 'ê': ['e', 'circunflexo'],
    'í': ['ı', 'agudo'],
    'ó': ['o', 'agudo'], 'ô': ['o', 'circunflexo'], 'õ': ['o', 'til'],
    'ú': ['u', 'agudo'], 'ü': ['u', 'trema'],
    'ç': ['c', 'cedilha'],
  };

  const cache = new Map();

  function forma(ch) {
    if (GLIFOS[ch]) return { linhas: GLIFOS[ch], acento: null };
    const c = COMPOSTAS[ch];
    if (c) return { linhas: GLIFOS[c[0]], acento: c[1] };
    return null;
  }

  function largura(ch) {
    if (ch === ' ') return 3;
    const f = forma(ch);
    return f ? f.linhas[0].length : 3;
  }

  function glifo(ch, cor) {
    const chave = ch + cor;
    if (cache.has(chave)) return cache.get(chave);
    const f = forma(ch);
    const w = f.linhas[0].length;
    const c = makeCanvas(w, ALTURA_LINHA, (ctx) => {
      ctx.fillStyle = cor;
      f.linhas.forEach((linha, y) => {
        for (let x = 0; x < linha.length; x++) if (linha[x] === '#') ctx.fillRect(x, TOPO_LETRA + y, 1, 1);
      });
      if (f.acento === 'cedilha') {
        ctx.fillRect(2, TOPO_LETRA + 5, 1, 1);
        ctx.fillRect(1, TOPO_LETRA + 6, 1, 1);
      } else if (f.acento) {
        const desce = ch === ch.toLowerCase() ? 1 : 0;
        // letra estreita (í): acento de 2px sobre a haste
        const padrao = w < 3 ? ACENTOS_ESTREITOS[f.acento] : ACENTOS[f.acento];
        const off = w < 3 ? 0 : Math.floor((w - 4) / 2);
        padrao.forEach((linha, y) => {
          for (let x = 0; x < linha.length; x++) if (linha[x] === '#') ctx.fillRect(off + x, desce + y, 1, 1);
        });
      }
    });
    cache.set(chave, c);
    return c;
  }

  // Cores dos botões nos textos (ex.: as explicações do treinamento): START azul-claro, "A"
  // vermelho e "B" verde. Cada cor tem um caractere invisível que a liga, e FIM_COR a desliga
  // (ver colorir e os BOTOES); não aparecem nem ocupam espaço.
  const CORES_MARCADAS = { '': '#78c8f8', '': '#f85848', '': '#58d858' };
  const FIM_COR = '';
  const colorir = (marca, texto) => `${marca}${texto}${FIM_COR}`;
  const BOTOES = {
    start: colorir('', 'START'),
    a: colorir('', '"A"'),
    b: colorir('', '"B"'),
  };

  // as chaves marcam um trecho colorido (ver escrever): não aparecem nem ocupam espaço;
  // as marcas de cor dos botões, também
  const MARCAS = `{}${FIM_COR}${Object.keys(CORES_MARCADAS).join('')}`;
  const ehMarca = (ch) => MARCAS.includes(ch);

  function medir(texto) {
    let w = 0;
    for (const ch of texto) if (!MARCAS.includes(ch)) w += largura(ch) + 1;
    return Math.max(0, w - 1);
  }

  // Quebra o texto em linhas que caibam na largura dada (em pixels)
  function quebrar(texto, larguraMax) {
    const linhas = [];
    texto.split('\n').forEach((paragrafo) => {
      let atual = '';
      paragrafo.split(' ').forEach((palavra) => {
        const teste = atual ? `${atual} ${palavra}` : palavra;
        if (atual && medir(teste) > larguraMax) {
          linhas.push(atual);
          atual = palavra;
        } else {
          atual = teste;
        }
      });
      linhas.push(atual);
    });
    return linhas;
  }

  // Desenha uma linha com sombra; o que estiver "entre aspas" sai na cor de destaque.
  // O que estiver {entre chaves} sai na cor de "marca": uma cor ou uma função que recebe a
  // posição da letra no trecho e devolve a cor dela (ex.: um arco-íris); sem "marca", a de sempre.
  function escrever(ctx, texto, x, y, cor, opcoes = {}) {
    const sombra = opcoes.sombra === undefined ? '#101018' : opcoes.sombra;
    const destaque = opcoes.destaque || null;
    const marca = opcoes.marca || cor;
    let cx = Math.round(x);
    const cy = Math.round(y);
    let entreAspas = false;
    let marcadas = -1; // letras já escritas no trecho entre chaves (-1: fora dele)
    let corBotao = null; // a cor de um botão marcado (ver BOTOES)
    for (const ch of texto) {
      if (ch === '{' || ch === '}') {
        marcadas = ch === '{' ? 0 : -1;
        continue;
      }
      if (ch === FIM_COR || CORES_MARCADAS[ch]) {
        corBotao = CORES_MARCADAS[ch] || null;
        continue;
      }
      if (ch === '"' && destaque) entreAspas = !entreAspas;
      if (ch !== ' ' && forma(ch)) {
        let corAtual = destaque && (entreAspas || ch === '"') ? destaque : cor;
        if (corBotao) corAtual = corBotao;
        if (marcadas >= 0) {
          corAtual = typeof marca === 'function' ? marca(marcadas) : marca;
          marcadas += 1;
        }
        if (sombra) ctx.drawImage(glifo(ch, sombra), cx + 1, cy + 1);
        ctx.drawImage(glifo(ch, corAtual), cx, cy);
      }
      cx += largura(ch) + 1;
    }
  }

  return { ALTURA_LINHA, medir, quebrar, escrever, ehMarca, BOTOES };
}());
