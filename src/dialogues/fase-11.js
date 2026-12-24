// Mensagens da fase 11 (o cinema da Rua São Sebastião)

const ENDERECO_FASE_11 = 'Rua São Sebastião';

// os filmes em cartaz: salas 1 e 2, salas 3 e 4
const FILMES_FASE_11 = {
  bicicletas: 'BICICLETAS 2',
  lemos: 'PROCURANDO LEMOS',
};

const FALAS_FASE_11 = {
  // o trabalhador na frente do cinema
  orientacao: [
    'Senhor Bombeiro, graças a Deus! O fogo começou no meio da sessão, mas eu já consegui evacuar todas as pessoas.',
    'Só que o cinema tem 4 salas, e o fogo se espalhou por elas.',
    'Acho que um bombeiro só pode ser pouco para tanto fogo...',
  ],
  // depois de contar o que houve, enquanto ainda há fogo
  aindaFogo: 'Ainda há fogo nas salas do cinema!',
  // todos os focos apagados: MISSÃO CONCLUÍDA
  obrigado: 'Muito obrigado, senhor Bombeiro! Você deu conta do cinema sozinho!',
  obrigadoEquipe: 'Muito obrigado, senhor Bombeiro! Você e a sua equipe deram conta do cinema!',

  // a equipe de apoio, pelo rádio (193 - Bombeiro)
  apoio: [
    'Alô, aqui é o Corpo de Bombeiros.',
    `QSL. Mensagem recebida! A equipe de apoio está se deslocando para a ${ENDERECO_FASE_11} com urgência, com os soldados Charlie, Fox e Ômega.`,
  ],
  // o soldado se apresenta, na calçada ou pelo telefone, e o herói escolhe a sala de cada um
  pronto: (nome) => `Soldado ${nome}, pronto para a Missão Sargento!`,
  distribuicao: (nome) => `Escolha a distribuição para o Soldado ${nome}:`,
  // apagado o último foco de uma sala: o aviso pelo telefone (varios: há mais de um soldado lá)
  // ou de viva voz, com o herói na sala
  salaLimpa: (nome, sala, varios) => `Soldado ${nome} avisa, sala ${sala} está limpa. Equipe procurando novos focos de incêndio.${varios ? ' QSL?' : ''}`,
  salaLimpaAqui: 'A sala está limpa. Equipe procurando novos focos de incêndio. QSL?',
  // apagado o último foco do cinema: um aviso só, e eles voltam para a calçada
  tudoLimpo: 'O cinema está limpo. Estamos saindo. QSL?',
  // de volta à calçada
  fim: 'O cinema está limpo, Sargento!',

  // o prazo da fase acabou antes de a missão ser concluída: fim de jogo
  demorou: 'Você demorou demais para combater o incêndio e o cinema foi destruído.',

  // o curioso que entra no cinema sem a interdição da porta: fim de jogo
  curioso: 'Essa não, um curioso invadiu o cinema e prejudicou o combate ao incêndio!',
};
