// As ligações do telefone vermelho no estágio do rádio do recruta (depois da parte 1 do
// treinamento): trotes e missões. Cada item da "fala" é uma página da caixa de texto.
//
// Sorteio (ver ligacaoRecruta em engine/scenes/fase.js): a 1ª ligação é sempre trote; da 2ª em
// diante, CHANCE_MISSAO de missão e o resto de trote. Os trotes não se repetem até saírem
// todos (aí a lista recomeça, sem repetir o último). Nada avisa que é trote: o jogador tem de
// adivinhar, e tocar a sirene num trote é insubordinação (demissão).

const LIGACOES_RECRUTA = {
  CHANCE_MISSAO: 0.6,
  trotes: [
    {
      id: 'trote-geladeira',
      fala: [
        'Alô, é do Corpo de Bombeiros? Socorro! A minha geladeira está correndo!',
        'Corre atrás dela! Hahaha!',
      ],
    },
    {
      id: 'trote-dragao',
      fala: [
        'Alô, é urgente! Tem um dragão cuspindo fogo na Rua das Flores!',
        '(risadas ao fundo) Tu-tu-tu...',
      ],
    },
    {
      id: 'trote-esqueci',
      fala: [
        'Alô! Tem um incêndio enorme na Rua... na Rua... hã... esqueci!',
        'Hahaha, pegadinha!',
      ],
    },
    {
      id: 'trote-gato',
      fala: [
        'Bombeiro? O meu gato subiu no telhado!',
        'Ah, não... ele desceu sozinho. Foi mal, tchau!',
      ],
    },
    {
      id: 'trote-pizza',
      fala: [
        'Alô, é do Corpo de Bombeiros? Rápido, é urgente!',
        'Eu queria uma pizza grande de calabresa... Não é da pizzaria? Ih, foi mal! Hahaha!',
      ],
    },
    {
      id: 'trote-churrasco',
      fala: [
        'Alô, bombeiro? Tem uma fumaceira saindo da casa do meu vizinho, na Rua do Sossego!',
        'Ah, não... é só o churrasco dele. Hahaha, pegadinha!',
      ],
    },
  ],
  missoes: [
    {
      id: 'missao-lixeira', // incêndio
      fala: [
        'Alô, é do Corpo de Bombeiros? Temos uma emergência aqui na Rua Santa Rita!',
        'Uma lixeira pegou fogo perto da praça e as chamas estão crescendo. Depressa!',
      ],
    },
    {
      id: 'missao-galho', // resgate
      fala: [
        'Alô, é do Corpo de Bombeiros? Temos uma emergência aqui na Rua São José!',
        'Um galho enorme caiu sobre um carro e o motorista está preso lá dentro. Depressa!',
      ],
    },
  ],
  // acionada a sirene numa missão: o herói congela, ESPERA_SIRENE s depois vêm as falas do
  // sargento e, num fade lento, a última parte do treinamento (o pátio com fogo de verdade,
  // mapa quartel-treino-fogo)
  ESPERA_SIRENE: 1.5,
  aposSirene: [
    'Atenção, bombeiros! Dirijam-se ao local da ocorrência!',
    'Muito bem, recruta. Enquanto os bombeiros vão atender a ocorrência, você deve concluir a última parte do treinamento.',
    'Vamos à sala de treinamento.',
  ],
};
