// Mensagens da fase 7 (o pet shop da Rua São Tomás de Aquino)

const ENDERECO_FASE_7 = 'Rua São Tomás de Aquino';

const FALAS_FASE_7 = {
  // o trabalhador na frente do pet shop
  orientacao: [
    'Depressa, há muito fogo! Há uma trabalhadora ferida lá dentro e 3 gatos assustados.',
    'Esses gatos ficam mais calmos no escuro!',
  ],
  // depois, o que ainda falta, montado na hora (ver pendencias, abaixo)
  pendencias({ fogo, gatos, ferida }) {
    const ha = [];
    if (fogo) ha.push('fogo lá dentro');
    if (gatos) ha.push(gatos === 1 ? '1 gato desaparecido' : `${gatos} gatos desaparecidos`);
    const itens = [...ha, ...(ferida ? ['a garota está ferida'] : [])];
    const juntar = (l) => (l.length > 1 ? `${l.slice(0, -1).join(', ')} e ${l[l.length - 1]}` : l[0]);
    if (ha.length) return `Ainda há ${juntar(itens)}.`;
    return 'A garota ainda está ferida lá dentro.';
  },
  // tudo feito, mas alguma luz do pet shop apagada
  faltaLuz: 'Muito obrigado, senhor Bombeiro! Mas ainda há luz apagada no pet shop.',
  // tudo feito e todas as luzes acesas: MISSÃO CONCLUÍDA
  obrigado: 'Muito obrigado, senhor Bombeiro! O fogo acabou, os gatinhos estão salvos e a nossa colega vai ser atendida!',

  // os gatos
  gatoPego: 'Você resgatou o gato.',

  // a trabalhadora ferida, na sala principal (não pede a ambulância: o jogador que adivinhe)
  ferida: 'Oh, estou muito mal. Fiquei ferida com esse incêndio.',
  aguarda: 'Obrigada! Vou esperar a ambulância aqui.',
  // a sala principal ficou às escuras (pelo padrão ou pelo serviço de energia)
  escuro: 'Por favor, não me deixe no escuro!',

  // a ambulância, pelo rádio (só depois de falar com ela)
  samu: [
    'Alô, aqui é o SAMU.',
    `QSL. Ambulância a caminho do pet shop da ${ENDERECO_FASE_7}.`,
  ],

  // o curioso que entra no pet shop sem a interdição da porta: fim de jogo
  curioso: 'Essa não, um curioso invadiu o pet shop e prejudicou o resgate!',

  // os 10 minutos da fase acabaram antes de a missão ser concluída: fim de jogo
  demorou: 'Você demorou demais para atender a ocorrência e a situação no pet shop saiu do controle.',
};

// o sistema elétrico do pet shop: fornecedora de energia (o serviço de energia, pelo rádio)
// -> padrão geral -> sala principal, corredor e gatil (independentes entre si)
const CIRCUITOS_FASE_7 = {
  geral: 'petshop-geral',
  sala: 'petshop-sala',
  corredor: 'petshop-corredor',
  gatil: 'petshop-gatil',
};
