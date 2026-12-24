// Mensagens da fase 2 (o prédio)

const FALAS_FASE_2 = {
  // o cumprimento padrão do porteiro e dos moradores
  bomDia: 'Bom dia, senhor!',
  // machadada na porta de um apartamento: fim de jogo
  danoPropriedade: 'Você causou dano em uma propriedade privada sem justa causa.',
};

// Elevador: funciona enquanto a energia geral do prédio estiver ligada
const FALAS_ELEVADOR = {
  pergunta: 'Para qual andar?',
  terreo: 'Térreo',
  andar: 'Andar',
  semEnergia: 'O elevador está parado: a energia do prédio foi desligada.',
  // fase 2 - A: o elevador não funciona, haja energia ou não
  pane: 'O elevador não funciona: houve uma pane elétrica.',
};

// Padrão de luz (o quadro de energia na parede do hall de cada andar)
const FALAS_QUADRO_ENERGIA = {
  pergunta: 'Padrão de luz:',
  predio: 'Energia do prédio',
  andar: 'Energia do andar',
  opcoes: ['Ligar', 'Desligar'],
  // fase 2 - A: o corte pedido ao serviço de energia vale mais que o padrão
  cortadaPelaRede: 'A energia foi cortada pelo serviço de energia. O padrão de luz não tem efeito.',
};

// Fase 2 - A: pane elétrica, elevador parado e gente presa lá dentro
const FALAS_FASE_2A = {
  // o prazo da fase acabou: fim de jogo
  demorou: 'Você demorou demais para atender a ocorrência e as pessoas presas no prédio não foram socorridas a tempo.',
  // o porteiro, na rua (duas mensagens em sequência)
  porteiro: [
    'Bom dia, senhor! Houve uma pane elétrica e os elevadores não funcionam.',
    'Há pessoas presas no elevador.',
  ],
  // o morador do térreo, parado diante do elevador
  homem: 'Eu já posso usar o elevador?',
  // o prazo para interditar o elevador venceu e o morador o usou
  invadiu: 'O homem tentou usar o elevador e se feriu. Você não interditou o elevador a tempo.',
  // porta do elevador estourada num andar e o poço sem interdição
  pocoDesavisado: 'O poço do elevador não foi interditado, algum desavisado caiu nele e se feriu.',
  // a mulher presa no elevador
  mulherAcima: 'Socorro! Eu acho que estou um pouco mais acima!',
  mulherAbaixo: 'Socorro! Eu acho que estou um pouco mais abaixo!',
  mulherAqui: 'Socorro! Me tire daqui!',
  mulherGrata: 'Oh, muito obrigada pela sua ajuda, mas ainda estou me sentindo muito mal.',
  mulherMal: 'Estou me sentindo muito mal.',
  mulherAguarda: 'Oh, muito obrigada. Irei aguardar a ambulância.',
  // chamado ao SAMU, pelo rádio, do hall em que ela está
  samu: (andar) => [
    'QSL. Mulher ferida sem gravidade.',
    `QTH. ${ENDERECO_FASE_2A}. Andar ${andar}`,
    'Ambulância a caminho. QRT.',
  ],
  // o porteiro, no fim: falta energia no prédio ou tudo certo
  energiaPrecisa: 'O Edifício não está com a energia adequada. Ela precisa ser restabelecida!',
  parabens: 'Parabéns pelo serviço, senhor Bombeiro! As pessoas do Edifício Joelma são gratas pelo seu trabalho!',
  // o andar dela, estourado e sem interdição: alguém se aproximou da cabine aberta
  cabineAberta: 'O elevador não foi interditado, e algum desavisado se feriu nele.',
};

// o endereço que o serviço de energia cita nas ligações da fase 2 - A
const ENDERECO_FASE_2A = 'Rua Santo Antônio, Edifício Joelma';

// Fase 2 - B: ocorrência num apartamento sorteado
const FALAS_FASE_2B = {
  // o prazo da fase acabou: fim de jogo
  demorou: 'Você demorou demais para atender a ocorrência e a moradora não foi socorrida a tempo.',
  // o porteiro, na rua
  porteiro: (apartamento) => `Olá, senhor Bombeiro! A ocorrência é no apartamento ${apartamento}.`,
};

// Fase 2 - B: a moradora presa entre as caixas do apartamento
FALAS_FASE_2B.socorro = 'Socorro! Estou aqui! Me ajude!';
// alcançada pelo herói (o gato, então, se esconde numa das caixas que sobraram)
FALAS_FASE_2B.resgatada = [
  'Muito obrigada pela sua ajuda! Nunca mais vou fazer um depósito de caixas na minha casa!',
  'Meu gatinho ainda está perdido em algum lugar desse apartamento, você pode encontrar ele?',
];
// alcançada só depois de quase todas as caixas quebradas: o gato está na última
FALAS_FASE_2B.ultimaCaixa = [
  'Nossa! Isso que é empenho em ajudar!',
  'Muito obrigada pela sua ajuda! Mas falta encontrar meu gatinho!',
  'Acho que ele está nessa caixa.',
];
// o curioso que entra no apartamento sem interdição: fim de jogo
FALAS_FASE_2B.curioso = 'Essa não, um curioso invadiu o apartamento e prejudicou o resgate!';
// etapa do ladrão, no hall do andar da ocorrência
FALAS_FASE_2B.prendemos = 'Acabamos de prender esse ladrão que estava em nosso condomínio! Ele estava querendo roubar nossas casas!';
FALAS_FASE_2B.oQueFazer = 'O que devemos fazer com ele?';
FALAS_FASE_2B.ladrao = 'Argh.';
FALAS_FASE_2B.porteiroLadrao = 'Temos que fazer algo com o ladrão.';
// a polícia, pelo rádio (andar: o do hall em que está o ladrão)
FALAS_FASE_2B.policia = (andar) => [
  'Alô, aqui é a central de polícia.',
  `QSL. Viatura a caminho para prender meliante na Rua Santo Antônio, Edifício Joelma, no andar ${andar}.`,
];
// os moradores do hall, depois da chamada
FALAS_FASE_2B.aguardarPolicia = 'Muito obrigado! Vamos aguardar a polícia chegar.';
// o porteiro, no fim
FALAS_FASE_2B.parabens = 'Muito obrigado, senhor Bombeiro! Os moradores do Edifício Joelma agradecem os seus serviços!';

// Fase 2 - F: incêndio num apartamento sorteado
const FALAS_FASE_2F = {
  // o prazo da fase acabou: fim de jogo
  demorou: 'Você demorou demais para combater o incêndio e o apartamento foi destruído.',
  // o porteiro, na rua
  porteiro: (apartamento) => `Senhor Bombeiro, rápido! Há um incêndio no apartamento ${apartamento}!`,
};
// alguém entrou no apartamento sem a interdição: fim de jogo
FALAS_FASE_2F.curioso = 'Essa não, um curioso invadiu o apartamento e prejudicou o combate ao incêndio!';
// o herói usou o elevador durante o incêndio: fim de jogo
FALAS_FASE_2F.elevador = 'Você usou o elevador em situação de incêndio e descumpriu os padrões de segurança. O combate ao incêndio foi prejudicado.';
