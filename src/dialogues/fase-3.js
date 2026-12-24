// Mensagens da fase 3 (o parque e o jogo da memória)

const FALAS_FASE_3 = {
  // o prazo da fase (3 e 3 - 2) acabou: fim de jogo
  demorou: 'Você demorou demais para organizar as caixas e o parque continuou bagunçado.',
  // o guarda do parque, na entrada (mensagens em sequência); chances: quantos erros a fase aceita
  guarda: (chances) => [
    'Olá, senhor Bombeiro! Espalharam caixas-surpresa pela praça do parque.',
    `No bilhete, dizia que você teria que encontrar as frutas iguais. São apenas ${chances} chances!`,
  ],
  // já achou alguns pares
  guardaFalta: (faltam) => (faltam === 1 ? 'Falta só 1 par! Você consegue!' : `Faltam ${faltam} pares. Continue!`),
  // todos os pares achados
  parabens: 'Muito bem, senhor Bombeiro! Você achou todos os pares de frutas. O parque está lindo de novo!',
  // errou todas as chances: fim de jogo
  derrota: 'Essa não! Não foi possível organizar as caixas!',
};
