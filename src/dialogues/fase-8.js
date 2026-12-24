// Mensagens da fase 8 (a fábrica de eletrônicos da Rua Assunção de Nossa Senhora)

const ENDERECO_FASE_8 = 'Rua Assunção de Nossa Senhora';
// a energia da fábrica: o serviço de energia corta lá na rua e as salas ficam no escuro
const CIRCUITO_FASE_8 = 'fabrica8-geral';

const FALAS_FASE_8 = {
  // o gerente, na frente da fábrica
  orientacao: [
    'Senhor Bombeiro, que bom que o senhor chegou!',
    'Houve uma pane elétrica na fábrica! As máquinas pegaram fogo e há trabalhadores feridos presos lá dentro!',
  ],
  // depois, o que ainda falta: os focos de incêndio e os trabalhadores sem a ambulância
  pendencias({ fogo, feridos }) {
    const gente = feridos === 1 ? '1 trabalhador ferido' : `${feridos} trabalhadores feridos`;
    if (fogo && feridos) return `Ainda há focos de incêndio e ${gente} lá dentro!`;
    if (fogo) return 'Ainda há focos de incêndio lá dentro!';
    return `Ainda há ${gente} lá dentro!`;
  },
  // fogo apagado e todos os feridos atendidos: MISSÃO CONCLUÍDA
  obrigado: 'Muito obrigado, senhor Bombeiro! O fogo acabou e os nossos colegas vão ser atendidos!',

  // os trabalhadores feridos (as falas saem devagar: ver falaLenta, em caixa-texto.js)
  ferido: 'Ai... estou ferido... Não consigo sair daqui...',
  aguarda: 'Obrigado... Vou esperar a ambulância aqui...',
  // tentando sair da sala depois de falar com ele, sem ter chamado a ambulância
  naoMeDeixe: 'Oh, não me deixe aqui. Estou muito ferido...',

  // a ambulância, pelo rádio (o padrão do QSL/QTH/QRT): confirma quantos feridos e em que sala.
  // Uma ligação só vale para todos com quem o herói falou na sala
  samu: (quantos, sala) => [
    'Alô, aqui é o SAMU.',
    `QSL. ${quantos === 1 ? 'Um trabalhador ferido' : 'Dois trabalhadores feridos'} na sala ${sala}.`,
    `QTH. Fábrica de eletrônicos da ${ENDERECO_FASE_8}.`,
    'Ambulância a caminho. QRT.',
  ],

  // o curioso que entra na fábrica sem a interdição do portão: fim de jogo
  curioso: 'Essa não, um curioso invadiu a fábrica e prejudicou o resgate!',

  // os 10 minutos da fase acabaram antes de a missão ser concluída: fim de jogo
  demorou: 'Você demorou demais para atender a ocorrência e a situação na fábrica saiu do controle.',
};
