// Caixa de texto (diálogos, orações...): janela na parte de baixo da tela onde o texto
// aparece letra por letra, com um bip a cada letra e pausas curtas na pontuação.
// "A" ou "B": se o texto ainda está saindo, mostra a página inteira de uma vez;
// com a página completa, passa para a próxima (ou fecha, na última).

const CaixaTexto = (function () {
  const CAIXA = { x: 6, y: WORLD_H - 60, w: WORLD_W - 12, h: 54 };
  const MARGEM_X = 9;
  const MARGEM_Y = 3;
  const LETRAS_POR_SEGUNDO = 26;
  // a fala lenta (falaLenta, no fim do arquivo): de quem está sofrendo, as letras saem bem
  // devagar e as pausas na pontuação demoram mais
  const LETRAS_POR_SEGUNDO_LENTO = 7;
  const PAUSAS_LENTO = 2; // as pausas da pontuação, multiplicadas por isto
  // pausa extra (em segundos) depois de cada sinal, para a leitura "respirar"
  const PAUSAS = { ',': 0.14, ';': 0.18, ':': 0.18, '.': 0.36, '!': 0.36, '?': 0.36 };
  const DURACAO_TRANSICAO = 0.16;
  const COR_TEXTO = '#f8f8f8';
  // o trecho {entre chaves} (ex.: a nova patente na promoção) sai em arco-íris, correndo
  const CORES_MARCA = ['#f83838', '#f89020', '#f8d030', '#58d858', '#38c8f8', '#6878f8', '#d858f8'];
  const corDaMarca = (i) => CORES_MARCA[(i + Math.floor(t * 10)) % CORES_MARCA.length];

  // indicador de "tem mais": setinha para baixo
  const SETA_BAIXO = makeSprite([
    'KKKKKKK',
    'KYYYYYK',
    '.KYYYK.',
    '..KYK..',
    '...K...',
  ], { K: '#101018', Y: '#f8d030' });

  // indicador de fim: cruzinha dourada
  const CRUZ_FIM = makeSprite([
    '..KKK..',
    '..KlK..',
    'KKKlKKK',
    'KllYYyK',
    'KKKYKKK',
    '..KYK..',
    '..KYK..',
    '..KyK..',
    '..KKK..',
  ], { K: '#101018', l: '#fff0a0', Y: '#f8c830', y: '#b07818' });

  let estado = 'fechada'; // fechada | abrindo | aberta | fechando
  let transicao = 0;
  let t = 0;
  let paginas = [];
  let pagina = 0;
  let linhas = [];
  let letras = [];
  let mostradas = 0;
  let espera = 0;
  let sinoTocado = false;
  let lento = false;

  function prepararPagina() {
    linhas = FONTE.quebrar(paginas[pagina], CAIXA.w - MARGEM_X * 2).map((l) => [...l]);
    letras = linhas.flat();
    mostradas = 0;
    espera = 0.1;
    sinoTocado = false;
  }

  // texto: uma fala, uma lista de páginas ou uma falaLenta(...)
  function abrir(texto) {
    lento = !!(texto && texto.lento);
    if (lento) texto = texto.texto;
    paginas = Array.isArray(texto) ? texto : [texto];
    pagina = 0;
    prepararPagina();
    estado = 'abrindo';
    transicao = 0;
  }

  function paginaCompleta() {
    return mostradas >= letras.length;
  }

  function ultimaPagina() {
    return pagina >= paginas.length - 1;
  }

  function digitar(dt) {
    espera -= dt;
    let tocou = false;
    while (espera <= 0 && !paginaCompleta()) {
      const ch = letras[mostradas];
      mostradas += 1;
      if (FONTE.ehMarca(ch)) continue; // as marcas dos trechos coloridos não "saem"
      // no máximo um bip por quadro, para não embolar o som
      if (!tocou && ch !== ' ' && !PAUSAS[ch]) {
        Som.letra(ch);
        tocou = true;
      }
      // na fala lenta, as reticências fazem uma pausa só (no último ponto)
      const reticencia = ch === '.' && letras[mostradas] === '.';
      espera += lento
        ? 1 / LETRAS_POR_SEGUNDO_LENTO + (reticencia ? 0 : (PAUSAS[ch] || 0) * PAUSAS_LENTO)
        : 1 / LETRAS_POR_SEGUNDO + (PAUSAS[ch] || 0);
    }
    if (paginaCompleta() && ultimaPagina() && !sinoTocado) {
      // o texto terminou de sair: toca o sininho uma vez
      sinoTocado = true;
      Som.sino();
    }
  }

  function atualizar(dt) {
    t += dt;
    if (estado === 'abrindo' || estado === 'fechando') {
      transicao += dt;
      if (transicao >= DURACAO_TRANSICAO) estado = estado === 'abrindo' ? 'aberta' : 'fechada';
      return;
    }
    if (estado !== 'aberta') return;

    digitar(dt);

    if (!apertou('a') && !apertou('b')) return;
    if (!paginaCompleta()) {
      mostradas = letras.length;
      espera = 0;
    } else if (!ultimaPagina()) {
      pagina += 1;
      prepararPagina();
      Som.avancar();
    } else {
      estado = 'fechando';
      transicao = 0;
    }
  }

  function progresso() {
    if (estado === 'aberta') return 1;
    const p = Math.min(1, transicao / DURACAO_TRANSICAO);
    return estado === 'abrindo' ? p : 1 - p;
  }

  function desenhar(ctx) {
    if (estado === 'fechada') return;

    // abrindo/fechando, a janela cresce (ou encolhe) a partir do meio
    const p = progresso();
    const h = Math.max(8, Math.round(CAIXA.h * p));
    const y = CAIXA.y + Math.floor((CAIXA.h - h) / 2);
    ctx.drawImage(janelaSnes(CAIXA.w, h), CAIXA.x, y);
    if (estado !== 'aberta') return;

    let restantes = mostradas;
    linhas.forEach((linha, i) => {
      if (restantes <= 0) return;
      const visivel = linha.slice(0, restantes).join('');
      restantes -= linha.length;
      FONTE.escrever(ctx, visivel, CAIXA.x + MARGEM_X, CAIXA.y + MARGEM_Y + i * FONTE.ALTURA_LINHA, COR_TEXTO,
        { marca: corDaMarca });
    });

    if (!paginaCompleta()) return;
    const bx = CAIXA.x + CAIXA.w - 13;
    if (ultimaPagina()) {
      if (Math.floor(t * 2) % 2 === 0) ctx.drawImage(CRUZ_FIM, bx, CAIXA.y + CAIXA.h - 13);
    } else {
      const pulo = Math.floor(t * 4) % 2;
      ctx.drawImage(SETA_BAIXO, bx, CAIXA.y + CAIXA.h - 10 + pulo);
    }
  }

  return {
    aberta: () => estado !== 'fechada',
    abrir,
    atualizar,
    desenhar,
  };
}());

// uma fala que sai bem devagar, letra por letra (ex.: os trabalhadores feridos da fase 8, para
// passar o sofrimento deles). Vale onde couber uma fala: CaixaTexto.abrir, a fala de um NPC, a
// de quem não deixa o herói sair da sala...
const falaLenta = (texto) => ({ lento: true, texto });
