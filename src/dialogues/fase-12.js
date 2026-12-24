// Mensagens da fase 12 (o grande incêndio no Parque Florestal)

const FALAS_FASE_12 = {
  // o guarda do parque, no portão da entrada
  guarda: [
    'Senhor Bombeiro, ainda bem que você chegou! Uma pane elétrica na rede do parque soltou faíscas no mato, e começou um incêndio enorme no Parque Florestal!',
    'Faz meses que não chove. E muita gente não cuidou da natureza, jogou lixo chão, desperdício de água. A mata ficou seca como palha, e o fogo se espalhou depressa.',
    'Para piorar, o sistema artificial de resfriamento da floresta está desregulado. A temperatura normal dele é de 28º.',
    'O fogo já tomou as trilhas do Parque. O portão está emperrado... Cuidado, senhor Bombeiro!',
  ],
  // depois da primeira conversa
  guardaDepois: 'Ainda há focos de incêndio no parque, e o sistema de resfriamento continua desregulado! A temperatura normal é de 28º.',
  // o que ainda falta (conversas seguintes)
  faltaFogo: 'Ainda há focos de incêndio no parque, senhor Bombeiro!',
  faltaResfriamento: 'O fogo acabou, mas o sistema de resfriamento continua desregulado! A temperatura normal é de 28º.',
  faltaTudo: 'Ainda há focos de incêndio no parque, e o sistema de resfriamento continua desregulado! A temperatura normal é de 28º.',
  // o prazo da fase acabou: fim de jogo
  demorou: 'Você demorou demais para atender a ocorrência e o Parque Florestal foi destruído.',
  // tudo apagado e o resfriamento em 28º: MISSÃO CONCLUÍDA
  obrigado: 'Muito obrigado, senhor Bombeiro! O fogo acabou e o resfriamento voltou aos 28º. O Parque está salvo!',

  // a equipe de apoio, pelo rádio (193 - Bombeiro)
  apoio: [
    'Alô, aqui é o Corpo de Bombeiros.',
    'QSL. Mensagem recebida! A equipe de apoio está se deslocando para o Parque Florestal com urgência, com os soldados Charlie, Fox e Ômega.',
  ],
  // o soldado se apresenta, na calçada ou pelo telefone, e o herói escolhe a direção de cada um
  pronto: (nome) => `Soldado ${nome}, pronto para a Missão Sargento!`,
  distribuicao: (nome) => `Escolha a direção para o Soldado ${nome}:`,
  // apagado o último foco de uma direção: o aviso pelo telefone (varios: há mais de um soldado
  // lá) ou de viva voz, com o herói por perto
  salaLimpa: (nome, direcao, varios) => `Soldado ${nome} avisa, a trilha ${direcao} está limpa. Equipe procurando novos focos de incêndio.${varios ? ' QSL?' : ''}`,
  salaLimpaAqui: 'Esta trilha está limpa. Equipe procurando novos focos de incêndio. QSL?',
  // apagado o último foco do parque: um aviso só, e eles voltam para a calçada
  tudoLimpo: 'O parque está limpo. Estamos saindo. QSL?',
  // de volta à calçada
  fim: 'O parque está limpo, Sargento!',
};
