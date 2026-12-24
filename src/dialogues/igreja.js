// Mensagens da Igreja (a missa de ação de graças pela promoção a Capitão): todos já estão nos
// seus lugares e dizem, cada um do seu jeito, que estão prontos para a missa.

const FALAS_IGREJA = {
  // a porta por onde o herói entrou, ao norte
  porta: 'A missa já vai começar.',
  padre: [
    'Seja bem-vindo à casa de Deus, Capitão!',
    'A missa já vai começar. Vá para o seu lugar e prepara-se para a missa.',
  ],
  // falar de novo com ele enquanto corre o prazo para tomar o lugar
  padrePreparo: 'A missa já vai começar, Capitão. Vá para o seu lugar!',
  // sem falar com o padre, a missa é anunciada sozinha
  anuncio: 'A missa vai começar! Vá para o seu lugar, fora do tapete, e fique de frente para o altar.',
  sinalDaCruz: 'Em nome do Pai, do Filho e do Espírito Santo. Amém.',
  // o texto final, sobre o fundo preto, um trecho de cada vez (redação aprovada: não mudar)
  final: [
    'Com a benção de Deus, o nosso herói seguiu a sua vida de oficial do Bombeiro Militar.',
    'Vieram outros incêndios, outros resgates e outras dificuldades.\nMas ele jamais abandonou os três pilares de sua dignidade.',
    'A coragem, para entrar onde todos querem sair.',
    'A honra, para fazer o que é certo, mesmo quando ninguém está vendo.',
    'E a fé, para nunca se esquecer de que não caminha sozinho.',
    'Porque a farda faz o oficial, mas é o amor ao próximo que faz o herói.',
  ],
  // as derrotas: fora do lugar ou sem olhar para o altar quando a missa começa
  atrapalhou: 'Você ficou fora do seu lugar e atrapalhou a missa!',
  olhandoParaOsLados: 'Você não está assistindo à missa corretamente: ficou olhando para os lados!',
  deCostas: 'Você não está assistindo à missa corretamente: ficou de costas para o altar!',
  coroinhas: [
    'O altar já está preparado para a missa, Capitão.',
    'Estamos prontos! Hoje eu vou tocar o sininho.',
  ],
  capitao: [
    'Parabéns pela promoção, Capitão!',
    'Estou pronto para a missa. Vamos agradecer a Deus!',
  ],
  novoSargento: 'Tropa em ordem e pronta para a missa, senhor Capitão!',
  plantonista: 'Estou pronto para a missa, senhor Capitão! Hoje o meu plantão é aqui.',
  recepcionista: 'Que bom que o senhor veio, Capitão! Já estou pronta para a missa.',
  recrutas: [
    'Cheguei cedo para a missa, senhor Capitão!',
    'Estamos prontos para a missa, senhor Capitão!',
    'Já rezei o terço, senhor Capitão. Agora, estou pronto para a missa!',
  ],
  moradora: [
    'Que alegria rever o senhor! Eu nunca esqueci o que fez por mim e pelo meu gatinho.',
    'Estou pronta para a missa. Vou agradecer a Deus pela sua vida!',
  ],
  mulher: 'A Igreja está linda! Estou pronta para a missa.',
  homem: 'Viemos todos rezar pelo senhor, Capitão. Estamos prontos para a missa!',
  vizinho: 'Já escolhi o meu lugar no banco. Pronto para a missa!',
  barista: 'Estou pronto para a missa e adorar a Deus! E depois tomar um café.',
  funcionarioCinema: 'Aqui ninguém precisa de ingresso, Capitão! Estou pronto para a missa.',
};
