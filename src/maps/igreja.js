// Igreja — a missa de ação de graças pela promoção a Capitão.
// Tem o comportamento de uma missão: chega-se a ela pelo fade da porta de vidro da recepção
// (ver saidaDoQuartel em fase.js e atualizarViagem em main.js), e não há volta a pé ao quartel.
// O herói entra pelo norte e o altar fica ao sul: quem está nos bancos olha para baixo, e o
// padre, atrás do altar e voltado para o povo, fica de costas para a tela.
// Na parede leste, a imagem de São José; na oeste, a de Nossa Senhora.
// O andamento da missa (MissaIgreja, abaixo): depois de falar com o padre, ou sozinha, ao fim de
// 1 minuto e meio, a missa é anunciada, e o herói tem 10 segundos para ficar no seu lugar: no
// piso quadriculado, fora do tapete vermelho e do presbitério, e de frente para o altar. Senão,
// é fim de jogo; certo, o padre começa a missa e, fechada a fala dele, vem a cena da benção
// (CenaBencao): a tela escurece, menos o herói e o ostensório, que se alinham na vertical.
// Por fim, o texto (FALAS_IGREJA.final) surge e some, um trecho de cada vez, acima dos dois.
// 3 segundos depois da última frase, tudo some num fade, com a música baixando junto, e vêm os
// créditos finais (engine/scenes/creditos.js).

const MissaIgreja = (function () {
  const ESPERA = 90; // segundos até a missa ser anunciada, sem falar com o padre
  const PREPARO = 10; // segundos para tomar o lugar, depois do anúncio
  const FOLGA = 2; // só a beirada do pé em cima do tapete ou do degrau não conta
  // onde não se pode ficar: a passadeira (ver pintarIgreja) e o presbitério, desde o degrau
  const PROIBIDAS = [
    { x: 118, y: 0, w: 20, h: WORLD_H },
    { x: 0, y: IGREJA.presbiterio - 3, w: WORLD_W, h: WORLD_H },
  ];
  const f = FALAS_IGREJA;

  let etapa = 'espera'; // espera -> preparo (anunciada) -> comecou
  let t = 0; // segundos na etapa

  function mudar(nova) {
    etapa = nova;
    t = 0;
  }

  // a fala da derrota de quem está no lugar errado ou não olha para o altar, ou null
  function erroDe(heroi) {
    const pes = { x: heroi.x + FOLGA, y: heroi.y + FOLGA, w: heroi.w - FOLGA * 2, h: heroi.h - FOLGA * 2 };
    if (PROIBIDAS.some((a) => rectsIntersect(pes, a))) return f.atrapalhou;
    if (heroi.dir === 'up') return f.deCostas;
    return heroi.dir === 'down' ? null : f.olhandoParaOsLados;
  }

  return {
    comecou: () => etapa === 'comecou',
    // um jogo salvo guarda só a etapa: a contagem recomeça inteira ao carregar, para nunca
    // voltar a um instante em que já não dá mais tempo de tomar o lugar
    iniciar(salva) {
      mudar(salva || 'espera');
      CenaBencao.reiniciar();
    },
    ler: () => etapa,
    falaDoPadre: () => ({ espera: f.padre, preparo: f.padrePreparo, comecou: f.sinalDaCruz }[etapa]),
    anunciar() {
      if (etapa === 'espera') mudar('preparo');
    },
    // o tempo só corre com o jogo andando (não com o menu ou uma mensagem na tela)
    atualizar(dt, { heroi, npcs }) {
      if (etapa === 'comecou') return;
      t += dt;
      if (etapa === 'espera') {
        if (t < ESPERA) return;
        mudar('preparo');
        CaixaTexto.abrir(f.anuncio);
      } else {
        if (t < PREPARO) return;
        const erro = erroDe(heroi);
        if (erro) {
          Som.negado(); // o mesmo som de falha das outras derrotas, junto com a caixa que se abre
          Fase.derrotar(erro);
          return;
        }
        mudar('comecou');
        CaixaTexto.abrir(f.sinalDaCruz);
      }
      heroi.andando = false;
      heroi.spraying = false;
      npcs.find((n) => n.tipo === 'padre').fala = this.falaDoPadre();
    },
  };
}());

const CenaBencao = (function () {
  const PAUSA = 0.6; // segundos, depois da fala do padre
  const ESCURECER = 3;
  const ALINHAR = 3;
  const DEGRAUS = 24; // o escurecer em degraus finos, como nos outros fades
  // o herói desliza até a coluna do ostensório, um pouco acima dele e de frente para ele
  const ALVO = { x: 123, y: 90 };
  const ALTAR_IGREJA = { x: 128, y: 166 };

  // o texto: cada trecho surge, fica o bastante para ser lido e some; o último não some.
  // "A" ou "B", com o trecho já à vista, passa logo para o seguinte
  const TEXTO = FALAS_IGREJA.final;
  const TEXTO_FADE = 1; // segundos
  const TEXTO_LARGURA = 208;
  const TEXTO_MEIO = 38; // a altura do meio do texto, acima do herói
  const TEXTO_LINHA = FONTE.ALTURA_LINHA + 3;
  // o fim: a última frase, já inteira, espera; depois tudo escurece, com a música baixando
  const ESPERA_FINAL = 3;
  const FADE_FINAL = 4;
  const PRETO_FINAL = 0.5;
  const leitura = (texto) => 1.5 + texto.length * 0.055;

  let t = 0;
  let origem = null; // onde o herói estava quando a cena começou
  let trechoAtual = 0;
  let tTexto = 0; // segundos no trecho atual

  const ehUltimo = () => trechoAtual === TEXTO.length - 1;

  function atualizarTexto(dt) {
    const some = TEXTO_FADE + leitura(TEXTO[trechoAtual]); // quando começa a sumir
    if (!ehUltimo() && tTexto >= TEXTO_FADE && tTexto < some && (apertou('a') || apertou('b'))) tTexto = some;
    tTexto += dt;
    if (ehUltimo() || tTexto < some + TEXTO_FADE) return;
    trechoAtual += 1;
    tTexto = 0;
  }

  function desenharTexto(ctx) {
    const texto = TEXTO[trechoAtual];
    const some = TEXTO_FADE + leitura(texto);
    const p = ehUltimo() ? tTexto / TEXTO_FADE : Math.min(tTexto, some + TEXTO_FADE - tTexto) / TEXTO_FADE;
    const linhas = FONTE.quebrar(texto, TEXTO_LARGURA);
    const y = Math.round(TEXTO_MEIO - (linhas.length * TEXTO_LINHA) / 2);
    ctx.globalAlpha = Math.ceil(clamp(p, 0, 1) * 12) / 12;
    linhas.forEach((l, i) => {
      FONTE.escrever(ctx, l, Math.round((WORLD_W - FONTE.medir(l)) / 2), y + i * TEXTO_LINHA, '#ffffff', { sombra: null });
    });
    ctx.globalAlpha = 1;
  }

  const suave = (p) => p * p * (3 - 2 * p);
  const trecho = (inicio, duracao) => suave(clamp((t - inicio) / duracao, 0, 1));

  // o fade do fim, de 0 a 1 (a música lê o mesmo valor, ver atualizarFadeDoFim em main.js)
  const INICIO_FADE = TEXTO_FADE + ESPERA_FINAL;
  const fadeFinal = () => (ehUltimo() ? suave(clamp((tTexto - INICIO_FADE) / FADE_FINAL, 0, 1)) : 0);

  return {
    ALTAR: ALTAR_IGREJA,
    fadeFinal,
    reiniciar() {
      t = 0;
      origem = null;
      trechoAtual = 0;
      tTexto = 0;
    },
    ativa: () => MissaIgreja.comecou(),
    // tudo já sumiu: hora dos créditos
    terminou: () => ehUltimo() && tTexto >= INICIO_FADE + FADE_FINAL + PRETO_FINAL,
    atualizar(dt, heroi) {
      if (!origem) origem = { x: heroi.x, y: heroi.y };
      t += dt;
      if (t >= PAUSA + ESCURECER + ALINHAR) atualizarTexto(dt);
      const p = trecho(PAUSA + ESCURECER, ALINHAR);
      heroi.x = origem.x + (ALVO.x - origem.x) * p;
      heroi.y = origem.y + (ALVO.y - origem.y) * p;
    },
    desenhar(ctx, heroi) {
      const escuro = Math.ceil(trecho(PAUSA, ESCURECER) * DEGRAUS) / DEGRAUS;
      if (escuro <= 0) return;
      ctx.globalAlpha = escuro;
      rect(ctx, 0, 0, WORLD_W, WORLD_H, '#000000');
      // os dois por cima do escuro, com a luz de sempre; entram logo no começo, mas sem salto
      // (um banco podia estar na frente do herói)
      ctx.globalAlpha = Math.min(1, escuro * 4);
      desenharOstensorio(ctx, ALTAR_IGREJA.x, ALTAR_IGREJA.y);
      drawBombeiro(ctx, heroi);
      ctx.globalAlpha = 1;
      if (tTexto > 0) desenharTexto(ctx);
      ctx.globalAlpha = Math.ceil(fadeFinal() * DEGRAUS) / DEGRAUS;
      rect(ctx, 0, 0, WORLD_W, WORLD_H, '#000000');
      ctx.globalAlpha = 1;
    },
  };
}());

const IGREJA_MISSA = (function () {
  const g = IGREJA;
  const porta = { x: 112, w: 32 };
  const altar = CenaBencao.ALTAR;
  const FILAS = [72, 98, 124]; // o chão de quem está em cada fileira, da porta para o altar
  const BANCOS = [69, 187]; // o meio dos bancos de cada lado da passadeira
  const LUGAR = 24; // de uma pessoa à outra no banco
  const f = FALAS_IGREJA;

  // lado: 0 = esquerda, 1 = direita; lugar: -1, 0 ou 1 (da esquerda para a direita)
  const noBanco = (tipo, fila, lado, lugar, fala, extra) => ({
    tipo, x: BANCOS[lado] + lugar * LUGAR, y: FILAS[fila], fala, ...extra,
  });

  return {
    nome: 'igreja',
    local: 'Igreja',
    sorteio: MissaIgreja, // a etapa da missa: recomeça com a fase e vai no jogo salvo
    cenaFinal: CenaBencao,
    efeitos: (dt, particulas, cena) => MissaIgreja.atualizar(dt, cena),
    trajeGala: true, // aqui o herói está sempre com a farda de Capitão (ver fase.js)
    grade: Array.from({ length: WORLD_ROWS }, () => 'm'.repeat(WORLD_COLS)),
    tileset: TILESET_IGREJA,
    solidos: [
      { x: 0, y: 0, w: WORLD_W, h: g.paredeTopo },
      { x: 0, y: 0, w: g.lado, h: WORLD_H },
      { x: WORLD_W - g.lado, y: 0, w: g.lado, h: WORLD_H },
      { x: 0, y: g.base, w: WORLD_W, h: WORLD_H - g.base },
    ],
    props: [
      ...FILAS.flatMap((y) => BANCOS.map((x) => ({ tipo: 'bancoIgreja', x, y: y - 6 }))),
      { tipo: 'altar', ...altar },
      { tipo: 'imagemNossaSenhora', x: 24, y: 166 }, // parede oeste
      { tipo: 'imagemSaoJose', x: 232, y: 166 }, // parede leste
    ],
    npcs: [
      // a primeira fileira, a mais perto do altar
      noBanco('plantonistaEmPe', 2, 0, -1, f.plantonista),
      noBanco('novoSargento', 2, 0, 0, f.novoSargento),
      noBanco('capitaoAntigo', 2, 0, 1, f.capitao),
      noBanco('recepcionistaEmPe', 2, 1, -1, f.recepcionista),
      noBanco('moradora', 2, 1, 0, f.moradora, { parada: true }), // a moça da fase 1, sem os pulinhos
      noBanco('mulher', 2, 1, 1, f.mulher),
      // a do meio
      ...[0, 1, 2].map((v) => noBanco('recrutaFila', 1, 0, v - 1, f.recrutas[v], { variante: v, olhar: 'down' })),
      noBanco('homem', 1, 1, -1, f.homem),
      noBanco('vizinho', 1, 1, 1, f.vizinho),
      // a do fundo, perto da porta
      noBanco('barista', 0, 0, 0, f.barista),
      noBanco('funcionarioCinema', 0, 1, 0, f.funcionarioCinema),
      // no presbitério; com o padre também se fala do outro lado do altar
      {
        tipo: 'padre', x: 128, y: 185, alcanceFala: { ox: -16, oy: -38, w: 32, h: 40 },
        get fala() { return MissaIgreja.falaDoPadre(); },
        aoFalar: () => MissaIgreja.anunciar(),
      },
      { tipo: 'coroinha', variante: 0, x: 74, y: 172, olhar: 'right', fala: f.coroinhas[0] },
      { tipo: 'coroinha', variante: 1, x: 182, y: 172, olhar: 'left', fala: f.coroinhas[1] },
    ],
    avisos: [
      { area: { x: porta.x, y: g.paredeTopo - 4, w: porta.w, h: 10 }, dir: 'up', texto: f.porta },
    ],
    caixas: [],
    focos: [],
    spawn: { x: 123, y: 46, dir: 'down' },
    pintarFundo(ctx) {
      pintarIgreja(ctx, porta);
    },
    camadas: (ctx) => [{
      y: altar.y + 0.5, // logo depois do altar
      draw: () => desenharChamasAltar(ctx, altar.x, altar.y, performance.now() / 1000),
    }],
  };
}());
