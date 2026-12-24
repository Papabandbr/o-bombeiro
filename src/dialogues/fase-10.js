// Mensagens da fase 10 (problemas no esgoto, no centro da cidade)

const ENDERECO_FASE_10 = 'Centro da Cidade';

const FALAS_FASE_10 = {
  // (a ligação do telefone vermelho fica em FALAS_CHAMADAS, em quartel.js)

  // o funcionário do Município, na calçada: conta o problema e entrega o mapa
  orientacao: [
    'Senhor Bombeiro, ainda bem que o senhor chegou! Sou funcionário do Município.',
    'A rede de esgoto da cidade está entupida e, com essa chuva, o centro inteiro está alagando.',
    'É preciso descer até a sala coletora e fazer o desentupimento.',
    'A tampa do poço de visita emperrou com a enxurrada.',
    'Leve este mapa. O esgoto é muito grande. Caminhe exclusivamente pelas áreas indicadas no mapa, senão o senhor vai se perder lá embaixo!',
  ],
  obteveMapa: ['Você obteve o mapa do esgoto.', 'Aperte START para ver o mapa.'],
  // depois, enquanto o esgoto não é desentupido
  lembrete: [
    'Por favor, senhor Bombeiro, desentupa o esgoto! A água não para de subir!',
    'Aperte START para ver o mapa e cuidado para não se perder.',
  ],
  // machadada numa porta das lojas da rua (padaria, farmácia, sobrado): fim de jogo, como a
  // porta que não corre perigo da fase 1
  danoPropriedade: 'Você causou dano em uma propriedade privada sem justa causa.',

  // sem a interdição do poço de visita: um curioso desce atrás e é fim de jogo
  curioso: 'Essa não, um curioso desceu no esgoto e atrapalhou a missão!',

  // o prazo de 7 minutos da fase venceu: fim de jogo
  demorou: 'Você demorou demais para concluir a missão e a enchente prejudicou a cidade.',

  // esgoto desentupido: MISSÃO CONCLUÍDA
  obrigado: 'A água já está baixando! Muito obrigado pelos seus serviços, senhor Bombeiro!',

  // a sala coletora: o bloqueio de latas de lixo (só sai no machado, depois de várias batidas)
  bloqueio: 'As latas de lixo estão entaladas na boca da galeria. Use o machado para soltá-las!',
  desentupido: 'O esgoto foi desentupido.',
};
