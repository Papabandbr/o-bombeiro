// Formulário de recrutamento (a recepcionista entrega no começo do jogo): em cima, a
// carteira funcional, que vai se preenchendo; embaixo, primeiro o teclado do nome e depois
// a escolha do tipo sanguíneo, se vai às missas e a razão da candidatura (só para a memória
// do jogo).
//
// Teclado: letras, números e ponto, com o quadrado brilhante do cursor. "A" digita a tecla
// (nas vogais e no C, abre a janelinha dos acentos), "B" apaga, ◄ e ► andam com o cursor do
// texto, "Aa" troca maiúsculas/minúsculas, LIMPAR apaga tudo e CONCLUIR (ou START) pergunta
// "Nome XXX, tem certeza?". O nome tem no máximo 8 letras.
// Tipo sanguíneo: A+ ... O- ou PULAR, com a mesma confirmação.
// Missas: "Você vai às missas todos os domingos?" Sim/Não, sem confirmação.
// Razão: "Por qual razão você está se candidatando...?", 4 respostas, também confirmadas.
// No fim, aoConcluir({ nome, sangue, missa, motivo }) — sangue null quando ele pulou; missa
// true/false; motivo de 0 a 3.

const Formulario = (function () {
  const MAX_LETRAS = 8;
  const DURACAO_TRANSICAO = 0.3;
  const COR = {
    texto: '#f8f8f8',
    destaque: '#f8d030',
    apagado: '#8890b8',
    fundoTecla: '#0c1030',
    bordaTecla: '#6078d0',
  };

  const TOPO = { x: 4, y: 4, w: 248, h: 54 };
  const BAIXO = { x: 4, y: 60, w: 248, h: 128 };

  // acentos de cada letra (a primeira é a própria letra, sem acento)
  const ACENTOS = {
    A: ['A', 'Á', 'À', 'Â', 'Ã'],
    E: ['E', 'É', 'Ê'],
    I: ['I', 'Í'],
    O: ['O', 'Ó', 'Ô', 'Õ'],
    U: ['U', 'Ú', 'Ü'],
    C: ['C', 'Ç'],
  };

  const SANGUES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  // ---------- teclas ----------
  // cada tecla: { rotulo, valor ou acao, x, y, w, linha }; o cursor anda pelas linhas e,
  // subindo ou descendo, vai para a tecla mais próxima na horizontal

  const TECLA = { w: 17, h: 13, espaco: 4 };

  function montarTeclado() {
    const linhas = [
      'ABCDEFGHIJ'.split(''),
      'KLMNOPQRST'.split(''),
      'UVWXYZ.'.split(''),
      '0123456789'.split(''),
    ];
    const largura = 10 * TECLA.w + 9 * TECLA.espaco;
    const x0 = BAIXO.x + Math.floor((BAIXO.w - largura) / 2);
    const y0 = BAIXO.y + 36;
    const teclas = [];
    linhas.forEach((linha, li) => {
      linha.forEach((ch, ci) => {
        teclas.push({
          valor: ch, x: x0 + ci * (TECLA.w + TECLA.espaco), y: y0 + li * (TECLA.h + 4), w: TECLA.w, linha: li,
        });
      });
    });
    // backspace: seta para a esquerda, na fileira do U, embaixo do S e do T
    teclas.push({
      acao: 'apagar', x: x0 + 8 * (TECLA.w + TECLA.espaco), y: y0 + 2 * (TECLA.h + 4), w: 2 * TECLA.w + TECLA.espaco, linha: 2,
    });
    // a última fileira: as teclas de comando, com larguras próprias
    const comandos = [
      { rotulo: '◄', acao: 'esquerda', w: 17 },
      { rotulo: '►', acao: 'direita', w: 17 },
      { rotulo: 'Aa', acao: 'caixa', w: 19 },
      { rotulo: 'ESPAÇO', acao: 'espaco', w: 37 },
      { rotulo: 'LIMPAR', acao: 'limpar', w: 37 },
      { rotulo: 'CONCLUIR', acao: 'concluir', w: largura - 17 - 17 - 19 - 37 - 37 - 5 * TECLA.espaco },
    ];
    let cx = x0;
    const yc = y0 + linhas.length * (TECLA.h + 4) + 2;
    comandos.forEach((c) => {
      teclas.push({ ...c, x: cx, y: yc, linha: linhas.length });
      cx += c.w + TECLA.espaco;
    });
    return teclas;
  }

  function montarSangues() {
    const w = 34;
    const esp = 8;
    const largura = 4 * w + 3 * esp;
    const x0 = BAIXO.x + Math.floor((BAIXO.w - largura) / 2);
    const y0 = BAIXO.y + 34;
    const teclas = SANGUES.map((s, i) => ({
      rotulo: s, valor: s, x: x0 + (i % 4) * (w + esp), y: y0 + Math.floor(i / 4) * 22, w, linha: Math.floor(i / 4),
    }));
    teclas.push({ rotulo: 'PULAR', acao: 'pular', x: x0 + Math.floor((largura - 50) / 2), y: y0 + 50, w: 50, linha: 2 });
    return teclas;
  }

  const TECLADO = montarTeclado();
  const TECLAS_SANGUE = montarSangues();

  // as setinhas das teclas ◄ ►, desenhadas em pixel (a fonte não tem esses sinais)
  const SETA_TECLA = makeSprite([
    '...#',
    '..##',
    '.###',
    '####',
    '.###',
    '..##',
    '...#',
  ], { '#': '#f8f8f8' });
  // a seta do backspace: maior, com o corpo comprido
  const SETA_APAGAR = makeSprite([
    '...#........',
    '..##........',
    '.###........',
    '############',
    '.###........',
    '..##........',
    '...#........',
  ], { '#': '#f8f8f8' });
  const SETAS = { esquerda: SETA_TECLA, direita: flipSprite(SETA_TECLA), apagar: SETA_APAGAR };

  // ---------- estado ----------

  let estado = 'fechado'; // fechado | abrindo | aberto | fechando
  let transicao = 0;
  let t = 0;
  let etapa = 'nome'; // nome | sangue | motivo (a pergunta da razão, numa Escolha por cima)
  let sangueEscolhido = null;
  let texto = [];
  let caret = 0;
  let minusculas = false;
  let cursor = 0; // tecla sob o quadrado brilhante
  let acentos = null; // janelinha dos acentos aberta: { tecla, opcoes, i }
  let aviso = 0;
  let avisoTexto = '';
  let aoConcluir = null;
  let concluido = null; // { nome, sangue } até o fim da transição de saída

  // modo 'senha' (o computador do sargento): só o teclado, com "Digite a senha:"; CONCLUIR
  // (ou START) fecha sem confirmar e devolve o texto em aoConcluir; "B" sem nada digitado
  // desiste (aoConcluir(null))
  let modo = 'formulario';

  function abrir(config = {}) {
    modo = config.modo || 'formulario';
    estado = 'abrindo';
    transicao = 0;
    etapa = 'nome';
    texto = [];
    sangueEscolhido = null;
    perguntaAtual = null;
    missa = null;
    caret = 0;
    minusculas = false;
    cursor = 0;
    acentos = null;
    aviso = 0;
    aoConcluir = config.aoConcluir || null;
    concluido = null;
    Som.menuAbrir();
  }

  const nomeAtual = () => texto.join('');
  const teclas = () => (etapa === 'nome' ? TECLADO : TECLAS_SANGUE);

  function avisar(msg) {
    aviso = 1.6;
    avisoTexto = msg;
    Som.negado();
  }

  function moverCursor() {
    const lista = teclas();
    const atual = lista[cursor];
    let novo = cursor;
    const daLinha = (l) => lista.filter((k) => k.linha === l);
    if (apertou('left') || apertou('right')) {
      const linha = daLinha(atual.linha);
      const i = linha.indexOf(atual);
      const passo = apertou('left') ? -1 : 1;
      novo = lista.indexOf(linha[(i + passo + linha.length) % linha.length]);
    }
    if (apertou('up') || apertou('down')) {
      const total = lista[lista.length - 1].linha + 1;
      const passo = apertou('up') ? -1 : 1;
      const linha = daLinha((atual.linha + passo + total) % total);
      const centro = atual.x + atual.w / 2;
      const perto = linha.reduce((m, k) => (Math.abs(k.x + k.w / 2 - centro) < Math.abs(m.x + m.w / 2 - centro) ? k : m));
      novo = lista.indexOf(perto);
    }
    if (novo !== cursor) {
      cursor = novo;
      Som.menuCursor();
    }
  }

  function digitar(ch) {
    if (texto.length >= MAX_LETRAS) {
      avisar(`No máximo ${MAX_LETRAS} letras.`);
      return;
    }
    texto.splice(caret, 0, ch);
    caret += 1;
    // a primeira letra sai maiúscula e o resto, minúsculo (dá para trocar com "Aa")
    if (texto.length === 1 && /[A-ZÀ-Ý]/.test(ch)) minusculas = true;
    Som.menuSelecionar();
  }

  function fecharCom(resultado) {
    concluido = resultado;
    estado = 'fechando';
    transicao = 0;
  }

  function apagar() {
    if (modo === 'senha' && !texto.length) {
      Som.menuVoltar();
      fecharCom(null);
      return;
    }
    if (caret === 0) {
      Som.negado();
      return;
    }
    texto.splice(caret - 1, 1);
    caret -= 1;
    if (!texto.length) minusculas = false;
    Som.menuVoltar();
  }

  const comCaixa = (ch) => (minusculas ? ch.toLowerCase() : ch);

  function confirmarNome() {
    const nome = nomeAtual().replace(/\s+/g, ' ').trim();
    if (!nome) {
      avisar(modo === 'senha' ? 'Digite a senha.' : 'Digite o seu nome.');
      return;
    }
    if (modo === 'senha') {
      Som.menuSelecionar();
      aviso = 0;
      fecharCom(nome);
      return;
    }
    Som.menuSelecionar();
    aviso = 0;
    Escolha.abrir({
      pergunta: `Nome ${nome}, tem certeza?`,
      opcoes: ['Sim', 'Não'],
      aoEscolher(i) {
        if (i !== 0) return;
        texto = nome.split('');
        caret = texto.length;
        etapa = 'sangue';
        cursor = 0;
        Som.menuEquipar();
      },
    });
  }

  function confirmarSangue(sangue) {
    Som.menuSelecionar();
    Escolha.abrir({
      pergunta: sangue ? `Tipo sanguíneo ${sangue}, tem certeza?` : 'Pular o tipo sanguíneo, tem certeza?',
      opcoes: ['Sim', 'Não'],
      aoEscolher(i) {
        if (i !== 0) return;
        sangueEscolhido = sangue;
        etapa = 'motivo';
        perguntarMissa();
      },
    });
  }

  // as perguntas do fim do formulário (só para a memória do jogo: quem lê é o plantonista).
  // A pergunta da vez fica em "perguntaAtual", para abrir de novo se a janela se fechar.
  let perguntaAtual = null;
  let missa = null;

  // "Você vai às missas todos os domingos?" — sem desistir e sem confirmação (a resposta vale direto)
  function perguntarMissa() {
    perguntaAtual = perguntarMissa;
    Escolha.abrir({
      pergunta: FALAS_RECRUTAMENTO.missa.pergunta,
      opcoes: FALAS_RECRUTAMENTO.missa.opcoes,
      obrigatoria: true,
      aoEscolher(resposta) {
        missa = resposta === 0;
        perguntarMotivo();
      },
    });
  }

  // a razão da candidatura; sem desistir: "Não" na confirmação pergunta de novo
  function perguntarMotivo() {
    perguntaAtual = perguntarMotivo;
    Escolha.abrir({
      pergunta: FALAS_RECRUTAMENTO.motivo.pergunta,
      opcoes: FALAS_RECRUTAMENTO.motivo.opcoes.map((o, i) => `${i + 1}) ${o}`),
      vertical: true,
      obrigatoria: true,
      aoEscolher(motivo) {
        Escolha.abrir({
          pergunta: `Resposta ${motivo + 1}, tem certeza?`,
          opcoes: ['Sim', 'Não'],
          aoEscolher(i) {
            if (i !== 0) {
              perguntarMotivo();
              return;
            }
            concluido = { nome: nomeAtual(), sangue: sangueEscolhido, missa, motivo };
            estado = 'fechando';
            transicao = 0;
            Som.conquista();
          },
        });
      },
    });
  }

  function apertarTecla(k) {
    if (k.acao === 'esquerda' || k.acao === 'direita') {
      const novo = clamp(caret + (k.acao === 'esquerda' ? -1 : 1), 0, texto.length);
      if (novo === caret) Som.negado();
      else Som.menuCursor();
      caret = novo;
    } else if (k.acao === 'apagar') {
      // a tecla só apaga letras; sair do teclado com ela (como o B faz na senha) não
      if (!texto.length) Som.negado();
      else apagar();
    } else if (k.acao === 'caixa') {
      minusculas = !minusculas;
      Som.menuCursor();
    } else if (k.acao === 'espaco') {
      if (caret === 0 || texto[caret - 1] === ' ') Som.negado();
      else digitar(' ');
    } else if (k.acao === 'limpar') {
      texto = [];
      caret = 0;
      minusculas = false;
      Som.menuVoltar();
    } else if (k.acao === 'concluir') {
      confirmarNome();
    } else if (ACENTOS[k.valor]) {
      acentos = { tecla: k, opcoes: ACENTOS[k.valor], i: 0 };
      Som.menuSelecionar();
    } else {
      digitar(comCaixa(k.valor));
    }
  }

  function atualizarAcentos() {
    const n = acentos.opcoes.length;
    if (apertou('left')) acentos.i = (acentos.i + n - 1) % n;
    if (apertou('right')) acentos.i = (acentos.i + 1) % n;
    if (apertou('left') || apertou('right')) Som.menuCursor();
    if (apertou('a')) {
      const ch = comCaixa(acentos.opcoes[acentos.i]);
      acentos = null;
      digitar(ch);
    } else if (apertou('b')) {
      acentos = null;
      Som.menuVoltar();
    }
  }

  function atualizar(dt) {
    t += dt;
    aviso = Math.max(0, aviso - dt);
    if (estado === 'abrindo') {
      transicao += dt;
      if (transicao >= DURACAO_TRANSICAO) estado = 'aberto';
      return;
    }
    if (estado === 'fechando') {
      transicao += dt;
      if (transicao < DURACAO_TRANSICAO) return;
      estado = 'fechado';
      if (aoConcluir) aoConcluir(concluido);
      return;
    }

    if (etapa === 'nome') {
      if (acentos) {
        atualizarAcentos();
        return;
      }
      moverCursor();
      if (apertou('start')) confirmarNome();
      else if (apertou('a')) apertarTecla(TECLADO[cursor]);
      else if (apertou('b')) apagar();
      return;
    }

    // a razão fica numa Escolha; se ela não estiver aberta, abre de novo
    if (etapa === 'motivo') {
      (perguntaAtual || perguntarMissa)();
      return;
    }

    // tipo sanguíneo: "B" volta para o nome
    moverCursor();
    if (apertou('a') || apertou('start')) {
      const k = TECLAS_SANGUE[cursor];
      confirmarSangue(k.acao === 'pular' ? null : k.valor);
    } else if (apertou('b')) {
      etapa = 'nome';
      cursor = TECLADO.findIndex((k) => k.acao === 'concluir');
      Som.menuVoltar();
    }
  }

  // ---------- desenho ----------

  function moldura(ctx, x, y, w, h, cor) {
    rect(ctx, x - 1, y - 1, w + 2, 1, cor);
    rect(ctx, x - 1, y + h, w + 2, 1, cor);
    rect(ctx, x - 1, y, 1, h, cor);
    rect(ctx, x + w, y, 1, h, cor);
  }

  // o quadrado brilhante do cursor: moldura dupla, piscando entre o amarelo e o branco,
  // com um brilho nos cantos
  function quadradoBrilhante(ctx, x, y, w, h) {
    const cor = Math.floor(t * 3) % 2 ? COR.destaque : COR.texto;
    moldura(ctx, x, y, w, h, cor);
    moldura(ctx, x - 1, y - 1, w + 2, h + 2, cor);
    const brilho = Math.floor(t * 6) % 4;
    const cantos = [[x - 2, y - 2], [x + w + 1, y - 2], [x + w + 1, y + h + 1], [x - 2, y + h + 1]];
    const [bx, by] = cantos[brilho];
    rect(ctx, bx - 1, by, 3, 1, '#ffffff');
    rect(ctx, bx, by - 1, 1, 3, '#ffffff');
  }

  function centralizado(ctx, txt, x, y, w, cor) {
    FONTE.escrever(ctx, txt, x + Math.floor((w - FONTE.medir(txt)) / 2), y, cor);
  }

  function desenharTecla(ctx, k, selecionada) {
    const h = etapa === 'nome' ? TECLA.h : 15;
    rect(ctx, k.x, k.y, k.w, h, COR.fundoTecla);
    if (!selecionada) moldura(ctx, k.x, k.y, k.w, h, COR.bordaTecla);
    const cor = selecionada ? COR.destaque : COR.texto;
    if (SETAS[k.acao]) {
      const seta = SETAS[k.acao];
      ctx.drawImage(seta, k.x + Math.floor((k.w - seta.width) / 2), k.y + 3);
    } else {
      const rotulo = k.rotulo || comCaixa(k.valor);
      centralizado(ctx, rotulo, k.x, k.y + Math.floor((h - 10) / 2) - 1, k.w, cor);
    }
    if (selecionada) quadradoBrilhante(ctx, k.x, k.y, k.w, h);
  }

  // o campo do nome: 8 casinhas, com o cursor do texto piscando
  function desenharCampo(ctx) {
    const casa = 11;
    const x0 = BAIXO.x + Math.floor((BAIXO.w - MAX_LETRAS * casa) / 2) + 22;
    const y = BAIXO.y + 17;
    FONTE.escrever(ctx, modo === 'senha' ? 'SENHA:' : 'NOME:', x0 - 30 - (modo === 'senha' ? 5 : 0), y, COR.texto);
    for (let i = 0; i < MAX_LETRAS; i++) {
      const x = x0 + i * casa;
      rect(ctx, x, y + 10, casa - 2, 1, i < texto.length ? COR.texto : COR.apagado);
      if (texto[i] && texto[i] !== ' ') centralizado(ctx, texto[i], x, y, casa - 2, COR.texto);
    }
    // o cursor do texto: uma barrinha amarela piscando antes da casa da vez
    if (Math.floor(t * 2.5) % 2 === 0 && !acentos) {
      const cx = x0 + caret * casa - 2;
      rect(ctx, cx, y + 1, 1, 9, COR.destaque);
    }
  }

  function desenharAcentos(ctx) {
    const { tecla, opcoes, i } = acentos;
    const cw = 12;
    const w = opcoes.length * cw + 8;
    const h = 20;
    const x = clamp(tecla.x + Math.floor(tecla.w / 2) - Math.floor(w / 2), BAIXO.x + 2, BAIXO.x + BAIXO.w - w - 2);
    // por cima da própria tecla (sem cobrir o campo do nome)
    const y = tecla.y + Math.floor((TECLA.h - h) / 2);
    ctx.drawImage(janelaSnes(w, h), x, y);
    opcoes.forEach((ch, j) => {
      const cx = x + 4 + j * cw;
      const sel = j === i;
      centralizado(ctx, comCaixa(ch), cx, y + 4, cw, sel ? COR.destaque : COR.texto);
      if (sel) moldura(ctx, cx + 1, y + 4, cw - 2, 12, Math.floor(t * 3) % 2 ? COR.destaque : COR.texto);
    });
  }

  function desenharNome(ctx) {
    FONTE.escrever(ctx, modo === 'senha' ? 'Digite a senha:' : 'Digite seu nome:', BAIXO.x + 10, BAIXO.y + 4, COR.destaque);
    desenharCampo(ctx);
    TECLADO.forEach((k, i) => desenharTecla(ctx, k, i === cursor && !acentos));
    if (acentos) desenharAcentos(ctx);
  }

  function desenharSangue(ctx) {
    FONTE.escrever(ctx, 'Escolha seu tipo sanguíneo:', BAIXO.x + 10, BAIXO.y + 4, COR.destaque);
    FONTE.escrever(ctx, `Nome: ${nomeAtual()}`, BAIXO.x + 10, BAIXO.y + 16, COR.apagado);
    TECLAS_SANGUE.forEach((k, i) => desenharTecla(ctx, k, i === cursor));
  }

  function desenhar(ctx) {
    let p = 1;
    if (estado === 'abrindo') p = Math.min(1, transicao / DURACAO_TRANSICAO);
    if (estado === 'fechando') p = 1 - Math.min(1, transicao / DURACAO_TRANSICAO);
    ctx.save();
    ctx.globalAlpha = Math.ceil(p * 5) / 5;
    rect(ctx, 0, 0, WORLD_W, WORLD_H, PAL.contorno);

    // em cima: o título e a carteira funcional se preenchendo
    ctx.drawImage(janelaSnes(TOPO.w, TOPO.h), TOPO.x, TOPO.y);
    if (modo === 'senha') {
      // o computador do sargento: só o título e, embaixo, o teclado
      ['COMPUTADOR', 'DO SARGENTO'].forEach((linha, i) => {
        centralizado(ctx, linha, TOPO.x, TOPO.y + 9 + i * 12, TOPO.w, COR.destaque);
      });
      centralizado(ctx, 'B: apaga (vazio: sai)', TOPO.x, TOPO.y + 37, TOPO.w, COR.apagado);
      ctx.drawImage(janelaSnes(BAIXO.w, BAIXO.h), BAIXO.x, BAIXO.y);
      desenharNome(ctx);
      if (aviso > 0) {
        const w = FONTE.medir(avisoTexto) + 16;
        const x = Math.floor((WORLD_W - w) / 2);
        ctx.drawImage(janelaSnes(w, 18), x, BAIXO.y + 26);
        FONTE.escrever(ctx, avisoTexto, x + 8, BAIXO.y + 29, COR.destaque);
      }
      ctx.restore();
      return;
    }
    const cx = TOPO.x + 8;
    const cy = TOPO.y + 8;
    Carteira.desenhar(ctx, cx, cy, {
      patente: 'recruta',
      nome: nomeAtual().trim() || null,
      sangue: etapa === 'sangue' ? (TECLAS_SANGUE[cursor].valor || null) : etapa === 'motivo' ? sangueEscolhido : null,
    });
    const gx = cx + Carteira.W + 6;
    const gw = TOPO.x + TOPO.w - gx - 6;
    ['FORMULÁRIO', 'DE', 'RECRUTA'].forEach((linha, i) => {
      centralizado(ctx, linha, gx, TOPO.y + 6 + i * 10, gw, COR.destaque);
    });
    const dica = { nome: 'B: apaga', sangue: 'B: volta' }[etapa];
    if (dica) centralizado(ctx, dica, gx, TOPO.y + 38, gw, COR.apagado);

    // embaixo: o teclado do nome ou a escolha do tipo sanguíneo
    ctx.drawImage(janelaSnes(BAIXO.w, BAIXO.h), BAIXO.x, BAIXO.y);
    if (etapa === 'nome') desenharNome(ctx);
    else if (etapa === 'sangue') desenharSangue(ctx);
    else FONTE.escrever(ctx, 'Responda com sinceridade:', BAIXO.x + 10, BAIXO.y + 4, COR.destaque);

    if (aviso > 0) {
      const w = FONTE.medir(avisoTexto) + 16;
      const x = Math.floor((WORLD_W - w) / 2);
      ctx.drawImage(janelaSnes(w, 18), x, BAIXO.y + 26);
      FONTE.escrever(ctx, avisoTexto, x + 8, BAIXO.y + 29, COR.destaque);
    }
    ctx.restore();
  }

  return {
    aberto: () => estado !== 'fechado',
    // para testes: o que está digitado e onde está o cursor
    retrato: () => ({ etapa, nome: nomeAtual(), caret, tecla: teclas()[cursor].rotulo || teclas()[cursor].valor, acentos: !!acentos }),
    abrir,
    atualizar,
    desenhar,
  };
}());

// O formulário preenchido, no alto da tela (no meio, como o gato resgatado), enquanto o
// recruta o leva até o plantonista: a folha com o cabeçalho vermelho do Corpo de Bombeiros,
// as linhas preenchidas, a assinatura azul e a ponta dobrada. Ao surgir, pisca em branco.
const SPRITE_FORMULARIO_HUD = makeSprite([
  'KKKKKKKK..',
  'KRRRRRRKK.',
  'KRrrrrRKdK',
  'KWWWWWWKKK',
  'KWgggggWWK',
  'KWWWWWWWWK',
  'KWggggWgWK',
  'KWWWWWWWWK',
  'KWgggWWWWK',
  'KWWWWWbbWK',
  'KWWWWbWWWK',
  'KKKKKKKKKK',
], { K: '#101018', R: '#c83028', r: '#f8f8f8', W: '#f8f4e8', d: '#c8c0a8', g: '#8890a8', b: '#3060c8' });

function desenharFormularioHud(ctx, brilho) {
  const img = SPRITE_FORMULARIO_HUD;
  const altura = 13; // igual ao medidor, para ficarem alinhados
  const w = img.width + 2;
  const x = Math.floor((WORLD_W - w) / 2);
  const y = 5;
  molduraHud(ctx, x, y, w, altura);
  ctx.drawImage(img, x + 1, y + Math.floor((altura - img.height) / 2));
  if (brilho > 0 && Math.floor(brilho * 22) % 2 === 0) {
    ctx.globalAlpha = 0.7;
    rect(ctx, x - 1, y - 1, w + 2, altura + 2, '#ffffff');
    ctx.globalAlpha = 1;
  }
}

// O relatório pronto (a quest do relatório), no alto da tela até a entrega ao capitão: a pasta
// azul com a folha e o clipe. Ao surgir, pisca em branco, como o formulário.
const SPRITE_RELATORIO_HUD = makeSprite([
  '...KsK......',
  '.KKsKsKKKK..',
  '.KWsWsWWWK..',
  'KKKKKKKKKKKK',
  'KBbbbbbbbbBK',
  'KBBBBBBBBBBK',
  'KBBWWWWWWBBK',
  'KBBWggggWBBK',
  'KBBWWWWWWBBK',
  'KBBBBBBBBBBK',
  'KDDDDDDDDDDK',
  'KKKKKKKKKKKK',
], { K: '#101018', s: '#b0b0c0', W: '#f8f4e8', g: '#8890a8', B: '#2858b8', b: '#5888e0', D: '#183878' });

function desenharRelatorioHud(ctx, brilho) {
  const img = SPRITE_RELATORIO_HUD;
  const altura = 13;
  const w = img.width + 2;
  const x = Math.floor((WORLD_W - w) / 2);
  const y = 5;
  molduraHud(ctx, x, y, w, altura);
  ctx.drawImage(img, x + 1, y + Math.floor((altura - img.height) / 2));
  if (brilho > 0 && Math.floor(brilho * 22) % 2 === 0) {
    ctx.globalAlpha = 0.7;
    rect(ctx, x - 1, y - 1, w + 2, altura + 2, '#ffffff');
    ctx.globalAlpha = 1;
  }
}
