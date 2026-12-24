// Agentes extintores, tipos de jato e textos do menu de equipamento.
// alcance: até onde o jato chega; zonaInicio: a partir de onde ele apaga o fogo
// (antes disso a água passa direto pela chama); arco: vai por cima dos obstáculos.
// consumo: quanto do tanque o jato gasta por segundo (1 = normal; o jato longo e o
// alto gastam o dobro, então a carga de 100s só aguenta 50s desses dois).

const JATOS = {
  normal: {
    nome: 'Normal',
    alcance: TILE * 3,
    zonaInicio: 0,
    arco: false,
    visual: 'agua',
    consumo: 1,
  },
  longo: {
    nome: 'Longo',
    alcance: TILE * 6,
    zonaInicio: 0,
    arco: false,
    visual: 'agua-longo',
    consumo: 2,
  },
  alto: {
    nome: 'Alto',
    alcance: TILE * 6,
    zonaInicio: TILE * 4,
    arco: true,
    visual: 'agua',
    consumo: 2,
  },
};

const AGENTES = {
  agua: {
    nome: 'Água',
    classes: ['A'],
    jatos: ['normal', 'longo', 'alto'],
    descricao: [
      'Água: Classe A.',
      'Materiais sólidos comuns, como papel, madeira, tecidos, borracha e plásticos.',
    ],
  },
  po: {
    nome: 'Pó químico',
    classes: ['B', 'C'],
    // o pó químico tem sempre o jato de distância normal
    jato: { nome: 'Normal', alcance: TILE * 3, zonaInicio: 0, arco: false, visual: 'po', consumo: 1 },
    descricao: [
      'Pó químico: Classe B e C.',
      'B: Líquidos e gases inflamáveis, como gasolina, álcool, óleos, tintas e GLP.',
      'C: Equipamentos elétricos energizados, como computadores, motores, transformadores e painéis.',
    ],
  },
};

// Carga de cada agente, em segundos de jato normal (ver EXTINTOR_CAPACIDADE_S)
function novaCargaExtintores() {
  return { agua: EXTINTOR_CAPACIDADE_S, po: EXTINTOR_CAPACIDADE_S };
}

// farda: o item é de bombeiro (ver temItens): o recruta só o tem vestindo a roupa de combate.
// Os dois extintores ficam um em cada canto da fileira (água à esquerda, pó químico à
// direita); só um deles fica equipado por vez (equip.agente).
const ITENS_MENU = [
  { id: 'extintorAgua', nome: 'Extintor de água', agente: 'agua', farda: true, recebida: 'extintores' },
  { id: 'machado', nome: 'Machado', farda: true, recebida: 'machado' },
  { id: 'fita', nome: 'Fita de isolamento', farda: true, recebida: 'fita' },
  { id: 'radio', nome: 'Rádio', farda: true, recebida: 'radio' },
  { id: 'terco', nome: 'Terço', terco: true },
  { id: 'extintorPo', nome: 'Extintor de pó químico', agente: 'po', farda: true, recebida: 'extintores' },
];

// os itens de bombeiro (extintor, machado, fita, rádio): de soldado para cima, sempre; o
// recruta, que começa sem item nenhum, só com a roupa de combate ao incêndio
function temItens(equip) {
  return equip.fardado || Missoes.patente() !== 'recruta';
}

// o terço: o recruta o recebe do sargento no começo do treinamento (equip.terco)
function temTerco(equip) {
  return equip.terco || Missoes.patente() !== 'recruta';
}

// o treinamento do recruta (de "o treinamento de vocês vai começar", no vestiário, em diante):
// como numa missão, não dá para salvar o jogo nem rezar salva (a não ser nas rezas que o sargento
// manda fazer: ver a ação 'rezar' em engine/main.js)
// (encerrada a parte 1, equip.treinoParte1, volta a salvar até a próxima parte começar)
// (e a última parte, a do combate a incêndio, também não salva: ver equip.treinoFinal)
function emTreinamento(equip) {
  if (Missoes.patente() !== 'recruta') return false;
  if (equip.treinoFinal && equip.treinoFinal !== 'concluido') return true;
  return equip.formacao === 'concluida' && !equip.treinoParte1;
}

// um item de bombeiro que o recruta já recebeu no treinamento (recebida: o campo do equip,
// ex.: equip.fita) fica com ele mesmo sem a roupa de combate
function temItem(equip, id) {
  const item = ITENS_MENU.find((it) => it.id === id);
  if (!item) return false;
  if (item.terco) return temTerco(equip);
  if (id === 'machado' && equip.machadoMagico) return true;
  if (!item.farda) return true;
  return temItens(equip) || !!(item.recebida && equip[item.recebida]);
}

function itensDoMenu(equip) {
  return ITENS_MENU.filter((item) => temItem(equip, item.id));
}

// O extintor fica sempre no botão A; itemB é o item equipado no botão B (ou null).
// fardado: vestindo a roupa de combate ao incêndio (o herói se farda no cabide da recepção).
// A ficha do herói (a carteira funcional): formulario = já preencheu o formulário da recepção;
// nome e sangue (tipo sanguíneo) ficam null até lá (ou se ele pulou o tipo sanguíneo);
// filaAtendidos: quantos candidatos da fila do plantão já foram atendidos (0 a 3).
// motivo: a razão da candidatura (0 a 3, ver FALAS_RECRUTAMENTO.motivo); entrevistado: já foi
// aprovado pelo plantonista na vez dele.
// treino: a chamada para o treinamento — null, 'aguardando' (os 10 s depois da aprovação),
// 'marcha' (todos indo para o vestiário) ou 'formados' (em forma no vestiário).
// formularioEntregue: já deu o formulário ao plantonista (some do alto da tela); naForma: já
// chegou ao vestiário depois da chamada (o prazo de 60 s para marchar acabou).
// formacao: 'concluida' quando ele ficou em forma a tempo (o treinamento começa).
// missa: a resposta do formulário a "Você vai às missas todos os domingos?" (false: dispensado).
// terco: o recruta já recebeu o terço do sargento (o jogo começa sem item nenhum).
// oracao: a oração do começo do treinamento — null, 'recebeu' (com o terço, falta rezar),
// 'rezou' (2 s depois vem o protocolo) ou 'concluida'.
// apresentacao: 'concluida' depois que o sargento apresentou o quartel e respondeu à pergunta;
// celular: o recruta perguntou do celular (haverá uma sequência própria para isso).
// etapaPatio: o treinamento no pátio — null, 'chegou' (com o sargento, falta a explicação),
// 'fita' (recebeu a fita, falta isolar os cones), 'isolou', 'machado' (recebeu o machado, falta
// quebrar a caixa), 'quebrou', 'reza' (o sargento pergunta do terço até o recruta rezar; essa reza
// salva o jogo), 'rezouPatio' (vem a aula do rádio), 'simulacao' (a simulação do serviço de
// energia, no mapa quartel-simulacao) ou 'simulou'. fita / machado / radio: recebeu o item.
// treinoParte1: a parte 1 do treinamento encerrada (o evento "parte1 do treinamento": depois da
// simulação, o fade para a recepção; os outros recrutas não aparecem mais).
// estagio: o estágio do rádio depois da parte 1 — null, 'radio' (o sargento explicou e o
// recruta pode ligar a central de rádio) ou 'concluido' (a sirene da missão foi tocada). ligacoesRecruta / trotesUsados / missaoRecruta: o
// sorteio das ligações do estágio (ver data/ligacoes-recruta.js); missaoEmCurso: a missão
// pela qual o recruta tocou a sirene (fica só até o fade para o treinamento de fogo).
// treinoFinal: a última parte do treinamento (o combate a incêndio, no mapa quartel-treino-fogo),
// que começa com a sirene da missão do estágio — null, 'chegou' (falta falar com o sargento),
// 'extintores' (recebeu os extintores, falta apagar os dois focos), 'apagou', 'recarga' (falta
// encher o extintor de água) ou 'concluido' (o fade para a recepção; o sargento convoca para a
// prova de soldado). extintores: o recruta está com os dois extintores do treinamento (só lá).
// celularPedra: quem perguntou do celular leva a pedra CELULAR até o X do pátio antes da
// explicação — null, 'pedido' (o sargento mandou) ou 'guardado' (a pedra está no X).
const EQUIPAMENTO_INICIAL = {
  agente: 'agua', jato: 'normal', itemB: null, fardado: false,
  // machadoMagico: achou o item secreto da fase 2 - F (ver data/machado-magico.js)
  machadoMagico: false,
  formulario: false, nome: null, sangue: null, filaAtendidos: 0, motivo: null, entrevistado: false, treino: null,
  formularioEntregue: false, naForma: false, formacao: null, missa: null, terco: false, oracao: null,
  apresentacao: null, celular: false, etapaPatio: null, fita: false, celularPedra: null, machado: false, radio: false, treinoParte1: false,
  estagio: null, ligacoesRecruta: 0, trotesUsados: [], missaoRecruta: null, missaoEmCurso: null,
  treinoFinal: null, extintores: false,
  // de soldado para cima (ver usarCentralRadio em engine/scenes/fase.js): a fase da ligação atendida, à
  // espera da sirene; a fase com a sirene acionada (libera a roupa e a saída pela recepção); e se
  // o herói já rezou o terço por ela (o que salva o jogo antes da missão); saidasSemTerco: as
  // tentativas de sair sem rezar (1ª advertência, 2ª "tem certeza?", na 3ª ele parte)
  missaoAtendida: null, missaoAcionada: null, rezouMissao: false, saidasSemTerco: 0,
  // quest 1 do soldado, depois da 3ª missão (ver "Quest 1" em engine/scenes/fase.js): null ->
  // 'caixas' -> 'concluida' -> 'encerrada'; e onde está cada uma das 3 caixas de treinamento
  quest1: null, quest1Caixas: null,
  // quest 2 do cabo, depois da 3ª missão (ver "Quest 2" em engine/scenes/fase.js): null ->
  // 'recepcionista' (o sargento deu a ordem) -> ... -> 'encerrada'
  quest2: null, quest2Compra: null, // e os ids comprados na loja Rondon
  // quest 3 do sargento, depois da 3ª missão (ver "Quest 3" em engine/scenes/fase.js): null ->
  // 'falha' (o trovão derrubou o sistema de segurança) -> 'concluida' (reiniciado no
  // computador) -> 'encerrada' (saiu do computador: o "MISSÃO CONCLUÍDA")
  quest3: null,
  // quest do relatório: null -> "ordem" -> "pronto" -> "encerrada" (ver engine/scenes/fase.js)
  questRelatorio: null,
  // a senha do computador do sargento: 4 algarismos sorteados uma vez por jogo (comecarJogo, em
  // engine/main.js), escrita no papel da gaveta do arquivo do escritório (que só abre para o sargento)
  senhaComputador: null,
  // os jogos do computador já vencidos ao menos uma vez (como tudo, só vão para o jogo salvo com o
  // terço): contam para o segredo dos créditos finais (ver todosOsSegredos)
  venceuMemoriaNormal: false, venceuMemoriaDificil: false, venceuVelha: false,
};

// Achou todos os segredos do jogo: venceu os jogos do computador (a memória nos dois níveis e a
// velha) e tem a medalha de São Floriano e o Machado Mágico. Nos créditos finais, o caminhão ganha a
// cruz e o jogador o dirige (engine/scenes/creditos.js).
function todosOsSegredos(equip) {
  return !!(equip.venceuMemoriaNormal && equip.venceuMemoriaDificil && equip.venceuVelha
    && equip.medalhaFloriano === true && equip.machadoMagico);
}

const GUIA_MENU = 'Aperte "A" para escolher, "B" para voltar e "START" para sair.';

// o recruta que ainda não preencheu o formulário da recepcionista (jogo novo)
function precisaFormulario(equip) {
  return !equip.formulario && Missoes.patente() === 'recruta';
}
