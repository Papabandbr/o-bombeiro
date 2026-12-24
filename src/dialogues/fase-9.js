// Mensagens da fase 9 (a estação de tratamento de água da Rua Santo Agostinho)

const ENDERECO_FASE_9 = 'Rua Santo Agostinho';

const FALAS_FASE_9 = {
  // o trabalhador da estação, na calçada: conta o problema e entrega o relógio
  orientacao: [
    'Senhor Bombeiro, ainda bem que o senhor chegou!',
    'Aconteceu um problema aqui na estação e a água está vazando por todo lado!',
    'Preciso da sua ajuda para fechar o registro lá dentro.',
    'Leve este relógio. Ele marca o tempo em que a água da estação desce e permite a passagem.',
  ],
  obteveRelogio: 'Você obteve o relógio.',
  // depois, enquanto o registro não é fechado
  lembrete: 'Por favor, senhor Bombeiro, feche o registro! A água não para de vazar!',
  // registro fechado: MISSÃO CONCLUÍDA
  obrigado: 'O vazamento parou! Muito obrigado pelos seus serviços, senhor Bombeiro!',

  // o prazo de 10 minutos da fase venceu: fim de jogo
  demorou: 'Você demorou demais para concluir a missão e a população foi prejudicada.',

  // sem a interdição da porta e do vazamento: um curioso entra atrás e é fim de jogo
  curioso: 'Essa não, um curioso entrou na estação e atrapalhou a missão!',

  // sala 4: o registro (o leme de metal)
  girar: 'Girar o registro?',
  consertado: 'O registro foi fechado.',
  quebrou: 'Essa não! Você forçou o registro de forma errada e ele quebrou!',
};
