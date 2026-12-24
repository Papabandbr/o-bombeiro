// Cena genérica de fase: monta o cenário a partir dos dados do mapa e cuida de
// jogador, jato do extintor, focos de fogo, objetos, NPCs e partículas.

const Fase = (function () {
  const DURACAO_PLACA = 2.6; // placa com o nome do local, ao entrar numa fase que tem nome
  const ALCANCE_CONVERSA = 8; // o herói "alcança" este tanto à frente dos pés para conversar

  let mapa;
  let fundo;
  let props;
  let npcs;
  let avisos;
  let placa;
  let solidosFixos;
  let player;
  let jato;
  let focos;
  let particulas;
  let carga;
  let reabastecendo;
  let recargaAcc;
  let esperaSoltarA; // encheu no hidrante: o "A" só volta a valer depois de solto
  let transicao;
  let caixas;
  let portas; // portas que dá para arrombar com o machado
  let isolamento; // cones e fita de isolamento da sala
  let congelar; // pausa curtinha no impacto do machado, para o golpe ter peso
  let tremor; // tela treme de leve quando o machado acerta
  let derrotado; // a mensagem da derrota está na tela (ex.: a bronca do sargento): fechada, é fim de jogo
  let cerco; // prazo para isolar a área de risco ({ t, feito }), ou null fora das salas com "isolar"
  let invasao; // o prazo venceu: o herói trava e o invasor entra na área de risco ({ t, npc, rota, fala })
  let explosao; // agente errado: o foco explodiu, vem o clarão e depois o fim de jogo ({ t })
  let choque; // encostou (ou bateu o machado) em algo energizado: a tela treme e depois é fim de jogo ({ t })
  let energia; // a rede elétrica da rua e o pedido de desligamento ({ estado, t, brilho })
  let troca; // vestindo a roupa no cabide: a tela escurece e volta com o herói fardado ({ t, equip, vestiu, tocou })
  let passagem; // atravessando uma porta com fade: a tela escurece, troca de sala e clareia ({ t, destino, trocou })
  let esperaSoltarPassagem; // chegou por uma passagem ainda empurrando: ela só volta a valer depois de solta
  let circuitoElevador; // a chave de energia de que o elevador do prédio depende
  let naCabine; // o herói já estava dentro do elevador (o painel só abre sozinho ao entrar)
  let semEnergia; // circuitos desligados no quadro de energia ({ chave: true }): as salas deles ficam às escuras
  let memoria; // caixas e portas de cada sala já visitada: o que foi quebrado continua quebrado na volta
  let gato; // o gato escondido numa caixa ({ mapa, caixa, estado, x, y, t, pulo, miadoT, miadoI, brilho }) ou null
  let conclusao; // o gato foi entregue: agradecimento, "MISSÃO CONCLUÍDA" e o escurecer final ({ etapa, t, fala })
  let semFogo; // segundos desde que o último foco se apagou (salas com "concluiApagando"); null com fogo aceso
  let relogio; // o prazo da fase inteira, nas fases com "tempoLimite" ({ t, segundos, fala }), ou null
  let afogamento; // pisou na água de um tanque (fase 9): o herói afunda e é fim de jogo ({ t, linha, bolha })
  let queda; // caiu (ou alguém caiu) no poço do elevador sem interdição: sumiço, barulho e fim de jogo ({ t, heroi, fala, tocou })
  let mulher; // a mulher presa no elevador (fase 2 - A): { andar, solta }, ou null
  let fimMemoria; // todos os pares do jogo da memória achados: segundos até concluir a missão
  let derrotaMemoria; // o último erro permitido no jogo da memória: segundos até a mensagem da derrota
  let coracaoPisca; // segundos que o coração recém-perdido ainda pisca no alto da tela
  let prova; // a prova de promoção em andamento ({ santo, pergunta }): a próxima pergunta abre com a caixa fechada
  let aposTexto; // o que abre assim que a caixa de texto fechar (ex.: "Pegar formulário?" depois do pedido da recepcionista)

  function criarProp(p) {
    const def = PROPS[p.tipo];
    return {
      tipo: p.tipo,
      def,
      ponto: { x: p.x, y: p.y },
      sprite: def.sprite,
      dx: p.x - def.ancora.x,
      dy: p.y - def.ancora.y,
      sortY: p.y,
      solido: def.solido && {
        x: p.x + def.solido.ox, y: p.y + def.solido.oy, w: def.solido.w, h: def.solido.h, baixo: !!def.baixo,
      },
      sombra: def.sombra && { x: p.x, y: p.y, rx: def.sombra.rx, ry: def.sombra.ry },
    };
  }

  // n.alcanceFala (opcional) troca a área de conversa do tipo (ex.: a moradora presa entre
  // as caixas, que só dá para alcançar abrindo caminho até ela)
  function criarNpc(n) {
    const def = NPCS[n.tipo];
    const fala = n.alcanceFala || def.areaFala;
    return {
      ...n,
      def,
      fonte: n, // os dados do mapa (as falas com getter são relidas quando a fase avança)
      t: rand(0, 3),
      sortY: n.y,
      solido: def.solido && { x: n.x + def.solido.ox, y: n.y + def.solido.oy, w: def.solido.w, h: def.solido.h },
      areaFala: { x: n.x + fala.ox, y: n.y + fala.oy, w: fala.w, h: fala.h },
    };
  }

  function solidosDoCenario(m, propsDoMapa, npcsDoMapa) {
    return [
      ...m.solidos.filter((s) => !s.bloqueioTreino || salasBloqueadas()),
      ...propsDoMapa.filter((p) => p.solido).map((p) => p.solido),
      ...npcsDoMapa.filter((n) => n.solido).map((n) => n.solido),
    ];
  }

  function criarAvisos(m) {
    return (m.avisos || []).map((a) => ({ ...a, disparado: false }));
  }

  // NPC com quem o herói está de frente, perto o bastante para conversar
  function npcEmFrente() {
    const dir = DIRS[player.dir];
    const x = player.x + player.w / 2 + dir.x * ALCANCE_CONVERSA;
    const y = player.y + player.h / 2 + dir.y * ALCANCE_CONVERSA;
    return npcs.find((n) => n.fala && pointInRect(x, y, n.areaFala));
  }

  // algo com que dá para mexer bem na frente do herói: um objeto (ex.: a mesa da central
  // de rádio) ou um ponto da parede (ex.: a botoeira da sirene). Devolve o nome da
  // interação e, quando é um ponto da parede, o próprio ponto ({ interacao, ponto }).
  function interacaoEmFrente() {
    const dir = DIRS[player.dir];
    const x = player.x + player.w / 2 + dir.x * ALCANCE_CONVERSA;
    const y = player.y + player.h / 2 + dir.y * ALCANCE_CONVERSA;
    const prop = props.find((p) => p.def.interacao && p.solido && pointInRect(x, y, p.solido));
    if (prop) return { interacao: prop.def.interacao, prop };
    const ponto = (mapa.pontos || []).find((p) => pointInRect(x, y, p));
    return ponto ? { interacao: ponto.interacao, ponto } : null;
  }

  // apto a promover: as missões da patente esgotadas ou, no recruta, o treinamento concluído
  const aptoAPromover = (equip) => Missoes.apto()
    || (Missoes.patente() === 'recruta' && equip.treinoFinal === 'concluido');

  // mesa da central de rádio: com o telefone tocando, "A" atende (e a ligação traz a missão
  // sorteada); senão, liga/desliga a estação
  const ehCapitao = () => Missoes.patente() === 'capitão';
  // no quartel, o Capitão nunca está com a roupa de combate; na igreja (trajeGala), ninguém
  const semRoupaDeCombate = () => mapa.trajeGala || (ehCapitao() && mapa.nome.startsWith('quartel-'));

  function usarCentralRadio(equip) {
    if (ehCapitao()) {
      CaixaTexto.abrir(FALAS_CAPITAO.deixeComigo);
      return;
    }
    // o recruta não atende ocorrências (as missões dele são outras): nem liga a estação; a
    // exceção é o estágio do rádio, que o sargento explica depois da parte 1 do treinamento
    if (Missoes.patente() === 'recruta' && equip.estagio !== 'radio' && !aptoAPromover(equip)) {
      CaixaTexto.abrir(FALAS_RADIO.semAutorizacao);
      return;
    }
    // a quest 1 do soldado (as caixas de treinamento) bloqueia a central até ser concluída
    if (quest1Pendente(equip) && !CentralRadio.ligada()) {
      CaixaTexto.abrir(FALAS_QUEST1.radio);
      return;
    }
    // a quest 2 do cabo (os enfeites de Natal) também a bloqueia
    if (quest2Pendente(equip) && !CentralRadio.ligada()) {
      CaixaTexto.abrir(FALAS_QUEST2.radio);
      return;
    }
    // a quest do relatório do sargento também
    if (relatorioPendente(equip) && !CentralRadio.ligada()) {
      CaixaTexto.abrir(FALAS_QUEST_RELATORIO.radio);
      return;
    }
    // apto a promover: não há mais ocorrências nesta patente, e o superior o chama para a promoção
    if (aptoAPromover(equip) && !CentralRadio.ligada()) {
      CaixaTexto.abrir(FALAS_RADIO.apresentese(Missoes.patente()));
      return;
    }
    if (CentralRadio.tocando()) {
      CentralRadio.atender();
      if (Missoes.patente() === 'recruta') {
        CaixaTexto.abrir(ligacaoRecruta(equip).fala);
        return;
      }
      // de soldado para cima: CHANCE_TROTE de trote (qualquer um, podendo repetir); senão, a
      // missão do sorteio da patente (que só sai no que não é trote)
      if (Math.random() < CHANCE_TROTE) {
        const trotes = LIGACOES_RECRUTA.trotes;
        equip.missaoAtendida = null;
        CaixaTexto.abrir(trotes[Math.floor(Math.random() * trotes.length)].fala);
        return;
      }
      const missao = Missoes.sortear();
      equip.missaoAtendida = missao;
      // (fase sorteada ainda sem a fala da ligação: o pedido de socorro genérico)
      CaixaTexto.abrir((missao && FALAS_CHAMADAS[missao]) || FALAS_RADIO.socorro);
      return;
    }
    const ligada = CentralRadio.ligada();
    Escolha.abrir({
      pergunta: FALAS_RADIO.pergunta,
      opcoes: FALAS_RADIO.opcoes,
      cursor: ligada ? 1 : 0, // a seta já vem na opção que muda alguma coisa
      aoEscolher(i) {
        if (i === 0 && !ligada) {
          // a quest 3 do sargento (o sistema de segurança com falhas): a estação não liga
          if (quest3Falha(equip)) {
            Som.falha();
            CaixaTexto.abrir(FALAS_QUEST3.radio);
            return;
          }
          CentralRadio.ligar();
        }
        if (i === 1 && ligada) {
          CentralRadio.desligar();
          CaixaTexto.abrir(FALAS_RADIO.desligada);
        }
      },
    });
  }

  // A ligação do estágio do rádio do recruta (ver data/ligacoes-recruta.js): a 1ª é sempre
  // trote; depois, CHANCE_MISSAO de missão. Os trotes não se repetem até saírem todos (aí a
  // lista recomeça, sem repetir o último). Guardado no equipamento (vai no jogo salvo):
  // ligacoesRecruta (quantas já tocaram), trotesUsados (ids) e missaoRecruta (o id da missão
  // da última ligação, ou null se ela foi trote).
  function ligacaoRecruta(equip) {
    const base = LIGACOES_RECRUTA;
    const n = equip.ligacoesRecruta || 0;
    equip.ligacoesRecruta = n + 1;
    if (n > 0 && Math.random() < base.CHANCE_MISSAO) {
      const missao = base.missoes[Math.floor(Math.random() * base.missoes.length)];
      equip.missaoRecruta = missao.id;
      return missao;
    }
    let usados = equip.trotesUsados || [];
    let livres = base.trotes.filter((tr) => !usados.includes(tr.id));
    if (!livres.length) {
      const ultimo = usados[usados.length - 1];
      usados = [];
      livres = base.trotes.filter((tr) => tr.id !== ultimo);
    }
    const trote = livres[Math.floor(Math.random() * livres.length)];
    equip.trotesUsados = [...usados, trote.id];
    equip.missaoRecruta = null;
    return trote;
  }

  // Situações em que tocar a sirene é o certo: cada item é uma função que devolve true
  // quando, agora, a sirene deve ser acionada; fora delas, qualquer toque é indevido:
  // insubordinação grave e fim de jogo.
  const SITUACOES_SIRENE = [
    // o recruta atendeu uma missão no estágio do rádio (e ainda não tocou a sirene por ela)
    (equip) => Missoes.patente() === 'recruta' && !!equip.missaoRecruta,
    // de soldado para cima: a ligação atendida foi uma missão (ou a sirene dela já foi
    // acionada e desligada: pode tocar de novo)
    (equip) => Missoes.patente() !== 'recruta' && !!(equip.missaoAtendida || equip.missaoAcionada),
  ];
  const sireneDevida = (equip) => SITUACOES_SIRENE.some((situacao) => situacao(equip));

  // de soldado para cima, com a sirene de uma missão tocando: a roupa de combate ao incêndio
  // está liberada (o sargento não dá bronca), o pessoal deseja boa sorte e a porta de vidro da
  // recepção leva à ocorrência
  const missaoLiberada = (equip) => Missoes.patente() !== 'recruta' && !!equip.missaoAcionada && Sirene.ligada();

  // o que o pessoal do quartel diz com a missão liberada (null: quem não tem fala para isso)
  function falaDaMissao(npc) {
    const patente = Missoes.patente();
    if (npc.recusaRecruta === 'sargento') return FALAS_MISSAO.depressa(patente);
    if (npc.recusaRecruta === 'plantonista' || npc.recebeFormulario) return FALAS_MISSAO.boaSorte(patente);
    return null;
  }

  // a porta de vidro da recepção: fora da missão liberada, o aviso de sempre; com ela, primeiro
  // a roupa, depois o terço (que salva o jogo antes da missão) e então a pergunta da partida
  let viagem = null; // a fase para onde o herói escolheu partir (main.js faz o fade e a troca)

  function saidaDoQuartel(equip, aviso) {
    if (ehCapitao()) {
      Escolha.abrir({
        pergunta: FALAS_CAPITAO.missa,
        opcoes: FALAS_CAPITAO.opcoes,
        aoEscolher(i) {
          if (i === 0) viagem = { igreja: true };
        },
      });
      return;
    }
    if (!missaoLiberada(equip)) {
      CaixaTexto.abrir(aviso);
      return;
    }
    if (!equip.fardado) {
      CaixaTexto.abrir(FALAS_MISSAO.vestir);
      return;
    }
    // sem o terço: a 1ª tentativa é a advertência, a 2ª pergunta se ele tem certeza (o jogo não
    // fica salvo) e, da 3ª em diante, ele pode partir assim mesmo (recomeça a cada missão)
    if (!equip.rezouMissao && (equip.saidasSemTerco || 0) < 2) {
      equip.saidasSemTerco = (equip.saidasSemTerco || 0) + 1;
      CaixaTexto.abrir(equip.saidasSemTerco === 1 ? FALAS_MISSAO.rezar : FALAS_MISSAO.semTerco);
      return;
    }
    const missao = equip.missaoAcionada;
    Escolha.abrir({
      pergunta: FALAS_MISSAO.ir(ENDERECOS_MISSAO[missao]),
      opcoes: FALAS_MISSAO.opcoes,
      aoEscolher(i) {
        if (i === 0) viagem = missao;
      },
    });
  }

  // a sirene acionada pela missão do recruta: o herói congela e, ESPERA_SIRENE s depois, vêm
  // as falas do sargento e o fade para a última parte do treinamento (irParaTreinoFogo)
  let sireneMissao = null; // segundos que faltam, ou null

  function vigiarSireneMissao(dt) {
    if (sireneMissao === null) return false;
    player.spraying = false;
    player.andando = false;
    jato.ativo = false;
    sireneMissao -= dt;
    if (sireneMissao > 0) return true;
    sireneMissao = null;
    CaixaTexto.abrir(LIGACOES_RECRUTA.aposSirene);
    aposTexto = irParaTreinoFogo;
    return true;
  }

  // toque indevido: a sirene chega a uivar, o superior dá a bronca e demite
  function sireneIndevida() {
    player.spraying = false;
    player.andando = false;
    jato.ativo = false;
    reabastecendo = false;
    esperaSoltarA = true;
    derrotado = true;
    Som.negado();
    CaixaTexto.abrir(FALAS_SIRENE.indevida(Missoes.patente()));
  }

  // botoeira da sirene: pergunta antes de acionar (ou de desligar, se já estiver tocando)
  function usarSirene(equip) {
    if (ehCapitao()) {
      CaixaTexto.abrir(FALAS_CAPITAO.deixeComigo);
      return;
    }
    const ligada = Sirene.ligada();
    Escolha.abrir({
      pergunta: ligada ? FALAS_SIRENE.desligar : FALAS_SIRENE.acionar,
      opcoes: FALAS_SIRENE.opcoes,
      aoEscolher(i) {
        if (i !== 0) return;
        if (ligada) {
          Sirene.desligar();
          return;
        }
        // a quest 3 do sargento: com o sistema de segurança em falha, ela nem toca (e não há demissão)
        if (quest3Falha(equip)) {
          CaixaTexto.abrir(FALAS_QUEST3.sirene);
          return;
        }
        const devida = sireneDevida(equip);
        Sirene.ligar();
        if (!devida) {
          sireneIndevida();
          return;
        }
        if (Missoes.patente() === 'recruta' && equip.missaoRecruta) {
          // a missão sai da espera da sirene e fica "em curso" (para a continuação)
          equip.missaoEmCurso = equip.missaoRecruta;
          equip.missaoRecruta = null;
          sireneMissao = LIGACOES_RECRUTA.ESPERA_SIRENE;
        }
        if (Missoes.patente() !== 'recruta' && equip.missaoAtendida) {
          // a sirene da missão: libera a roupa e a saída pela recepção (ver missaoLiberada)
          equip.missaoAcionada = equip.missaoAtendida;
          equip.saidasSemTerco = 0; // a cada missão, o aviso do terço recomeça do zero
          equip.missaoAtendida = null;
        }
      },
    });
  }

  // estante de primeiros socorros (biblioteca): escolhe o livro e lê, página por página
  function usarEstanteSocorros() {
    const f = FALAS_BIBLIOTECA.socorros;
    Escolha.abrir({
      pergunta: f.pergunta,
      opcoes: f.opcoes,
      vertical: true,
      aoEscolher(i) {
        if (i === 0) CaixaTexto.abrir(f.telefones);
        if (i === 1) CaixaTexto.abrir(f.dicas);
      },
    });
  }

  // estante dos santos (biblioteca): a lista vem de SANTOS; escolhido, lê o "Você sabia?"
  function usarEstanteSantos() {
    Escolha.abrir({
      pergunta: FALAS_BIBLIOTECA.santos.pergunta,
      opcoes: SANTOS.map((s) => s.nome),
      vertical: true,
      aoEscolher(i) {
        if (i !== null) CaixaTexto.abrir(SANTOS[i].voceSabia);
      },
    });
  }

  // cabide da recepção: o recruta veste a roupa de combate ao incêndio (ou, já vestido, tira)
  function usarCabideiro(equip) {
    // o Capitão não usa mais a roupa de combate: ela fica no cabide, e o "A" não faz nada
    if (ehCapitao()) return;
    const retirar = equip.fardado;
    Escolha.abrir({
      pergunta: retirar ? FALAS_CABIDE.retirar : FALAS_CABIDE.vestir,
      opcoes: FALAS_CABIDE.opcoes,
      aoEscolher(i) {
        if (i === 0) troca = { t: 0, equip, vestiu: false, retirar };
      },
    });
  }

  // Fardado no salão geral: o recruta, 1 segundo depois de entrar, leva a bronca e é
  // demitido; de soldado para cima, o superior avisa 1 s depois de entrar, de novo 15 s
  // depois e, na terceira vez (mais 15 s), demite. Armado ao entrar na sala (ver
  // entrouNaSala), então sair da sala zera o tempo e as chances; null: nada a vigiar.
  const FARDA_PRIMEIRO_AVISO = 1;
  const FARDA_INTERVALO = 15;
  let vigiaFarda = null; // { t, avisos }

  function vigiarFarda(dt, equip) {
    if (!vigiaFarda || derrotado || !equip.fardado) return false;
    // com a sirene de uma missão, a roupa está liberada: o prazo só corre se ela for desligada
    if (missaoLiberada(equip)) {
      vigiaFarda.t = 0;
      return false;
    }
    vigiaFarda.t += dt;
    const patente = Missoes.patente();
    const recruta = patente === 'recruta';
    const prazo = FARDA_PRIMEIRO_AVISO + vigiaFarda.avisos * FARDA_INTERVALO;
    if (vigiaFarda.t < prazo) return false;
    player.spraying = false;
    player.andando = false;
    jato.ativo = false;
    reabastecendo = false;
    esperaSoltarA = true;
    if (recruta) {
      vigiaFarda = null;
      derrotado = true;
      Som.negado();
      CaixaTexto.abrir(FALAS_FARDA_RECRUTA);
      return true;
    }
    const f = FALAS_FARDA_QUARTEL;
    const fala = f.diz(f.superior(patente), f.avisos[vigiaFarda.avisos](patente));
    vigiaFarda.avisos += 1;
    if (vigiaFarda.avisos >= f.avisos.length) {
      vigiaFarda = null;
      derrotado = true;
      Som.negado();
    }
    CaixaTexto.abrir(fala);
    return true;
  }

  // falar com o sargento (npc com "broncaFarda") enquanto a vigia corre, de soldado para
  // cima: ele só repete a última bronca (sem o "O sargento diz:"), acima de qualquer outra
  // conversa, até da convocação para a promoção. null: ele conversa normalmente
  function broncaDaFarda(npc, equip) {
    if (!npc.broncaFarda || !vigiaFarda || !equip.fardado || missaoLiberada(equip)) return null;
    const patente = Missoes.patente();
    if (patente === 'recruta') return null;
    const avisos = FALAS_FARDA_QUARTEL.avisos;
    return avisos[clamp(vigiaFarda.avisos - 1, 0, avisos.length - 1)](patente);
  }

  // ---------- quadro de energia ----------
  // Mapas com "circuitos" (nomes de chaves) dependem deles para ter luz: com qualquer um
  // desligado, a sala fica às escuras, como as de "escuro: true" (só a lanterna e as
  // "luzes" do mapa clareiam), e o cenário é repintado sem energia. Quem liga e desliga é
  // o padrão de luz: um ponto da parede com "circuitos: [{ nome, chave }]". Com um
  // circuito só, a pergunta já é ligar/desligar; com mais de um, antes se escolhe qual.
  // Circuitos desligados de fato. Nos mapas com "circuitoGeral" (o prédio da fase 2 - A), o
  // corte pedido ao serviço de energia (pelo rádio) vale mais que o padrão de luz: com ele, o
  // circuito geral está desligado mesmo que a chave do padrão esteja ligada.
  function desligadosEfetivos() {
    const cortada = energia && energia.estado === 'desligada' && mapa && mapa.circuitoGeral;
    return cortada ? { ...semEnergia, [mapa.circuitoGeral]: true } : semEnergia;
  }

  // a energia mudou por fora do padrão (o serviço de energia cortou ou religou): repinta a sala
  function repintarEnergia() {
    fundo = renderizarFundoDe(mapa, props);
    Lanterna.apontar(player.dir);
  }

  function semLuz(m) {
    const off = desligadosEfetivos();
    return (m.circuitos || []).some((c) => off[c]);
  }

  function escuro(m) {
    return !!m.escuro || semLuz(m);
  }

  // o que o mapa recebe para pintar o cenário (e escolher as luzes do escuro): se a sala
  // está sem luz, quais circuitos estão desligados de fato ({ chave: true }) e quais chaves
  // dos padrões estão na posição "desligada" (chaves; ex.: o padrão de 4 chaves da fase 7)
  function estadoDaEnergia(m) {
    return { semEnergia: semLuz(m), desligados: { ...desligadosEfetivos() }, chaves: { ...semEnergia } };
  }

  // claridades fixas da sala no escuro: uma lista ou, se dependem da energia (ex.: o visor
  // do elevador, que só apaga com a energia geral), uma função que a devolve
  function luzesDe(m) {
    let luzes = (typeof m.luzes === 'function' ? m.luzes(estadoDaEnergia(m)) : m.luzes) || [];
    // regra geral do jogo: as chamas acesas clareiam o escuro em volta delas, em qualquer sala
    // (um mapa só fica de fora com "fogoIlumina: false")
    if (m.fogoIlumina !== false) {
      luzes = luzes.concat(objetosDe(m).focos.filter((f) => !f.extinto).map((f) => ({
        x: f.x, y: f.yb - 4, rx: 26 * f.tamanho + 8, ry: 20 * f.tamanho + 6, forca: 1.1,
      })));
    }
    // a luz da cabine do elevador vaza pela porta, conforme ela abre
    const el = m.elevador;
    const abertura = el ? Elevador.retrato(el.atual, true).abertura : 0;
    // o invasor visto no escuro (invasao.visivel): uma claridade que anda com ele
    if (invasao && invasao.npc && invasao.visivel) {
      luzes = luzes.concat({ x: invasao.npc.x, y: invasao.npc.y - 12, rx: 26, ry: 28, forca: 1 });
    }
    if (abertura <= 0) return luzes;
    return luzes.concat({
      x: el.porta.x + el.porta.w / 2, y: el.porta.y + el.porta.h - 4, rx: 26, ry: 24, forca: 1.6 * abertura,
    });
  }

  // ---------- elevador ----------
  // Mapas com a porta do elevador trazem "elevador": { atual (o índice deste andar),
  // andares: [{ nome, mapa }], circuito (a chave de energia de que ele depende), porta (o
  // vão por onde se entra na cabine, sólido com a porta fechada) e desenhar(ctx, retrato) }.
  // A cabine (elevador.js) é uma só para o prédio todo e é sorteada num andar qualquer
  // cada vez que o herói entra no prédio. Um ponto da parede com a interação "elevador" é
  // a botoeira: "A" chama a cabine, que vem (1 segundo por andar) e abre a porta. Dentro
  // dela aparece o painel dos andares; escolhido um, a porta fecha, a cabine anda e a
  // cena muda para o hall de chegada, onde a porta abre de novo.
  function sortearElevador() {
    circuitoElevador = mapa.elevador.circuito;
    naCabine = false;
    Elevador.sortear(mapa.elevador.andares.length);
  }

  function temEnergiaElevador() {
    return !desligadosEfetivos()[circuitoElevador];
  }

  // ---------- mulher presa no elevador (fase 2 - A) ----------
  // Ela fica num andar sorteado de 1 a 8, dentro da cabine. Na botoeira, quem aperta "A" ouve
  // de onde ela está: um andar abaixo dela, "mais acima"; um andar acima, "mais abaixo"; no
  // andar dela, o pedido de socorro. Estourada a porta dali, ela sai e fica no meio do hall;
  // a cabine fica ali (não há poço), mas continua exigindo interdição.
  const MULHER_MEIO = { x: 128, y: 108 };
  const MULHER_VELOCIDADE = 40; // pixels por segundo, saindo do elevador

  function sortearMulher() {
    if (mulher || !mapa.elevador || !mapa.elevador.mulherPresa) return;
    const n = mapa.elevador.andares.length;
    mulher = { andar: 1 + Math.floor(Math.random() * (n - 1)), solta: false };
  }

  function mulherNoAndar(m) {
    return !!mulher && !!m.elevador && m.elevador.atual === mulher.andar;
  }

  // os NPCs do mapa e, se ela já saiu do elevador deste andar, a mulher no meio do hall
  // os candidatos da fila (falasDaFila): as frases embaralhadas, 2 para cada um; ele começa
  // por uma delas, sorteada, e depois alterna
  function sortearFalasDaFila(lista) {
    const fila = lista.filter((n) => n.falasDaFila);
    if (!fila.length) return;
    const frases = [...FALAS_RECRUTAMENTO.fila];
    for (let i = frases.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [frases[i], frases[j]] = [frases[j], frases[i]];
    }
    fila.forEach((n, i) => {
      n.falasProprias = frases.slice(i * 2, i * 2 + 2);
      n.proximaFala = Math.floor(Math.random() * n.falasProprias.length);
      n.fala = n.falasProprias[n.proximaFala];
    });
  }

  // fala a frase da vez e já deixa a outra para a próxima conversa
  function falarNaFila(npc) {
    CaixaTexto.abrir(npc.falasProprias[npc.proximaFala]);
    npc.proximaFala = (npc.proximaFala + 1) % npc.falasProprias.length;
    npc.fala = npc.falasProprias[npc.proximaFala];
  }

  function npcsDoMapa(m) {
    // (com os soldados da equipe de apoio que estiverem nesta sala: ver equipe-apoio.js)
    const daEquipe = m.apoio ? m.apoio.npcsEm(m.nome) : [];
    const lista = filtrarPeloTreino([...(m.npcs || []), ...daEquipe].map(criarNpc));
    sortearFalasDaFila(lista);
    arrumarFila(lista, filaAtendidos);
    lista.forEach((n) => { if (n.presa) ajustarPresa(m, n); });
    if (mulher && mulher.solta && mulherNoAndar(m)) {
      lista.push(criarNpc({ tipo: 'mulherPresa', ...MULHER_MEIO, fala: falaDaMulher() }));
    }
    return lista;
  }

  function falaDaBotoeira() {
    if (!mulher || mulher.solta) return FALAS_ELEVADOR.pane;
    const d = mapa.elevador.atual - mulher.andar;
    if (d === 0) return FALAS_FASE_2A.mulherAqui;
    if (d === -1) return FALAS_FASE_2A.mulherAcima;
    if (d === 1) return FALAS_FASE_2A.mulherAbaixo;
    return FALAS_ELEVADOR.pane;
  }

  function falaDaMulher() {
    return mulher && mulher.samu ? FALAS_FASE_2A.mulherAguarda : FALAS_FASE_2A.mulherMal;
  }

  // Salva a mulher, o rádio portátil pode chamar o SAMU estando no hall dela.
  // Atendido o chamado, ela passa a dizer que aguarda a ambulância.
  function sincronizarApoioSamu() {
    const aqui = !!mulher && mulher.solta && !mulher.samu && mulherNoAndar(mapa);
    if (!aqui) {
      Radio.tirarMotivo('samu');
      return;
    }
    Radio.darMotivo('samu', FALAS_FASE_2A.samu(mulher.andar), () => {
      mulher.samu = true;
      npcs.forEach((n) => { if (n.tipo === 'mulherPresa') n.fala = falaDaMulher(); });
    });
  }

  // Serviço oferecido pelo estado da fase (mapa.sorteio.apoioRadio: { id, fala, aoAtender }
  // ou null), ex.: a polícia, na fase 2 - B, para levar o ladrão. Vale em qualquer sala da
  // fase; atendido o chamado, as falas dos NPCs na tela são relidas (a fase avançou).
  let apoioDaFase = null; // o id do serviço liberado por aqui (para tirá-lo depois)
  function sincronizarApoioDaFase() {
    const a = mapa.sorteio ? mapa.sorteio.apoioRadio : null;
    if (apoioDaFase && (!a || a.id !== apoioDaFase)) Radio.tirarMotivo(apoioDaFase);
    apoioDaFase = a ? a.id : null;
    if (!a) return;
    Radio.darMotivo(a.id, a.fala, () => {
      if (a.aoAtender) a.aoAtender();
      relerFalas();
    });
  }

  // as falas que os dados do mapa calculam (getters) são lidas de novo nos NPCs da sala
  function relerFalas() {
    npcs.forEach((n) => {
      if (!n.fonte) return;
      ['fala', 'encerra'].forEach((campo) => {
        const d = Object.getOwnPropertyDescriptor(n.fonte, campo);
        if (d && d.get) n[campo] = n.fonte[campo];
      });
    });
  }

  // NPC com "encerra" (uma fala): falar com ele conclui a missão, com o "MISSÃO CONCLUÍDA"
  function encerrarCom(npc) {
    npc.parada = true;
    jato.ativo = false;
    reabastecendo = false;
    conclusao = { etapa: 'aviso', t: 0, fala: npc.encerra };
    Som.entrega();
  }

  // Encerramento: com a mulher salva e nenhum risco pendente (o elevador do térreo interditado
  // e nenhum poço ou cabine aberta sem fita), o porteiro fecha a missão se o prédio estiver
  // com toda a energia; senão, cobra que ela seja restabelecida.
  function missaoPodeEncerrar() {
    if (!mulher || !mulher.solta || !cerco || !cerco.feito) return false;
    return Object.keys(memoria).every((nome) => !perigoDe(MAPAS[nome]));
  }

  function predioSemEnergia() {
    return energia.estado === 'desligada' || Object.keys(semEnergia).some((c) => semEnergia[c]);
  }

  // a fala ordinária de um NPC: um texto, ou uma função da patente do herói (as do quartel)
  // (as do quartel recebem também se é a época das falas natalinas: ver Natal.falasNatalinas)
  const falaDoNpc = (npc) => (typeof npc.fala === 'function'
    ? npc.fala(Missoes.patente(), Natal.falasNatalinas()) : npc.fala);

  function falarComPorteiro(npc) {
    if (!missaoPodeEncerrar()) {
      CaixaTexto.abrir(npc.fala);
      return;
    }
    if (predioSemEnergia()) {
      CaixaTexto.abrir(FALAS_FASE_2A.energiaPrecisa);
      return;
    }
    npc.parada = true;
    jato.ativo = false;
    reabastecendo = false;
    conclusao = { etapa: 'aviso', t: 0, fala: FALAS_FASE_2A.parabens };
    Som.entrega();
  }

  // um NPC que aparece no meio da cena (ex.: o trabalhador que sai da caixa, na fase 6)
  function adicionarNpc(dados) {
    const npc = criarNpc(dados);
    npcs.push(npc);
    // quem surge em cima do herói não vira obstáculo (senão ele fica grudado, sem conseguir sair)
    const corpo = { x: player.x, y: player.y, w: player.w, h: player.h };
    if (npc.solido && !rectsIntersect(corpo, npc.solido)) solidosFixos.push(npc.solido);
    return npc;
  }

  // a porta dela foi estourada: ela sai da cabine e anda até o meio do hall
  function liberarMulher(cx, y) {
    mulher.solta = true;
    const npc = criarNpc({ tipo: 'mulherPresa', x: cx, y: y + 4, fala: falaDaMulher() });
    npc.rota = [{ ...MULHER_MEIO }];
    npcs.push(npc);
    solidosFixos.push(npc.solido);
    CaixaTexto.abrir(FALAS_FASE_2A.mulherGrata);
  }

  function andarNpcs(dt) {
    npcs.forEach((n) => {
      if (!n.rota || !n.rota.length) return;
      const a = n.rota[0];
      const dx = a.x - n.x;
      const dy = a.y - n.y;
      const dist = Math.hypot(dx, dy);
      const passo = MULHER_VELOCIDADE * dt;
      if (Math.abs(dx) >= Math.abs(dy)) n.andar = dx < 0 ? 'left' : 'right';
      else n.andar = dy < 0 ? 'up' : 'down';
      if (dist <= passo) {
        n.x = a.x;
        n.y = a.y;
        n.rota.shift();
        if (!n.rota.length) n.andar = null;
      } else {
        n.x += (dx / dist) * passo;
        n.y += (dy / dist) * passo;
      }
      n.sortY = n.y;
      n.solido.x = n.x + n.def.solido.ox;
      n.solido.y = n.y + n.def.solido.oy;
      n.areaFala.x = n.x + n.def.areaFala.ox;
      n.areaFala.y = n.y + n.def.areaFala.oy;
    });
  }

  function chamarElevador() {
    if (mapa.elevador.quebrado) {
      CaixaTexto.abrir(falaDaBotoeira());
      return;
    }
    if (!temEnergiaElevador()) {
      CaixaTexto.abrir(FALAS_ELEVADOR.semEnergia);
      return;
    }
    Som.botaoAlarme();
    Elevador.chamar(mapa.elevador.atual);
  }

  // o herói está dentro da cabine, com a porta aberta neste andar
  function dentroDoElevador() {
    const el = mapa.elevador;
    return !!el && Elevador.abertoEm(el.atual) && player.y + player.h <= el.porta.y + el.porta.h;
  }

  function abrirPainelElevador() {
    const el = mapa.elevador;
    player.andando = false;
    player.spraying = false;
    esperaSoltarA = true;
    if (el.quebrado || !temEnergiaElevador()) {
      CaixaTexto.abrir(el.quebrado ? FALAS_ELEVADOR.pane : FALAS_ELEVADOR.semEnergia);
      return;
    }
    Escolha.abrir({
      pergunta: FALAS_ELEVADOR.pergunta,
      opcoes: el.andares.map((a) => a.nome),
      vertical: true,
      cursor: el.atual,
      aoEscolher(i) {
        if (i !== null) Elevador.partir(i);
      },
    });
  }

  // a cabine anda mesmo com o herói longe da porta; chegando com ele dentro, a tela
  // escurece e volta já no hall de chegada (no mesmo lugar da cabine, de frente para a saída)
  function atualizarElevador(dt) {
    const el = mapa.elevador;
    const corpo = { x: player.x, y: player.y, w: player.w, h: player.h };
    const evento = Elevador.atualizar(dt, {
      andar: el ? el.atual : null,
      energia: temEnergiaElevador() && !(el && el.quebrado),
      naPorta: !!el && rectsIntersect(corpo, el.porta),
    });
    // em situação de incêndio (fase 2 - F), usar o elevador é fim de jogo: a mensagem aparece
    // quando a porta fecha com o herói dentro
    if (evento === 'fechou' && el && el.proibido && !derrotado) {
      derrotado = true;
      Som.negado();
      CaixaTexto.abrir(el.proibido);
    }
    if (evento === 'trocar') {
      passagem = {
        t: 0,
        destino: { mapa: el.andares[Elevador.andar()].mapa, x: player.x, y: player.y, dir: 'down' },
        trocou: false,
      };
    }
  }

  // com a porta fechada (ou a cabine em outro andar), o vão é parede
  function solidosElevador() {
    const el = mapa.elevador;
    if (!el) return [];
    // com a porta de aço arrancada a machadadas, o vão fica livre
    const ep = portaDoElevador();
    if (ep && ep.quebrada) return [];
    return Elevador.abertoEm(el.atual) ? [] : [el.porta];
  }

  // a porta e o visor, por cima de quem está dentro da cabine e por baixo de quem está fora
  function camadasElevador(ctx, m) {
    const el = m.elevador;
    if (!el) return [];
    const ep = (el.arrombavel && objetosDe(m).elevadorPorta) || null;
    const energiaVisor = !desligadosEfetivos()[el.circuito] && !el.quebrado;
    const camadas = [{
      y: el.porta.y + el.porta.h + 0.5,
      draw: () => el.desenhar(ctx, {
        ...Elevador.retrato(el.atual, energiaVisor),
        estrago: ep ? (ep.quebrada ? ELEVADOR_GOLPES : ep.golpes) : 0,
        tremor: ep ? ep.tremor : 0,
      }),
    }];
    // arrancada a porta, o poço escuro fica por baixo de quem entra no vão
    if (ep && ep.quebrada && el.poco && !mulherNoAndar(m)) camadas.push({ y: el.porta.y - 1, draw: () => el.desenharPoco(ctx) });
    return camadas;
  }

  function mexerNoCircuito(circuito) {
    // o corte pelo serviço de energia manda mais que o padrão: a chave não tem efeito
    if (energia.estado === 'desligada' && mapa.circuitoGeral === circuito.chave) {
      CaixaTexto.abrir(FALAS_QUADRO_ENERGIA.cortadaPelaRede);
      return;
    }
    const ligado = !semEnergia[circuito.chave];
    Escolha.abrir({
      pergunta: `${circuito.nome}:`,
      opcoes: FALAS_QUADRO_ENERGIA.opcoes,
      cursor: ligado ? 1 : 0, // a seta já vem na opção que muda alguma coisa
      aoEscolher(i) {
        if (i === null || (i === 0) === ligado) return;
        if (i === 0) delete semEnergia[circuito.chave];
        else semEnergia[circuito.chave] = true;
        Som.botaoAlarme();
        fundo = renderizarFundoDe(mapa, props);
        Lanterna.apontar(player.dir);
      },
    });
  }

  function usarQuadroEnergia(equip, ponto) {
    if (ponto.circuitos.length === 1) {
      mexerNoCircuito(ponto.circuitos[0]);
      return;
    }
    Escolha.abrir({
      pergunta: FALAS_QUADRO_ENERGIA.pergunta,
      opcoes: ponto.circuitos.map((c) => c.nome),
      vertical: true,
      aoEscolher(i) {
        if (i !== null) mexerNoCircuito(ponto.circuitos[i]);
      },
    });
  }

  const INTERACOES = {
    quadroEnergia: usarQuadroEnergia,
    elevador: chamarElevador,
    cabideiro: usarCabideiro,
    centralRadio: usarCentralRadio,
    computadorSargento: usarComputadorSargento,
    machadoMagico: (equip) => MachadoMagico.pegar(equip),
    gavetaSargento: usarGavetaSargento,
    sirene: usarSirene,
    estanteSocorros: usarEstanteSocorros,
    estanteSantos: usarEstanteSantos,
    mesaEstudo: usarMesaEstudo,
    // um ponto da parede que o próprio mapa sabe usar (ex.: os interruptores da fase 5)
    // o ponto decide o que fazer; recebe o equipamento e o que pode pedir à cena: o que abre
    // quando a caixa de texto fechar e a partida para refazer uma fase (a medalha de São
    // Floriano, no escritório do sargento)
    doMapa: (equip, ponto) => ponto.usar(equip, {
      depoisDoTexto: (fn) => { aposTexto = fn; },
      partir: (mapaNome) => { viagem = { refazer: mapaNome }; },
    }),
    // as latas de produto inflamável (fase 6): de frente para uma, o "A" dá o aviso de perigo
    // (ou a retira, se ela for "retiravel")
    lataInflamavel: (equip, ponto, prop) => (prop.def.retiravel ? retirarProp(prop) : CaixaTexto.abrir(prop.def.fala)),
  };

  // ---------- objetos que dá para retirar ----------
  // Objetos com "retiravel" (ex.: as latas de produto inflamável da fase 6) saem do lugar com o
  // "A": somem numa nuvenzinha de poeira e ficam fora da sala nas visitas seguintes. A fala do
  // objeto (def.falaRetirar) aparece só na primeira vez que se retira um daquele tipo na fase.
  let retiradosNaFase = new Set();

  function propsDe(m) {
    const fora = objetosDe(m).retirados;
    // no quartel enfeitado, a árvore e o presépio de Natal (data/natal-quartel.js)
    return [...m.props, ...Natal.propsDaSala(m.nome)].map((p, i) => ({ ...criarProp(p), indice: i })).filter((p) => !fora.has(p.indice));
  }

  function retirarProp(prop) {
    if (!prop || !prop.def.retiravel) return;
    objetosDe(mapa).retirados.add(prop.indice);
    props = props.filter((p) => p !== prop);
    solidosFixos = solidosFixos.filter((s) => s !== prop.solido);
    fundo = renderizarFundoDe(mapa, props);
    for (let i = 0; i < 14; i++) {
      emit(particulas, {
        x: prop.ponto.x + rand(-6, 6),
        y: prop.ponto.y - rand(0, 10),
        vx: rand(-20, 20),
        vy: rand(-26, -6),
        drag: 2,
        life: rand(0.3, 0.6),
        size: 2,
        colors: ['#b8b0a4', '#8c8478', '#d8d0c4'],
      });
    }
    Som.machadoAcerto();
    if (!retiradosNaFase.has(prop.tipo) && prop.def.falaRetirar) CaixaTexto.abrir(prop.def.falaRetirar);
    retiradosNaFase.add(prop.tipo);
  }

  // ---------- fila do plantão (salão geral do quartel) ----------
  // Os candidatos (recrutaFila, com "ordem") esperam na mesa do plantão. Com o formulário
  // em mãos, a cada 15 segundos na sala o da frente é atendido: ele vai para a fila dos
  // atendidos, do lado direito da sala, e os outros andam um lugar. Atendidos os três, o
  // plantonista chama: "Próximo!". Quantos já foram atendidos fica em equip.filaAtendidos
  // (e no jogo salvo); a espera recomeça do zero a cada entrada na sala.
  // Andando, o candidato não é obstáculo (passa pelo herói); ao parar, só volta a ser
  // quando o herói não estiver em cima do lugar dele (senão o herói ficaria preso).
  const LUGARES_FILA = [
    { x: 50, y: 144, olhar: 'up' }, // de frente para o plantonista
    { x: 70, y: 144, olhar: 'left' },
    { x: 90, y: 144, olhar: 'left' },
  ];
  const LUGARES_ATENDIDOS = [
    { x: 190, y: 160, olhar: 'left' },
    { x: 208, y: 160, olhar: 'left' },
    { x: 226, y: 160, olhar: 'left' },
  ];
  const CORREDOR_FILA = 160; // a altura por onde o atendido anda até o lado direito
  const ESPERA_FILA = 15;
  let filaAtendidos = 0; // o último valor visto em equip.filaAtendidos
  let filaAnda = null; // { t, saindo, outros } enquanto a fila espera/anda nesta sala
  let solidosPendentes = []; // candidatos que pararam em cima do herói: viram obstáculo quando ele sair

  const candidatos = () => npcs.filter((n) => n.ordem !== undefined).sort((a, b) => a.ordem - b.ordem);

  function posicionarNpc(n, x, y) {
    n.x = x;
    n.y = y;
    n.sortY = y;
    n.solido.x = x + n.def.solido.ox;
    n.solido.y = y + n.def.solido.oy;
    n.areaFala.x = x + n.def.areaFala.ox;
    n.areaFala.y = y + n.def.areaFala.oy;
  }

  // cada candidato no seu lugar, conforme quantos já foram atendidos
  function arrumarFila(lista, atendidos) {
    lista.filter((n) => n.ordem !== undefined).forEach((n) => {
      const lugar = n.ordem < atendidos ? LUGARES_ATENDIDOS[n.ordem] : LUGARES_FILA[n.ordem - atendidos];
      n.rota = null;
      n.andar = null;
      n.olhar = lugar.olhar;
      posicionarNpc(n, lugar.x, lugar.y);
    });
  }

  function tirarSolido(n) {
    solidosFixos = solidosFixos.filter((s) => s !== n.solido);
    solidosPendentes = solidosPendentes.filter((p) => p !== n);
  }

  function devolverSolidos() {
    const corpo = { x: player.x, y: player.y, w: player.w, h: player.h };
    solidosPendentes = solidosPendentes.filter((n) => {
      if (rectsIntersect(corpo, n.solido)) return true;
      if (!solidosFixos.includes(n.solido)) solidosFixos.push(n.solido);
      return false;
    });
  }

  // a fila só anda para o recruta que já tem o formulário e ainda não foi chamado
  const filaAtiva = (equip) => Missoes.patente() === 'recruta' && equip.formulario && equip.filaAtendidos < 3;

  function atualizarFila(dt, equip) {
    devolverSolidos();
    if (equip.filaAtendidos !== filaAtendidos) {
      filaAtendidos = equip.filaAtendidos;
      arrumarFila(npcs, filaAtendidos);
      filaAnda = null;
    }
    const lista = candidatos();
    if (!lista.length || !filaAtiva(equip)) return;
    if (!filaAnda) filaAnda = { t: 0, saindo: null, outros: null };
    const f = filaAnda;

    if (!f.saindo) {
      f.t += dt;
      if (f.t < ESPERA_FILA) return;
      // o da frente foi atendido: desce até o corredor e vai para a fila dos atendidos
      const n = lista[equip.filaAtendidos];
      const alvo = LUGARES_ATENDIDOS[equip.filaAtendidos];
      tirarSolido(n);
      n.rota = [{ x: n.x, y: CORREDOR_FILA }, { x: alvo.x, y: alvo.y }];
      n.olhar = alvo.olhar;
      f.saindo = n;
      return;
    }

    // assim que ele sai da frente da mesa, os outros andam um lugar
    if (!f.outros && f.saindo.rota && f.saindo.rota.length <= 1) {
      f.outros = lista.slice(equip.filaAtendidos + 1);
      f.outros.forEach((n, i) => {
        const lugar = LUGARES_FILA[i];
        tirarSolido(n);
        n.rota = [{ x: lugar.x, y: lugar.y }];
        n.olhar = lugar.olhar;
      });
    }

    const andando = [f.saindo, ...(f.outros || [])].some((n) => n.rota && n.rota.length);
    if (!f.outros || andando) return;
    // todos parados: voltam a ser obstáculo (quando o herói não estiver em cima)
    solidosPendentes.push(f.saindo, ...f.outros);
    devolverSolidos();
    equip.filaAtendidos += 1;
    filaAtendidos = equip.filaAtendidos;
    filaAnda = { t: 0, saindo: null, outros: null };
    if (equip.filaAtendidos >= 3) {
      // a vez agora é dele: a conta da insubordinação recomeça (na prática, só o sargento conta)
      insubordinacao = 0;
      player.spraying = false;
      player.andando = false;
      CaixaTexto.abrir(FALAS_RECRUTAMENTO.proximo);
    }
  }

  // ---------- chamada para o treinamento ----------
  // Aprovado na entrevista (equip.treino = 'aguardando'), depois de 10 segundos no salão o
  // sargento chama os recrutas. Ele sobe pela porta de cima, para o vestiário, e os três
  // recrutas atendidos vão atrás, um de cada vez ('marcha'). Lá em cima (os npcs com
  // "soNoTreino"), eles ficam em fila na horizontal, de frente para o sargento ('formados').
  // A marcha tem horário: cada um que sai pela porta do salão marca a hora (relogioMarcha) e,
  // um instante depois, entra pela porta de baixo do vestiário e anda até o seu lugar. Assim,
  // o herói que sobe logo atrás vê os que ainda estão chegando, e não a forma já pronta. Se ele
  // sair do salão no meio da marcha, os que faltavam saem dali em diante, um a cada 1,6 s.
  // Todos no lugar (ou passado o tempo de chegar, com o herói em outra sala): 'formados'.
  const ESPERA_CHAMADA = 10;
  const PORTA_MARCHA = { x: 112, yFora: 30 }; // o meio da porta de cima do salão e onde o npc some
  const INTERVALO_MARCHA = 0.8; // entre um recruta e o próximo
  const TRANSITO_MARCHA = 0.6; // da porta do salão até surgir na porta do vestiário
  const ENTRADA_VESTIARIO = { x: 112, y: 194 }; // logo abaixo da porta de baixo do vestiário
  const CORREDOR_VESTIARIO = 166; // a altura por onde eles andam até ficar embaixo do lugar
  const INTERVALO_ATRASADOS = 1.6; // entre os que ainda não tinham saído quando o herói saiu
  const FOLGA_CHEGADA = 8; // o tempo de andar da porta até o lugar, com sobra
  let treinoEstado = null; // o último valor visto em equip.treino
  let patioEstado = null; // o último valor visto em equip.etapaPatio
  let parte1 = false; // o último valor visto em equip.treinoParte1 (a parte 1 do treinamento encerrada)
  let esperaChamada = 0;
  let marcha = null; // { t, fila: os que ainda vão sair, andando: quem está a caminho da porta }
  let relogioMarcha = 0;
  let horarioMarcha = null; // [sargento, recruta 1, 2, 3]: quando cada um saiu do salão (ou null)
  let chegadas = null; // { mapa, npcs }: a formação da sala atual que ainda vai entrar por baixo

  // a vez de cada um na marcha: o sargento é o 0; os candidatos, pela ordem da fila
  const vezNaMarcha = (n) => (n.ordemMarcha !== undefined ? n.ordemMarcha
    : n.recusaRecruta === 'sargento' ? 0 : n.ordem + 1);

  const emTreino = () => treinoEstado === 'marcha' || treinoEstado === 'formados';

  // antes da chamada, o recruta não passa da porta de cima (vestiário) nem da saída leste
  // (biblioteca) do salão: os sólidos e os avisos com "bloqueioTreino"
  const salasBloqueadas = () => Missoes.patente() === 'recruta' && !emTreino();

  // quem fica em cada sala conforme a chamada: no salão, o sargento e os candidatos somem
  // depois dela; no vestiário, a formação só aparece pronta depois da marcha (durante ela,
  // cada um entra andando: ver atualizarChegadas)
  function filtrarPeloTreino(todos) {
    const lista = todos.filter((n) => !n.soCapitao || ehCapitao());
    // de soldado para cima, nada do treinamento do recruta: nem a forma, nem o sargento do pátio,
    // nem a fila dos candidatos no salão (os recrutas com "ordem")
    if (Missoes.patente() !== 'recruta') return lista.filter((n) => !n.soNoTreino && !n.soNoPatio && n.ordem === undefined);
    return lista.filter((n) => {
      // com a parte 1 do treinamento encerrada, os outros recrutas não aparecem mais (nem a
      // fila do plantão nem a forma do vestiário) e o sargento volta ao lugar dele no salão
      if (parte1) return !n.soNoTreino && !n.soNoPatio && n.ordem === undefined;
      // no pátio, o sargento do treinamento; ele sai do vestiário e, com o herói indo para o
      // pátio, os recrutas da forma somem do quartel
      if (n.soNoPatio) return !!patioEstado;
      if (n.soNoTreino && n.tipo === 'sargento' && patioEstado) return false;
      if (n.soNoTreino) return treinoEstado === 'formados' && !patioEstado;
      const saiNaChamada = n.ordem !== undefined || n.recusaRecruta === 'sargento';
      return !(saiNaChamada && emTreino());
    });
  }

  // a rota de quem vai para o vestiário: até a altura da porta, até o meio dela e porta afora
  function rotaAtePorta(n) {
    const meio = Math.min(n.y, 124);
    return [{ x: n.x, y: meio }, { x: PORTA_MARCHA.x, y: meio }, { x: PORTA_MARCHA.x, y: PORTA_MARCHA.yFora }];
  }

  function iniciarMarcha(equip) {
    equip.treino = 'marcha';
    treinoEstado = 'marcha';
    solidosFixos = solidosFixos.filter((s) => !s.bloqueioTreino);
    const sargento = npcs.find((n) => n.recusaRecruta === 'sargento');
    marcha = { t: 0, fila: candidatos(), andando: [] };
    relogioMarcha = 0;
    horarioMarcha = [null, null, null, null];
    if (sargento) {
      tirarSolido(sargento);
      sargento.rota = rotaAtePorta(sargento);
      marcha.andando.push(sargento);
    }
  }

  // o formulário no alto da tela: do fim do preenchimento até a entrega ao plantonista. Ele
  // surge piscando (pelo relógio de verdade: ele aparece com a fala de boas-vindas aberta,
  // quando o jogo está parado)
  let tinhaFormulario = false;
  let surgiuFormulario = 0;
  const levaFormulario = (equip) => Missoes.patente() === 'recruta' && equip.formulario && !equip.formularioEntregue;

  function desenharFormularioNoHud(ctx, equip) {
    const tem = levaFormulario(equip);
    if (tem && !tinhaFormulario) surgiuFormulario = performance.now();
    tinhaFormulario = tem;
    if (tem) desenharFormularioHud(ctx, 0.6 - (performance.now() - surgiuFormulario) / 1000);
  }

  // depois da chamada, o recruta tem 60 s (de jogo) para chegar ao vestiário; passou disso,
  // insubordinação grave e fim de jogo. Um jogo carregado nesse meio-tempo dá 60 s de novo.
  const PRAZO_MARCHA = 60;
  let prazoMarcha = null;

  function vigiarPrazoMarcha(dt, equip) {
    if (!emTreino() || equip.naForma) {
      prazoMarcha = null;
      return false;
    }
    if (mapa === QUARTEL_VESTIARIO) {
      equip.naForma = true;
      prazoMarcha = null;
      return false;
    }
    if (prazoMarcha === null) prazoMarcha = PRAZO_MARCHA;
    prazoMarcha -= dt;
    if (prazoMarcha > 0) return false;
    prazoMarcha = null;
    derrotado = true;
    player.spraying = false;
    player.andando = false;
    Som.negado();
    CaixaTexto.abrir(FALAS_RECRUTAMENTO.demorouMarcha);
    return true;
  }

  // em forma: com todos no lugar no vestiário (o fim da marcha), o sargento manda entrar em forma; a
  // partir do fim da fala, 5 s (de jogo) para estar dentro da área da forma (mapa.areaForma).
  // Dentro, o treinamento começa ('concluida'); fora (ou fora do vestiário), demissão.
  // Um jogo carregado nesse meio-tempo repete a ordem ao entrar no vestiário.
  const PRAZO_FORMA = 5;
  let prazoForma = null;

  function heroiEmForma() {
    const area = mapa.areaForma;
    if (!area) return false;
    return pointInRect(player.x + player.w / 2, player.y + player.h / 2, area);
  }

  function vigiarForma(dt, equip) {
    // a ordem só vem com todos já no lugar (o fim da marcha)
    if (treinoEstado !== 'formados' || equip.formacao === 'concluida') {
      prazoForma = null;
      return false;
    }
    if (prazoForma === null) {
      if (!mapa.areaForma) return false;
      prazoForma = PRAZO_FORMA;
      player.spraying = false;
      player.andando = false;
      CaixaTexto.abrir(FALAS_RECRUTAMENTO.emForma);
      return true;
    }
    prazoForma -= dt;
    if (prazoForma > 0) return false;
    prazoForma = null;
    player.spraying = false;
    player.andando = false;
    if (heroiEmForma()) {
      equip.formacao = 'concluida';
      Som.conquista();
      CaixaTexto.abrir(FALAS_RECRUTAMENTO.inicioTreino);
    } else {
      derrotado = true;
      Som.negado();
      CaixaTexto.abrir(FALAS_RECRUTAMENTO.semForma);
    }
    return true;
  }

  // o começo do treinamento (em forma no vestiário): o sargento fala da oração e entrega o
  // terço (equip.oracao 'recebeu'); rezar (que salva o jogo) marca 'rezou' (ver main.js) e,
  // 2 s (de jogo) depois, vem o protocolo ('concluida'). Como 'rezou' fica salvo, um jogo
  // carregado dali abre o protocolo 2 s depois de carregar.
  const ESPERA_PROTOCOLO = 2;
  let esperaProtocolo = null;

  // o recruta em forma no vestiário, no treinamento: não sai do quadrado da forma (mapa.areaForma)
  function presoNaForma(equip) {
    return mapa === QUARTEL_VESTIARIO && !!mapa.areaForma && equip.formacao === 'concluida'
      && !equip.etapaPatio && Missoes.patente() === 'recruta';
  }

  function vigiarOracao(dt, equip) {
    if (!presoNaForma(equip)) {
      esperaProtocolo = null;
      return false;
    }
    if (!equip.oracao) {
      player.spraying = false;
      player.andando = false;
      CaixaTexto.abrir(FALAS_RECRUTAMENTO.oracao);
      aposTexto = (e) => {
        e.terco = true;
        e.oracao = 'recebeu';
        Som.item();
        CaixaTexto.abrir(FALAS_RECRUTAMENTO.recebeuTerco);
      };
      return true;
    }
    if (equip.oracao !== 'rezou') return false;
    if (esperaProtocolo === null) esperaProtocolo = ESPERA_PROTOCOLO;
    esperaProtocolo -= dt;
    if (esperaProtocolo > 0) return false;
    esperaProtocolo = null;
    equip.oracao = 'concluida';
    player.spraying = false;
    player.andando = false;
    CaixaTexto.abrir(FALAS_RECRUTAMENTO.protocolo);
    return true;
  }

  // depois do protocolo, o sargento apresenta o quartel e pergunta se há dúvidas:
  // "Não, senhor!" segue; "Onde fica o norte?" tem a explicação dos pontos cardeais e segue;
  // o celular tem a resposta e fica guardado em equip.celular (para uma sequência futura).
  // equip.apresentacao 'concluida' marca o fim (o que vem depois ainda será definido).
  function perguntarDuvidas(equip) {
    const f = FALAS_RECRUTAMENTO;
    Escolha.abrir({
      pergunta: f.perguntas.pergunta,
      opcoes: f.perguntas.opcoes,
      vertical: true,
      obrigatoria: true,
      aoEscolher(i) {
        equip.apresentacao = 'concluida';
        if (i === 1) CaixaTexto.abrir(f.ondeNorte);
        if (i === 2) {
          equip.celular = true;
          CaixaTexto.abrir(f.celular);
        }
      },
    });
  }

  // depois da apresentação, 1 s (de jogo) até o sargento perguntar "Alguma pergunta?"
  const ESPERA_PERGUNTAS = 1;
  let esperaPerguntas = null;

  function vigiarApresentacao(dt, equip) {
    if (!presoNaForma(equip) || equip.oracao !== 'concluida' || equip.apresentacao) {
      esperaPerguntas = null;
      return false;
    }
    if (esperaPerguntas !== null) {
      esperaPerguntas -= dt;
      if (esperaPerguntas > 0) return false;
      esperaPerguntas = null;
      player.spraying = false;
      player.andando = false;
      perguntarDuvidas(equip);
      return true;
    }
    player.spraying = false;
    player.andando = false;
    CaixaTexto.abrir(FALAS_RECRUTAMENTO.apresentacao);
    aposTexto = () => { esperaPerguntas = ESPERA_PERGUNTAS; };
    return true;
  }

  // ---------- pátio do treinamento ----------
  // 0,5 s depois das perguntas, o sargento chama para o pátio e, num fade lento, o herói
  // aparece lá com ele (equip.etapaPatio 'chegou'; os recrutas ficam no vestiário). No pátio,
  // sair pela porta é demissão. Falando com o sargento: o procedimento de início de missão e a
  // fita de isolamento ('fita'); com os cones em volta da bandeja de queima todos isolados,
  // "Muito bem, recruta!" ('isolou'). O que vem depois ainda será definido.
  const ESPERA_CHAMADA_PATIO = 0.5;
  let esperaPatio = null;
  const CHEGADA_PATIO = { mapa: 'quartel-treinamento', x: 120, y: 146, dir: 'up' };

  function vigiarChamadaPatio(dt, equip) {
    if (!presoNaForma(equip) || equip.apresentacao !== 'concluida') {
      esperaPatio = null;
      return false;
    }
    if (esperaPatio === null) esperaPatio = ESPERA_CHAMADA_PATIO;
    esperaPatio -= dt;
    if (esperaPatio > 0) return false;
    esperaPatio = null;
    player.spraying = false;
    player.andando = false;
    CaixaTexto.abrir(FALAS_RECRUTAMENTO.chamadaPatio);
    aposTexto = (e) => {
      e.etapaPatio = 'chegou';
      patioEstado = 'chegou';
      passagem = { t: 0, destino: CHEGADA_PATIO, trocou: false, tempos: PASSAGEM_LENTA };
    };
    return true;
  }

  // no pátio (ou na simulação montada nele), durante o treinamento do recruta
  // (e no treinamento de combate a incêndio, a última parte, até concluí-lo)
  const presoNoPatio = (equip) => Missoes.patente() === 'recruta' && (
    ((mapa === QUARTEL_TREINAMENTO || mapa === QUARTEL_SIMULACAO) && !!equip.etapaPatio && !equip.treinoParte1)
    || (mapa === QUARTEL_TREINO_FOGO && !!equip.treinoFinal && equip.treinoFinal !== 'concluido'));

  // quem perguntou do celular primeiro leva a pedra CELULAR até o X (engine/systems/pedra-celular.js)
  const celularPendente = (equip) => equip.celular && equip.celularPedra !== 'guardado';

  // a pedra no pátio (null fora dele, ou para quem não perguntou do celular): { x, y, carregada }.
  // Ela volta ao começo a cada entrada no pátio, a não ser que já esteja guardada no X.
  let pedra = null;

  function atualizarPedra(equip) {
    if (!presoNoPatio(equip) || mapa !== QUARTEL_TREINAMENTO || !equip.celular) {
      pedra = null;
      player.carga = 1;
      return;
    }
    if (!pedra) {
      const lugar = equip.celularPedra === 'guardado' ? PEDRA_CELULAR.alvo : PEDRA_CELULAR.inicio;
      pedra = { x: lugar.x, y: lugar.y, carregada: false };
    }
    player.carga = pedra.carregada ? PEDRA_VELOCIDADE : 1;
  }

  // "A" ou "B" com a pedra: erguer (de frente para ela) ou pôr no chão à frente. Devolve true
  // se o botão foi usado com a pedra.
  function mexerNaPedra(equip) {
    if (!pedra || equip.celularPedra === 'guardado') return false;
    if (pedra.carregada) {
      let p = pontoDeSoltar(player);
      const alvo = PEDRA_CELULAR.alvo;
      const noX = Math.hypot(p.x - alvo.x, p.y - alvo.y) <= PEDRA_CELULAR.ACERTO;
      if (noX) p = { x: alvo.x, y: alvo.y };
      const base = solidoPedra(p);
      const corpo = { x: player.x, y: player.y, w: player.w, h: player.h };
      const fora = base.x < 0 || base.y < 0 || base.x + base.w > WORLD_W || base.y + base.h > WORLD_H;
      if (fora || rectsIntersect(base, corpo) || solidosFixos.some((s) => rectsIntersect(base, s))) {
        Som.negado();
        return true;
      }
      pedra.x = p.x;
      pedra.y = p.y;
      pedra.carregada = false;
      player.carga = 1;
      Som.tom({ freq: 120, freqFinal: 50, dur: 0.18, tipo: 'triangle', volume: 0.22 });
      if (noX) {
        equip.celularPedra = 'guardado';
        Som.entrega();
      }
      return true;
    }
    if (!pedraEmFrente(pedra, player)) return false;
    if (equip.celularPedra !== 'pedido') {
      CaixaTexto.abrir(FALAS_RECRUTAMENTO.pedraParada);
      return true;
    }
    pedra.carregada = true;
    player.carga = PEDRA_VELOCIDADE;
    Som.tom({ freq: 90, freqFinal: 180, dur: 0.2, tipo: 'triangle', volume: 0.2 });
    return true;
  }

  // ---------- Quest 1: as caixas de treinamento ----------
  // Concluída a 3ª missão de soldado, a central de rádio fica bloqueada ("Ei, Soldado!
  // Apresente-se aqui!") e o sargento do salão manda levar as 3 caixas do escritório para a
  // área de treinamento (engine/systems/caixas-treinamento.js). Estado no equipamento (vai no
  // jogo salvo): quest1 null -> 'caixas' (as caixas apareceram) -> 'concluida' (as 3 no
  // treinamento: o "MISSÃO CONCLUÍDA") -> 'encerrada' (saiu do treinamento: as caixas somem e
  // o rádio volta ao normal); quest1Caixas: onde está cada caixa.
  const quest1Pendente = (equip) => Missoes.patente() === 'soldado' && Missoes.feitas().length >= 3
    && equip.quest1 !== 'encerrada';

  // as caixas que estão no chão desta sala
  const caixasTreinoAqui = (equip) => (equip.quest1 === 'caixas' || equip.quest1 === 'concluida')
    && equip.quest1Caixas ? equip.quest1Caixas.filter((c) => c.mapa === mapa.nome) : [];
  const caixaTreinoNosBracos = (equip) => equip.quest1 === 'caixas' && !!equip.quest1Caixas
    && equip.quest1Caixas.some((c) => c.mapa === null);

  function falarQuest1(equip) {
    if (equip.quest1 === 'caixas') {
      CaixaTexto.abrir(FALAS_QUEST1.lembrete);
      return;
    }
    CaixaTexto.abrir(FALAS_QUEST1.ordem);
    aposTexto = (e) => {
      e.quest1 = 'caixas';
      e.quest1Caixas = CAIXAS_TREINO.inicio.map((p) => ({ mapa: CAIXAS_TREINO.origem, x: p.x, y: p.y }));
    };
  }

  // a cada quadro: a velocidade de quem carrega a caixa; e, com a quest concluída, saindo do
  // treinamento, as caixas somem e o jogo volta ao normal
  function atualizarQuest1(equip) {
    if (caixaTreinoNosBracos(equip)) player.carga = CAIXA_TREINO_VELOCIDADE;
    if (equip.quest1 === 'concluida' && mapa.nome !== CAIXAS_TREINO.destino) {
      equip.quest1 = 'encerrada';
      equip.quest1Caixas = null;
    }
  }

  // "A" ou "B" com as caixas: erguer a da frente ou pôr no chão a dos braços. Devolve true se o
  // botão foi usado com elas.
  function mexerNaCaixaTreino(equip) {
    if (equip.quest1 !== 'caixas' || !equip.quest1Caixas) return false;
    const nosBracos = equip.quest1Caixas.find((c) => c.mapa === null);
    if (nosBracos) {
      const p = pontoDeSoltarCaixa(player);
      const base = solidoCaixaTreino(p);
      const corpo = { x: player.x, y: player.y, w: player.w, h: player.h };
      // longe das bordas (as portas das salas ficam nelas) e das passagens
      const MARGEM = 14;
      const fora = base.x < MARGEM || base.y < MARGEM || base.x + base.w > WORLD_W - MARGEM
        || base.y + base.h > WORLD_H - MARGEM;
      const outras = caixasTreinoAqui(equip).map(solidoCaixaTreino);
      const passagens = (mapa.passagens || []).map((ps) => ({
        x: ps.area.x - 6, y: ps.area.y - 12, w: ps.area.w + 12, h: ps.area.h + 24,
      }));
      // (os NPCs já estão em solidosFixos)
      if (fora || rectsIntersect(base, corpo)
        || [...solidosFixos, ...outras, ...passagens, ...caixas.filter(caixaInteira).map(solidoCaixa)]
          .some((s) => rectsIntersect(base, s))) {
        Som.negado();
        return true;
      }
      nosBracos.mapa = mapa.nome;
      nosBracos.x = p.x;
      nosBracos.y = p.y;
      player.carga = 1;
      Som.tom({ freq: 140, freqFinal: 70, dur: 0.14, tipo: 'triangle', volume: 0.2 });
      // as 3 no treinamento: missão concluída (o jogo segue ali mesmo, sem voltar ao quartel)
      if (equip.quest1Caixas.every((c) => c.mapa === CAIXAS_TREINO.destino)) {
        equip.quest1 = 'concluida';
        player.spraying = false;
        player.andando = false;
        jato.ativo = false;
        reabastecendo = false;
        conclusao = { etapa: 'letreiro', t: 0, fica: true };
        Som.fanfarra();
      }
      return true;
    }
    const caixa = caixasTreinoAqui(equip).find((c) => caixaTreinoEmFrente(c, player));
    if (!caixa) return false;
    caixa.mapa = null;
    delete caixa.x;
    delete caixa.y;
    player.carga = CAIXA_TREINO_VELOCIDADE;
    Som.tom({ freq: 100, freqFinal: 200, dur: 0.16, tipo: 'triangle', volume: 0.18 });
    return true;
  }

  // ---------- Quest 2: os enfeites de Natal ----------
  // Concluída a 3ª missão de cabo, a central de rádio fica bloqueada ("Ei, Cabo! Apresente-se
  // aqui!") e o sargento do salão manda procurar a recepcionista para enfeitar o quartel.
  // A recepcionista leva às compras na loja Rondon (engine/ui/loja-rondon.js). Finalizada a
  // compra, a recepcionista volta à fala de sempre e:
  // - se ela cumpre a missão: QUEST2_ESPERA s depois, o "MISSÃO CONCLUÍDA" (o jogo segue ali);
  // - se não: o jogo não salva mais (ver main.js) e o sargento, ao falar com ele, dá a bronca
  //   do motivo (avaliarCompraNatal) e é fim de jogo.
  // Estado no equipamento (vai no jogo salvo): quest2 null -> 'recepcionista' (o sargento já
  // deu a ordem) -> 'concluida' (comprou o suficiente; falta o letreiro) ou 'fracasso' ->
  // 'encerrada' (o letreiro apareceu: o rádio volta). quest2Compra: os ids comprados.
  const quest2Pendente = (equip) => Missoes.patente() === 'cabo' && Missoes.feitas().length >= 3
    && equip.quest2 !== 'encerrada';
  const QUEST2_ESPERA = 1.5;
  let quest2Espera = 0;

  // o sargento dá a ordem (e a repete, se falarem com ele de novo)
  function falarQuest2() {
    CaixaTexto.abrir(FALAS_QUEST2.ordem);
    aposTexto = (e) => {
      if (!e.quest2) e.quest2 = 'recepcionista';
    };
  }

  // a recepcionista: os fundos, a loja e "Você está pronto para começar?"
  function falarComprasNatal(equip) {
    CaixaTexto.abrir(FALAS_QUEST2.recepcionista(dinheiro(FUNDOS_QUARTEL)));
    aposTexto = () => Escolha.abrir({
      pergunta: FALAS_QUEST2.pronto,
      opcoes: FALAS_QUEST2.opcoes,
      aoEscolher(i) {
        if (i !== 0) {
          CaixaTexto.abrir(FALAS_QUEST2.depois);
          return;
        }
        LojaRondon.abrir({
          aoConcluir(ids) {
            if (!ids) {
              CaixaTexto.abrir(FALAS_QUEST2.desistiu);
              return;
            }
            equip.quest2Compra = ids;
            equip.quest2 = avaliarCompraNatal(ids) ? 'fracasso' : 'concluida';
            quest2Espera = 0;
          },
        });
      },
    });
  }

  // a compra deu errado: a bronca do sargento e o fim de jogo
  function broncaQuest2(equip) {
    player.spraying = false;
    player.andando = false;
    derrotado = true;
    Som.negado();
    CaixaTexto.abrir(FALAS_QUEST2.bronca[avaliarCompraNatal(equip.quest2Compra || [])] || FALAS_QUEST2.bronca.semNada);
  }

  // a cada quadro: comprou o suficiente, depois de uma espera rápida vem o "MISSÃO CONCLUÍDA"
  // (o jogo segue ali mesmo) e o rádio volta ao normal
  function atualizarQuest2(dt, equip) {
    if (equip.quest2 !== 'concluida' || conclusao) return;
    quest2Espera += dt;
    if (quest2Espera < QUEST2_ESPERA) return;
    equip.quest2 = 'encerrada';
    player.spraying = false;
    player.andando = false;
    jato.ativo = false;
    reabastecendo = false;
    conclusao = { etapa: 'letreiro', t: 0, fica: true };
    Som.fanfarra();
  }

  // ---------- Quest do relatório ----------
  // Concluída a 1ª missão de sargento, a central de rádio fica bloqueada ("CAPITÃO: Ei, Sargento,
  // apresente-se aqui!"). O capitão (o antigo sargento, no salão) pede o relatório; só então o
  // Editor de Texto do computador deixa fazê-lo. Pronto, ele aparece no alto da tela até ser
  // entregue ao capitão, e o rádio volta.
  // Estado no equipamento (vai no jogo salvo): questRelatorio null -> 'ordem' -> 'pronto' ->
  // 'encerrada'.
  const relatorioPendente = (equip) => Missoes.patente() === 'sargento' && Missoes.feitas().length >= 1
    && equip.questRelatorio !== 'encerrada';
  let tinhaRelatorio = false;
  let surgiuRelatorio = 0;

  function falarRelatorio(equip) {
    if (equip.questRelatorio === 'pronto') {
      equip.questRelatorio = 'encerrada';
      Som.entrega();
      CaixaTexto.abrir(FALAS_QUEST_RELATORIO.entrega);
      // lida a conversa, o "MISSÃO CONCLUÍDA" (o jogo segue ali mesmo)
      aposTexto = () => {
        player.spraying = false;
        player.andando = false;
        jato.ativo = false;
        reabastecendo = false;
        conclusao = { etapa: 'letreiro', t: 0, fica: true };
        Som.fanfarra();
      };
      return;
    }
    // se ele ainda não contou que agora é capitão, conta antes da ordem
    const apresentacao = equip.capitaoApresentado ? [] : FALAS_QUARTEL.capitao;
    equip.capitaoApresentado = true;
    CaixaTexto.abrir([...apresentacao, ...FALAS_QUEST_RELATORIO.ordem]);
    aposTexto = (e) => {
      if (!e.questRelatorio) e.questRelatorio = 'ordem';
    };
  }

  // o ícone surge piscando na primeira vez que é desenhado (depois de sair do computador)
  function desenharRelatorioNoHud(ctx, equip) {
    const tem = relatorioPendente(equip) && equip.questRelatorio === 'pronto';
    if (tem && !tinhaRelatorio) surgiuRelatorio = performance.now();
    tinhaRelatorio = tem;
    if (tem) desenharRelatorioHud(ctx, 0.6 - (performance.now() - surgiuRelatorio) / 1000);
  }

  // ---------- Quest 3: o sistema de segurança ----------
  // Concluída a 3ª missão de sargento, QUEST3_ESPERA s depois da volta ao quartel, um trovão
  // (com a luz piscando duas vezes, a tela preta) derruba a rede: a recepcionista, o plantonista e o sargento do
  // salão reclamam, o rádio e a sirene não ligam, e o Sistema de Segurança do computador do
  // escritório aparece em falha. Reiniciado o sistema, tudo volta ao normal e, QUEST3_LETREIRO s
  // depois de o herói sair do computador, vem o "MISSÃO CONCLUÍDA" (o jogo segue ali mesmo).
  // Estado no equipamento (vai no jogo salvo): quest3 null -> 'falha' -> 'concluida' (reiniciado;
  // falta o letreiro) -> 'encerrada'.
  const QUEST3_ESPERA = 1;
  const QUEST3_LETREIRO = 0.5;
  let quest3Espera = 0;
  let quedaDeLuz = null; // o instante (performance.now) em que o raio caiu
  const quest3Falha = (equip) => equip.quest3 === 'falha' && Missoes.patente() === 'sargento';

  // (com uma ocorrência em andamento, num jogo salvo antigo, o trovão espera por ela)
  function atualizarQuest3(dt, equip) {
    // (com o computador aberto a fase fica parada: a espera só corre depois da saída)
    if (equip.quest3 === 'concluida' && !conclusao) {
      quest3Espera += dt;
      if (quest3Espera < QUEST3_LETREIRO) return;
      equip.quest3 = 'encerrada';
      player.spraying = false;
      player.andando = false;
      jato.ativo = false;
      reabastecendo = false;
      conclusao = { etapa: 'letreiro', t: 0, fica: true };
      Som.fanfarra();
      return;
    }
    if (equip.quest3 || Missoes.patente() !== 'sargento' || Missoes.feitas().length < 3) return;
    if (!mapa.nome.startsWith('quartel-') || CentralRadio.ligada() || Sirene.ligada()
      || equip.missaoAtendida || equip.missaoAcionada) return;
    quest3Espera += dt;
    if (quest3Espera < QUEST3_ESPERA) return;
    equip.quest3 = 'falha';
    quedaDeLuz = performance.now();
    Som.trovao();
  }

  // o que o pessoal do quartel diz com a rede fora do ar (null: quem não tem fala para isso)
  function falaDaFalha(npc) {
    if (npc.recebeFormulario) return FALAS_QUEST3.recepcionista;
    return FALAS_QUEST3[npc.recusaRecruta] || null;
  }

  // a piscada dupla da queda de luz: a tela apaga duas vezes, a segunda voltando em degraus. Corre no
  // relógio de verdade, para não ficar presa na tela se um menu ou uma conversa pausar o jogo
  const PISCADAS_LUZ = [[0, 0.12, 1], [0.26, 0.44, 1], [0.44, 0.52, 0.6], [0.52, 0.6, 0.3]];
  function desenharQuedaDeLuz(ctx) {
    if (quedaDeLuz === null) return;
    const t = (performance.now() - quedaDeLuz) / 1000;
    const piscada = PISCADAS_LUZ.find(([de, ate]) => t >= de && t < ate);
    if (piscada) {
      ctx.globalAlpha = piscada[2];
      rect(ctx, 0, 0, WORLD_W, WORLD_H, '#000000');
      ctx.globalAlpha = 1;
    }
    if (t > 0.6) quedaDeLuz = null;
  }

  function falarNoPatio(equip) {
    const f = FALAS_RECRUTAMENTO;
    if (equip.etapaPatio === 'chegou' && celularPendente(equip)) {
      if (!equip.celularPedra) {
        equip.celularPedra = 'pedido';
        CaixaTexto.abrir(f.celularPedra);
      } else {
        CaixaTexto.abrir(f.celularLembrete);
      }
      return;
    }
    if (equip.etapaPatio === 'chegou') {
      CaixaTexto.abrir(f.inicioMissao);
      aposTexto = (e) => {
        e.fita = true;
        e.etapaPatio = 'fita';
        Som.item();
        CaixaTexto.abrir(f.recebeuFita);
        aposTexto = () => CaixaTexto.abrir(f.usoFita);
      };
      return;
    }
    if (equip.etapaPatio === 'fita') CaixaTexto.abrir(f.lembreteFita);
    else if (equip.etapaPatio === 'machado') CaixaTexto.abrir(f.lembreteMachado);
    else if (equip.etapaPatio === 'reza') perguntarReza();
    else if (equip.etapaPatio === 'simulacao') CaixaTexto.abrir(f.lembreteSimulacao);
    else if (equip.etapaPatio === 'simulou') CaixaTexto.abrir(f.concluiuSimulacao);
    else CaixaTexto.abrir(f.quebrouCaixa);
  }

  // ---------- o terço, o rádio e a simulação do serviço de energia ----------
  // Depois da caixa, o sargento pergunta se o recruta já rezou o terço hoje, e repete a
  // pergunta a cada ESPERA_REZA s (e a cada conversa) até ele rezar ('reza'); essa reza salva o
  // jogo (main.js) já como 'rezouPatio'. Depois de REZA_ATE_RADIO s (também num jogo carregado
  // daí), a aula do rádio: a entrega do rádio, os serviços de emergência e a explicação da
  // simulação; num fade lento, o pátio vira o mapa quartel-simulacao ('simulacao'). Lá, choque
  // não é fim de jogo: o sargento avisa da falha e a simulação recomeça do zero (outro fade).
  // Portão aberto a machadadas: "Muito bem, recruta!" ('simulou').
  const ESPERA_REZA = 8;
  const REZA_ATE_RADIO = 1.5;
  let esperaReza = null;
  let esperaRadio = null;
  const CHEGADA_SIMULACAO = { mapa: 'quartel-simulacao', x: 120, y: 146, dir: 'up' };

  function perguntarReza() {
    esperaReza = ESPERA_REZA;
    player.spraying = false;
    player.andando = false;
    CaixaTexto.abrir(FALAS_RECRUTAMENTO.rezouHoje);
  }

  function vigiarReza(dt, equip) {
    if (!presoNoPatio(equip) || equip.etapaPatio !== 'reza') {
      esperaReza = null;
      return false;
    }
    if (esperaReza === null) esperaReza = ESPERA_REZA;
    esperaReza -= dt;
    if (esperaReza > 0) return false;
    perguntarReza();
    return true;
  }

  // a simulação do zero: o portão e a caixa inteiros e a energia ligada de novo
  function reiniciarSimulacao() {
    delete memoria[QUARTEL_SIMULACAO.nome];
    energia = { estado: 'ligada', t: 0, brilho: 0 };
    Radio.reiniciar();
  }

  function irParaSimulacao(equip) {
    equip.etapaPatio = 'simulacao';
    passagem = {
      t: 0, destino: CHEGADA_SIMULACAO, trocou: false, tempos: PASSAGEM_LENTA, aoTrocar: reiniciarSimulacao,
    };
  }

  function vigiarAulaRadio(dt, equip) {
    if (!presoNoPatio(equip) || equip.etapaPatio !== 'rezouPatio') {
      esperaRadio = null;
      return false;
    }
    if (esperaRadio === null) esperaRadio = REZA_ATE_RADIO;
    esperaRadio -= dt;
    if (esperaRadio > 0) return false;
    esperaRadio = null;
    const f = FALAS_RECRUTAMENTO;
    player.spraying = false;
    player.andando = false;
    CaixaTexto.abrir(f.explicaRadio);
    aposTexto = (e) => {
      e.radio = true;
      Som.item();
      CaixaTexto.abrir(f.recebeuRadio);
      aposTexto = () => {
        CaixaTexto.abrir([...f.servicosRadio, ...f.introSimulacao]);
        aposTexto = irParaSimulacao;
      };
    };
    return true;
  }

  // encostou no portão energizado na simulação: não há choque de verdade (nem tremida, nem som
  // de choque); o sargento avisa que, numa missão, teria havido, e num fade lento ela recomeça
  function falharSimulacao() {
    choque = null;
    player.spraying = false;
    player.andando = false;
    CaixaTexto.abrir(FALAS_RECRUTAMENTO.falhouSimulacao);
    aposTexto = () => {
      passagem = {
        t: 0, destino: CHEGADA_SIMULACAO, trocou: false, tempos: PASSAGEM_LENTA, aoTrocar: reiniciarSimulacao,
      };
    };
  }

  // a caixa metálica destruída: a simulação concluída
  // quebrada a caixa (a de madeira do pátio ou a metálica da simulação), 0,5 s antes do "Muito
  // bem": o golpe do machado termina e os pedaços assentam antes da fala (e do fade, na
  // simulação). Devolve true quando a espera acabou.
  const ESPERA_QUEBRA = 0.5;
  let esperaQuebra = null;
  function esperouQuebra(dt) {
    if (esperaQuebra === null) esperaQuebra = ESPERA_QUEBRA;
    esperaQuebra -= dt;
    if (esperaQuebra > 0) return false;
    esperaQuebra = null;
    return true;
  }

  function vigiarSimulacao(dt, equip) {
    if (mapa !== QUARTEL_SIMULACAO || equip.etapaPatio !== 'simulacao') return false;
    const cm = caixaMetalica();
    if (!cm || !cm.destruida) return false;
    if (!esperouQuebra(dt)) return false;
    equip.etapaPatio = 'simulou';
    player.spraying = false;
    player.andando = false;
    Som.conquista();
    // o fim da parte 1 do treinamento: as falas e, num fade lento, a recepção do quartel
    // (equip.treinoParte1; os outros recrutas não aparecem mais e o pátio fica livre)
    CaixaTexto.abrir(FALAS_RECRUTAMENTO.fimParte1);
    aposTexto = (e) => {
      e.treinoParte1 = true;
      parte1 = true;
      passagem = { t: 0, destino: CHEGADA_PARTE1, trocou: false, tempos: PASSAGEM_LENTA };
    };
    return true;
  }
  const CHEGADA_PARTE1 = { mapa: 'quartel-recepcao', x: QUARTEL_RECEPCAO.spawn.x, y: QUARTEL_RECEPCAO.spawn.y, dir: 'down' };

  // ---------- o estágio do rádio (depois da parte 1) ----------
  // Falando com o sargento no salão geral depois da parte 1 (não é automático), ele explica o
  // estágio e pergunta "Alguma dúvida?": "Sim" repete tudo; "Não" fecha com "Quando for
  // começar, ligue o rádio." e libera a central (equip.estagio 'radio'). Falando de novo, ele só
  // repete as duas últimas falas; com o rádio ligado, "Atenção na missão, {patente}."

  function explicarEstagio(equip) {
    const f = FALAS_RECRUTAMENTO;
    player.spraying = false;
    player.andando = false;
    CaixaTexto.abrir(f.estagioRadio);
    aposTexto = () => Escolha.abrir({
      pergunta: f.duvidaEstagio.pergunta,
      opcoes: f.duvidaEstagio.opcoes,
      obrigatoria: true,
      aoEscolher(i) {
        if (i === 0) {
          explicarEstagio(equip);
          return;
        }
        equip.estagio = 'radio';
        CaixaTexto.abrir(f.comecarEstagio);
      },
    });
  }

  // de sargento para cima (a gaveta do arquivo e o login no computador)
  const ehSargento = () => PATENTES.indexOf(Missoes.patente()) >= PATENTES.indexOf('sargento');

  // o computador do sargento, no escritório: pede a senha; só a do papel da gaveta
  // (equip.senhaComputador), digitada pelo sargento, liga o computador (engine/ui/computador.js).
  // Saindo do computador, ele desliga: para entrar de novo, a senha outra vez.
  function usarComputadorSargento(equip) {
    // a primeira vitória em cada jogo fica registrada (conta para os segredos dos créditos finais)
    const aoVencer = (registro) => { equip[registro] = true; };
    // o Capitão não digita senha: entra com a credencial dele
    if (ehCapitao()) {
      CaixaTexto.abrir(FALAS_CAPITAO.credencial);
      aposTexto = () => Escolha.abrir({
        pergunta: FALAS_CAPITAO.acessar,
        opcoes: FALAS_CAPITAO.opcoes,
        aoEscolher(i) {
          if (i !== 0) return;
          player.andando = false;
          Computador.abrir({ nome: equip.nome || '???', capitao: true, aoVencer });
        },
      });
      return;
    }
    CaixaTexto.abrir(FALAS_COMPUTADOR.senha);
    aposTexto = () => Formulario.abrir({
      modo: 'senha',
      aoConcluir(senha) {
        if (senha === null) return;
        if (ehSargento() && equip.senhaComputador && senha === equip.senhaComputador) {
          player.andando = false;
          Computador.abrir({
            nome: equip.nome || '???',
            aoVencer,
            // a quest 3: o sistema de segurança em falha, até ser reiniciado
            falha: quest3Falha(equip),
            // a quest do relatório: o Editor de Texto, depois da ordem do capitão
            relatorio: relatorioPendente(equip) && equip.questRelatorio === 'ordem',
            aoFazerRelatorio() {
              equip.questRelatorio = 'pronto';
            },
            aoReiniciar() {
              if (!quest3Falha(equip)) return;
              equip.quest3 = 'concluida';
              quest3Espera = 0;
            },
          });
          return;
        }
        Som.falha();
        CaixaTexto.abrir(FALAS_COMPUTADOR.incorreta);
      },
    });
  }

  // a gaveta do arquivo cinza do escritório: antes de sargento, está trancada; sargento, ela
  // abre e mostra o papel com a senha do computador (a mesma o jogo inteiro)
  function usarGavetaSargento(equip) {
    if (!ehSargento()) {
      Som.negado();
      CaixaTexto.abrir(FALAS_COMPUTADOR.trancada);
      return;
    }
    if (!equip.senhaComputador) equip.senhaComputador = gerarSenhaComputador();
    Escolha.abrir({
      pergunta: FALAS_COMPUTADOR.abrirGaveta,
      opcoes: FALAS_COMPUTADOR.opcoesGaveta,
      aoEscolher(i) {
        if (i !== 0) return;
        Som.item();
        CaixaTexto.abrir(FALAS_COMPUTADOR.papel(equip.senhaComputador));
      },
    });
  }

  // ---------- treinamento de combate a incêndio (a última parte) ----------
  // Tocada a sirene pela missão do estágio, o sargento manda os bombeiros à ocorrência e leva
  // o recruta, num fade lento, ao pátio com fogo de verdade (quartel-treino-fogo): um foco
  // comum na bandeja de queima e o quadro de força em chamas ('chegou'). Sair dali é demissão,
  // como no resto do treinamento (presoNoPatio). Falando com o sargento: os dois tipos de
  // fogo, os dois extintores, os jatos e a advertência; ele entrega os extintores
  // ('extintores'). O extintor errado num foco: o sargento interrompe na hora, sem punição (o
  // fogo não chega a crescer). Os dois focos apagados, o sargento não diz nada ('apagou');
  // falando com ele, uma vez só, a recarga ('recarga'). O extintor de água cheio de novo no
  // hidrante: a fanfarra, os parabéns e o fade para a recepção ('concluido'); o sargento do
  // salão passa a convocar para a prova de soldado.
  const CHEGADA_TREINO_FOGO = { mapa: 'quartel-treino-fogo', x: 120, y: 146, dir: 'up' };

  const noTreinoFogo = (equip) => mapa === QUARTEL_TREINO_FOGO && Missoes.patente() === 'recruta'
    && !!equip.treinoFinal && equip.treinoFinal !== 'concluido';

  // o herói tem um extintor na mão: com a roupa de combate, ou o recruta com os do treinamento
  const comExtintor = (equip) => equip.fardado || (noTreinoFogo(equip) && !!equip.extintores);

  // no escuro do fade: o pátio com os dois focos acesos e a sirene desligada
  function prepararTreinoFogo() {
    delete memoria[QUARTEL_TREINO_FOGO.nome];
    Sirene.reiniciar(); // sem o "clac" da botoeira
  }

  function irParaTreinoFogo(equip) {
    equip.treinoFinal = 'chegou';
    equip.estagio = 'concluido'; // o estágio do rádio acabou: a central não é mais do recruta
    equip.missaoEmCurso = null;
    passagem = {
      t: 0, destino: CHEGADA_TREINO_FOGO, trocou: false, tempos: PASSAGEM_LENTA, aoTrocar: prepararTreinoFogo,
    };
  }

  function falarNoTreinoFogo(equip) {
    const f = FALAS_RECRUTAMENTO;
    if (equip.treinoFinal === 'chegou') {
      CaixaTexto.abrir(f.explicaExtintores);
      aposTexto = (e) => {
        e.extintores = true;
        e.treinoFinal = 'extintores';
        e.agente = 'agua';
        e.jato = 'normal';
        carga = novaCargaExtintores();
        Som.item();
        CaixaTexto.abrir(f.recebeuExtintores);
        aposTexto = () => CaixaTexto.abrir(f.usoExtintores);
      };
      return;
    }
    if (equip.treinoFinal === 'apagou') {
      equip.treinoFinal = 'recarga';
      CaixaTexto.abrir(f.explicaRecarga);
      return;
    }
    CaixaTexto.abrir(equip.treinoFinal === 'recarga' ? f.lembreteRecarga : f.lembreteFogo);
  }

  // o extintor errado num foco do treinamento: o sargento interrompe na hora (sem punição) e o
  // fogo não chega a crescer
  function advertirExtintor(equip, foco) {
    foco.agravo = 0;
    player.spraying = false;
    player.andando = false;
    jato = createJato();
    reabastecendo = false;
    esperaSoltarA = true;
    Som.negado();
    CaixaTexto.abrir(FALAS_RECRUTAMENTO.extintorErrado[equip.agente]);
  }

  // os dois focos apagados (com os extintores recebidos): sem fala nenhuma, só marca 'apagou';
  // a explicação da recarga vem quando o recruta falar com o sargento
  function vigiarTreinoFogo(dt, equip) {
    if (!noTreinoFogo(equip) || equip.treinoFinal !== 'extintores' || !focos.length || focos.some((f) => !f.extinto)) return false;
    equip.treinoFinal = 'apagou';
    return false;
  }

  // a recarga que encerra o treinamento: o extintor de água, depois da explicação do sargento
  const recargaFinal = (equip) => noTreinoFogo(equip) && equip.treinoFinal === 'recarga' && equip.agente === 'agua';

  // o extintor de água cheio de novo: a fanfarra, os parabéns e o fade para a recepção
  function concluirTreinoFogo() {
    player.spraying = false;
    player.andando = false;
    reabastecendo = false;
    esperaSoltarA = true;
    Som.fanfarra();
    CaixaTexto.abrir(FALAS_RECRUTAMENTO.concluiuTreinamento);
    aposTexto = (e) => {
      e.treinoFinal = 'concluido';
      e.extintores = false;
      passagem = { t: 0, destino: CHEGADA_PARTE1, trocou: false, tempos: PASSAGEM_LENTA };
    };
  }

  // depois do isolamento: a prioridade de isolar, a explicação e a entrega do machado
  function ensinarMachado() {
    const f = FALAS_RECRUTAMENTO;
    CaixaTexto.abrir([...f.prioridadeIsolar, ...f.explicaMachado]);
    aposTexto = (e) => {
      e.machado = true;
      e.etapaPatio = 'machado';
      Som.item();
      CaixaTexto.abrir(f.recebeuMachado);
      aposTexto = () => CaixaTexto.abrir(f.usoMachado);
    };
  }

  // a caixa de madeira do pátio quebrada com o machado: "Muito bem, recruta!" ('quebrou')
  function vigiarCaixaPatio(dt, equip) {
    if (!presoNoPatio(equip) || equip.etapaPatio !== 'machado') return false;
    if (!caixas.length || caixas.some(caixaInteira)) return false;
    if (!esperouQuebra(dt)) return false;
    equip.etapaPatio = 'quebrou';
    player.spraying = false;
    player.andando = false;
    Som.conquista();
    CaixaTexto.abrir(FALAS_RECRUTAMENTO.quebrouCaixa);
    aposTexto = (e) => {
      e.etapaPatio = 'reza';
      perguntarReza();
    };
    return true;
  }

  // todos os cones do pátio marcados e a fita já esticada entre eles
  function vigiarIsolamentoPatio(equip) {
    if (!presoNoPatio(equip) || equip.etapaPatio !== 'fita') return false;
    const { cones, fitas } = isolamento;
    if (!cones.length || !cones.every((c) => c.marcado) || !fitas.every((ft) => ft.len >= ft.total)) return false;
    equip.etapaPatio = 'isolou';
    player.spraying = false;
    player.andando = false;
    Som.conquista();
    CaixaTexto.abrir(FALAS_RECRUTAMENTO.isolou);
    aposTexto = ensinarMachado;
    return true;
  }

  // depois de andar: se o meio do herói saiu do quadrado da forma, ele volta para dentro e leva
  // a bronca, com demissão na primeira vez (fim de jogo)
  let forcouSaidaForma = false;

  function segurarNaForma(equip, antesX, antesY) {
    if (!presoNaForma(equip)) {
      forcouSaidaForma = false;
      return false;
    }
    const area = mapa.areaForma;
    const dentro = (x, y) => pointInRect(x + player.w / 2, y + player.h / 2, area);
    if (dentro(player.x, player.y)) {
      forcouSaidaForma = false;
      return false;
    }
    if (dentro(player.x, antesY)) player.y = antesY;
    else if (dentro(antesX, player.y)) player.x = antesX;
    else {
      player.x = antesX;
      player.y = antesY;
    }
    if (forcouSaidaForma) return false;
    // excepcionalmente, aqui a insubordinação demite de primeira (fim de jogo)
    forcouSaidaForma = true;
    derrotado = true;
    player.andando = false;
    player.spraying = false;
    Som.negado();
    CaixaTexto.abrir(FALAS_RECRUTAMENTO.foraDaForma);
    return true;
  }

  // um ponto a "dist" pixels do começo do caminho (lista de pontos), e o resto do caminho dali
  function pontoNoCaminho(caminho, dist) {
    let resta = dist;
    for (let i = 1; i < caminho.length; i++) {
      const a = caminho[i - 1];
      const b = caminho[i];
      const trecho = Math.hypot(b.x - a.x, b.y - a.y);
      if (resta < trecho) {
        const f = resta / trecho;
        return { x: a.x + (b.x - a.x) * f, y: a.y + (b.y - a.y) * f, rota: caminho.slice(i) };
      }
      resta -= trecho;
    }
    const fim = caminho[caminho.length - 1];
    return { x: fim.x, y: fim.y, rota: [] };
  }

  // a sala da formação (o vestiário), durante a marcha: cada um entra pela porta de baixo na
  // sua hora (horarioMarcha + o trânsito) e anda até o lugar; quem já devia estar no meio do
  // caminho quando o herói chega já aparece lá. Parado no lugar, vira obstáculo (quando o
  // herói não estiver em cima). Devolve true quando a formação da sala está completa.
  function atualizarChegadas() {
    if (!chegadas || chegadas.mapa !== mapa) {
      const formacao = (mapa.npcs || []).filter((n) => n.soNoTreino);
      if (!formacao.length) {
        chegadas = null;
        return false;
      }
      const lista = formacao.map(criarNpc);
      sortearFalasDaFila(lista);
      chegadas = { mapa, npcs: lista };
    }
    let completa = true;
    chegadas.npcs.forEach((n) => {
      const hora = horarioMarcha[vezNaMarcha(n)];
      if (!n.surgiu) {
        if (hora === null || relogioMarcha < hora + TRANSITO_MARCHA) {
          completa = false;
          return;
        }
        const lugar = { x: n.fonte.x, y: n.fonte.y };
        const caminho = [ENTRADA_VESTIARIO, { x: ENTRADA_VESTIARIO.x, y: CORREDOR_VESTIARIO },
          { x: lugar.x, y: CORREDOR_VESTIARIO }, lugar];
        const p = pontoNoCaminho(caminho, (relogioMarcha - hora - TRANSITO_MARCHA) * MULHER_VELOCIDADE);
        posicionarNpc(n, p.x, p.y);
        n.rota = p.rota;
        n.surgiu = true;
        npcs.push(n);
      }
      if (n.rota && n.rota.length) {
        completa = false;
        return;
      }
      if (!n.assentado) {
        n.assentado = true;
        n.andar = null;
        solidosPendentes.push(n);
      }
    });
    return completa;
  }

  // a marcha acabou para todos: a formação fica pronta (e salva) onde quer que o herói esteja
  function encerrarMarcha(equip) {
    marcha = null;
    horarioMarcha = null;
    chegadas = null;
    equip.treino = 'formados';
    treinoEstado = 'formados';
  }

  function atualizarTreino(dt, equip) {
    // sincroniza com o equipamento (jogo carregado no meio da marcha: ela termina na hora)
    if (equip.treino === 'marcha' && !marcha && !horarioMarcha) equip.treino = 'formados';
    if ((equip.treino || null) !== treinoEstado || (equip.etapaPatio || null) !== patioEstado
      || !!equip.treinoParte1 !== parte1) {
      treinoEstado = equip.treino || null;
      patioEstado = equip.etapaPatio || null;
      parte1 = !!equip.treinoParte1;
      npcs = npcsDoMapa(mapa);
      solidosFixos = solidosDoCenario(mapa, props, npcs);
    }
    atualizarPedra(equip);
    atualizarQuest1(equip);
    atualizarQuest2(dt, equip);
    atualizarQuest3(dt, equip);
    if (vigiarPrazoMarcha(dt, equip)) return;
    if (vigiarForma(dt, equip)) return;
    if (vigiarOracao(dt, equip)) return;
    if (vigiarApresentacao(dt, equip)) return;
    if (vigiarChamadaPatio(dt, equip)) return;
    if (vigiarIsolamentoPatio(equip)) return;
    if (vigiarCaixaPatio(dt, equip)) return;
    if (vigiarReza(dt, equip)) return;
    if (vigiarAulaRadio(dt, equip)) return;
    if (vigiarSimulacao(dt, equip)) return;
    if (vigiarTreinoFogo(dt, equip)) return;

    // o relógio da marcha corre em qualquer sala: no vestiário, eles vão entrando; passado o
    // tempo de todos chegarem, a forma fica pronta mesmo com o herói longe
    if (horarioMarcha) {
      relogioMarcha += dt;
      const completa = atualizarChegadas();
      const todosSairam = !marcha && horarioMarcha.every((h) => h !== null);
      const passouTempo = todosSairam
        && relogioMarcha >= Math.max(...horarioMarcha) + TRANSITO_MARCHA + FOLGA_CHEGADA;
      if (todosSairam && (chegadas ? completa : passouTempo)) encerrarMarcha(equip);
    }

    if (marcha) {
      // quem chegou à porta sai da sala (e marca a hora: logo depois ele entra no vestiário)
      marcha.andando.filter((n) => !n.rota || !n.rota.length).forEach((n) => {
        horarioMarcha[vezNaMarcha(n)] = relogioMarcha;
        npcs = npcs.filter((x) => x !== n);
        tirarSolido(n);
      });
      marcha.andando = marcha.andando.filter((n) => npcs.includes(n));
      // com o sargento já fora, os recrutas saem um de cada vez
      const sargentoFora = !npcs.some((n) => n.recusaRecruta === 'sargento');
      marcha.t += dt;
      if (sargentoFora && marcha.fila.length && marcha.t >= INTERVALO_MARCHA) {
        const n = marcha.fila.shift();
        tirarSolido(n);
        n.rota = rotaAtePorta(n);
        marcha.andando.push(n);
        marcha.t = 0;
      }
      // todos já saíram do salão: a marcha segue só no relógio (as chegadas no vestiário)
      if (sargentoFora && !marcha.fila.length && !marcha.andando.length) marcha = null;
      return;
    }

    // a espera depois da aprovação (só no salão, onde estão o sargento e os recrutas)
    if (equip.treino !== 'aguardando' || !npcs.some((n) => n.recusaRecruta === 'sargento')) return;
    esperaChamada += dt;
    if (esperaChamada < ESPERA_CHAMADA) return;
    esperaChamada = 0;
    player.spraying = false;
    player.andando = false;
    CaixaTexto.abrir(FALAS_RECRUTAMENTO.chamadaTreino);
    aposTexto = iniciarMarcha;
  }

  // ---------- insubordinação ----------
  // O recruta que insiste com o plantonista ou o sargento (npc com "recusaRecruta") leva a
  // bronca; na terceira vez na mesma sala, é demitido (fim de jogo). Tentar entrar nas salas
  // bloqueadas antes da chamada (avisos com "bloqueioTreino") tem uma conta separada, com a
  // mesma regra. Sair da sala zera as duas contas.
  const LIMITE_INSUBORDINACAO = 3;
  let insubordinacao = 0;
  let tentativasPortas = 0;

  // a bronca que o npc dá ao recruta agora (null: ele conversa normalmente)
  function recusaDe(npc, equip) {
    if (Missoes.patente() !== 'recruta') return null;
    if (npc.recusaRecruta === 'sargento') return FALAS_RECRUTAMENTO.semFormularioSargento;
    if (precisaFormulario(equip)) return FALAS_RECRUTAMENTO.semFormularioPlantonista;
    if (equip.filaAtendidos < 3) return FALAS_RECRUTAMENTO.aguardeVez;
    return null;
  }

  // porta: true para as salas bloqueadas, que têm a conta delas (tentativasPortas)
  function recusar(fala, porta = false) {
    const conta = porta ? (tentativasPortas += 1) : (insubordinacao += 1);
    if (conta < LIMITE_INSUBORDINACAO) {
      CaixaTexto.abrir(fala);
      return;
    }
    derrotado = true;
    Som.negado();
    CaixaTexto.abrir(FALAS_RECRUTAMENTO.insubordinado);
  }

  // a vez do herói (os 3 da fila já atendidos): o plantonista olha a razão que ele deu no
  // formulário. "Vida boa" (a 4ª resposta) é dispensa e fim de jogo; as outras, aprovação.
  // Depois de aprovado, ele só repete que é para aguardar na fila (sem contar insubordinação).
  function entrevistar(equip) {
    if (equip.entrevistado) {
      CaixaTexto.abrir(equip.treino === 'aguardando' ? FALAS_RECRUTAMENTO.vaParaFila : FALAS_RECRUTAMENTO.vaParaVestiario);
      return;
    }
    // primeiro ele entrega o formulário (que some do alto da tela); a resposta vem depois
    if (!equip.formularioEntregue) {
      equip.formularioEntregue = true;
      Som.entrega();
      CaixaTexto.abrir(FALAS_RECRUTAMENTO.entregou);
      aposTexto = responderEntrevista;
      return;
    }
    responderEntrevista(equip);
  }

  function responderEntrevista(equip) {
    const nome = equip.nome || '???';
    // quem não vai às missas é dispensado antes de tudo
    if (equip.missa === false) {
      derrotado = true;
      Som.negado();
      CaixaTexto.abrir(FALAS_RECRUTAMENTO.semMissa);
      return;
    }
    if (equip.motivo === FALAS_RECRUTAMENTO.MOTIVO_PREGUICA) {
      derrotado = true;
      Som.negado();
      CaixaTexto.abrir(FALAS_RECRUTAMENTO.dispensado(nome));
      return;
    }
    equip.entrevistado = true;
    equip.treino = 'aguardando';
    CaixaTexto.abrir(FALAS_RECRUTAMENTO.aprovado(nome));
  }

  // entrou numa sala (começo de jogo, rolagem ou porta): a conta e a espera da fila recomeçam
  function entrouNaSala() {
    insubordinacao = 0;
    tentativasPortas = 0;
    esperaChamada = 0;
    // saiu do salão no meio da marcha: quem ainda não tinha passado pela porta passa dali em
    // diante, um de cada vez, pela ordem (no relógio da marcha, que continua correndo)
    if (marcha && horarioMarcha) {
      [...marcha.andando, ...marcha.fila].sort((a, b) => vezNaMarcha(a) - vezNaMarcha(b)).forEach((n, k) => {
        if (horarioMarcha[vezNaMarcha(n)] === null) horarioMarcha[vezNaMarcha(n)] = relogioMarcha + (k + 1) * INTERVALO_ATRASADOS;
      });
    }
    marcha = null;
    chegadas = null;
    vigiaFarda = mapa && mapa.nome === 'quartel-salao-geral' ? { t: 0, avisos: 0 } : null;
    filaAnda = null;
    solidosPendentes = [];
  }

  // ---------- recrutamento ----------
  // No começo do jogo, a recepcionista pede o formulário: "Pegar formulário?" abre logo
  // depois da fala; com "Sim", o formulário (nome e tipo sanguíneo) e as boas-vindas.
  // Já com ele preenchido, ela só lembra o caminho até o plantonista.
  function atenderCandidato(equip) {
    // a parte 1 do treinamento encerrada: só o bom-dia, pelo nome
    if (equip.treinoParte1) {
      CaixaTexto.abrir(FALAS_RECRUTAMENTO.bomDia(equip.nome || '???'));
      return;
    }
    if (!precisaFormulario(equip)) {
      CaixaTexto.abrir(FALAS_RECRUTAMENTO.lembrete(equip.nome || '???'));
      return;
    }
    CaixaTexto.abrir(FALAS_RECRUTAMENTO.pedido);
    aposTexto = () => Escolha.abrir({
      pergunta: FALAS_RECRUTAMENTO.pegar,
      opcoes: FALAS_RECRUTAMENTO.opcoes,
      aoEscolher(i) {
        if (i !== 0) return;
        Formulario.abrir({
          aoConcluir({ nome, sangue, missa, motivo }) {
            equip.nome = nome;
            equip.sangue = sangue;
            equip.missa = missa;
            equip.motivo = motivo;
            equip.formulario = true;
            CaixaTexto.abrir(FALAS_RECRUTAMENTO.bemVindo(nome));
          },
        });
      },
    });
  }

  // ---------- promoção ----------
  // Feitas as missões da patente (ver engine/systems/missoes.js), o sargento convoca o herói;
  // depois de rezar o terço, a mesa da biblioteca oferece a prova: o anúncio do santo
  // sorteado e as perguntas dele, uma por vez. Um erro é a mensagem e o fim de jogo; tudo
  // certo, o "MISSÃO CONCLUÍDA" com a fanfarra e a mensagem da nova patente.
  const nomePatente = (p) => p.charAt(0).toUpperCase() + p.slice(1);

  // o sargento (npc com "promove"), com o herói apto à promoção
  function convocarParaPromocao() {
    Missoes.convocar();
    // o recruta que concluiu o treinamento tem a fala própria (ingressar como soldado)
    if (Missoes.patente() === 'recruta') CaixaTexto.abrir(FALAS_PROMOCAO.convocacaoRecruta);
    else CaixaTexto.abrir(FALAS_PROMOCAO.convocacao(Missoes.patente(), Missoes.proximaPatente()));
  }

  function usarMesaEstudo() {
    const etapa = Missoes.promocao();
    if (etapa === 'convocado') {
      CaixaTexto.abrir(FALAS_PROMOCAO.rezeAntes);
      return;
    }
    if (etapa !== 'rezou') {
      CaixaTexto.abrir(FALAS_BIBLIOTECA.mesaEstudo);
      return;
    }
    Escolha.abrir({
      pergunta: FALAS_PROMOCAO.iniciar(nomePatente(Missoes.proximaPatente())),
      opcoes: FALAS_PROMOCAO.opcoes,
      aoEscolher(i) {
        if (i !== 0) return;
        // a prova é a de um santo da patente que o herói vai receber (sem nenhum, qualquer um)
        const comProva = SANTOS.filter((s) => s.prova);
        const daPatente = comProva.filter((s) => s.patente === Missoes.proximaPatente());
        const santos = daPatente.length ? daPatente : comProva;
        const santo = santos[Math.floor(Math.random() * santos.length)];
        prova = { santo, pergunta: 0 };
        CaixaTexto.abrir(FALAS_PROMOCAO.sobre(santo.titulo || santo.nome, santo.artigo));
      },
    });
  }

  // só é chamada com a caixa de texto e a escolha fechadas: abre a pergunta da vez
  function atualizarProva() {
    const q = prova.santo.prova[prova.pergunta];
    player.spraying = false;
    player.andando = false;
    Escolha.abrir({
      pergunta: q.pergunta,
      opcoes: q.opcoes,
      vertical: true,
      obrigatoria: true,
      aoEscolher(i) {
        if (i !== q.certa) {
          prova = null;
          derrotado = true;
          Som.negado();
          CaixaTexto.abrir(FALAS_PROMOCAO.errou);
          return;
        }
        prova.pergunta += 1;
        if (prova.pergunta < prova.santo.prova.length) return;
        prova = null;
        const nova = Missoes.promover();
        // o Capitão não atende mais o telefone: a estação ligada se desliga
        if (nova === 'capitão') CentralRadio.reiniciar();
        conclusao = { etapa: 'letreiro', t: 0, depois: FALAS_PROMOCAO.aprovado(nova) };
        Som.fanfarra();
      },
    });
  }

  // avisos presos a um lugar (ex.: porta trancada): aparecem quando o herói empurra
  // naquela direção dentro da área; só voltam a valer depois que ele solta ou sai dali
  function verificarAvisos(input, equip) {
    const corpo = { x: player.x, y: player.y, w: player.w, h: player.h };
    for (const a of avisos) {
      if (a.bloqueioTreino && !salasBloqueadas()) continue;
      const empurrando = rectsIntersect(corpo, a.area) && input[a.dir];
      if (empurrando && !a.disparado) {
        a.disparado = true;
        player.andando = false;
        player.spraying = false;
        // insistir nas salas bloqueadas do recruta conta como insubordinação (a terceira demite)
        if (a.bloqueioTreino) recusar(a.texto, true);
        else if (a.saidaMissao) saidaDoQuartel(equip, a.texto);
        else CaixaTexto.abrir(a.texto);
        return true;
      }
      if (!empurrando) a.disparado = false;
    }
    return false;
  }

  // jogador perto e de frente para um posto de recarga do agente (o prop com "recarrega":
  // o hidrante, para a água; o extintor de parede, para o pó químico)
  function postoDeRecargaEmFrente(agente) {
    const pcx = player.x + player.w / 2;
    const pcy = player.y + player.h;
    const dir = DIRS[player.dir];
    return props.some((p) => {
      if (p.def.recarrega !== agente) return false;
      const dx = p.ponto.x - pcx;
      const dy = p.ponto.y - pcy;
      const dist = Math.hypot(dx, dy);
      if (dist > HIDRANTE_ALCANCE || dist < 0.001) return false;
      return (dx * dir.x + dy * dir.y) / dist > 0.5;
    });
  }

  function renderizarFundoDe(m, propsDoMapa) {
    return makeCanvas(WORLD_W, WORLD_H, (ctx) => {
      m.grade.forEach((linha, ty) => {
        for (let tx = 0; tx < linha.length; tx++) {
          const pintar = m.tileset[linha[tx]];
          if (pintar) pintar(ctx, tx * TILE, ty * TILE, tx, ty);
        }
      });
      m.pintarFundo(ctx, estadoDaEnergia(m));
      Natal.pintarParede(ctx, m.nome); // os enfeites de Natal na parede, no quartel enfeitado
      propsDoMapa.forEach((p) => {
        if (p.sombra) fillEllipse(ctx, p.sombra.x, p.sombra.y - 1, p.sombra.rx, p.sombra.ry, COR_SOMBRA);
      });
    });
  }

  // ponto do chão por onde o jato pode passar (sem obstáculo e dentro da tela). Os
  // obstáculos baixos (ex.: os cavaletes de obra, "baixo: true" no objeto ou no sólido do
  // mapa) seguram o herói, mas o jato passa por cima deles.
  function livre(x, y) {
    if (x < 0 || y < 0 || x >= WORLD_W || y >= WORLD_H) return false;
    return !solidosFixos.some((s) => !s.baixo && pointInRect(x, y, s))
      && !caixas.some((c) => caixaInteira(c) && pointInRect(x, y, solidoCaixa(c)))
      && !solidosJogoMemoria(objetosDe(mapa).jogoMemoria).some((s) => pointInRect(x, y, s));
  }

  // o jato reto que passa por baixo de uma copa, atrás do tronco, fica escondido pelas
  // folhas: a árvore é redesenhada por cima dele, só na faixa por onde ele passa
  function cobrirJatoComCopas(ctx) {
    if (!jato.ativo || jato.len < 1 || jato.cfg.arco) return;
    const o = jato.origem;
    const vertical = jato.dir.x === 0;
    props.forEach((p) => {
      if (!p.def.copa) return;
      const atras = p.ponto.y - 12; // daí para baixo, o jato passa na frente do tronco
      let faixa;
      if (vertical) faixa = { x: Math.round(o.x) - 4, y: p.dy, w: 9, h: atras - p.dy };
      else if (o.y + jato.altura < p.ponto.y - 5) faixa = { x: p.dx, y: Math.round(o.y) - 4, w: p.sprite.width, h: 10 };
      else return;
      if (faixa.h <= 0) return;
      ctx.save();
      ctx.beginPath();
      ctx.rect(faixa.x, faixa.y, faixa.w, faixa.h);
      ctx.clip();
      desenharProp(ctx, p);
      ctx.restore();
    });
  }

  // o ponto do chão (x, y) fica debaixo da copa de uma árvore frondosa ("copa" no objeto),
  // a z px de altura ou mais: o jato alto se desfaz nas folhas
  function sobCopa(x, y, z) {
    return props.some((p) => {
      const c = p.def.copa;
      return c && z >= c.z && pointInRect(x, y, { x: p.ponto.x + c.ox, y: p.ponto.y + c.oy, w: c.w, h: c.h });
    });
  }

  // ---------- jogo da memória ----------
  // Mapas com "memoria" têm caixas-surpresa (cartas-memoria.js): de frente para uma, o "A"
  // a vira. Achados todos os pares, passa um instante (para as estrelinhas do último par) e
  // vem a fala de "memoria.fim" e o "MISSÃO CONCLUÍDA". Com "memoria.maxErros", cada erro
  // apaga um coração no alto da tela; errando todas as vezes, vem "memoria.derrota" e o fim de jogo.
  const MEMORIA_FIM_ESPERA = 1.2;

  function jogoMemoria() {
    return objetosDe(mapa).jogoMemoria;
  }

  // a caixa bem na frente do herói, perto o bastante para virar
  function cartaDoHeroi() {
    const jogo = jogoMemoria();
    if (!jogo) return null;
    const dir = DIRS[player.dir];
    const x = player.x + player.w / 2 + dir.x * ALCANCE_CONVERSA;
    const y = player.y + player.h / 2 + dir.y * ALCANCE_CONVERSA;
    return cartaEmFrente(jogo, x, y);
  }

  function atualizarMemoria(dt) {
    const jogo = jogoMemoria();
    if (!jogo) return;
    const evento = atualizarJogoMemoria(jogo, dt, particulas);
    if (evento === 'errou' || evento === 'perdeu') {
      Som.negado();
      coracaoPisca = 0.8;
    }
    if (evento === 'perdeu') derrotaMemoria = MEMORIA_FIM_ESPERA;
    coracaoPisca = Math.max(0, coracaoPisca - dt);
    if (derrotaMemoria > 0) {
      derrotaMemoria -= dt;
      if (derrotaMemoria <= 0 && !derrotado) {
        player.spraying = false;
        player.andando = false;
        derrotado = true;
        CaixaTexto.abrir(mapa.memoria.derrota);
      }
    }
    if (evento === 'acertou') Som.conquista();
    if (evento === 'sumiu') Som.cartaSome();
    if (evento === 'completo') fimMemoria = MEMORIA_FIM_ESPERA;
    if (fimMemoria > 0) {
      fimMemoria -= dt;
      if (fimMemoria <= 0) {
        jato.ativo = false;
        reabastecendo = false;
        player.spraying = false;
        player.andando = false;
        conclusao = { etapa: 'aviso', t: 0, fala: mapa.memoria.fim };
        Som.entrega();
      }
    }
  }

  // o guarda do parque conta quantos pares ainda faltam (depois do primeiro achado)
  function falaComMemoria(npc) {
    const jogo = jogoMemoria();
    if (!jogo || jogo.pares === 0 || jogo.completo) return npc.fala;
    return npc.falaMemoria(jogo.total - jogo.pares);
  }

  function criarCaixas(m) {
    return (m.caixas || []).map((c) => createCaixa(c.x, c.y));
  }

  function criarPortas(m) {
    return (m.portas || []).map((p) => ({ ...createPorta(p.x, p.y, p.cor), danoProibido: p.danoProibido }));
  }

  // caixas, portas, isolamento e focos da sala, criados na primeira visita e lembrados nas seguintes
  function objetosDe(m) {
    if (!memoria[m.nome]) {
      memoria[m.nome] = {
        caixas: criarCaixas(m),
        portas: criarPortas(m),
        isolamento: criarIsolamento(m),
        // os focos: apagados, continuam apagados na volta
        focos: (m.focos || []).map((f) => createFoco(f.x, f.y, f.classe, f)),
        // a porta de aço do elevador, quando ela dá para destruir (fase 2 - A)
        elevadorPorta: m.elevador && m.elevador.arrombavel
          ? { golpes: 0, quebrada: false, tremor: 0 } : null,
        // as caixas-surpresa do jogo da memória (fase 3)
        jogoMemoria: m.memoria ? criarJogoMemoria(m.memoria) : null,
        // alguém preso entre as caixas (fase 2 - B): já foi alcançado? e o que diz agora
        resgate: m.resgate ? { feito: false, fala: null } : null,
        // os índices dos objetos do mapa já retirados (as latas da fase 6)
        retirados: new Set(),
        // a caixa metálica (o quadro elétrico da simulação do treinamento)
        caixaMetalica: m.caixaMetalica ? createCaixaMetalica(m.caixaMetalica.x, m.caixaMetalica.y) : null,
      };
    }
    return memoria[m.nome];
  }

  // a caixa metálica da sala (só a simulação do treinamento tem), ou null
  const caixaMetalica = () => objetosDe(mapa).caixaMetalica;

  // a porta de aço do elevador do mapa atual, se ela puder ser destruída
  function portaDoElevador() {
    return mapa.elevador && mapa.elevador.arrombavel ? objetosDe(mapa).elevadorPorta : null;
  }

  function solidosCaixas() {
    return caixas.filter(caixaInteira).map(solidoCaixa);
  }

  function fitaEquipada(equip) {
    return temItem(equip, 'fita') && equip.itemB === 'fita';
  }

  // O machado na porta do elevador: com a energia do prédio ligada, é choque (fim de jogo), em
  // qualquer andar; sem energia, três golpes arrancam a porta de aço. Devolve true se foi choque.
  const ELEVADOR_FAGULHAS = ['#f8f8f8', '#d0d6e0', '#f8d030'];
  function acertarElevador(area) {
    const ep = portaDoElevador();
    if (!ep || ep.quebrada) return false;
    const el = mapa.elevador;
    const cx = el.porta.x + el.porta.w / 2;
    const corpo = { x: cx - 16, y: el.porta.y + el.porta.h - 23, w: 33, h: 23 };
    if (!rectsIntersect(area, corpo)) return false;
    if (!desligadosEfetivos()[el.circuito]) {
      if (!player.golpeMagico) {
        levarChoque();
        return true;
      }
      cortarEnergiaNoGolpe();
    }
    ep.golpes = player.golpeMagico ? ELEVADOR_GOLPES : ep.golpes + 1;
    ep.tremor = 0.22;
    const dir = DIRS[player.dir];
    const fim = ep.golpes >= ELEVADOR_GOLPES;
    for (let i = 0; i < (fim ? 26 : 10); i++) {
      emit(particulas, {
        x: cx + rand(-12, 12),
        y: el.porta.y + rand(-2, 8),
        vx: rand(-40, 40) + dir.x * 20,
        vy: rand(10, 50),
        drag: 1.5,
        life: rand(0.2, 0.5),
        colors: ELEVADOR_FAGULHAS,
      });
    }
    Som.machadoAcerto();
    if (fim) {
      ep.quebrada = true;
      Som.caixaQuebra();
      if (mulherNoAndar(mapa) && !mulher.solta) liberarMulher(cx, el.porta.y + el.porta.h);
    }
    congelar = 0.06;
    tremor = 0.14;
    return true;
  }

  // O Machado Mágico é imune à eletricidade (o herói não): golpeando algo energizado, ele corta
  // a energia, como o desligamento pedido ao serviço de energia pelo rádio, só que sem recado
  function cortarEnergiaNoGolpe() {
    energia.estado = 'desligada';
    repintarEnergia();
    relerFalas();
    Som.desativarEnergia();
    congelar = 0.06;
    tremor = 0.14;
  }

  // no impacto, o machado acerta as caixas e as portas que estiverem na área logo à frente
  function acertarComMachado() {
    const area = areaDoGolpe(player);
    const magico = !!player.golpeMagico;
    if (energizado(area)) {
      // (na simulação do treinamento, o choque de faz de conta continua valendo)
      if (!magico || mapa.simulacao) {
        levarChoque();
        return;
      }
      cortarEnergiaNoGolpe();
    }
    if (acertarElevador(area)) return;
    // um rato solto na área do golpe morre (fase 10)
    if (mapa.ratos && Ratos.acertar(area, particulas)) {
      congelar = 0.06;
      tremor = 0.14;
      return;
    }
    // o que o próprio mapa deixa quebrar no machado (ex.: a tampa do poço e o bloqueio de latas
    // da fase 10): "alvosMachado": [{ area, ativo(), bater(particulas, dir) }]
    const alvoMapa = (mapa.alvosMachado || []).find((a) => (!a.ativo || a.ativo()) && rectsIntersect(area, a.area));
    if (alvoMapa) {
      alvoMapa.bater(particulas, DIRS[player.dir], magico);
      congelar = 0.06;
      tremor = 0.14;
      return;
    }
    // uma lata de produto inflamável (fase 6) na frente, mais perto que qualquer caixa: explode
    if (acertarInflamavel(area)) return;
    // quem atende o machado como se fosse uma conversa (ex.: o ladrão da fase 6)
    const alvoNpc = npcs.find((n) => n.atendeMachado && n.fala && rectsIntersect(area, n.areaFala));
    if (alvoNpc) {
      CaixaTexto.abrir(alvoNpc.fala);
      if (alvoNpc.aoFalar) {
        alvoNpc.aoFalar();
        relerFalas();
      }
      return;
    }
    let acertou = false;
    // o golpe para na primeira caixa: numa pilha (fase 2 - B), só a mais próxima do herói apanha
    // (a mais próxima do meio da área do golpe, para não pegar uma de lado ou de trás)
    const cx = area.x + area.w / 2;
    const cy = area.y + area.h / 2;
    const perto = (c) => Math.hypot(c.x - cx, c.y - 4 - cy); // o meio da pegada da caixa
    const atingidas = caixas.filter((c) => caixaInteira(c) && rectsIntersect(area, corpoCaixa(c)))
      .sort((a, b) => perto(a) - perto(b)).slice(0, 1);
    atingidas.forEach((c) => {
      acertou = true;
      // a última caixa, com alguém ainda esperando para ser alcançado: só balança
      if (caixaTravada()) {
        c.tremor = 0.22;
        Som.machadoAcerto();
        return;
      }
      // o Machado Mágico quebra com um golpe só: o dano dos golpes anteriores já vem contado
      if (magico) c.golpes = CAIXA_GOLPES - 1;
      baterNaCaixa(c, particulas, DIRS[player.dir]);
    });
    // a caixa metálica (a energizada já deu choque lá em cima, em "energizado(area)")
    const cm = caixaMetalica();
    if (!acertou && cm && !cm.destruida && rectsIntersect(area, corpoCaixaMetalica(cm))) {
      if (magico) cm.golpes = CAIXA_METALICA_GOLPES - 1;
      baterNaCaixaMetalica(cm, particulas, DIRS[player.dir]);
      acertou = true;
    }
    portas.forEach((p) => {
      if (!portaInteira(p) || !rectsIntersect(area, corpoPorta(p))) return;
      if (magico) p.golpes = (p.sprites.golpes || PORTA_GOLPES) - 1;
      baterNaPorta(p, particulas, DIRS[player.dir]);
      acertou = true;
      // porta de quem não corre perigo nenhum: estragá-la é o fim da carreira
      if (p.danoProibido && !derrotado) {
        derrotado = true;
        Som.negado();
        CaixaTexto.abrir(p.danoProibido);
      }
    });
    if (acertou) {
      congelar = 0.06;
      tremor = 0.14;
    }
  }

  // O machado numa lata de produto inflamável ("inflamavel" no objeto) que esteja mais perto do
  // golpe do que qualquer caixa: a lata explode e é fim de jogo. Devolve true se explodiu.
  function acertarInflamavel(area) {
    const cx = area.x + area.w / 2;
    const cy = area.y + area.h / 2;
    const dist = (x, y) => Math.hypot(x - cx, y - 4 - cy);
    const lata = props.filter((p) => p.def.inflamavel && p.solido && rectsIntersect(area, p.solido))
      .sort((a, b) => dist(a.ponto.x, a.ponto.y) - dist(b.ponto.x, b.ponto.y))[0];
    if (!lata) return false;
    const dLata = dist(lata.ponto.x, lata.ponto.y);
    const caixaAntes = caixas.some((c) => caixaInteira(c) && rectsIntersect(area, corpoCaixa(c))
      && dist(c.x, c.y) < dLata);
    if (caixaAntes) return false;
    props = props.filter((p) => p !== lata);
    explodir({ x: lata.ponto.x, cy: lata.ponto.y - 9 });
    return true;
  }

  // ---------- poço do elevador ----------
  // Com a porta de aço arrancada (fase 2 - A), fora do térreo o vão dá no poço. Ele precisa
  // ser interditado (todos os cones do andar marcados com a fita). Sem isso: o herói que pisa
  // no vão cai e some; e, se ele deixa o hall com o poço aberto, 2 segundos depois alguém cai.
  // Nos dois casos, vem o barulho da queda, a mensagem e o fim de jogo.
  const POCO_ESPERA = 2; // segundos fora do hall até alguém cair
  const QUEDA_BARULHO = 1.5; // do início do barulho até a mensagem (o baque fecha o som)

  // o que ameaça os desavisados neste andar: "poco" (sem a porta, o vão dá no poço), "cabine"
  // (o andar da mulher: a cabine fica aberta) ou null (porta inteira, interditado ou térreo)
  function perigoDe(m) {
    const el = m.elevador;
    if (!el || !el.poco) return null;
    const ep = objetosDe(m).elevadorPorta;
    if (!ep || !ep.quebrada) return null;
    const { cones } = objetosDe(m).isolamento;
    if (cones.length > 0 && cones.every((c) => c.marcado)) return null;
    return mulherNoAndar(m) ? 'cabine' : 'poco';
  }

  // o herói pisou no vão do elevador sem a porta (com ou sem interdição)
  function caiuNoPoco() {
    // a fita não segura o herói: a interdição só livra os desavisados
    const ep = mapa.elevador && mapa.elevador.poco && !mulherNoAndar(mapa) ? objetosDe(mapa).elevadorPorta : null;
    if (!ep || !ep.quebrada) return false;
    return pointInRect(player.x + player.w / 2, player.y + player.h - 2, mapa.elevador.porta);
  }

  function iniciarQueda(heroi, tipo = 'poco') {
    const silencio = tipo !== 'poco'; // no andar da mulher, só a mensagem
    queda = {
      t: 0, heroi, silencio,
      fala: silencio ? FALAS_FASE_2A.cabineAberta : FALAS_FASE_2A.pocoDesavisado,
    };
    player.spraying = false;
    player.andando = false;
    player.golpe = null;
    jato.ativo = false;
    reabastecendo = false;
    if (!silencio) Som.quedaNoPoco();
  }

  function atualizarQueda(dt) {
    queda.t += dt;
    if (queda.t < (queda.silencio ? 0 : QUEDA_BARULHO) || derrotado) return;
    derrotado = true;
    // quem cai é o próprio herói: sem mensagem, direto para o game over
    if (!queda.heroi) {
      Som.negado();
      CaixaTexto.abrir(queda.fala);
    }
  }

  // conta o tempo fora do hall de cada andar com o poço aberto (volta a zero ao voltar)
  function vigiarPocos(dt) {
    if (queda || invasao || transicao || passagem) return;
    Object.keys(memoria).forEach((nome) => {
      const m = MAPAS[nome];
      const ep = memoria[nome].elevadorPorta;
      if (!ep) return;
      const perigo = perigoDe(m);
      if (nome === mapa.nome || !perigo) {
        ep.ausente = 0;
        return;
      }
      ep.ausente = (ep.ausente || 0) + dt;
      if (ep.ausente >= POCO_ESPERA && !queda) iniciarQueda(false, perigo);
    });
  }

  // ---------- afogamento ----------
  // Pisou na água de um tanque (fase 9): o tchibum, o herói afundando devagar (o corpo some
  // abaixo da linha d'água), as bolhas subindo e, no fim, o Game Over, sem mensagem.
  const AFOGA_DESCIDA = 1.6; // segundos até sumir de vez
  const AFOGA_FIM = 2.6; // segundos até o fim de jogo
  const AFOGA_PROFUNDIDADE = 30; // px que o sprite desce (mais que a altura dele)

  function iniciarAfogamento() {
    afogamento = { t: 0, linha: Math.round(player.y + player.h), bolha: 0 };
    player.spraying = false;
    player.andando = false;
    player.golpe = null;
    player.animT = 0;
    jato.ativo = false;
    reabastecendo = false;
    const C = mapa.agua.cores;
    const cx = player.x + player.w / 2;
    for (let i = 0; i < 22; i++) {
      emit(particulas, {
        x: cx + rand(-6, 6), y: afogamento.linha - rand(0, 3),
        vx: rand(-50, 50), vy: rand(-90, -30), ay: 260,
        life: rand(0.35, 0.7), colors: [C.espuma, C.brilho, C.clara], fade: false,
      });
    }
    // o tchibum e o gorgolejo
    Som.ruido({ dur: 0.35, volume: 0.3, fonte: 'nes', taxa: 0.6, taxaFinal: 0.2, tipoFiltro: 'lowpass', freq: 1800, freqFinal: 300 });
    Som.tom({ freq: 520, freqFinal: 120, dur: 0.3, tipo: 'triangle', volume: 0.15 });
    for (let i = 0; i < 6; i++) {
      Som.tom({ freq: 300 + i * 70, freqFinal: 700 + i * 90, dur: 0.06, tipo: 'triangle', volume: 0.07, atraso: 0.4 + i * 0.22 });
    }
  }

  function atualizarAfogamento(dt) {
    afogamento.t += dt;
    if (mapa.agua) mapa.agua.atualizar(dt, null, true);
    // as bolhas subindo de onde ele afundou
    afogamento.bolha -= dt;
    if (afogamento.bolha <= 0 && afogamento.t < AFOGA_FIM - 0.4) {
      afogamento.bolha = rand(0.06, 0.18);
      const C = mapa.agua.cores;
      emit(particulas, {
        x: player.x + player.w / 2 + rand(-5, 5), y: afogamento.linha + rand(-2, 1),
        vy: rand(-14, -6), life: rand(0.3, 0.6), size: Math.random() < 0.3 ? 2 : 1, colors: [C.espuma, C.brilho],
      });
    }
    updateParticles(particulas, dt);
    if (afogamento.t >= AFOGA_FIM && !derrotado) derrotado = true;
  }

  // o herói afundando: o sprite desce e só o que está acima da linha d'água aparece; em volta,
  // a roda de ondinhas
  function desenharAfogando(ctx) {
    const a = afogamento;
    const p = clamp(a.t / AFOGA_DESCIDA, 0, 1);
    const desce = Math.round(p * p * AFOGA_PROFUNDIDADE);
    const C = mapa.agua.cores;
    // um balanço de lado a lado, de quem se debate
    const balanco = a.t < AFOGA_DESCIDA ? (Math.floor(a.t * 10) % 2 ? 1 : -1) : 0;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, WORLD_W, a.linha - 1);
    ctx.clip();
    ctx.translate(balanco, desce);
    drawBombeiro(ctx, player);
    ctx.restore();
    // a roda d'água em volta, abrindo e sumindo
    if (a.t >= AFOGA_FIM - 0.3) return;
    const cx = Math.round(player.x + player.w / 2);
    const r = 6 + (Math.floor(a.t * 6) % 5);
    for (let x = -r; x <= r; x++) {
      const dy = Math.round(Math.sqrt(Math.max(0, 1 - (x / r) ** 2)) * 2);
      px(ctx, cx + x, a.linha - 1 - dy, C.espuma);
      px(ctx, cx + x, a.linha - 1 + dy, C.brilho);
    }
  }

  // ---------- choque elétrico ----------
  // Mapas com "eletrificados" têm áreas energizadas (ex.: a casa atingida pelo poste).
  // Encostar nelas, ou acertá-las com o machado, dá choque: a tela treme e é fim de jogo.
  const CHOQUE_TREMOR = 0.6;
  const CHOQUE_DURACAO = 0.95; // depois do tremor, um instante parado antes do Game Over

  function energizado(area) {
    return energia.estado !== 'desligada' && (mapa.eletrificados || []).some((e) => rectsIntersect(area, e));
  }

  // ---------- desligamento da energia ----------
  // Num mapa com áreas energizadas, o herói pode pedir pelo rádio o apoio do serviço de
  // energia. Feito o pedido, passado um tempo o telefone toca (até ser atendido, com o
  // aviso piscando no alto da tela); atendido, vem a confirmação e não há mais choque.
  //
  // ligada -> (pedido pelo rádio) aguardando -> tocando -> (atendeu) desligada
  const ENERGIA_ESPERA = 10; // segundos entre o pedido e a ligação de confirmação
  const ENERGIA_TRIM = 1.2; // cada toque do telefone
  const ENERGIA_PAUSA = 1; // silêncio entre um toque e outro

  // o serviço de energia só tem motivo para ser chamado onde a rede passa (a rua com áreas
  // energizadas e os cômodos "energizado" da casa): com a energia ligada, para pedir o
  // desligamento; com ela cortada, para pedir a religação (que volta a dar choque na hora)
  // o endereço que o serviço de energia cita (mapa.enderecoRede troca o da rua da fase 1)
  function noEndereco(fala) {
    const rua = mapa.enderecoRede;
    if (!rua) return fala;
    const trocar = (t) => t.replace('Rua 12 de Outubro', rua);
    return Array.isArray(fala) ? fala.map(trocar) : trocar(fala);
  }

  function sincronizarApoioEnergia() {
    // o serviço de energia não corta a luz deste lugar: só dá a resposta (ex.: a fábrica da
    // fase 6, que tem o próprio padrão de energia)
    if (mapa.energiaRecusada) {
      Radio.darMotivo('energia', mapa.energiaRecusada);
      return;
    }
    const naRede = !!(mapa.eletrificados || mapa.energizado || mapa.redeEletrica);
    if (naRede && energia.estado === 'ligada') {
      Radio.darMotivo('energia', noEndereco(FALAS_RADIO_PORTATIL.energia), () => {
        energia.estado = 'aguardando';
        energia.t = ENERGIA_ESPERA;
      });
    } else if (naRede && energia.estado === 'desligada' && (!mapa.podeReligar || mapa.podeReligar())) {
      // o mapa pode segurar a religação até a hora certa (podeReligar, ex.: com o fogo da
      // cafeteria apagado, na fase 5), trocar a pergunta de Sim/Não (confirmarReligar) e a
      // fala do serviço (falaReligar) e saber que a energia voltou (aoReligar)
      Radio.darMotivo('energia', noEndereco(mapa.falaReligar || FALAS_RADIO_PORTATIL.energiaReligar), () => {
        energia.estado = 'ligada';
        if (mapa.aoReligar) mapa.aoReligar();
        repintarEnergia();
        relerFalas();
      }, mapa.confirmarReligar || FALAS_RADIO_PORTATIL.energiaConfirmarReligar);
    } else Radio.tirarMotivo('energia');
  }

  // dentro de um cômodo "energizado" (a casa atingida pelo poste), basta a energia estar
  // ligada para o herói levar choque
  function dentroDeEnergizado() {
    return energia.estado !== 'desligada' && !!mapa.energizado;
  }

  function atualizarEnergia(dt) {
    sincronizarApoioEnergia();
    sincronizarApoioSamu();
    sincronizarApoioDaFase();
    if (energia.estado !== 'aguardando' && energia.estado !== 'tocando') return;
    energia.brilho += dt;
    energia.t -= dt;
    if (energia.t > 0) return;
    energia.estado = 'tocando';
    energia.t = ENERGIA_TRIM + ENERGIA_PAUSA;
    Som.telefoneTrim(ENERGIA_TRIM);
  }

  function atenderEnergia() {
    energia.estado = 'desligada';
    repintarEnergia();
    Som.telefoneAtender();
    CaixaTexto.abrir(noEndereco(FALAS_RADIO_PORTATIL.energiaDesligada));
  }

  // "Aperte A para atender o telefone", no alto da tela, com as letras brilhando
  const BRILHO_AVISO = ['#f8d030', '#fff0a0', '#f8f8f8', '#fff0a0'];
  function desenharAvisoTelefone(ctx) {
    const daEquipe = !!mapa.apoio && mapa.apoio.tocando();
    if ((energia.estado !== 'tocando' && !daEquipe) || conclusao) return;
    const texto = FALAS_RADIO_PORTATIL.energiaAtender;
    const w = FONTE.medir(texto) + 20;
    const h = FONTE.ALTURA_LINHA + 6;
    const x = Math.floor((WORLD_W - w) / 2);
    const y = 22;
    ctx.drawImage(janelaSnes(w, h), x, y);
    const brilho = daEquipe ? mapa.apoio.brilho() : energia.brilho;
    const cor = BRILHO_AVISO[Math.floor(brilho * 8) % BRILHO_AVISO.length];
    FONTE.escrever(ctx, texto, x + 10, y + 3, cor);
  }

  // o herói está empurrando o corpo contra algo energizado (a parede o segura a menos
  // de um passo de distância, então o toque alcança pelo menos o passo deste quadro)
  function encostouEmEnergizado(input, dt) {
    const dx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const dy = (input.down ? 1 : 0) - (input.up ? 1 : 0);
    if (!dx && !dy) return false;
    const toque = Math.max(2, PLAYER_SPEED * dt);
    return energizado({ x: player.x + dx * toque, y: player.y, w: player.w, h: player.h })
      || energizado({ x: player.x, y: player.y + dy * toque, w: player.w, h: player.h });
  }

  function levarChoque() {
    // na simulação do treinamento não há choque de verdade: o sargento só avisa que haveria
    if (mapa.simulacao) {
      falharSimulacao();
      return;
    }
    choque = { t: 0 };
    player.spraying = false;
    player.andando = false;
    jato.ativo = false;
    reabastecendo = false;
    tremor = 0;
    Som.choque();
  }

  // estado do choque para o jogo: null, 'tremendo' ou 'fim' (hora do Game Over)
  function estadoChoque() {
    if (!choque) return null;
    return choque.t >= CHOQUE_DURACAO ? 'fim' : 'tremendo';
  }

  // tremida do choque: trancos curtos e nervosos nos dois eixos, em ritmos diferentes
  function tremorDoChoque() {
    if (!choque || choque.t >= CHOQUE_TREMOR) return { x: 0, y: 0 };
    const n = Math.floor(choque.t * 60);
    return { x: (n % 2 ? 1 : -1) * (n % 3 ? 2 : 1), y: Math.floor(n / 2) % 2 ? 1 : -1 };
  }

  // salvo (opcional): o retrato de um jogo salvo, para continuar de onde parou
  function iniciar(mapaAtual, salvo = null) {
    mapa = mapaAtual;
    pedra = null; // a pedra do celular volta ao lugar (ver "pátio do treinamento")
    // o que a fase sorteia ao começar (ex.: o apartamento da ocorrência, na fase 2 - B): vem
    // antes de montar a sala, que pode depender dele; num jogo salvo, retoma o mesmo sorteio
    if (mapa.sorteio) mapa.sorteio.iniciar(salvo && salvo.sorteio);
    // o prazo para terminar a fase (ex.: os 10 minutos da fase 4) começa a correr aqui
    relogio = mapa.tempoLimite ? { t: 0, ...mapa.tempoLimite } : null;
    // a memória das salas e o gato recomeçam já aqui: os NPCs da sala dependem deles
    memoria = {};
    gato = null;
    mulher = null;
    semEnergia = Object.fromEntries(((salvo && salvo.semEnergia) || []).map((c) => [c, true]));
    props = propsDe(mapa);
    npcs = npcsDoMapa(mapa);
    avisos = criarAvisos(mapa);
    solidosFixos = solidosDoCenario(mapa, props, npcs);
    fundo = renderizarFundoDe(mapa, props);
    entrouNaSala();
    placa = mapa.local ? DURACAO_PLACA : 0;
    player = createBombeiro(mapa.spawn.x, mapa.spawn.y);
    if (mapa.spawn.dir) player.dir = mapa.spawn.dir;
    if (salvo) {
      player.x = salvo.jogador.x;
      player.y = salvo.jogador.y;
      player.dir = salvo.jogador.dir;
    }
    jato = createJato();
    Lanterna.apontar(player.dir);
    focos = [];
    semFogo = null;
    particulas = createParticleSystem();
    carga = { ...novaCargaExtintores(), ...(salvo ? salvo.carga : {}) };
    reabastecendo = false;
    recargaAcc = 0;
    esperaSoltarA = false;
    transicao = null;
    memoria = {};
    retiradosNaFase = new Set();
    gato = null;
    conclusao = null;
    prova = null;
    aposTexto = null;
    fimMemoria = 0;
    prazoMarcha = null;
    prazoForma = null;
    // jogo novo ou carregado: nada de marcha em andamento (uma salva no meio dela termina pronta)
    marcha = null;
    horarioMarcha = null;
    entrouNaSala();
    derrotaMemoria = 0;
    coracaoPisca = 0;
    caixas = objetosDe(mapa).caixas;
    portas = objetosDe(mapa).portas;
    isolamento = objetosDe(mapa).isolamento;
    focos = objetosDe(mapa).focos;
    congelar = 0;
    tremor = 0;
    derrotado = false;
    cerco = null;
    invasao = null;
    explosao = null;
    queda = null;
    afogamento = null;
    if (mapa.agua) mapa.agua.reiniciar();
    Ratos.reiniciar();
    mulher = null;
    choque = null;
    energia = { estado: 'ligada', t: 0, brilho: 0 };
    sincronizarApoioEnergia();
    sincronizarApoioSamu();
    if (apoioDaFase) Radio.tirarMotivo(apoioDaFase);
    apoioDaFase = null;
    sincronizarApoioDaFase();
    troca = null;
    passagem = null;
    esperaSoltarPassagem = false;
    CentralRadio.reiniciar();
    sireneMissao = null;
    quest3Espera = 0;
    quedaDeLuz = null;
    viagem = null;
    Sirene.reiniciar();
    circuitoElevador = null;
    naCabine = false;
    Elevador.reiniciar();
    if (mapa.elevador) sortearElevador();
    sortearMulher();
    pedirSocorro();
  }

  // detecta se o jogador está encostado numa borda com vizinho, andando para fora dela
  function detectarTransicao(input) {
    const vizinhos = mapa.vizinhos || {};
    if (input.right && player.x >= WORLD_W - player.w && vizinhos.right) return 'right';
    if (input.left && player.x <= 0 && vizinhos.left) return 'left';
    if (input.down && player.y >= WORLD_H - player.h && vizinhos.down) return 'down';
    if (input.up && player.y <= 0 && vizinhos.up) return 'up';
    return null;
  }

  function iniciarTransicao(dir) {
    const mapaDestino = MAPAS[mapa.vizinhos[dir]];
    const propsDestino = propsDe(mapaDestino);
    const npcsDestino = npcsDoMapa(mapaDestino);
    const solidosDestino = solidosDoCenario(mapaDestino, propsDestino, npcsDestino);
    const margem = 2;
    // ponto onde o herói tocou a borda (saída) e onde ele deve surgir na sala vizinha (entrada);
    // o herói desliza continuamente de um até o outro junto com a câmera, sem travar nem "pular"
    const eixo = (dir === 'left' || dir === 'right') ? 'x' : 'y';
    let saida;
    let entrada;
    if (dir === 'right') { saida = WORLD_W - player.w; entrada = margem; }
    else if (dir === 'left') { saida = 0; entrada = WORLD_W - player.w - margem; }
    else if (dir === 'down') { saida = WORLD_H - player.h; entrada = margem; }
    else { saida = 0; entrada = WORLD_H - player.h - margem; }

    transicao = {
      dir,
      eixo,
      saida,
      entrada,
      progresso: 0,
      tamanho: eixo === 'x' ? WORLD_W : WORLD_H,
      mapaDestino,
      fundoDestino: renderizarFundoDe(mapaDestino, propsDestino),
      propsDestino,
      npcsDestino,
      focosDestino: objetosDe(mapaDestino).focos,
      solidosDestino,
      caixasDestino: objetosDe(mapaDestino).caixas,
      portasDestino: objetosDe(mapaDestino).portas,
      isolamentoDestino: objetosDe(mapaDestino).isolamento,
    };
    player.dir = dir;
    player.andando = true;
    player.spraying = false;
    player.golpe = null;
    reabastecendo = false;
  }

  function concluirTransicao() {
    const t = transicao;
    mapa = t.mapaDestino;
    Elevador.fecharLonge();
    props = t.propsDestino;
    npcs = t.npcsDestino;
    entrouNaSala();
    avisos = criarAvisos(mapa);
    placa = mapa.local ? DURACAO_PLACA : 0;
    focos = t.focosDestino;
    solidosFixos = t.solidosDestino;
    caixas = t.caixasDestino;
    portas = t.portasDestino;
    isolamento = t.isolamentoDestino;
    fundo = t.fundoDestino;
    particulas = createParticleSystem();
    if (t.eixo === 'x') player.x = t.entrada;
    else player.y = t.entrada;
    transicao = null;
  }

  // durante a rolagem, a tela toda desliza a TRANSICAO_VELOCIDADE. O herói continua andando
  // (sem travar) do ponto de saída até o ponto de entrada da próxima sala, sem colidir com nada
  // que ainda esteja entrando em campo, até se encaixar por completo e devolver o controle.
  function atualizarTransicao(dt) {
    transicao.progresso = Math.min(transicao.progresso + TRANSICAO_VELOCIDADE * dt, transicao.tamanho);
    player.animT += dt;
    if (transicao.progresso >= transicao.tamanho) concluirTransicao();
  }

  function atualizarHud(dt, equip) {
    Medidor.atualizar(dt);
    ItemB.atualizar(dt, equip);
  }

  // depois da explosão o herói não faz mais nada: só a bola de fogo e a fumaça seguem
  // (também por baixo do escurecer do Game Over)
  function atualizarExplosao(dt) {
    if (!explosao) return;
    explosao.t += dt;
    tremor = Math.max(0, tremor - dt);
    focos.forEach((f) => { f.t += dt; });
    updateParticles(particulas, dt);
  }

  // Troca de roupa no cabide: escurece devagar, troca no escuro e clareia com o herói
  // já fardado, de frente, com a vinheta de conquista
  const TROCA_ESCURECER = 0.8;
  const TROCA_ESCURO = 0.5;
  const TROCA_CLAREAR = 0.8;
  function atualizarTroca(dt) {
    troca.t += dt;
    player.andando = false;
    player.spraying = false;
    if (!troca.vestiu && troca.t >= TROCA_ESCURECER + TROCA_ESCURO / 2) {
      troca.vestiu = true;
      troca.equip.fardado = !troca.retirar;
      player.recruta = !!troca.retirar;
      player.dir = 'down';
      // sem a roupa, o recruta perde os itens de bombeiro (o B fica vazio, se era um deles)
      if (troca.retirar) {
        const noB = ITENS_MENU.find((it) => it.id === troca.equip.itemB);
        if (noB && !temItem(troca.equip, noB.id)) troca.equip.itemB = null;
      }
    }
    if (troca.t >= TROCA_ESCURECER + TROCA_ESCURO && !troca.tocou) {
      troca.tocou = true;
      if (!troca.retirar) Som.conquista();
    }
    if (troca.t >= TROCA_ESCURECER + TROCA_ESCURO + TROCA_CLAREAR) {
      troca = null;
      esperaSoltarA = true;
    }
  }

  // escuridão da troca de roupa, em degraus (à moda retrô)
  function desenharTroca(ctx) {
    if (!troca) return;
    const t = troca.t;
    let p = 1;
    if (t < TROCA_ESCURECER) p = t / TROCA_ESCURECER;
    else if (t > TROCA_ESCURECER + TROCA_ESCURO) p = 1 - (t - TROCA_ESCURECER - TROCA_ESCURO) / TROCA_CLAREAR;
    const a = Math.ceil(clamp(p, 0, 1) * 8) / 8;
    if (a <= 0) return;
    ctx.globalAlpha = a;
    rect(ctx, 0, 0, WORLD_W, WORLD_H, '#000000');
    ctx.globalAlpha = 1;
  }

  // Passagens com fade (ex.: a porta da rua de uma casa): cada uma tem uma área, a direção
  // em que o herói precisa empurrar e o destino ({ mapa, x, y, dir }). Com "porta", só
  // vale depois que aquela porta da sala foi arrombada.
  const PASSAGEM_ESCURECER = 0.45;
  const PASSAGEM_ESCURO = 0.2;
  const PASSAGEM_CLAREAR = 0.45;
  // a passagem lenta (ex.: a ida para o pátio do treinamento): escurece devagar, como o Game Over
  const PASSAGEM_LENTA = { escurecer: 1.8, escuro: 0.5, clarear: 1 };
  const PASSAGEM_NORMAL = { escurecer: PASSAGEM_ESCURECER, escuro: PASSAGEM_ESCURO, clarear: PASSAGEM_CLAREAR };
  const tempos = (p) => p.tempos || PASSAGEM_NORMAL;

  function passagemEmFrente(input) {
    const corpo = { x: player.x, y: player.y, w: player.w, h: player.h };
    return (mapa.passagens || []).find((p) => input[p.dir] && rectsIntersect(corpo, p.area)
      && (p.porta === undefined || portas[p.porta].quebrada)
      // "liberada": a passagem só vale quando o mapa deixa (ex.: o poço da fase 10, depois de
      // quebrada a tampa)
      && (!p.liberada || p.liberada()));
  }

  // monta a sala de destino e põe o herói no ponto de chegada (no escuro, no meio do fade)
  function entrarEm(destino) {
    const vinhaDoPredio = !!mapa.elevador || Elevador.levando();
    mapa = MAPAS[destino.mapa];
    // a água dos tanques recomeça cheia a cada entrada na sala (fase 9)
    if (mapa.agua) mapa.agua.reiniciar();
    // entrando no prédio, a cabine do elevador está num andar qualquer; mudando de sala
    // lá dentro, a porta que tivesse ficado aberta se fecha
    if (mapa.elevador && !vinhaDoPredio) sortearElevador();
    else Elevador.fecharLonge();
    if (mapa.apoio) mapa.apoio.entrou(mapa.nome);
    sortearMulher();
    props = propsDe(mapa);
    npcs = npcsDoMapa(mapa);
    avisos = criarAvisos(mapa);
    solidosFixos = solidosDoCenario(mapa, props, npcs);
    fundo = renderizarFundoDe(mapa, props);
    placa = mapa.local ? DURACAO_PLACA : 0;
    focos = objetosDe(mapa).focos;
    caixas = objetosDe(mapa).caixas;
    portas = objetosDe(mapa).portas;
    isolamento = objetosDe(mapa).isolamento;
    particulas = createParticleSystem();
    jato = createJato();
    player.x = destino.x;
    player.y = destino.y;
    player.dir = destino.dir;
    Lanterna.apontar(player.dir);
  }

  function atualizarPassagem(dt) {
    passagem.t += dt;
    player.andando = false;
    player.spraying = false;
    const d = tempos(passagem);
    if (!passagem.trocou && passagem.t >= d.escurecer + d.escuro / 2) {
      passagem.trocou = true;
      // o que precisa acontecer no escuro, antes de montar a sala (ex.: recomeçar a simulação)
      if (passagem.aoTrocar) passagem.aoTrocar();
      entrarEm(passagem.destino);
    }
    if (passagem.t >= d.escurecer + d.escuro + d.clarear) {
      passagem = null;
      if (Elevador.trocando()) Elevador.chegar();
      esperaSoltarPassagem = true;
      esperaSoltarA = true;
      pedirSocorro();
    }
  }

  // escuridão da passagem: mais degraus que a da troca de roupa, para o fade sair suave
  function desenharPassagem(ctx) {
    if (!passagem) return;
    const t = passagem.t;
    const d = tempos(passagem);
    let p = 1;
    if (t < d.escurecer) p = t / d.escurecer;
    else if (t > d.escurecer + d.escuro) {
      p = 1 - (t - d.escurecer - d.escuro) / d.clarear;
    }
    const a = Math.ceil(clamp(p, 0, 1) * 16) / 16;
    if (a <= 0) return;
    ctx.globalAlpha = a;
    rect(ctx, 0, 0, WORLD_W, WORLD_H, '#000000');
    ctx.globalAlpha = 1;
  }

  // Penumbra: salas às escuras (mapa.penumbra) têm todas as cores multiplicadas por um
  // tom frio, para o herói, as caixas e os efeitos também ficarem na sombra
  function desenharPenumbra(ctx, cor) {
    if (!cor) return;
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = cor;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    ctx.restore();
  }

  // ---------- gato ----------
  // Mapas com "gato: nome-da-sala" ficam ao alcance dos miados; o gato se esconde numa
  // das caixas daquela sala, sorteada (todas com a mesma chance) quando o herói chega
  // pela primeira vez a um desses mapas. Estados: escondido (na caixa) -> solto (a caixa
  // quebrou, ele está sentado no lugar dela) -> resgatado (o herói encostou nele e o leva
  // consigo, no topo da tela) -> entregue (a quem o esperava: missão concluída).
  const MIADO_ESPERAS = [5, 15, 30]; // segundos até cada miado; depois do terceiro, recomeça
  const MIADO_VOLUME = 0.3;

  function atualizarGato(dt) {
    if (gato) gato.brilho = Math.max(0, gato.brilho - dt);
    if (!mapa.gato) {
      // fora da casa não se ouve o gato: a contagem recomeça quando o herói voltar
      if (gato) Object.assign(gato, { miadoT: 0, miadoI: 0 });
      return;
    }
    if (!gato) {
      // com alguém preso na sala (fase 2 - B), o gato só se esconde depois que ela é alcançada
      const sala = MAPAS[mapa.gato];
      if (sala.resgate && !objetosDe(sala).resgate.feito) return;
      esconderGato(mapa.gato);
    }
    if (gato.estado === 'resgatado' || gato.estado === 'entregue') return;
    gato.t += dt;
    gato.pulo = Math.max(0, gato.pulo - dt);
    const naSalaDele = mapa.nome === gato.mapa;
    const caixa = naSalaDele && caixas[gato.caixa];

    // miados: sempre altos e claros, em qualquer cômodo da casa
    gato.miadoT += dt;
    if (gato.miadoT >= MIADO_ESPERAS[gato.miadoI]) {
      gato.miadoT = 0;
      gato.miadoI = (gato.miadoI + 1) % MIADO_ESPERAS.length;
      Som.miado(MIADO_VOLUME);
    }

    // a caixa quebrou: ele pula para fora e senta onde ela estava
    if (gato.estado === 'escondido' && caixa && caixa.quebrada) {
      Object.assign(gato, { estado: 'solto', x: caixa.x, y: caixa.y - 2, pulo: GATO_PULO_S });
      Som.miado(MIADO_VOLUME);
    }

    // encostou no gato: resgatado
    const corpo = { x: player.x, y: player.y, w: player.w, h: player.h };
    if (gato.estado === 'solto' && naSalaDele && gato.pulo <= 0 && rectsIntersect(corpo, areaGato(gato))) {
      gato.estado = 'resgatado';
      gato.brilho = 0.6;
      player.andando = false;
      player.spraying = false;
      esperaSoltarA = true;
      Som.miado(MIADO_VOLUME);
      Som.conquista();
      CaixaTexto.abrir(FALAS_GATO.resgatado);
    }
  }

  // o gato vai para uma das caixas ainda inteiras da sala "nome", sorteada
  function esconderGato(nome) {
    const caixasDaSala = objetosDe(MAPAS[nome]).caixas;
    const inteiras = caixasDaSala.map((c, i) => i).filter((i) => caixaInteira(caixasDaSala[i]));
    gato = {
      mapa: nome, caixa: inteiras[Math.floor(Math.random() * inteiras.length)], estado: 'escondido',
      x: 0, y: 0, t: 0, pulo: 0, miadoT: 0, miadoI: 0, brilho: 0,
    };
  }

  // ---------- presa entre as caixas ----------
  // Mapas com "resgate" têm um NPC com "presa: true", cercado de caixas. Ao entrar na sala,
  // ela pede socorro (resgate.chegada). Aberto o caminho até ela, falar com ela é o resgate:
  // ela agradece (resgate.falas) e o gato se esconde numa das caixas que sobraram. Se o
  // herói quebrar tudo antes, a última caixa não quebra até ele falar com ela, e aí a fala é
  // outra (resgate.falasUltimaCaixa): o gato está justamente nessa caixa.
  function resgateDe(m) {
    return m.resgate ? objetosDe(m).resgate : null;
  }

  function caixasInteiras() {
    return caixas.filter(caixaInteira).length;
  }

  // a caixa que sobrou fica travada enquanto ninguém falou com a presa
  function caixaTravada() {
    const r = resgateDe(mapa);
    return !!r && !r.feito && caixasInteiras() <= 1;
  }

  // o que ela diz e se sossega, conforme o andamento (recriada a cada visita à sala)
  function ajustarPresa(m, n) {
    const r = resgateDe(m);
    if (r && r.fala) n.fala = r.fala;
    if (gato && gato.estado === 'entregue') {
      n.parada = true;
      n.fala = n.recebeGato;
    }
  }

  function resgatar(npc) {
    const r = resgateDe(mapa);
    const falas = caixasInteiras() <= 1 ? mapa.resgate.falasUltimaCaixa : mapa.resgate.falas;
    r.feito = true;
    // depois, enquanto o gato não aparece, ela repete o último pedido
    r.fala = falas[falas.length - 1];
    npc.fala = r.fala;
    Som.conquista();
    CaixaTexto.abrir(falas);
    if (mapa.gato && !gato) esconderGato(mapa.gato);
  }

  // entrou na sala e ela ainda está presa: o pedido de socorro
  function pedirSocorro() {
    // o que o mapa faz quando o herói chega (ex.: o pedido de socorro abafado, na fase 6)
    if (mapa.aoEntrar) mapa.aoEntrar();
    const r = resgateDe(mapa);
    if (r && !r.feito) CaixaTexto.abrir(mapa.resgate.chegada);
  }

  // o gato solto, para a ordenação por profundidade (só na sala em que ele está)
  function camadasGato(ctx, m) {
    if (!gato || gato.estado !== 'solto' || m.nome !== gato.mapa) return [];
    return [{ y: gato.y, draw: () => drawGato(ctx, gato) }];
  }

  // ---------- missão concluída ----------
  // De posse do gato, falar com o NPC que tem "recebeGato" (a fala de agradecimento) entrega
  // o bichinho e conclui a missão:
  //
  // aviso ("Você entregou o gato.") -> agradecimento (a fala do NPC) -> letreiro ("MISSÃO
  // CONCLUÍDA" com a fanfarra; a fase fica congelada e, passada a espera, um botão segue
  // adiante) -> saindo (a tela escurece devagar) -> fim (o jogo leva o herói ao quartel)
  //
  // Com "continuaDepois" no NPC, a missão ainda tem uma etapa seguinte: depois do
  // agradecimento o jogo segue normalmente (sem letreiro nem volta ao quartel).
  const CONCLUSAO_ESPERA = 2; // segundos congelado até aparecer o "Aperte um botão"
  const CONCLUSAO_ESCURECER = 1.4;
  const CONCLUSAO_ESCURO = 0.3; // um instante no preto antes de voltar ao quartel

  function entregarGato(npc) {
    gato.estado = 'entregue';
    npc.parada = true;
    conclusao = { etapa: 'aviso', t: 0, fala: npc.recebeGato, continua: !!npc.continuaDepois };
    if (npc.continuaDepois) npc.fala = npc.recebeGato;
    // o que a fase faz com a entrega (ex.: na fase 2 - B, passar à etapa do ladrão)
    if (npc.aoEntregar) npc.aoEntregar();
    jato.ativo = false;
    reabastecendo = false;
    Som.entrega();
    CaixaTexto.abrir(FALAS_GATO.entregue);
  }

  // só é chamada com a caixa de texto fechada: cada mensagem lida empurra para a etapa seguinte
  function atualizarConclusao(dt) {
    const c = conclusao;
    c.t += dt;
    if (c.etapa === 'aviso') {
      c.etapa = 'agradecimento';
      CaixaTexto.abrir(c.fala);
    } else if (c.etapa === 'agradecimento' && c.continua) {
      conclusao = null;
      esperaSoltarA = true;
    } else if (c.etapa === 'agradecimento') {
      c.etapa = 'letreiro';
      c.t = 0;
      Som.fanfarra();
    } else if (c.etapa === 'letreiro') {
      if (c.t >= CONCLUSAO_ESPERA && (apertou('a') || apertou('b') || apertou('start')) && c.fica) {
        // sem volta ao quartel nem troca de farda (a quest 1 do soldado): o jogo segue ali mesmo
        conclusao = null;
        esperaSoltarA = true;
        Som.avancar();
      } else if (c.t >= CONCLUSAO_ESPERA && (apertou('a') || apertou('b') || apertou('start')) && c.depois) {
        // sem volta ao quartel (a promoção): a tela escurece, o herói troca de farda no
        // escuro e, ao clarear, vem a mensagem e o jogo segue
        c.etapa = 'trocando';
        c.saida = 0;
        Som.avancar();
      } else if (c.t >= CONCLUSAO_ESPERA && (apertou('a') || apertou('b') || apertou('start'))) {
        c.etapa = 'saindo';
        c.saida = 0;
        Som.avancar();
      }
    } else if (c.etapa === 'saindo') {
      c.saida += dt;
      if (c.saida >= CONCLUSAO_ESCURECER + CONCLUSAO_ESCURO) c.etapa = 'fim';
    } else if (c.etapa === 'trocando') {
      c.saida += dt;
      if (c.saida >= CONCLUSAO_ESCURECER + CONCLUSAO_ESCURO / 2 && player.patente !== Missoes.patente()) {
        player.patente = Missoes.patente();
        player.dir = 'down';
      }
      if (c.saida >= CONCLUSAO_ESCURECER + CONCLUSAO_ESCURO + PROMOCAO_CLAREAR) {
        conclusao = null;
        esperaSoltarA = true;
        CaixaTexto.abrir(c.depois);
      }
    }
  }

  const PROMOCAO_CLAREAR = 1; // segundos para a tela voltar, já com a farda nova

  // Salas com "concluiApagando" (ex.: o apartamento da fase 2 - F): apagado o último foco,
  // depois de 2 segundos vem o "MISSÃO CONCLUÍDA" (sem fala antes). Com uma lista de nomes de
  // salas no lugar do true (ex.: a rua e as salas do galpão da fase 4), contam os focos de
  // todas elas: a missão só conclui com o último foco da fase apagado, esteja onde estiver.
  // Começada, a contagem não para nem recomeça nas trocas de sala: corre também durante elas,
  // e a missão se conclui na sala em que o herói estiver.
  const PAUSA_FIM_DO_FOGO = 2; // segundos

  function focosParaConcluir() {
    if (!Array.isArray(mapa.concluiApagando)) return focos;
    return mapa.concluiApagando.flatMap((nome) => objetosDe(MAPAS[nome]).focos);
  }

  function vigiarFimDoFogo(dt) {
    if (conclusao || derrotado) return;
    if (semFogo === null) {
      if (!mapa.concluiApagando) return;
      const todos = focosParaConcluir();
      if (!todos.length || !todos.every((f) => f.extinto)) return;
      semFogo = 0;
    }
    semFogo += dt;
    if (semFogo < PAUSA_FIM_DO_FOGO) return;
    player.spraying = false;
    player.andando = false;
    jato.ativo = false;
    reabastecendo = false;
    conclusao = { etapa: 'agradecimento', t: 0 };
  }

  // Fases com "tempoLimite" ({ segundos, fala }) no mapa em que começam: o prazo corre desde
  // o início da fase, em qualquer sala (só para com o menu ou uma mensagem aberta). Vencido,
  // tudo congela, vem a fala e, fechada, é fim de jogo.
  function vigiarRelogio(dt) {
    if (!relogio || derrotado) return;
    relogio.t += dt;
    if (relogio.bonus) relogio.bonus = Math.max(0, relogio.bonus - dt);
    if (relogio.t < relogio.segundos) return;
    player.spraying = false;
    player.andando = false;
    player.golpe = null;
    jato.ativo = false;
    reabastecendo = false;
    derrotado = true;
    Som.negado();
    CaixaTexto.abrir(relogio.fala);
    relogio = null;
  }

  // segredo do terço: com o relógio abaixo de 0:30 (0:29 ou menos), rezar acrescenta 1 minuto,
  // e o relógio pisca em verde por 5 s
  const BONUS_TERCO = 60;
  const BONUS_TERCO_PISCA = 5;
  function bonusDoTerco() {
    if (!relogio || derrotado || conclusao) return false;
    const resta = Math.ceil(relogio.segundos - relogio.t);
    if (resta > 29) return false;
    // (tempoLimite.bonusTerco troca o minuto de sempre; ex.: só 20 s, na fase 11)
    relogio.segundos += relogio.bonusTerco || BONUS_TERCO;
    relogio.bonus = BONUS_TERCO_PISCA;
    return true;
  }

  // estado da conclusão para o jogo: null, 'andamento' ou 'fim' (hora de voltar ao quartel)
  function estadoConclusao() {
    if (!conclusao) return null;
    return conclusao.etapa === 'fim' ? 'fim' : 'andamento';
  }

  function desenharConclusao(ctx) {
    const c = conclusao;
    if (!c || c.etapa === 'aviso' || c.etapa === 'agradecimento') return;
    if (c.etapa === 'trocando') {
      // o letreiro some no escuro e a tela clareia com o herói de farda nova
      const fim = CONCLUSAO_ESCURECER + CONCLUSAO_ESCURO;
      let p = 1;
      if (c.saida < CONCLUSAO_ESCURECER) p = c.saida / CONCLUSAO_ESCURECER;
      else if (c.saida > fim) p = 1 - (c.saida - fim) / PROMOCAO_CLAREAR;
      p = clamp(p, 0, 1);
      if (c.saida < CONCLUSAO_ESCURECER) MissaoConcluida.desenhar(ctx, c.t, false);
      ctx.globalAlpha = Math.ceil(p * p * (3 - 2 * p) * 24) / 24;
      rect(ctx, 0, 0, WORLD_W, WORLD_H, '#000000');
      ctx.globalAlpha = 1;
      return;
    }
    MissaoConcluida.desenhar(ctx, c.t, c.etapa === 'letreiro' && c.t >= CONCLUSAO_ESPERA);
    desenharRelogio(ctx); // o tempo final, aceso por cima do véu (ver mostraFinal)
    if (c.etapa === 'letreiro') return;
    // escurece suave, em degraus bem finos (como no Game Over)
    const p = c.etapa === 'fim' ? 1 : Math.min(1, c.saida / CONCLUSAO_ESCURECER);
    ctx.globalAlpha = Math.ceil(p * p * (3 - 2 * p) * 24) / 24;
    rect(ctx, 0, 0, WORLD_W, WORLD_H, '#000000');
    ctx.globalAlpha = 1;
  }

  // ---------- área de risco ----------
  // Mapas com "isolar: nome-da-sala" têm prazo para o herói cercar a área de risco daquela
  // sala (marcar todos os cones dela com a fita). O prazo corre em qualquer um desses mapas
  // (na rua ou dentro da casa). Vencido sem o cerco, o herói trava e o NPC de "invasao"
  // corre pela rota até a área de risco (se o herói não estiver lá para ver, passa só um
  // instante); aí vem a mensagem e o fim de jogo.
  //
  // Opcional, em "invasao": "prazo" (segundos, no lugar dos 60 de sempre) e "entra" ({ x, y }):
  // o NPC não está na sala e, vencido o prazo com o herói nela, aparece ali (ex.: pela porta
  // do apartamento, na fase 2 - B) antes de seguir a rota; "soNaSala": o prazo só corre
  // com o herói nessa sala e é zerado quando ele sai. O prazo só começa depois de
  // terminada a passagem (o fade) que trouxe o herói para a sala. "visivel": numa sala às
  // escuras, o invasor vem com uma claridade em volta, para dar para vê-lo entrar.
  const PRAZO_ISOLAMENTO = 60; // segundos
  const INVASAO_VELOCIDADE = 64; // pixels por segundo da corrida do NPC
  const INVASAO_ESPERA = 1.2; // herói travado, sem ver a invasão, até a mensagem aparecer

  function isolado(nomeDoMapa) {
    const { cones } = objetosDe(MAPAS[nomeDoMapa]).isolamento;
    return cones.length > 0 && cones.every((c) => c.marcado);
  }

  // O prazo começa ao entrar no primeiro mapa com "isolar" e, daí em diante, corre em qualquer
  // lugar (inclusive de volta na rua). A sala a isolar e o NPC da invasão ficam guardados.
  function atualizarCerco(dt) {
    if (invasao) return;
    if (!cerco) {
      if (!mapa.isolar || passagem) return;
      const cfg = mapa.invasao || MAPAS[mapa.isolar].invasao;
      cerco = {
        t: 0, feito: false, sala: mapa.isolar, invasao: cfg, mapa: mapa.nome,
        prazo: (cfg && cfg.prazo) || PRAZO_ISOLAMENTO,
      };
    }
    if (cerco.feito) return;
    if (isolado(cerco.sala)) cerco.feito = true;
    // com "soNaSala", o prazo só corre com o herói na sala em que ele começou (e fora dela,
    // inclusive durante o fade de volta, é zerado: ao entrar de novo, recomeça do zero)
    else if (cerco.invasao && cerco.invasao.soNaSala && (mapa.nome !== cerco.mapa || passagem)) cerco.t = 0;
    // com "soNasSalas" (lista de salas), o mesmo, mas valendo em qualquer uma delas (ex.: o
    // pet shop da fase 7): fora delas, ou no fade entre uma e outra, zera
    else if (cerco.invasao && cerco.invasao.soNasSalas
      && (!cerco.invasao.soNasSalas.includes(mapa.nome) || passagem)) cerco.t = 0;
    else cerco.t += dt;
  }

  function iniciarInvasao() {
    // com "soNasSalas", cada sala tem a própria porta por onde o invasor entra (mapa.invasao)
    const varias = cerco.invasao && cerco.invasao.soNasSalas && mapa.invasao;
    const cfg = varias ? mapa.invasao : cerco.invasao;
    let npc = cfg ? npcs.find((n) => n.tipo === cfg.npc) : null;
    // o invasor vem de fora: entra pela porta da sala em que o prazo começou
    if (!npc && cfg && cfg.entra && (mapa.nome === cerco.mapa || varias)) {
      npc = criarNpc({ tipo: cfg.npc, ...cfg.entra });
      npcs.push(npc);
    }
    invasao = {
      t: 0, npc, rota: npc ? cfg.rota.slice() : [], fala: (cfg && cfg.fala) || FALAS_MORADORA.invadiu,
      visivel: !!(cfg && cfg.visivel),
    };
    player.spraying = false;
    player.andando = false;
    player.golpe = null;
    jato.ativo = false;
    reabastecendo = false;
    if (npc) npc.fala = null;
  }

  function atualizarInvasao(dt) {
    invasao.t += dt;
    const n = invasao.npc;
    if (n && invasao.rota.length) {
      const alvo = invasao.rota[0];
      const dx = alvo.x - n.x;
      const dy = alvo.y - n.y;
      const dist = Math.hypot(dx, dy);
      const passo = INVASAO_VELOCIDADE * dt;
      if (Math.abs(dx) >= Math.abs(dy)) n.andar = dx < 0 ? 'left' : 'right';
      else n.andar = dy < 0 ? 'up' : 'down';
      if (dist <= passo) {
        n.x = alvo.x;
        n.y = alvo.y;
        invasao.rota.shift();
      } else {
        n.x += (dx / dist) * passo;
        n.y += (dy / dist) * passo;
      }
      n.sortY = n.y;
      n.t += dt;
      return;
    }
    if (!n && invasao.t < INVASAO_ESPERA) return;
    derrotado = true;
    Som.negado();
    CaixaTexto.abrir(invasao.fala);
  }

  // Salas escuras (mapa.escuro): breu total, menos o que a lanterna do capacete ilumina.
  // p: o herói como aparece na tela (durante a rolagem ele não está em player.x/y)
  function desenharEscuridao(ctx, p, luzes) {
    const s = posSpriteBombeiro(p);
    Lanterna.desenhar(ctx, { x: s.x + 8, y: s.y + 15 }, !p.recruta, luzes);
    drawLanternaCapacete(ctx, p);
  }

  function atualizar(dt, input, equip) {
    if (semRoupaDeCombate()) equip.fardado = false;
    player.recruta = !equip.fardado;
    player.comExtintor = comExtintor(equip);
    // a roupa da patente; na promoção, a nova só aparece depois do fade (ver atualizarConclusao)
    if (!conclusao || !conclusao.depois) player.patente = mapa.trajeGala ? 'capitão' : Missoes.patente();
    // missão concluída: a fase fica congelada (nem o prazo do isolamento corre mais)
    if (conclusao) {
      atualizarConclusao(dt);
      return;
    }
    // a cena final do mapa (ex.: a benção, na igreja): sem controle nem menu, só a animação
    if (mapa.cenaFinal && mapa.cenaFinal.ativa()) {
      npcs.forEach((n) => { n.t += dt; });
      mapa.cenaFinal.atualizar(dt, player);
      return;
    }
    if (prova) {
      atualizarProva();
      atualizarHud(dt, equip);
      return;
    }
    if (aposTexto) {
      const abrir = aposTexto;
      aposTexto = null;
      player.spraying = false;
      player.andando = false;
      abrir(equip);
      atualizarHud(dt, equip);
      return;
    }
    if (vigiarSireneMissao(dt)) {
      atualizarHud(dt, equip);
      return;
    }
    placa = Math.max(0, placa - dt);
    if (!explosao && !choque && !queda && !invasao) vigiarRelogio(dt);
    Lanterna.atualizar(dt, player.dir);
    if (!explosao && !choque) atualizarCerco(dt);
    if (!explosao && !choque && !queda) vigiarPocos(dt);
    if (!explosao && !choque && !invasao) atualizarEnergia(dt);
    // a contagem do fim do fogo segue durante a troca de sala (a conclusão vem depois dela)
    if ((passagem || transicao) && semFogo !== null) semFogo += dt;
    if (passagem) {
      atualizarPassagem(dt);
      atualizarHud(dt, equip);
      return;
    }
    if (troca) {
      atualizarTroca(dt);
      atualizarHud(dt, equip);
      return;
    }
    if (explosao) {
      atualizarExplosao(dt);
      atualizarHud(dt, equip);
      return;
    }
    if (choque) {
      choque.t += dt;
      atualizarHud(dt, equip);
      return;
    }
    if (queda) {
      atualizarQueda(dt);
      atualizarHud(dt, equip);
      return;
    }
    if (afogamento) {
      atualizarAfogamento(dt);
      atualizarHud(dt, equip);
      return;
    }
    if (transicao) {
      atualizarTransicao(dt);
      atualizarHud(dt, equip);
      return;
    }
    if (vigiarFarda(dt, equip)) {
      atualizarHud(dt, equip);
      return;
    }
    // elevador: com o herói lá dentro e a porta fechando (ou a cabine andando), ele só espera
    atualizarElevador(dt);
    if (passagem || Elevador.levando()) {
      player.andando = false;
      player.spraying = false;
      atualizarHud(dt, equip);
      return;
    }
    // o prazo do isolamento venceu: daqui em diante o herói não faz mais nada
    if (!invasao && cerco && !cerco.feito && cerco.t >= cerco.prazo) iniciarInvasao();
    if (invasao) {
      atualizarInvasao(dt);
      updateIsolamento(isolamento, dt);
      updateParticles(particulas, dt);
      atualizarHud(dt, equip);
      return;
    }

    tremor = Math.max(0, tremor - dt);
    if (congelar > 0) {
      congelar -= dt;
      // o jato continua soando durante a pausinha do impacto
      pedirSons(equip);
      atualizarHud(dt, equip);
      return;
    }

    // os tanques d'água (fase 9): o ciclo corre sempre; enquanto a água desce, o herói espera
    if (mapa.agua) {
      mapa.agua.atualizar(dt, particulas);
      if (mapa.agua.segura()) {
        player.andando = false;
        player.spraying = false;
        player.animT = 0;
        jato.ativo = false;
        reabastecendo = false;
        updateParticles(particulas, dt);
        atualizarHud(dt, equip);
        return;
      }
    }

    npcs.forEach((n) => { n.t += dt; });
    andarNpcs(dt);
    atualizarFila(dt, equip);
    atualizarTreino(dt, equip);

    // central de rádio: o chiado ao ligar segura o herói parado até a mensagem aparecer;
    // se o telefone tocar as 5 vezes sem ninguém atender, vem a bronca do sargento
    const eventoRadio = CentralRadio.atualizar(dt);
    if (eventoRadio === 'sintonizou') CaixaTexto.abrir(FALAS_RADIO.ligada);
    if (eventoRadio === 'ninguemAtendeu') {
      derrotado = true;
      Som.negado();
      CaixaTexto.abrir(FALAS_RADIO.demitido(Missoes.patente()));
    }
    if (eventoRadio || CentralRadio.sintonizando()) {
      player.spraying = false;
      player.andando = false;
      esperaSoltarA = true;
      atualizarHud(dt, equip);
      return;
    }

    // a equipe de apoio (fase 11): o fade da chegada, o telefone, a distribuição pelas salas e o
    // trabalho dos soldados, estejam onde estiverem
    if (mapa.apoio && mapa.apoio.atualizar(dt, {
      mapa: mapa.nome, heroi: player, npcs, particulas, livre, adicionarNpc, relerFalas,
      focosDe: (nome) => objetosDe(MAPAS[nome]).focos,
    })) {
      player.spraying = false;
      player.andando = false;
      jato.ativo = false;
      reabastecendo = false;
      esperaSoltarA = true;
      updateParticles(particulas, dt);
      atualizarHud(dt, equip);
      return;
    }

    // com o telefone tocando, o "A" é atender (antes de qualquer outra coisa)
    if (energia.estado === 'tocando' && apertou('a') && !player.golpe) {
      player.spraying = false;
      player.andando = false;
      esperaSoltarA = true;
      atenderEnergia();
      atualizarHud(dt, equip);
      return;
    }

    // dentro da cabine do elevador, o "A" é o painel dos andares
    if (dentroDoElevador() && apertou('a') && !player.golpe) {
      abrirPainelElevador();
      atualizarHud(dt, equip);
      return;
    }

    // a pedra do celular, no pátio: "A" ou "B" ergue ou põe no chão (antes de conversar)
    if (pedra && !player.golpe && (apertou('a') || apertou('b')) && mexerNaPedra(equip)) {
      player.spraying = false;
      player.andando = false;
      esperaSoltarA = true;
      atualizarHud(dt, equip);
      return;
    }
    // as caixas de treinamento (quest 1 do soldado): "A" ou "B" ergue ou põe no chão
    if (!player.golpe && (apertou('a') || apertou('b')) && mexerNaCaixaTreino(equip)) {
      player.spraying = false;
      player.andando = false;
      esperaSoltarA = true;
      atualizarHud(dt, equip);
      return;
    }

    // de frente para alguém (ou para algo com que dá para mexer), o "A" é conversar/mexer
    // (e não jogar água); depois disso, o jato só volta quando o "A" for solto
    const conversa =!player.golpe && apertou('a') && npcEmFrente();
    const objeto = !conversa && !player.golpe && apertou('a') && interacaoEmFrente();
    // de frente para uma caixa-surpresa, o "A" a vira (mesmo que não dê agora: nada de jato nela)
    const carta = !conversa && !objeto && !player.golpe && apertou('a') && cartaDoHeroi();
    if (carta) {
      player.spraying = false;
      player.andando = false;
      esperaSoltarA = true;
      if (virarCarta(jogoMemoria(), carta)) Som.virarCarta();
      atualizarHud(dt, equip);
      return;
    }
    if (conversa || objeto) {
      player.spraying = false;
      player.andando = false;
      esperaSoltarA = true;
      if (conversa && broncaDaFarda(conversa, equip)) CaixaTexto.abrir(broncaDaFarda(conversa, equip));
      // com a sirene da missão: boa sorte (plantonista e recepcionista) ou "Depressa!" (sargento)
      else if (conversa && missaoLiberada(equip) && falaDaMissao(conversa)) CaixaTexto.abrir(falaDaMissao(conversa));
      // a quest 3 do sargento: o trovão derrubou a rede do quartel
      else if (conversa && quest3Falha(equip) && falaDaFalha(conversa)) CaixaTexto.abrir(falaDaFalha(conversa));
      // a quest do relatório: o capitão pede e depois recebe o relatório
      else if (conversa && conversa.recusaRecruta === 'sargento' && relatorioPendente(equip)
        && !CentralRadio.ligada()) falarRelatorio(equip);
      // o herói virou sargento: na primeira conversa, o antigo sargento conta que é capitão
      else if (conversa && conversa.recusaRecruta === 'sargento' && Missoes.patente() === 'sargento'
        && !equip.capitaoApresentado) {
        equip.capitaoApresentado = true;
        CaixaTexto.abrir(FALAS_QUARTEL.capitao);
      }
      // a quest 1 do soldado: o sargento do salão manda levar as caixas de treinamento
      else if (conversa && conversa.recusaRecruta === 'sargento' && quest1Pendente(equip)
        && (!equip.quest1 || equip.quest1 === 'caixas') && !CentralRadio.ligada()) falarQuest1(equip);
      // a quest 2 do cabo: o sargento do salão manda procurar a recepcionista (Natal)
      else if (conversa && conversa.recusaRecruta === 'sargento' && quest2Pendente(equip)
        && (!equip.quest2 || equip.quest2 === 'recepcionista') && !CentralRadio.ligada()) falarQuest2();
      // a compra de Natal não cumpriu a missão: a bronca do sargento e o fim de jogo
      else if (conversa && conversa.recusaRecruta === 'sargento' && quest2Pendente(equip)
        && equip.quest2 === 'fracasso') broncaQuest2(equip);
      // a recepcionista leva às compras de Natal na loja Rondon
      else if (conversa && conversa.recebeFormulario && quest2Pendente(equip)
        && equip.quest2 === 'recepcionista') falarComprasNatal(equip);
      // com o rádio ligado, o sargento do salão só manda prestar atenção na missão
      else if (conversa && conversa.recusaRecruta === 'sargento' && CentralRadio.ligada()) {
        CaixaTexto.abrir(FALAS_RADIO.atencaoMissao(Missoes.patente()));
      } else if (conversa && conversa.recebeGato && gato && gato.estado === 'resgatado') entregarGato(conversa);
      else if (conversa && conversa.presa && !resgateDe(mapa).feito) resgatar(conversa);
      else if (conversa && conversa.encerra) encerrarCom(conversa);
      else if (conversa && conversa.fechaMissao) falarComPorteiro(conversa);
      else if (conversa && conversa.falaMemoria) CaixaTexto.abrir(falaComMemoria(conversa));
      else if (conversa && conversa.falasProprias) falarNaFila(conversa);
      else if (conversa && conversa.recebeFormulario && Missoes.patente() === 'recruta') atenderCandidato(equip);
      else if (conversa && conversa.instrutorPatio && presoNoPatio(equip)) falarNoPatio(equip);
      else if (conversa && conversa.instrutorFogo && noTreinoFogo(equip)) falarNoTreinoFogo(equip);
      else if (conversa && conversa.promove && Missoes.apto()) convocarParaPromocao();
      else if (conversa && conversa.recusaRecruta && Missoes.patente() === 'recruta' && equip.treinoParte1) {
        // a parte 1 do treinamento encerrada: o sargento explica o estágio do rádio (de novo)
        // e o plantonista só comenta
        // e, depois do "Alguma dúvida?" respondido, só lembra de ligar o rádio; concluído o
        // treinamento (o de combate a incêndio), ele convoca para a prova de soldado
        if (conversa.recusaRecruta === 'sargento' && equip.treinoFinal === 'concluido') convocarParaPromocao();
        else if (conversa.recusaRecruta === 'sargento' && equip.estagio) CaixaTexto.abrir(FALAS_RECRUTAMENTO.comecarEstagio);
        else if (conversa.recusaRecruta === 'sargento') explicarEstagio(equip);
        else CaixaTexto.abrir(FALAS_RECRUTAMENTO.plantonistaParte1);
      } else if (conversa && conversa.recusaRecruta && recusaDe(conversa, equip)) recusar(recusaDe(conversa, equip));
      else if (conversa && conversa.recusaRecruta && Missoes.patente() === 'recruta') entrevistar(equip);
      else if (conversa) CaixaTexto.abrir(falaDoNpc(conversa));
      else INTERACOES[objeto.interacao](equip, objeto.ponto, objeto.prop);
      // o que a fase faz quando se fala com ele (ex.: liberar a polícia no rádio)
      if (conversa && conversa.aoFalar && !conclusao) {
        conversa.aoFalar();
        relerFalas();
      }
      atualizarHud(dt, equip);
      return;
    }

    // o extintor é sempre o botão A; o B usa o item equipado (o recruta sem a roupa de combate não tem nenhum dos dois)
    if (temItem(equip, 'machado') && equip.itemB === 'machado' && apertou('b') && !player.golpe) {
      iniciarGolpe(player, !!equip.machadoMagico);
      Som.machadoGolpe();
      // só de brandir o machado, os ratos da sala ficam alucinados (fase 10)
      if (mapa.ratos) Ratos.alertar();
    }
    if (fitaEquipada(equip) && apertou('b')) usarFita(isolamento, player);

    const solidos = solidosFixos.concat(focos.filter(focoBloqueia).map(solidoFoco), solidosCaixas(),
      caixaMetalica() ? [solidoCaixaMetalica(caixaMetalica())] : [],
      solidosElevador(), solidosJogoMemoria(jogoMemoria()),
      mapa.apoio ? mapa.apoio.solidos(player) : [],
      pedra && !pedra.carregada ? [solidoPedra(pedra)] : [], caixasTreinoAqui(equip).map(solidoCaixaTreino));
    const antesX = player.x;
    const antesY = player.y;
    // os ratos do esgoto (fase 10): andam, grudam no herói (que fica lento) e fogem do jato
    if (mapa.ratos) Ratos.atualizar(mapa, dt, player, solidos);
    else player.lento = 1;
    updateBombeiro(player, dt, input, solidos);
    if (segurarNaForma(equip, antesX, antesY)) {
      atualizarHud(dt, equip);
      return;
    }
    // acabou de entrar na cabine do elevador: o painel dos andares aparece sozinho
    const pisouNaCabine = !!mapa.elevador && player.y + player.h <= mapa.elevador.porta.y + mapa.elevador.porta.h;
    if (pisouNaCabine && !naCabine && dentroDoElevador() && !player.golpe) {
      naCabine = true;
      abrirPainelElevador();
      atualizarHud(dt, equip);
      return;
    }
    if (!pisouNaCabine) naCabine = false;
    if (atualizarGolpe(player, dt)) acertarComMachado();
    if (!queda && caiuNoPoco()) iniciarQueda(true);
    if (queda) {
      atualizarHud(dt, equip);
      return;
    }
    if (mapa.agua && mapa.agua.afunda(player.x + player.w / 2, player.y + player.h / 2)) {
      iniciarAfogamento();
      atualizarHud(dt, equip);
      return;
    }
    if (!choque && !player.golpe && encostouEmEnergizado(input, dt)) levarChoque();
    if (!choque && dentroDeEnergizado()) levarChoque();
    if (choque) {
      atualizarHud(dt, equip);
      return;
    }

    if (verificarAvisos(input, equip)) {
      atualizarHud(dt, equip);
      return;
    }

    // quem chega já em cima de outra passagem, ainda empurrando (ex.: subindo a escada do
    // prédio), não é levado de volta: precisa soltar e empurrar de novo
    const destino = !player.golpe && passagemEmFrente(input);
    if (!destino) esperaSoltarPassagem = false;
    // o recruta no treinamento do pátio que tenta sair: demitido (fim de jogo)
    if (destino && !esperaSoltarPassagem && presoNoPatio(equip)) {
      derrotado = true;
      player.andando = false;
      player.spraying = false;
      Som.negado();
      // na simulação, sair é desistência
      CaixaTexto.abrir(mapa.simulacao ? FALAS_RECRUTAMENTO.desistiuSimulacao : FALAS_RECRUTAMENTO.fugaPatio);
      atualizarHud(dt, equip);
      return;
    }
    // o mapa pode segurar o herói na sala (mapa.saidaBloqueada() devolve a fala de quem não
    // deixa, ou null; ex.: a trabalhadora no escuro, na fase 7): a cada tentativa, a fala
    const bloqueio = destino && !esperaSoltarPassagem && mapa.saidaBloqueada ? mapa.saidaBloqueada() : null;
    if (bloqueio) {
      esperaSoltarPassagem = true;
      player.andando = false;
      player.spraying = false;
      CaixaTexto.abrir(bloqueio);
      atualizarHud(dt, equip);
      return;
    }
    if (destino && !esperaSoltarPassagem) {
      passagem = { t: 0, destino: destino.destino, trocou: false };
      player.andando = false;
      player.spraying = false;
      reabastecendo = false;
      atualizarHud(dt, equip);
      return;
    }

    const dirTransicao = detectarTransicao(input);
    if (dirTransicao) {
      iniciarTransicao(dirTransicao);
      atualizarHud(dt, equip);
      return;
    }

    const cfg = configDoJato(equip);
    const noHidrante = comExtintor(equip) && postoDeRecargaEmFrente(equip.agente);
    const cheio = carga[equip.agente] >= EXTINTOR_CAPACIDADE_S;
    const podeReabastecer = noHidrante && !cheio;
    // sem essa trava, segurando "A" com o tanque cheio o jogo alternaria a cada quadro entre
    // jato (a carga cai um tiquinho) e recarga (enche de novo). No hidrante, "A" é recarregar.
    if (!input.a) esperaSoltarA = false;
    if (noHidrante && cheio && apertou('a')) esperaSoltarA = true;
    reabastecendo = podeReabastecer && !!input.a && !player.golpe && !esperaSoltarA;
    const semCarga = carga[equip.agente] <= 0;
    if (semCarga && apertou('a') && !reabastecendo && !player.golpe && comExtintor(equip)) Som.extintorVazio();
    if (reabastecendo || semCarga || esperaSoltarA) player.spraying = false;

    if (reabastecendo) {
      carga[equip.agente] = clamp(
        carga[equip.agente] + dt * (EXTINTOR_CAPACIDADE_S / EXTINTOR_RECARGA_S), 0, EXTINTOR_CAPACIDADE_S,
      );
      // som de copo enchendo, cada vez mais agudo; ao encher de vez, a vinheta revigorante
      // (no treinamento de fogo, o extintor de água cheio encerra o treinamento: a fanfarra)
      if (carga[equip.agente] >= EXTINTOR_CAPACIDADE_S) {
        if (recargaFinal(equip)) concluirTreinoFogo();
        else Som.recargaCheia();
        esperaSoltarA = true;
      } else Som.recarga({ nivel: carga[equip.agente] / EXTINTOR_CAPACIDADE_S });
      recargaAcc += dt * 14;
      while (recargaAcc >= 1) {
        recargaAcc -= 1;
        emitirGotaRecarga(equip.agente);
      }
    } else if (noHidrante && cheio && apertou('a') && recargaFinal(equip)) {
      // já tinha enchido antes da explicação: "A" no hidrante encerra do mesmo jeito
      concluirTreinoFogo();
    }

    updateJato(jato, dt, player.spraying, getBocal(player), getAlturaBocal(player), DIRS[player.dir],
      cfg, focos, particulas, livre, sobCopa);

    if (player.spraying) {
      carga[equip.agente] = clamp(carga[equip.agente] - dt * cfg.consumo, 0, EXTINTOR_CAPACIDADE_S);
      // o tanque acabou no meio do jato: engasga e para
      if (carga[equip.agente] <= 0) Som.extintorVazio();
    }

    focos.forEach((f) => {
      const aceso = !f.extinto;
      const certo = agenteApaga(equip, f);
      let errado = jato.alvo === f && !certo;
      // no treinamento de fogo, o sargento interrompe o extintor errado antes de o fogo crescer
      if (errado && aceso && noTreinoFogo(equip)) {
        advertirExtintor(equip, f);
        errado = false;
      }
      if (updateFoco(f, dt, jato.alvo === f && certo, errado, particulas)) explodir(f);
      if (aceso && f.extinto) Som.fogoApagado(equip.agente);
    });
    if (explosao) return;
    vigiarFimDoFogo(dt);
    pedirSons(equip);
    caixas.forEach((c) => updateCaixa(c, dt));
    if (caixaMetalica()) updateCaixaMetalica(caixaMetalica(), dt);
    atualizarMemoria(dt);
    atualizarGato(dt);
    portas.forEach((p) => updatePorta(p, dt));
    const epElev = portaDoElevador();
    if (epElev) epElev.tremor = Math.max(0, epElev.tremor - dt);
    updateIsolamento(isolamento, dt);
    // efeitos do próprio mapa (ex.: as faíscas da placa e a fumaça da cafeteria, na fase 5)
    if (mapa.efeitos) {
      mapa.efeitos(dt, particulas, {
        rede: energia.estado, semLuz: semLuz(mapa), npcs, caixas, focos, heroi: player, adicionarNpc, equip,
        // o mapa mudou os próprios sólidos (ex.: as caixas coloridas da fase 12 se desfizeram)
        refazerSolidos: () => { solidosFixos = solidosDoCenario(mapa, props, npcs); },
      });
    }
    updateParticles(particulas, dt);
    atualizarHud(dt, equip);
  }

  // os focos das salas "nomes" estão todos apagados (para os mapas que dependem disso)
  function focosApagados(nomes) {
    return nomes.every((nome) => objetosDe(MAPAS[nome]).focos.every((f) => f.extinto));
  }

  function explodir(f) {
    explosao = { t: 0 };
    player.spraying = false;
    player.andando = false;
    jato.ativo = false;
    explodirFoco(f, particulas);
    tremor = 0.7;
    Som.explosao();
  }

  // estado da explosão para o jogo: null, 'explodindo' ou 'fim' (hora do Game Over,
  // já com o clarão no auge)
  function estadoExplosao() {
    if (!explosao) return null;
    return explosao.t >= CLARAO_SUBIDA + 0.15 ? 'fim' : 'explodindo';
  }

  function tipoDeSomDoJato(cfg) {
    if (cfg.visual === 'po') return 'po';
    if (cfg.arco) return 'alto';
    return cfg.visual === 'agua-longo' ? 'longo' : 'normal';
  }

  // sons contínuos deste quadro: o jato saindo e o chiado do fogo que ele está apagando
  function pedirSons(equip) {
    if (!player.spraying) return;
    const alvo = jato.alvo;
    Som.jato({
      tipo: tipoDeSomDoJato(jato.cfg),
      chegou: jato.len >= jato.alcance - 0.5,
      noFogo: !!alvo,
      pouca: carga[equip.agente] < EXTINTOR_CAPACIDADE_S * 0.06,
    });
    if (alvo && !alvo.extinto && agenteApaga(equip, alvo)) {
      Som.fervura({ progresso: alvo.progress / alvo.apagarMs, agente: equip.agente });
    } else if (alvo && !alvo.extinto) {
      Som.fervura({ progresso: alvo.agravo / EXPLOSAO_MS, agente: equip.agente, atica: true });
    }
  }

  // as gotinhas (ou, no pó químico, a poeirinha branca) subindo do extintor que enche
  function emitirGotaRecarga(agente) {
    emit(particulas, {
      x: player.x + player.w / 2 + rand(-4, 4),
      y: player.y + rand(-2, 2),
      vx: rand(-10, 10),
      vy: rand(-32, -16),
      drag: 2,
      life: rand(0.3, 0.5),
      colors: agente === 'po' ? ['#f8f8f8', '#e0e0e8', '#c8c8d0'] : [AGUA.branco, AGUA.clara, AGUA.media],
    });
  }

  // o prop e, se tiver, o telefone em cima dele (que treme e "grita" enquanto toca)
  function desenharProp(ctx, p) {
    // o cabide fica vazio depois que o herói veste a roupa que estava nele
    const sprite = p.def.spriteVazio && !player.recruta ? p.def.spriteVazio : p.sprite;
    ctx.drawImage(sprite, p.dx, p.dy);
    const tel = p.def.telefone;
    if (!tel) return;
    const tr = CentralRadio.tremorTelefone();
    const x = p.dx + tel.x;
    const y = p.dy + tel.y;
    ctx.drawImage(tel.sprite, x + tr.x, y + tr.y);
    if (CentralRadio.vibrando()) desenharToque(ctx, x + Math.floor(tel.sprite.width / 2), y + 5);
  }

  // risquinhos de "barulho" dos dois lados do telefone, como nos desenhos animados:
  // o arco de perto fica aceso; o de fora pisca
  function desenharToque(ctx, cx, cy) {
    const distancias = Math.floor(CentralRadio.tempo() * 8) % 2 ? [9] : [9, 12];
    distancias.forEach((d) => {
      [-1, 1].forEach((lado) => {
        const x = cx + lado * d;
        const pontos = [[0, -1], [0, 0], [0, 1], [-lado, -2], [-lado, 2]];
        pontos.forEach(([ox, oy]) => px(ctx, x + ox + 1, cy + oy + 1, PAL.contorno));
        pontos.forEach(([ox, oy]) => px(ctx, x + ox, cy + oy, '#f8f8f8'));
      });
    });
  }

  function camadasNpcs(ctx, lista) {
    return lista.map((n) => ({ y: n.sortY, draw: () => n.def.desenhar(ctx, n) }));
  }

  function desenharCenaEstatica(ctx, m, fundoImg, propsLista, npcsLista, focosLista, caixasLista, portasLista, iso,
    comFita) {
    ctx.drawImage(fundoImg, 0, 0);
    focosLista.forEach((f) => drawFocoChao(ctx, f));
    caixasLista.forEach((c) => drawCaixaChao(ctx, c));
    portasLista.forEach((p) => drawPortaChao(ctx, p));
    drawJogoMemoriaChao(ctx, objetosDe(m).jogoMemoria);
    drawIsolamentoChao(ctx, iso, comFita);
    const camada = [
      ...camadasIsolamento(ctx, iso, comFita),
      ...camadasJogoMemoria(ctx, objetosDe(m).jogoMemoria),
      ...caixasLista.flatMap((c) => camadasCaixa(ctx, c)),
      ...portasLista.flatMap((p) => camadasPorta(ctx, p)),
      ...camadasGato(ctx, m),
      ...camadasElevador(ctx, m),
      ...propsLista.map((p) => ({ y: p.sortY, draw: () => desenharProp(ctx, p) })),
      ...camadasNpcs(ctx, npcsLista),
      ...focosLista.map((f) => ({ y: f.y, draw: () => drawFocoChama(ctx, f) })),
      // o que o próprio mapa desenha na ordem de profundidade (ex.: as caixas coloridas da fase 12)
      ...(m.camadas ? m.camadas(ctx) : []),
    ].sort((a, b) => a.y - b.y);
    camada.forEach((e) => e.draw());
  }

  function desenharTransicao(ctx, comFita, equip) {
    const t = transicao;
    const eixoX = t.dir === 'left' || t.dir === 'right';
    const positivo = t.dir === 'right' || t.dir === 'down';
    const antigoOffset = positivo ? -t.progresso : t.progresso;
    const novoOffset = positivo ? (t.tamanho - t.progresso) : (t.progresso - t.tamanho);

    ctx.save();
    ctx.translate(eixoX ? antigoOffset : 0, eixoX ? 0 : antigoOffset);
    desenharCenaEstatica(ctx, mapa, fundo, props, npcs, focos, caixas, portas, isolamento, comFita);
    ctx.restore();

    ctx.save();
    ctx.translate(eixoX ? novoOffset : 0, eixoX ? 0 : novoOffset);
    desenharCenaEstatica(ctx, t.mapaDestino, t.fundoDestino, t.propsDestino, t.npcsDestino, t.focosDestino,
      t.caixasDestino,
      t.portasDestino, t.isolamentoDestino, comFita);
    ctx.restore();

    // o herói desliza junto com a câmera, do ponto onde tocou a borda até o ponto de
    // entrada da próxima sala — nunca fica travado numa coluna/linha fixa da tela
    const frac = t.progresso / t.tamanho;
    const posNaTela = t.saida + (t.entrada - t.saida) * frac;
    const jogadorNaTela = t.eixo === 'x'
      ? { ...player, x: posNaTela }
      : { ...player, y: posNaTela };
    drawBombeiro(ctx, jogadorNaTela);
    if (caixaTreinoNosBracos(equip)) desenharCaixaTreinoErguida(ctx, jogadorNaTela);
    return jogadorNaTela;
  }

  // Luz de emergência: com a sirene tocando, o ambiente todo é tingido de vermelho
  // (multiplicando as cores, para as sombras continuarem sombras) e ganha um véu
  // avermelhado por cima, pulsando entre a luz natural e o vermelho pleno.
  const LUZ_VERMELHA = { r: 255, g: 96, b: 80 };
  function desenharLuzEmergencia(ctx) {
    const k = Sirene.luz();
    if (k <= 0) return;
    const c = LUZ_VERMELHA;
    const mistura = (v) => Math.round(255 + (v - 255) * k);
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = `rgb(${mistura(c.r)},${mistura(c.g)},${mistura(c.b)})`;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = `rgba(200,24,16,${0.12 * k})`;
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    ctx.restore();
  }

  function desenhar(ctx, equip) {
    if (semRoupaDeCombate()) equip.fardado = false;
    player.recruta = !equip.fardado;
    player.comExtintor = comExtintor(equip);
    // a roupa da patente; na promoção, a nova só aparece depois do fade (ver atualizarConclusao)
    if (!conclusao || !conclusao.depois) player.patente = mapa.trajeGala ? 'capitão' : Missoes.patente();
    if (transicao) {
      const naTela = desenharTransicao(ctx, fitaEquipada(equip), equip);
      // entre duas salas às escuras, a penumbra cobre a rolagem inteira
      if (mapa.penumbra === transicao.mapaDestino.penumbra) desenharPenumbra(ctx, mapa.penumbra);
      if (escuro(mapa) && escuro(transicao.mapaDestino)) desenharEscuridao(ctx, naTela);
      desenharLuzEmergencia(ctx);
      desenharHud(ctx, equip, false);
      desenharQuedaDeLuz(ctx);
      return;
    }

    // tremidinha de 1px na tela quando o machado acerta alguma coisa (na explosão, um
    // tranco de 2px que vai amansando, nos dois eixos)
    const lado = Math.floor(tremor * 50) % 2 ? 1 : -1;
    const forca = explosao ? Math.ceil(tremor * 3) : 1;
    const treme = tremor > 0 ? lado * forca : 0;
    const zap = tremorDoChoque();
    ctx.save();
    ctx.translate(treme + zap.x, (explosao && tremor > 0 ? -lado * Math.min(1, forca) : 0) + zap.y);

    ctx.drawImage(fundo, 0, 0);
    // o que o mapa pinta no chão a cada quadro, por baixo de tudo (ex.: a água dos tanques)
    if (mapa.pintarChao) mapa.pintarChao(ctx);
    Natal.desenharPisca(ctx, mapa.nome, performance.now() / 1000);
    focos.forEach((f) => drawFocoChao(ctx, f));
    caixas.forEach((c) => drawCaixaChao(ctx, c));
    const cm = caixaMetalica();
    if (cm) drawCaixaMetalicaChao(ctx, cm);
    portas.forEach((p) => drawPortaChao(ctx, p));
    drawJogoMemoriaChao(ctx, jogoMemoria());
    drawIsolamentoChao(ctx, isolamento, fitaEquipada(equip));
    drawPocas(ctx, jato);
    if (mapa.apoio) mapa.apoio.desenharChao(ctx, mapa.nome);
    // o X de onde guardar a pedra do celular, depois que o sargento manda
    if (pedra && equip.celularPedra === 'pedido') desenharAlvoPedra(ctx, PEDRA_CELULAR.alvo, performance.now() / 1000);

    const camada = [
      ...(pedra && !pedra.carregada ? [{ y: pedra.y, draw: () => desenharPedraChao(ctx, pedra) }] : []),
      ...caixasTreinoAqui(equip).map((c) => ({ y: c.y, draw: () => desenharCaixaTreinoChao(ctx, c) })),
      ...camadasIsolamento(ctx, isolamento, fitaEquipada(equip)),
      ...camadasJogoMemoria(ctx, jogoMemoria()),
      ...props.map((p) => ({ y: p.sortY, draw: () => desenharProp(ctx, p) })),
      ...camadasNpcs(ctx, npcs),
      ...focos.map((f) => ({ y: f.y, draw: () => drawFocoChama(ctx, f) })),
      ...caixas.flatMap((c) => camadasCaixa(ctx, c)),
      ...(cm ? [{ y: cm.y, draw: () => desenharCaixaMetalica(ctx, cm) }] : []),
      ...portas.flatMap((p) => camadasPorta(ctx, p)),
      ...camadasGato(ctx, mapa),
      ...(mapa.ratos ? Ratos.camadas(ctx, player) : []),
      ...camadasElevador(ctx, mapa),
      ...(mapa.camadas ? mapa.camadas(ctx) : []),
      ...(queda && queda.heroi ? [] : [{
        y: player.y + player.h,
        draw: () => {
          if (afogamento) desenharAfogando(ctx);
          else drawBombeiro(ctx, player);
          if (pedra && pedra.carregada) desenharPedraErguida(ctx, player);
          if (caixaTreinoNosBracos(equip)) desenharCaixaTreinoErguida(ctx, player);
        },
      }]),
    ].sort((a, b) => a.y - b.y);
    camada.forEach((e) => e.draw());
    if (!(queda && queda.heroi) && !afogamento) drawMachadoFrente(ctx, player);

    if (mapa.apoio) mapa.apoio.desenharJatos(ctx, mapa.nome);
    drawJato(ctx, jato);
    cobrirJatoComCopas(ctx);
    drawParticles(ctx, particulas);
    desenharPenumbra(ctx, mapa.penumbra);
    desenharLuzEmergencia(ctx);
    if (mapa.pintarLuzes) mapa.pintarLuzes(ctx, { rede: energia.estado });
    if (escuro(mapa)) desenharEscuridao(ctx, player, luzesDe(mapa));
    if (mapa.ratos) Ratos.desenharOlhos(ctx);
    // o que fica à vista mesmo no breu (ex.: as lâmpadas numeradas da cafeteria da fase 5)
    if (mapa.pintarSobreEscuro) mapa.pintarSobreEscuro(ctx, { rede: energia.estado });
    ctx.restore();

    desenharHud(ctx, equip, reabastecendo);
    desenharClarao(ctx);
    desenharQuedaDeLuz(ctx);
    desenharTroca(ctx);
    if (mapa.apoio) mapa.apoio.desenharFade(ctx);
    desenharPassagem(ctx);
    if (mapa.cenaFinal && mapa.cenaFinal.ativa()) mapa.cenaFinal.desenhar(ctx, player);
    desenharConclusao(ctx);
  }

  // Clarão da explosão: a tela embranquece rápido (mas sem corte seco) e depois vai
  // voltando devagar, já por baixo do escurecer do Game Over. Alfa em degraus, à moda retrô.
  const CLARAO_SUBIDA = 0.3;
  const CLARAO_DESCIDA = 1.8;
  const CLARAO_PICO = 0.8;
  function desenharClarao(ctx) {
    if (!explosao) return;
    const t = explosao.t;
    const p = t < CLARAO_SUBIDA ? t / CLARAO_SUBIDA : 1 - (t - CLARAO_SUBIDA) / CLARAO_DESCIDA;
    const a = Math.ceil(clamp(p, 0, 1) * CLARAO_PICO * 12) / 12;
    if (a <= 0) return;
    ctx.globalAlpha = a;
    rect(ctx, 0, 0, WORLD_W, WORLD_H, '#fff4d8');
    ctx.globalAlpha = 1;
  }

  // o medidor do extintor só com a roupa de combate (sem ela, o extintor fica no quartel);
  // o item do B, com os itens (o recruta sem a roupa de combate só tem a placa do local)
  function desenharHud(ctx, equip, recarregando) {
    if (comExtintor(equip)) Medidor.desenhar(ctx, carga, equip.agente, recarregando);
    if (equip.itemB && temItem(equip, equip.itemB)) ItemB.desenhar(ctx, equip, !!player.golpe || isolamento.uso > 0);
    if (gato && gato.estado === 'resgatado') desenharGatoHud(ctx, gato.brilho);
    desenharFormularioNoHud(ctx, equip);
    desenharRelatorioNoHud(ctx, equip);
    // o que o próprio mapa mostra no alto da tela (ex.: os gatos já pegos, na fase 7)
    if (mapa.hud && !conclusao) mapa.hud(ctx);
    drawChancesMemoria(ctx, jogoMemoria(), coracaoPisca);
    desenharAvisoTelefone(ctx);
    desenharPlaca(ctx);
    desenharRelogio(ctx);
  }

  // o tempo que falta do prazo da fase ("tempoLimite"), pequeno, no canto de baixo à direita;
  // no último minuto, em vermelho
  function desenharRelogio(ctx) {
    if (!relogio) return;
    // missão concluída: o relógio some ou, com "mostraFinal" (para testar a fase), dá lugar ao
    // tempo que ela levou
    if (conclusao && !relogio.mostraFinal) return;
    const resta = Math.max(0, Math.ceil(relogio.segundos - relogio.t));
    const emMinutos = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    const texto = conclusao ? `Tempo: ${emMinutos(Math.floor(relogio.t))}` : emMinutos(resta);
    const w = FONTE.medir(texto);
    const x = WORLD_W - w - 5;
    const y = WORLD_H - FONTE.ALTURA_LINHA - 1;
    // um fundinho escuro e translúcido, para ler sobre qualquer chão
    ctx.globalAlpha = 0.55;
    rect(ctx, x - 3, y + 1, w + 6, 9, '#101018');
    ctx.globalAlpha = 1;
    // depois do segredo do terço, pisca em verde
    if (relogio.bonus > 0 && !conclusao) {
      if (Math.floor(performance.now() / 160) % 2) FONTE.escrever(ctx, texto, x, y, '#58d858');
      return;
    }
    FONTE.escrever(ctx, texto, x, y, !conclusao && resta <= 60 ? '#f86848' : '#e0e4ec');
  }

  // placa com o nome do local (e do cômodo), logo ao entrar; some piscando no final
  function desenharPlaca(ctx) {
    if (placa <= 0 || (placa < 0.5 && Math.floor(placa * 12) % 2)) return;
    const linhas = [mapa.local, mapa.titulo].filter(Boolean);
    const w = Math.max(...linhas.map((l) => FONTE.medir(l))) + 24;
    const h = linhas.length * FONTE.ALTURA_LINHA + 8;
    const x = Math.floor((WORLD_W - w) / 2);
    const y = 50;
    ctx.drawImage(janelaSnes(w, h), x, y);
    linhas.forEach((l, i) => {
      FONTE.escrever(ctx, l, x + Math.floor((w - FONTE.medir(l)) / 2), y + 3 + i * FONTE.ALTURA_LINHA,
        i === 0 ? '#f8d030' : '#f8f8f8');
    });
  }

  // o que a fase guarda num jogo salvo: em que sala, onde e para onde olha o herói,
  // e quanto tem em cada extintor
  function retrato() {
    return {
      mapa: mapa.nome,
      jogador: { x: Math.round(player.x), y: Math.round(player.y), dir: player.dir },
      carga: { ...carga },
      semEnergia: Object.keys(semEnergia), // circuitos desligados nos quadros de energia
      sorteio: mapa.sorteio ? mapa.sorteio.ler() : undefined, // o que a fase sorteou ao começar
    };
  }

  return {
    iniciar,
    atualizar,
    atualizarExplosao,
    desenhar,
    retrato,
    // o nome da sala onde o herói está (ex.: o START mostra o mapa do esgoto na fase 10)
    nomeDoMapa: () => (mapa ? mapa.nome : null),
    // a porta i do mapa (pelo nome) já foi arrombada? (ex.: o portão do parque, na fase 12)
    portaAberta: (nome, i) => {
      const p = MAPAS[nome] && objetosDe(MAPAS[nome]).portas[i];
      return !!(p && p.quebrada);
    },
    bonusDoTerco,
    focosApagados,
    // o circuito "chave" está desligado (no padrão de luz ou pelo serviço de energia)
    circuitoDesligado: (chave) => !!desligadosEfetivos()[chave],
    derrotado: () => derrotado,
    // o jogo está perdido: a mensagem da derrota apareceu ou, nas sem texto, o herói explodiu,
    // levou o choque ou está se afogando (daí em diante, a música e a sirene somem, ver main.js)
    perdendo: () => derrotado || !!explosao || !!choque || !!afogamento,
    // a cena final do mapa (a igreja): quanto do fade do fim já passou (0 a 1) e se acabou
    fadeDaCenaFinal: () => (mapa && mapa.cenaFinal && mapa.cenaFinal.ativa() ? mapa.cenaFinal.fadeFinal() : 0),
    cenaFinalTerminou: () => !!mapa && !!mapa.cenaFinal && mapa.cenaFinal.ativa() && mapa.cenaFinal.terminou(),
    // o "MISSÃO CONCLUÍDA" está na tela (ou já escurecendo)
    festejando: () => !!conclusao && conclusao.etapa !== 'aviso' && conclusao.etapa !== 'agradecimento',
    // o próprio mapa decide que é fim de jogo (ex.: o registro quebrado, na fase 9): a fala
    // e, fechada, o Game Over
    derrotar(fala) {
      if (derrotado) return;
      player.spraying = false;
      player.andando = false;
      jato.ativo = false;
      reabastecendo = false;
      derrotado = true;
      CaixaTexto.abrir(fala);
    },
    invadindo: () => !!invasao,
    estadoExplosao,
    estadoChoque,
    estadoConclusao,
    trocandoRoupa: () => !!troca || !!passagem || !!queda || !!afogamento || Elevador.levando()
      || (!!mapa.apoio && mapa.apoio.emFade()) || (!!mapa.cenaFinal && mapa.cenaFinal.ativa()),
    // a fase para onde o herói escolheu partir na porta da recepção (uma vez só), ou null
    tomarViagem() {
      const v = viagem;
      viagem = null;
      return v;
    },
  };
}());
