// Ponto de entrada: canvas em baixa resolução, ampliado sem suavização, e game loop.

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('jogo');
  const ctx = canvas.getContext('2d');
  canvas.width = WORLD_W;
  canvas.height = WORLD_H;
  ctx.imageSmoothingEnabled = false;

  function ajustarEscala() {
    // o espaço da tela do jogo: a janela toda no PC; no celular, o que sobra dos controles
    const area = canvas.parentElement;
    const s = Math.min(area.clientWidth / WORLD_W, area.clientHeight / WORLD_H);
    // no celular, múltiplo inteiro do pixel físico (a tela é densa): aproveita mais o espaço
    const dpr = window.devicePixelRatio || 1;
    const escala = document.body.classList.contains('toque')
      ? Math.floor(s * dpr) / dpr
      : s >= 2 ? Math.floor(s) : s;
    canvas.style.width = `${WORLD_W * escala}px`;
    canvas.style.height = `${WORLD_H * escala}px`;
  }
  window.addEventListener('resize', ajustarEscala);
  ajustarEscala();

  setupKeyboard();
  setupTouchControls();


  // o jogo abre com o logo da Papa Band BR e depois vai à tela inicial; ao escolher um
  // espaço, a fase é montada
  let cena = 'abertura'; // abertura | titulo | jogo | gameover | creditos
  let espacoAtual = null;
  let equipamento = { ...EQUIPAMENTO_INICIAL };
  // o quartel enfeitado para o Natal lê o que foi comprado na quest 2 (data/natal-quartel.js)
  Natal.ligar(() => equipamento);
  // a medalha de São Floriano (o item secreto) também é lida do equipamento
  SaoFloriano.ligar(() => equipamento);
  // o Machado Mágico (item secreto da fase 2 - F) também
  MachadoMagico.ligar(() => equipamento);
  // refazendo uma fase pela medalha (bônus): na volta, não conta como missão feita
  let refazendo = false;
  let clarear = 0; // a fase aparece saindo do escuro
  const DURACAO_CLAREAR = 0.6;
  Abertura.iniciar();

  function salvarJogo() {
    return Save.gravar(espacoAtual, {
      ...Fase.retrato(), equipamento: { ...equipamento }, missoes: Missoes.retrato(),
    });
  }

  function comecarJogo({ espaco, salvo }) {
    espacoAtual = espaco;
    Radio.reiniciar();
    Missoes.iniciar(salvo && salvo.missoes);
    equipamento ={ ...EQUIPAMENTO_INICIAL, ...(salvo ? salvo.equipamento : {}) };
    refazendo = false;
    // jogos salvos antes de existir o recruta já eram do bombeiro fardado
    if (salvo && salvo.equipamento && salvo.equipamento.fardado === undefined) {
      equipamento.fardado = true;
    }
    // o formulário não salva o jogo sozinho (quem respondeu "vida boa", ou que não vai às
    // missas, é dispensado pelo plantonista); se o jogador salvou no terço antes da entrevista,
    // o jogo volta para antes do formulário, senão "Tentar novamente" cairia na dispensa outra
    // vez, sem fim
    const dispensado = equipamento.motivo === FALAS_RECRUTAMENTO.MOTIVO_PREGUICA || equipamento.missa === false;
    if (dispensado && !equipamento.entrevistado) {
      Object.assign(equipamento, {
        formulario: false, nome: null, sangue: null, missa: null, motivo: null, filaAtendidos: 0, formularioEntregue: false,
      });
    }
    // jogos salvos antes do formulário da recepção não passam por ele
    if (salvo && (!salvo.equipamento || salvo.equipamento.formulario === undefined)) {
      equipamento.formulario = true;
    }
    // o jogo começa sem item nenhum (o terço vem no treinamento); jogos salvos antes disso
    // já tinham o terço
    if (salvo && (!salvo.equipamento || salvo.equipamento.terco === undefined)) {
      equipamento.terco = true;
    }
    // a senha do computador do sargento: sorteada uma vez por jogo e gravada no save (a de um
    // jogo salvo nunca muda; um jogo novo sorteia outra)
    if (!equipamento.senhaComputador) equipamento.senhaComputador = gerarSenhaComputador();
    viagem = null;
    Fase.iniciar(salvo ? MAPAS[salvo.mapa] || QUARTEL_RECEPCAO : QUARTEL_RECEPCAO, salvo);
    // o jogo salvo no terço rezado pela missão (de soldado para cima) volta com a sirene dela tocando
    if (salvo && equipamento.missaoAcionada && Missoes.patente() !== 'recruta') Sirene.ligar(true);
    // um jogo novo já ocupa o espaço escolhido
    if (!salvo && espacoAtual) salvarJogo();
    cena = 'jogo';
    clarear = DURACAO_CLAREAR;
  }

  // "Tentar novamente?" no Game Over: "Sim" volta ao último jogo salvo; "Não" volta para a tela inicial
  function depoisDoGameOver(resposta) {
    if (resposta === 'sim' && espacoAtual) {
      comecarJogo({ espaco: espacoAtual, salvo: Save.ler(espacoAtual) });
    } else {
      cena = 'titulo';
      TelaInicial.iniciar();
    }
  }

  // fim de uma missão: o herói reaparece na recepção do quartel, saindo do escuro, com os
  // extintores recarregados e já sem a roupa de combate ao incêndio (para a próxima
  // ocorrência, ele se veste de novo no cabide); se era a fase da missão sorteada, ela conta como feita
  function voltarAoQuartel() {
    if (!refazendo) Missoes.concluir(Fase.retrato().mapa);
    refazendo = false;
    // a medalha de São Floriano pega nesta missão passa a valer (o terço é que a salva)
    SaoFloriano.confirmar(equipamento);
    equipamento.fardado = false;
    Radio.reiniciar();
    Fase.iniciar(QUARTEL_RECEPCAO);
    clarear = DURACAO_CLAREAR;
  }

  // A ida para a missão (o "Sim" na porta da recepção, ver saidaDoQuartel em fase.js): a tela
  // escurece num fade curto (VIAGEM_ESCURECER s) e fica preta, só com a sirene do caminhão
  // tocando, cada vez mais baixa, como quem se afasta, até calar no VIAGEM_SOM-ésimo segundo;
  // enquanto isso, a viatura do menu inicial atravessa a tela (Viatura.atravessar);
  // VIAGEM_SILENCIO s depois, o herói chega à fase da missão
  const VIAGEM_ESCURECER = 0.8;
  const VIAGEM_SOM = 5;
  // PADRÃO de toda partida de missão: a travessia da viatura segue o fade da sirene. Ela entra
  // quando a tela fica preta e some à esquerda quando a sirene já quase não se ouve; mudando os
  // tempos do fade, a travessia acompanha
  const VIATURA_ENTRA = VIAGEM_ESCURECER;
  const VIATURA_SAI = VIAGEM_SOM - 0.3;
  const VIAGEM_SILENCIO = 1;
  const VIAGEM_IGREJA = 0.6; // quanto a tela fica preta na ida para a igreja
  const DEGRAUS_VIAGEM = 8; // o escurecer em degraus, como as paletas do SNES
  let viagem = null; // { t, missao }

  function atualizarViagem(dt) {
    viagem.t += dt;
    // o Capitão a caminho da missa: só o fade, sem a sirene do caminhão
    if (viagem.missao.igreja) {
      if (viagem.t < VIAGEM_ESCURECER + VIAGEM_IGREJA) return;
      viagem = null;
      Radio.reiniciar();
      Fase.iniciar(IGREJA_MISSA);
      clarear = DURACAO_CLAREAR;
      return;
    }
    // curva de cosseno: a sirene segura o volume no começo e vai sumindo devagar até o fim
    // (a do quadrado, de antes, ficava quase inaudível já na metade)
    const p = Math.min(1, viagem.t / VIAGEM_SOM);
    Sirene.definirVolume(Math.cos((p * Math.PI) / 2));
    Sirene.atualizar(dt);
    if (viagem.t < VIAGEM_SOM + VIAGEM_SILENCIO) return;
    // refazendo uma fase pela medalha de São Floriano: um bônus, fora da carreira (não mexe na
    // missão acionada nem conta como missão feita na volta); o herói já chega fardado
    if (viagem.missao.refazer) {
      const mapaRefazer = viagem.missao.refazer;
      viagem = null;
      refazendo = true;
      equipamento.fardado = true;
      Radio.reiniciar();
      Fase.iniciar(MAPAS[mapaRefazer]);
      clarear = DURACAO_CLAREAR;
      return;
    }
    const fase = FASES_MISSAO[viagem.missao];
    viagem = null;
    // chegou: a missão começa (o jogo salvo ficou no terço, antes da partida)
    equipamento.missaoAcionada = null;
    equipamento.rezouMissao = false;
    equipamento.saidasSemTerco = 0;
    Radio.reiniciar();
    Fase.iniciar(MAPAS[fase.mapa]);
    clarear = DURACAO_CLAREAR;
  }

  function atualizarJogo(dt) {
    // acabou de passar na prova de promoção: a nova patente já fica salva
    if (Missoes.tomarPromocao() && espacoAtual) salvarJogo();
    // a caminho da missão: sem controle nem menu até chegar
    const partida = Fase.tomarViagem();
    if (partida) {
      viagem = { t: 0, missao: partida };
      // toda partida de caminhão é com a sirene (refazer uma fase pela medalha não a aciona antes)
      if (!partida.igreja && !Sirene.ligada()) Sirene.ligar(true);
    }
    if (viagem) {
      atualizarViagem(dt);
      return;
    }
    // a sirene continua uivando e piscando durante conversas e escolhas; só o menu (pausa) a cala
    if (!Menu.aberto()) Sirene.atualizar(dt);
    // com o menu, a caixa de texto ou uma escolha abertos, o jogo fica pausado por baixo
    if (CaixaTexto.aberta()) {
      CaixaTexto.atualizar(dt);
    } else if (Fase.estadoConclusao()) {
      // missão concluída: sem menu nem controle; depois do escurecer, de volta ao quartel
      Fase.atualizar(dt, Input, equipamento);
      if (Fase.estadoConclusao() === 'fim') voltarAoQuartel();
    } else if (Fase.derrotado()) {
      // a mensagem da derrota (a bronca do sargento, a invasão da área de risco) terminou: fim de jogo
      cena = 'gameover';
      GameOver.iniciar();
    } else if (Fase.invadindo()) {
      // o prazo para isolar a área de risco venceu: sem menu nem controle até a mensagem
      Fase.atualizar(dt, Input, equipamento);
    } else if (Fase.estadoExplosao()) {
      // o fogo explodiu: sem menu nem controle; no auge do clarão, fim de jogo
      Fase.atualizar(dt, Input, equipamento);
      if (Fase.estadoExplosao() === 'fim') {
        cena = 'gameover';
        GameOver.iniciar();
      }
    } else if (Fase.estadoChoque()) {
      // levou um choque: sem menu nem controle; passada a tremida, fim de jogo
      Fase.atualizar(dt, Input, equipamento);
      if (Fase.estadoChoque() === 'fim') {
        cena = 'gameover';
        GameOver.iniciar();
      }
    } else if (Escolha.aberta()) {
      Escolha.atualizar(dt);
    } else if (Formulario.aberto()) {
      Formulario.atualizar(dt);
    } else if (LojaRondon.aberta()) {
      LojaRondon.atualizar(dt);
    } else if (Computador.aberto()) {
      Computador.atualizar(dt);
    } else if (Radio.chamando()) {
      Radio.atualizar(dt);
    } else if (Menu.aberto()) {
      Menu.atualizar(dt, equipamento);
      const acao = Menu.tomarAcao();
      if (acao === 'radio') Radio.usar();
      if (acao === 'rezar') {
        CaixaTexto.abrir(ORACOES.aveMaria);
        // segredo: com o relógio da fase abaixo de 0:30, rezar dá mais 1 minuto (com fanfarra)
        if (Fase.bonusDoTerco()) Som.fanfarra();
        // rezar o terço salva o jogo (silenciosamente, como no início de um jogo novo; não há opção "Salvar"),
        // mas não enquanto o rádio estiver ligado
        // convocado para a promoção, a prova só é liberada com o terço rezado E o jogo salvo
        // a primeira reza do treinamento: 2 s depois vem o protocolo do sargento (ver
        // vigiarOracao em engine/scenes/fase.js)
        const primeiraReza = equipamento.oracao === 'recebeu';
        if (primeiraReza) equipamento.oracao = 'rezou';
        // no treinamento, como numa missão, rezar não salva; as exceções são as rezas que o
        // sargento manda o recruta fazer, que salvam o jogo já com a reza feita: a primeira, em
        // forma no vestiário (o jogo carregado daí segue para o protocolo), e a que ele cobra no
        // pátio, depois da caixa ("Você já rezou o terço hoje?"; daí segue para a aula do rádio)
        const rezaDoPatio = equipamento.etapaPatio === 'reza';
        if (rezaDoPatio) equipamento.etapaPatio = 'rezouPatio';
        // a compra de Natal que não cumpriu a quest 2 (equip.quest2 'fracasso') também trava o
        // jogo salvo: o que vem é a bronca do sargento e o fim de jogo
        // durante a missão (em qualquer sala de uma fase, também ao refazê-la pela medalha),
        // rezar nunca salva
        const emMissao = /^fase-/.test(Fase.nomeDoMapa());
        if (!CentralRadio.ligada() && !emMissao && (!emTreinamento(equipamento) || primeiraReza || rezaDoPatio)
          && equipamento.quest2 !== 'fracasso') {
          Missoes.rezar();
          // de soldado para cima, rezar depois de atender a missão libera a partida pela recepção
          // (e o jogo fica salvo já assim, antes da missão)
          if (Missoes.patente() !== 'recruta' && (equipamento.missaoAtendida || equipamento.missaoAcionada)) {
            equipamento.rezouMissao = true;
          }
          if (espacoAtual) salvarJogo();
        }
      }
    } else if (apertou('start') && !Fase.trocandoRoupa()) {
      Menu.abrir(equipamento);
    } else {
      Fase.atualizar(dt, Input, equipamento);
    }
  }

  // A música do jogo: o dobrado em todo o treino (sempre, também no Natal) e nas fases 1, 2 - A
  // e 2 - B; a "Linha de Fogo" nas fases 1 - F, 2 - F, 4 e 11; a "Muralha" nas fases 7 e 8; o "Sigilo Absoluto" nas fases 5, 6 e 9; o "Labirinto Submerso" no esgoto da fase 10; na fase 12, o dobrado na entrada e no corredor e a "Terra Rachada" nas salas; a "Vigília" na igreja; enquanto houver enfeites, o
  // "Bate o Sino" nas salas enfeitadas do quartel. A sirene (e a ida para a missão) cala a
  // música; o rádio e o menu só a abaixam, para não atrapalhar
  const MUSICA_AO_FUNDO = 0.35;
  const SALAS_DO_TREINO = ['quartel-treinamento', 'quartel-simulacao', 'quartel-treino-fogo'];
  // todos os mapas de cada fase (e a igreja)
  const MUSICAS_DAS_FASES = [
    [/^fase-(1|2a|2b)-/, MUSICA_DOBRADO],
    [/^fase-(1f|2f|4|11)-/, MUSICA_LINHA_DE_FOGO],
    [/^fase-(7|8)-/, MUSICA_MURALHA],
    [/^fase-(5|6|9)-/, MUSICA_SIGILO_ABSOLUTO],
    [/^fase-10-esgoto-/, MUSICA_LABIRINTO_SUBMERSO], // só o esgoto: a rua fica com a chuva
    [/^fase-12-(entrada|corredor)$/, MUSICA_DOBRADO],
    [/^fase-12-(oeste|norte|leste)-/, MUSICA_TERRA_RACHADA], // as salas do parque, em seca
    [/^igreja$/, MUSICA_VIGILIA],
  ];
  const musicaDaFase = (sala) => (MUSICAS_DAS_FASES.find(([fases]) => fases.test(sala)) || [])[1];

  // O fim de jogo cala tudo: a partir do texto da derrota (ou da explosão, do choque, do
  // afogamento), a música e a sirene vão sumindo, para a tela de Game Over ter só o som dela
  // (que entra depois de a tela escurecer). Nas fases com música, ela também some no
  // "MISSÃO CONCLUÍDA", para a fanfarra soar sozinha. No fim da cena da igreja, a música baixa
  // junto com o fade da tela
  const FADE_DO_FIM = 2; // segundos
  let volumeDaCena = 1;
  function atualizarFadeDoFim(dt) {
    const calando = Fase.perdendo() || (Fase.festejando() && !!musicaDaFase(Fase.nomeDoMapa()));
    volumeDaCena = calando ? Math.max(0, volumeDaCena - dt / FADE_DO_FIM) : 1 - Fase.fadeDaCenaFinal();
    if (Fase.perdendo()) Sirene.definirVolume(volumeDaCena);
  }

  function pedirMusica() {
    const sala = Fase.nomeDoMapa();
    const musica = SALAS_DO_TREINO.includes(sala) ? MUSICA_DOBRADO : musicaDaFase(sala) || Natal.musica(sala);
    if (!musica || viagem || Sirene.ligada() || volumeDaCena <= 0) return;
    const aoFundo = Radio.chamando() || CentralRadio.ligada() || Menu.aberto();
    Som.trilha({ musica, volume: (aoFundo ? MUSICA_AO_FUNDO : 1) * volumeDaCena });
  }

  // O som da chuva, nas salas a céu aberto em que chove (mapa.chuva). Segue durante as conversas;
  // o menu, o rádio e o "MISSÃO CONCLUÍDA" o abaixam, e o fim de jogo o cala junto com a música
  function pedirChuva() {
    if (!(MAPAS[Fase.nomeDoMapa()] || {}).chuva || viagem || volumeDaCena <= 0) return;
    const aoFundo = Radio.chamando() || Menu.aberto() || Fase.festejando();
    Som.chuva({ volume: (aoFundo ? MUSICA_AO_FUNDO : 1) * volumeDaCena });
  }

  function desenharJogo() {
    Fase.desenhar(ctx, equipamento);
    if (Menu.aberto()) Menu.desenhar(ctx, equipamento);
    if (Formulario.aberto()) Formulario.desenhar(ctx);
    if (LojaRondon.aberta()) LojaRondon.desenhar(ctx);
    if (Computador.aberto()) Computador.desenhar(ctx);
    if (Escolha.aberta()) Escolha.desenhar(ctx);
    if (Radio.chamando()) Radio.desenhar(ctx);
    if (CaixaTexto.aberta()) CaixaTexto.desenhar(ctx);
    if (viagem) {
      ctx.globalAlpha = Math.ceil(Math.min(1, viagem.t / VIAGEM_ESCURECER) * DEGRAUS_VIAGEM) / DEGRAUS_VIAGEM;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.globalAlpha = 1;
      const p = (viagem.t - VIATURA_ENTRA) / (VIATURA_SAI - VIATURA_ENTRA);
      if (!viagem.missao.igreja && p > 0 && p < 1) Viatura.atravessar(ctx, viagem.t, p);
    }
    if (clarear > 0) {
      ctx.globalAlpha = Math.ceil((clarear / DURACAO_CLAREAR) * 5) / 5;
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.globalAlpha = 1;
    }
  }

  let last = performance.now();
  function loop(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;

    // a pergunta "Sair do jogo?" está na tela: tudo espera (e os sons contínuos calam)
    if (window.JOGO_PARADO) {
      Som.quadro();
      limparApertos();
      requestAnimationFrame(loop);
      return;
    }

    if (cena === 'abertura') {
      Abertura.atualizar(dt);
      Abertura.desenhar(ctx);
      if (Abertura.terminou()) {
        cena = 'titulo';
        TelaInicial.iniciar();
      }
    } else if (cena === 'titulo') {
      TelaInicial.atualizar(dt);
      TelaInicial.desenhar(ctx);
      const escolha = TelaInicial.tomarResultado();
      if (escolha) comecarJogo(escolha);
    } else if (cena === 'gameover') {
      GameOver.atualizar(dt);
      // quem fechou a mensagem depressa: o fade da música e da sirene termina no escurecer
      atualizarFadeDoFim(dt);
      if (volumeDaCena > 0) {
        Sirene.atualizar(dt);
        pedirMusica();
        pedirChuva();
      }
      // depois de uma explosão, o fogo e a fumaça continuam se mexendo enquanto a tela escurece
      Fase.atualizarExplosao(dt);
      GameOver.desenhar(ctx, () => Fase.desenhar(ctx, equipamento));
      const resposta = GameOver.tomarResultado();
      if (resposta) depoisDoGameOver(resposta);
    } else if (cena === 'creditos') {
      Creditos.atualizar(dt);
      Creditos.desenhar(ctx); // terminam na palavra FIM, e a tela fica nela até a página ser recarregada
    } else {
      clarear = Math.max(0, clarear - dt);
      atualizarFadeDoFim(dt);
      atualizarJogo(dt);
      if (cena === 'jogo') {
        pedirMusica();
        pedirChuva();
      }
      desenharJogo();
      if (cena === 'jogo' && Fase.cenaFinalTerminou()) {
        cena = 'creditos';
        Creditos.iniciar({ segredos: todosOsSegredos(equipamento) });
      }
    }

    // aplica os sons contínuos pedidos neste quadro (e cala os que não foram pedidos)
    Som.quadro();
    limparApertos();
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
});
