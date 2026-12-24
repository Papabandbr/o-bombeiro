// Falas da Biblioteca do quartel: as duas estantes de livros.
// Cada item de uma lista é uma "página" da caixa de texto; o "\n" começa uma nova linha.

const FALAS_BIBLIOTECA = {
  // estante da esquerda: livros práticos de primeiros socorros
  socorros: {
    pergunta: 'Livros práticos sobre primeiros socorros.\nO que você quer ler?',
    opcoes: ['Telefones de emergência', 'Dicas de segurança'],
    telefones: [
      'TELEFONES DE EMERGÊNCIA\nGuarde estes números! A ligação é de graça, até de orelhão ou de celular sem crédito.',
      '190 - POLÍCIA MILITAR\nLigue quando alguém estiver em perigo por causa de outra pessoa: roubo, briga, invasão ou qualquer crime.',
      '193 - CORPO DE BOMBEIROS\nLigue em caso de incêndio, vazamento de gás, desabamento, enchente, afogamento ou alguém preso num lugar.',
      '192 - SAMU\nO Serviço de Atendimento Móvel de Urgência manda a ambulância quando alguém passa mal, desmaia ou se machuca feio.',
      'Ao ligar, fale com calma: o que aconteceu, o endereço completo e um ponto de referência. Só desligue quando o atendente mandar!',
    ],
    dicas: [
      'DICAS DE SEGURANÇA\nEvite sobrecargas: não ligue muitos aparelhos na mesma tomada, nem use vários adaptadores ou "benjamins" juntos.',
      'Cuidado com os eletrônicos: não deixe celulares ou outros aparelhos carregando sobre camas, sofás ou durante a noite inteira.',
      'Em caso de vazamento de gás: feche o registro do gás, abra portas e janelas para ventilar, não acenda luzes e nem use chamas.',
      'COMO AGIR EM CASO DE INCÊNDIO\nMantenha a calma: avalie a situação e saia do imóvel imediatamente se o fogo estiver se espalhando.',
      'Proteja-se da fumaça: cubra o nariz e a boca com um pano úmido e caminhe agachado, pois o ar mais limpo fica perto do chão.',
      'Nunca use o elevador: utilize sempre as escadas para sair do prédio.',
    ],
  },
  // estante da direita: a vida dos santos (os textos ficam em data/santos.js)
  santos: {
    pergunta: 'Qual santo você quer estudar?',
  },
  mesaEstudo: 'Uma mesa de estudo, com o abajur aceso e um livro aberto.\nUm bom bombeiro está sempre aprendendo!',
};
