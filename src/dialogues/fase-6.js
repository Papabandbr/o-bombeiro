// Mensagens da fase 6 (a fábrica de produtos inflamáveis da Rua Paixão de Cristo)

const ENDERECO_FASE_6 = 'Rua Paixão de Cristo';

const FALAS_FASE_6 = {
  // o trabalhador da porta, na primeira conversa: o que aconteceu
  orientacao: [
    'Senhor Bombeiro, que bom que chegou! Um trabalhador ficou preso aqui dentro da fábrica!',
    'Cuidado: a fábrica está cheia de produtos inflamáveis!',
    'E tem mais: há um ladrão em algum lugar da fábrica.',
    'Ouvi dizer que o ladrão tem medo do escuro...',
  ],
  // depois, conforme o andamento: nada feito ainda...
  faltaTrabalhador: 'Ainda falta salvar o nosso trabalhador.',
  faltaLadrao: 'Ainda falta prender o ladrão.',
  // ...o trabalhador salvo, o ladrão não...
  salvouFaltaLadrao: [
    'Muito obrigado por salvar o nosso trabalhador!',
    'Mas ainda falta prender o ladrão.',
  ],
  // ...o ladrão preso, o trabalhador não...
  prendeuFaltaTrabalhador: [
    'Que bom, o ladrão vai ser preso!',
    'Mas ainda falta salvar o nosso trabalhador.',
  ],
  // ...os dois feitos, mas a luz da fábrica ainda apagada
  faltaLuz: 'Muito obrigado, senhor Bombeiro! Mas a fábrica ainda está no escuro.',
  // tudo feito e a luz acesa: MISSÃO CONCLUÍDA
  obrigado: 'Muito obrigado, senhor Bombeiro! Nosso trabalhador está a salvo e o ladrão vai ser preso!',

  // o trabalhador preso numa das caixas
  socorro: 'Socorro! Estou preso dentro de uma caixa!',
  saiu: 'Ufa! Muito obrigado por me tirar daí, senhor Bombeiro!',
  salvo: 'Vou sair da fábrica e esperar lá fora. Obrigado!',
  salvoNaRua: 'Muito obrigado por me salvar, senhor Bombeiro!',

  // o ladrão
  fugindo: 'Você não pode me pegar! hahaha',
  rendido: 'Ai, que medo do escuro! Está bem, eu me rendo!',
  // a polícia, pelo rádio
  policia: [
    'Alô, aqui é a central de polícia.',
    `QSL. Viatura a caminho para prender meliante na fábrica da ${ENDERECO_FASE_6}.`,
  ],

  // de frente para uma lata de produto inflamável, o "A"
  lataPerigo: 'Cuidado! É uma lata de produto inflamável. É melhor não mexer nela.',

  // o serviço de energia não corta a luz da fábrica
  energia: [
    'Alô, aqui é o serviço de energia.',
    'Nossa regulamentação só permite o corte de energia por emergência, e não pelas razões indicadas. Se precisar, use o padrão local para ligar ou desligar a luz.',
  ],

  // o curioso que entra na fábrica sem a interdição da porta: fim de jogo
  curioso: 'Essa não, um curioso invadiu a fábrica e prejudicou o resgate!',

  // os 7 minutos da fase acabaram antes de a missão ser concluída: fim de jogo
  demorou: 'Você demorou demais para atender a ocorrência e a situação na fábrica saiu do controle.',
};

// as salas da fábrica (todas com a mesma luz, comandada pelo padrão de energia da sala 1)
const SALAS_FASE_6 = ['fase-6-fabrica-1', 'fase-6-fabrica-2', 'fase-6-fabrica-3', 'fase-6-fabrica-4'];
const CIRCUITO_FASE_6 = 'fabrica-fase-6';
