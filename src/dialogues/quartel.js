// Falas do Quartel dos Bombeiros

// As falas ordinárias da recepcionista, do soldado plantonista e do sargento variam conforme
// a patente do herói (recebem a patente; ver falaDoNpc em engine/scenes/fase.js)
// natal: o quartel enfeitado, entre a 4ª e a 5ª missão de cabo (ver data/natal-quartel.js)
const TITULOS_OFICIAIS = { sargento: 'Sargento', 'capitão': 'Capitão' };

const FALAS_QUARTEL = {
  // a primeira conversa do herói sargento com o antigo sargento (equip.capitaoApresentado)
  capitao: [
    'Eu também fui promovido, agora sou Capitão.',
    'Mas ainda terei que ficar um tempo neste quartel.',
  ],
  recepcionista: (patente, natal) => {
    if (patente === 'capitão') {
      return ['Bom dia, Capitão.', 'Lembre-se da missa hoje, em ação de graças pela sua promoção.'];
    }
    // de sargento para cima, ela trata o herói por "senhor"
    const tratamento = TITULOS_OFICIAIS[patente] ? `senhor ${TITULOS_OFICIAIS[patente]}` : patente;
    const bomDia = `Bom dia, ${tratamento}!\nSeja bem-vindo ao Quartel dos Bombeiros.`;
    return natal
      ? [bomDia, 'Eu amo os enfeites natalinos. Tempo de alegria e de recordar o nascimento do Senhor Jesus.']
      : bomDia;
  },
  saidaBloqueada: 'Você está em serviço e não pode sair agora.',
  soldado: (patente, natal) => {
    if (patente === 'capitão') return 'Estou às ordens, senhor Capitão!';
    if (natal) {
      return [
        'Belo trabalho, senhor Cabo. Acertou em cheio nas compras natalinas.',
        'Está chegando o Natal, já nasceu Jesus, o Salvador!',
      ];
    }
    if (TITULOS_OFICIAIS[patente]) return `Estou às ordens, senhor ${TITULOS_OFICIAIS[patente]}.`;
    return patente === 'cabo'
      ? 'Estou às ordens, senhor Cabo!'
      : 'Bom dia, companheiro!\nVamos para mais um dia de trabalho!';
  },
  sargento: (patente, natal) => {
    // o herói Capitão: quem está no salão é o novo sargento
    if (patente === 'capitão') return 'Sou o novo sargento deste quartel, senhor Capitão. Estou às ordens!';
    if (natal) return ['Viva o Senhor Jesus!', 'Mas sem moleza, ao trabalho, Cabo!'];
    // o herói sargento: quem responde já é o antigo sargento, agora capitão
    if (TITULOS_OFICIAIS[patente]) return `Ao trabalho, ${TITULOS_OFICIAIS[patente]}.`;
    return patente === 'cabo'
      ? 'Ao trabalho, Cabo!'
      : 'Fique atento quando a sirene tocar, soldado!\nSerá hora de vestir o traje de combate ao incêndio e ir ao local da ocorrência!';
  },
};

// O herói Capitão: o soldado ao lado do computador (a mesma fala responde no rádio e na
// sirene), o login com a credencial dele e a porta de vidro da recepção
const FALAS_CAPITAO = {
  deixeComigo: 'Deixe este trabalho comigo, Capitão!',
  credencial: 'Usando credencial de capitão.',
  acessar: 'Deseja acessar o computador?',
  missa: 'Deseja ir para a missa de ação de graças pela promoção?',
  opcoes: ['Sim', 'Não'],
};

// Cabide da recepção, onde o recruta veste a roupa de combate ao incêndio
const FALAS_CABIDE = {
  vestir: 'Vestir roupa de combate ao incêndio?',
  opcoes: ['Sim', 'Não'],
  retirar: 'Retirar roupa de combate ao incêndio?',
};

// O recruta que entra no salão geral com a roupa de combate ao incêndio: demitido (fim de jogo)
const FALAS_FARDA_RECRUTA = [
  'Ei, a roupa de combate ao incêndio é apenas para os bombeiros militares! Isso é insubordinação, recruta!',
  'Você está demitido!',
];

// De soldado para cima, fardado no salão geral: o superior (o sargento; para o sargento, o
// capitão) manda tirar a roupa; 1 s depois de entrar, 15 s depois, e na terceira é demissão
const FALAS_FARDA_QUARTEL = {
  superior: (patente) => (patente === 'sargento' || patente === 'capitão' ? 'capitão' : 'sargento'),
  diz: (quem, bronca) => `O ${quem} diz: ${bronca}`,
  // só a bronca: é também o que o sargento repete se o herói for falar com ele
  avisos: [
    (patente) => `Ei, ${patente}, você não deve usar a roupa de combate ao incêndio dentro do quartel! Retire já!`,
    (patente) => `Ei, ${patente}, você ainda não retirou a roupa de combate ao incêndio? Retire já!`,
    (patente) => `Ei, ${patente}, isso é insubordinação grave! Você está demitido!`,
  ],
};

// Central de rádio (mesa do salão geral) e o telefone vermelho das emergências
const FALAS_SIRENE = {
  acionar: 'Acionar a sirene?',
  desligar: 'Desligar a sirene?',
  opcoes: ['Sim', 'Não'],
  // tocar a sirene sem motivo: insubordinação grave e fim de jogo
  indevida: (patente) => [
    `Ei, por que você tocou a sirene? Isso é insubordinação grave, ${patente}.`,
    'Você está demitido!',
  ],
};

// O computador do sargento, no escritório: pede a senha; só a do papel da gaveta do arquivo
// (equip.senhaComputador) serve, e só para o sargento
const FALAS_COMPUTADOR = {
  senha: 'Computador do Sargento. Digite a senha.',
  incorreta: 'Senha incorreta.',
  // a gaveta do arquivo cinza do escritório (só abre para o sargento)
  trancada: 'A gaveta está trancada.',
  abrirGaveta: 'Abrir a gaveta?',
  opcoesGaveta: ['Sim', 'Não'],
  papel: (senha) => `Há um papel escrito o seguinte: Senha ${senha}`,
};

const FALAS_RADIO = {
  pergunta: 'Mexer na estação de rádio:',
  opcoes: ['On', 'Off'],
  ligada: 'A transmissão foi transferida para esta estação.',
  desligada: 'A transmissão foi desligada e será direcionada a estações secundárias.',
  socorro: 'Socorro! Eu preciso de ajuda!',
  // falando com o sargento do salão enquanto a estação está ligada
  atencaoMissao: (patente) => `Atenção na missão, ${patente}.`,
  semAutorizacao: 'Ei, você não tem autorização para mexer no rádio!', // o recruta ainda não atende ocorrências
  // apto a promover, a estação não liga mais: o superior chama para falar da promoção
  apresentese: (patente) => FALAS_FARDA_QUARTEL.diz(FALAS_FARDA_QUARTEL.superior(patente), `Ei, ${patente}, apresente-se aqui.`),
  // quem demite é o superior do herói (para o sargento, o capitão)
  demitido: (patente) => `${FALAS_FARDA_QUARTEL.superior(patente).toUpperCase()}: Ei, por que você não atendeu o telefone?\nVocê está DEMITIDO!`,
};

// As ligações do telefone vermelho: a fala de cada fase que a missão pode sortear (ver
// data/missoes.js); cada item da lista é uma página da caixa de texto
const ALO_EMERGENCIA = (endereco) => `Alô, é do Corpo de Bombeiros? Temos uma emergência aqui na ${endereco}`;
const FALAS_CHAMADAS = {
  'fase-1': [
    ALO_EMERGENCIA('Rua 12 de outubro.'),
    'O vendaval causou um incidente em um poste elétrico, que caiu sobre uma casa.',
  ],
  'fase-1f': [
    ALO_EMERGENCIA('Rua 14 de novembro.'),
    'Um incêndio está se espalhando pelas casas!',
  ],
  'fase-2a': [
    ALO_EMERGENCIA('Rua Santo Antônio, Edifício Joelma!'),
    'Houve uma pane elétrica no elevador, com pessoas presas no elevador. Depressa!',
  ],
  'fase-2b': [
    ALO_EMERGENCIA('Rua Santo Antônio, Edifício Joelma!'),
    'Uma mulher ficou presa numa pilha de caixas dentro do próprio apartamento. Depressa!',
  ],
  'fase-2f': [
    ALO_EMERGENCIA('Rua Santo Antônio, Edifício Joelma!'),
    'Há um princípio de incêndio em um apartamento! Depressa!',
  ],
  'fase-3': [
    'Olá, é do Corpo de Bombeiros? Precisamos de apoio para resolver um problema envolvendo caixas-surpresas no Parque da Cidade!',
  ],
  'fase-4': [
    ALO_EMERGENCIA('Rua São Francisco de Assis!'),
    'Há um incêndio em uma fábrica. Depressa!',
  ],
  'fase-5': [
    ALO_EMERGENCIA('Rua Nossa Senhora das Graças!'),
    'Houve uma pane elétrica em uma cafeteria, com focos de incêndio. Depressa!',
  ],
  'fase-6': [
    ALO_EMERGENCIA('Rua Paixão de Cristo!'),
    'Há um trabalhador preso numa fábrica de produtos inflamáveis, que precisa ser resgatado. Depressa!',
  ],
  'fase-7': [
    ALO_EMERGENCIA('Rua São Tomás de Aquino!'),
    'Há um incêndio em um pet shop. Depressa!',
  ],
  'fase-8': [
    ALO_EMERGENCIA('Rua Assunção de Nossa Senhora!'),
    'Houve uma pane elétrica em uma fábrica de eletrônicos, com trabalhadores feridos e focos de incêndio. Depressa!',
  ],
  'fase-9': [
    ALO_EMERGENCIA('Rua Santo Agostinho!'),
    'O reservatório da estação de tratamento de água está vazando e alagando a rua. Depressa!',
  ],
  'fase-10': [
    'Alô, é do Corpo de Bombeiros? Aqui é do Gabinete do Prefeito!',
    'A rede de esgoto da cidade entupiu e as chuvas estão alagando o Centro. Depressa!',
  ],
  'fase-11': [
    ALO_EMERGENCIA('Rua São Sebastião!'),
    'Há um incêndio no cinema, e o fogo já se espalhou pelas salas. Depressa!',
  ],
  'fase-12': [
    'Alô, é do Corpo de Bombeiros? Temos uma emergência no Parque Florestal!',
    'Um incêndio enorme está se espalhando pela mata seca. Depressa!',
  ],
};
// a fase 3 - 2 é o mesmo parque: a ligação é a da fase 3
FALAS_CHAMADAS['fase-32'] = FALAS_CHAMADAS['fase-3'];

// O local de cada ocorrência, já com o "na"/"no", para a pergunta da porta da recepção
const ENDERECOS_MISSAO = {
  'fase-1': 'na Rua 12 de outubro',
  'fase-1f': 'na Rua 14 de novembro',
  'fase-2a': 'na Rua Santo Antônio, Edifício Joelma',
  'fase-2b': 'na Rua Santo Antônio, Edifício Joelma',
  'fase-2f': 'na Rua Santo Antônio, Edifício Joelma',
  'fase-3': 'no Parque da Cidade',
  'fase-32': 'no Parque da Cidade',
  'fase-4': 'na Rua São Francisco de Assis',
  'fase-5': 'na Rua Nossa Senhora das Graças',
  'fase-6': 'na Rua Paixão de Cristo',
  'fase-7': 'na Rua São Tomás de Aquino',
  'fase-8': 'na Rua Assunção de Nossa Senhora',
  'fase-9': 'na Rua Santo Agostinho',
  'fase-10': 'no Centro da Cidade',
  'fase-11': 'na Rua São Sebastião',
  'fase-12': 'no Parque Florestal',
};

// Com a sirene acionada por uma missão (de soldado para cima): a saída pela porta de vidro da
// recepção e o que o pessoal do quartel diz
const FALAS_MISSAO = {
  vestir: 'Vista a roupa de combate ao incêndio antes de sair.',
  rezar: 'Reze o terço antes de iniciar a missão.',
  // a 2ª tentativa de sair sem rezar (na 3ª ele pode partir)
  semTerco: 'Você tem certeza que vai iniciar a missão sem rezar o terço? Seu progresso não será salvo.',
  ir: (endereco) => `Ir para o local da ocorrência ${endereco}?`,
  opcoes: ['Sim', 'Não'],
  boaSorte: (patente) => `Boa sorte na missão, ${patente}.`, // o soldado plantonista e a recepcionista
  depressa: (patente) => `Depressa! Prepare-se para a missão, ${patente}!`, // o sargento
};

// Promoção na carreira (ver o fim de engine/systems/missoes.js): o sargento convoca, a
// prova fica na mesa da biblioteca e as perguntas vêm do santo sorteado (data/santos.js).
// atual/proxima: os nomes das patentes. O que vem entre {chaves} sai colorido na caixa.
const FALAS_PROMOCAO = {
  convocacao: (atual, proxima) => [
    `Muito bem ${atual}. Você está apto para promover a ${proxima}.`,
    'No entanto, para a sua promoção, você deve provar seus conhecimentos sobre a Igreja Católica.',
    'O teste está disponível na Biblioteca, dirija-se à mesa para iniciar o teste.',
  ],
  // o recruta que concluiu o treinamento (as outras patentes usam a convocacao acima)
  convocacaoRecruta: [
    'Muito bem, recruta. Você concluiu todos os testes e está apto para ingressar no Corpo de Bombeiros Militar como soldado.',
    'No entanto, para a sua promoção, você deve provar seus conhecimentos sobre a Igreja Católica.',
    'O teste está disponível na Biblioteca, dirija-se à mesa para iniciar o teste.',
  ],
  rezeAntes: 'Reze o terço antes de começar o teste.',
  iniciar: (proxima) => `Deseja iniciar o teste de promoção para ${proxima}?`,
  opcoes: ['Sim', 'Não'],
  sobre: (santo, artigo = 'o') => `Esse teste será sobre ${artigo} ${santo}.`,
  errou: 'Essa não. Você errou a pergunta e não conseguiu a promoção. Estude mais!',
  aprovado: (proxima) => `Parabéns! Você passou no teste! Você foi promovido a {${proxima.toUpperCase()}}`,
};

// Recrutamento (o começo do jogo): a recepcionista entrega o formulário (ver
// engine/ui/formulario.js); sem ele, o plantonista e o sargento mandam o herói de volta.
const FALAS_RECRUTAMENTO = {
  pedido: 'Bom dia, senhor. Para se candidatar como recruta, você deve preencher o formulário.',
  pegar: 'Pegar formulário?',
  opcoes: ['Sim', 'Não'],
  bemVindo: (nome) => [
    `Muito bem, recruta ${nome}.`,
    'Seja bem-vindo ao Quartel do Corpo de Bombeiros!\nDirija-se à próxima sala e procure o soldado plantonista para iniciar o seu treinamento.',
  ],
  // já com o formulário: ela repete o caminho
  lembrete: (nome) => `Recruta ${nome}, dirija-se à próxima sala e procure o plantonista para dar continuidade ao seu treinamento.`,
  semFormularioPlantonista: 'Ei, você não pode ficar aqui sem um formulário.',
  semFormularioSargento: 'Quem mandou você vir falar comigo? Você não respeita a disciplina do quartel, recruta? Vá para a fila!',
  // o recruta tentando passar para o vestiário ou a biblioteca antes da chamada do sargento
  salaBloqueada: 'Ei, recruta, você não pode entrar aí!',
  // na vez dele, antes da resposta do plantonista
  entregou: 'Você entregou o formulário.',
  // depois da chamada, 60 s para chegar ao vestiário; passou disso, fim de jogo
  demorouMarcha: 'Você demorou demais para marchar e cometeu insubordinação grave.',
  // chegando ao vestiário, 5 s para entrar na área da forma (areaForma do vestiário)
  semForma: 'Por que você não está em forma, recruta? Isso é insubordinação grave! Você está demitido!',
  inicioTreino: 'Muito bem, recrutas! Aqui é o quartel do Corpo de Bombeiros, e o treinamento de vocês vai começar!',
  // o começo do treinamento, em forma no vestiário (ver vigiarOracao em engine/scenes/fase.js):
  // a oração, a entrega do terço, o quadrado da forma e o protocolo depois de rezar
  oracao: [
    'Antes de tudo, vamos fazer uma oração.',
    'Isso faz parte do treinamento. Lembrem-se sempre de rezar antes de qualquer ato.\nAntes de comer, antes de dormir.',
    'E como bombeiro, rezar antes de qualquer missão ou treinamento.',
    'Ao rezar o terço, o jogo será salvo conforme o seu progresso.',
    'Durante as missões, não é possível salvar o jogo.',
    `Peguem esse terço, apertem o botão ${FONTE.BOTOES.start}, e usem o terço para rezar.`,
  ],
  recebeuTerco: 'Você recebeu o terço.',
  foraDaForma: 'Onde você vai, recruta? Isso é insubordinação. Você está demitido!',
  protocolo: 'Repito, lembrem-se de rezar sempre antes de iniciar uma missão.\nIsso é nosso protocolo e permite salvar o jogo!',
  // logo depois do protocolo, o sargento apresenta o quartel e abre para perguntas
  // (ver vigiarApresentacao em engine/scenes/fase.js)
  apresentacao: [
    'Primeiro, vamos conhecer nosso quartel.',
    'Ao norte, está o nosso pátio de treinamento.\nÉ lá que vocês vão fazer o treinamento!',
    'A sala leste é o meu escritório. É apenas para o sargento!',
    'A sala sul, de onde vocês vieram, é o salão principal.\nA leste dela, fica a biblioteca.',
    'É na biblioteca que vocês farão as provas de vocês.\nRecomendo estudarem os livros teóricos sobre segurança e conhecer bem os santos da Igreja!',
  ],
  perguntas: {
    pergunta: 'Alguma pergunta?',
    opcoes: ['Não, senhor!', 'Onde fica o norte?', 'Que horas eu posso mexer no celular?'],
  },
  ondeNorte: [
    'O quê? Você não sabe onde fica o norte? As escolas não são mais as mesmas!',
    'O norte fica pra cima ↑\nO sul fica pra baixo ↓',
    'O leste fica pra direita →\nO oeste fica pra esquerda ←',
  ],
  // perguntou do celular: fica guardado (equip.celular) para uma sequência própria, mais tarde
  celular: [
    'Ora, recruta! Você não sabe que não é permitido celular no treinamento?',
    'Mas já que você perguntou, nós lhe daremos um celular de última geração. Aguarde!',
  ],
  // 0,5 s depois das perguntas, o sargento leva o recruta para o pátio (fade lento)
  chamadaPatio: 'Muito bem! Vou fazer o treinamento com cada um de vocês!\nPara o pátio!',
  // no pátio, para quem perguntou do celular: levar a pedra CELULAR até o X, antes da explicação
  celularPedra: [
    'Ah, você é aquele recruta engraçadinho que queria o celular, certo?',
    'Pegue aquele celular ali, e leve ele até o outro lado da sala.',
    'O quê? Parece com uma pedra? É que ele é de última geração!',
  ],
  celularLembrete: 'Pegue aquele celular ali, e leve ele até o outro lado da sala.',
  // "A" na pedra antes de o sargento pedir
  pedraParada: 'Uma pedra enorme. Alguém escreveu CELULAR nela.',
  // no pátio, durante o treinamento: sair pela porta do vestiário é demissão (fim de jogo)
  fugaPatio: 'Ei, recruta, está fugindo do treinamento? Você está demitido!',
  // falando com o sargento no pátio: o procedimento de início de missão e a fita de isolamento
  // (ver "pátio do treinamento" em engine/scenes/fase.js)
  inicioMissao: [
    'Preste atenção, recruta. Este é o procedimento de início de missão.',
    'Ao chegar a uma ocorrência, nunca saia correndo para o fogo. Primeiro, analise a situação!',
    'Há risco de choque elétrico? Procure fios soltos, postes caídos e aparelhos ligados na tomada.\nCom eletricidade, nada de água!',
    'Há alguém ferido ou preso? A vida das pessoas vem sempre em primeiro lugar!',
    'E o que está queimando? Papel, madeira e tecidos pedem água; líquidos inflamáveis e equipamentos elétricos pedem pó químico.',
    'E antes de entrar em qualquer lugar, isole a área com a fita de isolamento. Tome, esta é a sua.',
  ],
  recebeuFita: 'Você recebeu a fita de isolamento.',
  usoFita: [
    'Isolar a área é indispensável! Um curioso que entre na área de risco pode se ferir, e o perigo se espalha para a população.',
    // os botões saem coloridos (START azul-claro, "A" vermelho, "B" verde: ver FONTE.BOTOES)
    `Para usar a fita, aperte ${FONTE.BOTOES.start}, escolha a fita e aperte ${FONTE.BOTOES.a} para equipá-la no botão ${FONTE.BOTOES.b}.`,
    `Com a fita equipada, os cones de isolamento aparecem no chão. Chegue perto de cada cone e aperte ${FONTE.BOTOES.b} para passar a fita.`,
    'Equipe a fita e isole a bandeja de queima do pátio!',
  ],
  lembreteFita: 'Equipe a fita e passe-a por todos os cones para isolar a área, recruta!',
  isolou: 'Muito bem, recruta!',
  // logo depois do "Muito bem": a prioridade do isolamento e o machado (ver "pátio do
  // treinamento" em engine/scenes/fase.js)
  prioridadeIsolar: [
    'Nunca se esqueça: ao atender a uma ocorrência, isole a área o mais rápido possível.',
    'O isolamento é prioridade! Só deixe para depois se houver uma emergência mais grave, como uma pessoa correndo risco de vida.',
  ],
  explicaMachado: [
    'Agora, o machado. Com ele você quebra caixas, portas e o que estiver bloqueando o caminho.',
    'Use o machado com cuidado: nunca golpeie fios, quadros de energia ou latas de produto inflamável!',
    'Tenha cuidado com o patrimônio alheio. Só quebre as portas necessárias para atender ao caso.',
    'Tome, este é o seu.',
  ],
  recebeuMachado: 'Você recebeu o machado.',
  usoMachado: [
    `Para usar o machado, aperte ${FONTE.BOTOES.start}, escolha o machado e aperte ${FONTE.BOTOES.a} para equipá-lo no botão ${FONTE.BOTOES.b}.`,
    `De frente para o que quer quebrar, aperte ${FONTE.BOTOES.b} para golpear. Alguns objetos precisam de mais de um golpe para ser quebrado.`,
    'Equipe o machado e quebre aquela caixa de madeira!',
  ],
  lembreteMachado: 'Equipe o machado e quebre aquela caixa de madeira, recruta!',
  quebrouCaixa: 'Muito bem, recruta!',
  // depois da caixa: o sargento pergunta do terço até o recruta rezar (rezar aqui salva o jogo)
  rezouHoje: 'Recruta, você já rezou o terço hoje?',
  // rezado o terço: o rádio, os serviços de emergência e a simulação do serviço de energia
  explicaRadio: [
    'Muito bem! Agora, o rádio. Com ele você pede apoio aos outros serviços de emergência.',
    'Tome, este é o seu.',
  ],
  recebeuRadio: 'Você recebeu o rádio.',
  servicosRadio: [
    `Para usar o rádio, aperte ${FONTE.BOTOES.start}, escolha o rádio e aperte ${FONTE.BOTOES.a}. Depois, escolha o serviço de emergência.`,
    '190 - Polícia Militar: para crimes, ladrões, brigas e para controlar o trânsito.',
    '192 - SAMU: para pessoas feridas ou passando mal. Quem cuida dos feridos é a ambulância!',
    '193 - Bombeiro: para pedir reforço de outra equipe de bombeiros, quando o incêndio for grande demais.',
    '0800 - Serviço de energia: para desligar a energia elétrica da rua quando houver risco de choque.',
    'Só chame um serviço quando houver motivo! Linha de emergência não é brincadeira.',
  ],
  introSimulacao: [
    'Agora vamos fazer uma simulação. Isto é apenas um treinamento!',
    'Na área simulada, é como se a caixa metálica estivesse energizada. Encostar na caixa metálica com a energia ligada, mesmo com o machado, seria um choque!',
    'Nesse momento, o rádio está operando apenas internamente.',
    'Use o rádio para simular uma ligação ao serviço de energia e solicitar o seu desligamento. Depois que eles ligarem confirmando, destrua a caixa metálica com o machado.',
    'Vamos para a simulação!',
  ],
  lembreteSimulacao: 'Peça pelo rádio o desligamento da energia ao serviço de energia. Com a energia desligada, destrua a caixa metálica!',
  falhouSimulacao: [
    'Pare, recruta! Se você estivesse em missão, teria levado um choque elétrico!',
    'Você falhou na simulação. Numa ocorrência de verdade, isso poderia ter custado a sua vida. Vamos tentar novamente!',
  ],
  // sair da simulação pela porta do vestiário: o sargento considera desistência (fim de jogo)
  desistiuSimulacao: 'Saindo no meio da simulação, recruta? Isso é desistência! Você está demitido!',
  concluiuSimulacao: 'Muito bem, recruta!',
  // destruída a caixa metálica: o fim da parte 1 do treinamento (fade para a recepção)
  fimParte1: [
    'Muito bem, recruta! A primeira parte do treinamento está concluída.',
    'Agora vamos seguir com nossas atividades no quartel.',
  ],
  // depois da parte 1, enquanto a próxima não começa (falas minhas, a confirmar)
  sargentoParte1: 'Bom trabalho na primeira parte do treinamento, recruta. Aguarde novas ordens!',
  plantonistaParte1: 'Não me incomode, recruta! Estou trabalhando!',
  // depois da parte 1, a recepcionista cumprimenta o recruta pelo nome
  bomDia: (nome) => `Bom dia, recruta ${nome}.`,
  // o estágio do rádio: falando com o sargento no salão geral depois da parte 1, ele explica (e
  // repete enquanto o recruta tiver dúvida); com "Não", o recruta passa a poder ligar o rádio
  // (equip.estagio 'radio'). Falando com ele de novo, só "comecarEstagio" (com o rádio ligado, FALAS_RADIO.atencaoMissao).
  estagioRadio: [
    'Atenção, recruta! Agora você vai fazer um estágio no quartel, utilizando o rádio.',
    'Após acionar o rádio, não demore para atender a ocorrência.',
    'Se você receber alguma ocorrência que exija a presença do Corpo de Bombeiros, acione a sirene.',
    'Somente quando houver uma ocorrência você poderá acionar a sirene.',
    'Acionar a sirene indevidamente é insubordinação grave.',
    'É por meio do rádio que iremos iniciar nossas missões.',
    'Quando a sirene estiver acionada, os bombeiros estão autorizados a vestir a roupa de combate ao incêndio, que estão penduradas pelo quartel.',
    'Só com a sirene ligada os bombeiros estão autorizados a sair do quartel.',
    'Lembre-se sempre de rezar o terço antes de ligar o rádio, do contrário o jogo não será salvo.',
  ],
  duvidaEstagio: { pergunta: 'Alguma dúvida?', opcoes: ['Sim', 'Não'] },
  comecarEstagio: [
    'Quando for começar, ligue o rádio.',
    'Para cada atendimento, é preciso ligar o rádio.',
  ],
  // a última parte do treinamento (depois da sirene da missão do estágio): o fogo comum na
  // bandeja de queima e o quadro de força em chamas, os dois extintores e a recarga
  explicaExtintores: [
    'Recruta, agora você vai aprender a combater o fogo de verdade.',
    'Na bandeja de queima está um fogo comum, de Classe A: materiais sólidos, como madeira, papel e tecido. Ele se apaga com o extintor de água.',
    'Aquele quadro de força é um equipamento elétrico energizado pegando fogo, de Classe C. Ele só se apaga com o extintor de pó químico.',
    'O extintor de água pode ter alcance diferente: jato normal, longo ou alto. Dependendo das circunstâncias, você deve usar um ou outro tipo de jato.',
    'Atenção: nunca use o extintor errado! Água em equipamento elétrico energizado pode causar choque e fazer o fogo explodir.',
    'Tome, estes são os seus.',
  ],
  recebeuExtintores: 'Você recebeu os extintores de água e de pó químico.',
  usoExtintores: [
    `Para trocar de extintor, aperte ${FONTE.BOTOES.start}, escolha o extintor e aperte ${FONTE.BOTOES.a}. No de água, escolha também o jato.`,
    `Segure ${FONTE.BOTOES.a} para usar o extintor. O medidor, no canto da tela, mostra a carga do extintor equipado.`,
    'Apague os dois focos de incêndio!',
  ],
  lembreteFogo: 'Apague os dois focos de incêndio, recruta! Água no fogo comum, pó químico no equipamento elétrico.',
  // o extintor errado num dos focos: o sargento interrompe na hora (o fogo não chega a crescer)
  extintorErrado: {
    agua: [
      'Pare, recruta! Extintor errado!',
      'Nunca jogue água em equipamento elétrico energizado! Use o extintor de pó químico.',
    ],
    po: [
      'Pare, recruta! Extintor errado!',
      'Esse é um fogo comum, de Classe A. Use o extintor de água.',
    ],
  },
  explicaRecarga: [
    'Agora, a recarga. Os extintores podem ser recarregados.',
    'Há um recarregador para cada extintor: o hidrante, à esquerda, recarrega o extintor de água; o extintor no poste, à direita, recarrega o de pó químico.',
    `Equipe o extintor, fique de frente para o recarregador dele e segure ${FONTE.BOTOES.a} até o medidor encher.`,
    'Recarregue o extintor de água até o fim!',
  ],
  lembreteRecarga: 'Recarregue o extintor completamente.',
  concluiuTreinamento: [
    'Parabéns, recruta! Você concluiu o treinamento!',
    'Agora você pode fazer a prova final para se tornar um bombeiro.',
  ],
  // com o formulário, enquanto a fila do plantão anda (ver "fila do plantão" em engine/scenes/fase.js)
  aguardeVez: 'Ei, aguarde sua vez na fila, recruta!',
  proximo: 'Próximo! Traga seu formulário, recruta!',
  // a terceira insistência com o plantonista ou o sargento na mesma sala: fim de jogo
  insubordinado: 'Você foi insubordinado ao desobedecer as ordens do quartel e está demitido!',
  // perguntada no formulário antes da razão (equip.missa: true no "Sim"); com "Não", o
  // plantonista dispensa o candidato antes de olhar o resto (fim de jogo)
  missa: {
    pergunta: 'Você vai às missas todos os domingos?',
    opcoes: ['Sim', 'Não'],
  },
  semMissa: 'Como assim você não frequenta as missas? Em nosso quartel só aceitamos católicos praticantes! Você está dispensado!',
  // a razão da candidatura, perguntada no fim do formulário (equip.motivo: o índice da resposta)
  motivo: {
    pergunta: 'Por qual razão você está se candidatando a bombeiro militar?',
    opcoes: [
      'Quero servir e proteger as pessoas.',
      'Gosto de disciplina e hierarquia.',
      'É um sonho de criança.',
      'Quero vida boa e trabalhar pouco.',
    ],
  },
  MOTIVO_PREGUICA: 3, // a 4ª resposta: o plantonista dispensa o candidato (fim de jogo)
  // a vez do herói no plantão: aprovado pela razão que deu no formulário...
  aprovado: (nome) => [
    `Muito bem, recruta ${nome}. Vejo aqui no seu formulário que você é um católico praticante. Servir a Deus deve estar acima de qualquer coisa.`,
   'Vejo também que você tem vocação para servir no Corpo de Bombeiros.',
    'Prepare-se para o treinamento, aqui não tem moleza!',
    'Vá para a fila e aguarde sua vez!',
  ],
  vaParaFila: 'Vá para a fila e aguarde sua vez!',
  // 10 segundos depois da aprovação, o sargento chama todos para o vestiário (a marcha)
  chamadaTreino: 'O Sargento diz: Atenção, recrutas! Marchem para iniciar o treinamento.',
  // depois da chamada: o plantonista aponta o caminho e o sargento, já em forma, espera
  vaParaVestiario: 'O sargento está esperando no vestiário, recruta! Ande logo!',
  emForma: 'Entre em forma, recruta! Espere no seu lugar.',
  // ... ou dispensado
  dispensado: (nome) => [
    `Recruta ${nome}, vejo que você quer vida boa aqui.\nO Corpo de Bombeiros é uma instituição séria!`,
    'Aqui não é lugar para preguiçosos. Você está dispensado!',
  ],
  // os candidatos da fila do plantão: a cada visita ao salão, as 6 frases são sorteadas entre
  // eles, 2 para cada um, e cada um alterna as suas (ver npcsDoMapa em engine/scenes/fase.js)
  fila: [
    'Essa fila está demorando...',
    'Estou pronto para esse treinamento!',
    'Vou ser o recruta número 1!',
    'Será que o treinamento é muito difícil?',
    'Será que vão servir lanche no treinamento?',
    'Nasci para ser bombeiro!',
    'Vou rezar um Ave Maria antes de começar o treinamento.',
    'Meu sonho é dirigir o caminhão de bombeiros!',
    'Quero ser oficial dos bombeiros.',
    'Acordei cedinho para chegar aqui primeiro.',
  ],
};

// Quest 1 do soldado (ver "Quest 1: as caixas de treinamento" em engine/scenes/fase.js):
// concluída a 3ª missão de soldado, a central de rádio fica bloqueada até ele levar as 3
// caixas do escritório do sargento para a área de treinamento
const FALAS_QUEST1 = {
  radio: 'O Sargento diz: Ei, Soldado! Apresente-se aqui!',
  ordem: [
    'Soldado, tenho uma missão para você. Chegaram umas caixas de treinamento que estão no meu escritório.',
    'Leve-as para a sala de treinamento imediatamente.',
  ],
  // falando com ele de novo, antes de terminar (fala minha, a confirmar)
  lembrete: 'As caixas estão no meu escritório. Leve-as para a sala de treinamento.',
};

// Quest 2 do cabo (ver "Quest 2: os enfeites de Natal" em engine/scenes/fase.js): concluída
// a 3ª missão de cabo, a central de rádio fica bloqueada e o sargento manda procurar a
// recepcionista para enfeitar o quartel (falando com ele de novo, repete a mesma fala)
const FALAS_QUEST2 = {
  radio: 'O Sargento diz: Ei, Cabo! Apresente-se aqui!',
  ordem: [
    'Cabo, tenho uma missão para você. O natal está chegando e precisamos enfeitar o quartel.',
    'Compre alguns enfeites, uma árvore e o presépio.',
    'Procure a recepcionista e ela irá ajudar você.',
  ],
  // a recepcionista: os fundos e a loja Rondon (data/loja-rondon.js), e a pergunta
  recepcionista: (fundos) => [
    'Bom dia, Cabo! O sargento me avisou que vamos enfeitar o quartel para o Natal!',
    'Também estou muito animada!',
    `O quartel tem ${fundos} em fundos para as compras.`,
    'Vamos fazer as compras pela internet, na Rondon. Eu deixo o computador da recepção com você.',
  ],
  pronto: 'Você está pronto para começar?',
  opcoes: ['Sim', 'Não'],
  depois: 'Tudo bem. Quando estiver pronto, é só falar comigo.',
  // saiu da loja sem finalizar a compra
  desistiu: 'Ainda não comprou nada? Quando quiser, é só falar comigo.',
  // a bronca do sargento quando a compra não cumpriu a missão (motivo de avaliarCompraNatal);
  // depois dela, fim de jogo
  bronca: {
    jogo: [
      'Cabo! Chegou o recibo no quartel de um video game, o tal "Rei e Rainha 3"!',
      'Você gastou o dinheiro do quartel com jogos?! E os enfeites de Natal?',
      'Isso é desvio de verba! Você está demitido!',
    ],
    duasArvores: [
      'Cabo! Duas árvores de Natal?! Você gastou todo o dinheiro do quartel nelas!',
      'Não sobrou nada para o presépio nem para os enfeites. Que falta de planejamento!',
      'Você não soube administrar o dinheiro do quartel!',
      'Você está demitido!',
    ],
    semNada: [
      'Cabo! Cadê a árvore de Natal? E o presépio?',
      'Você gastou o dinheiro do quartel e não comprou o principal!',
      'Você está demitido!',
    ],
    semArvore: [
      'Cabo! Você não comprou a árvore de Natal! Onde vamos pendurar os enfeites?',
      'Você não soube administrar o dinheiro do quartel!',
      'Você está demitido!',
    ],
    semPresepio: [
      'Cabo! Natal sem presépio?! Você esqueceu do principal: o nascimento de Jesus!',
      'Você não soube administrar o dinheiro do quartel!',
      'Você está demitido!',
    ],
    poucosEnfeites: [
      'Cabo! Só isso de enfeites? O quartel vai ficar sem graça!',
      'Dei uma ordem. Com esse dinheiro dava para comprar mais. Faltou planejamento!',
      'Você não soube administrar o dinheiro do quartel!',
      'Você está demitido!',
    ],
  },
};

// Quest 3 do sargento (ver "Quest 3: o sistema de segurança" em engine/scenes/fase.js):
// concluída a 3ª missão de sargento, um trovão derruba a rede do quartel até o sistema de
// segurança ser reiniciado no computador do escritório
const FALAS_QUEST3 = {
  recepcionista: 'Que trovão forte! E agora estou sem internet, Sargento.',
  plantonista: 'Senhor Sargento, minha internet não funciona.',
  // o superior do salão (o antigo sargento, agora capitão)
  sargento: 'Estamos com algum problema em nossa rede. Isso é problema seu, Sargento!',
  radio: 'Não foi possível ligar o rádio.',
  sirene: 'Não foi possível ligar a sirene.',
};

// Quest do relatório (ver "Quest do relatório" em engine/scenes/fase.js): concluída a 1ª missão
// de sargento, a central de rádio fica bloqueada até o relatório das atividades do quartel ser
// feito no editor de texto do computador e entregue ao capitão
const FALAS_QUEST_RELATORIO = {
  radio: 'CAPITÃO: Ei, Sargento, apresente-se aqui!',
  ordem: [
    'Sargento, preciso de um relatório das atividades do quartel e entregar ao comandante.',
    'Faça o relatório para mim!',
  ],
  entrega: [
    'Você entregou o relatório.',
    'Muito bem, Sargento! Vou mandar algum soldado entregá-lo ao Comandante!',
    'Ao trabalho, Sargento.',
  ],
};
