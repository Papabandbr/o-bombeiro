// Mensagens da fase 5 (a cafeteria da Rua Nossa Senhora das Graças)

const ENDERECO_FASE_5 = 'Rua Nossa Senhora das Graças';

const FALAS_FASE_5 = {
  // o trabalhador da cafeteria, na calçada, conforme a ocorrência anda
  fogo: 'A máquina de café começou a pegar fogo e deu um curto-circuito! Há fogo lá dentro!',
  restabelecer: 'O curto-circuito foi resolvido, temos que restabelecer a luz da cafeteria.',
  padrao: 'O padrão de energia está com problemas, não conseguimos restabelecer a energia completamente. Tente usar conforme a combinação correta.',
  obrigado: 'Muito obrigado, senhor Bombeiro! Nossa cafeteria será reaberta! Depois venha tomar um café, será por conta da casa!',
  // religando a rua depois do fogo apagado, no mesmo molde das outras fases: a pergunta de
  // Sim/Não antes de chamar e, atendida a chamada, a fala do serviço de energia
  confirmarReligar: 'O incêndio foi controlado e a energia está pronta para ligar?',
  religar: [
    'Alô, aqui é o serviço de energia.',
    'QSL. Restabelecendo a energia na Rua Nossa Senhora das Graças.',
  ],
  // os interruptores da cafeteria
  semEnergia: 'O interruptor não faz nada: a cafeteria está sem energia.',
  tudoAceso: 'Todas as luzes da cafeteria já estão acesas.',
  // os 5 minutos da fase acabaram antes de a missão ser concluída: fim de jogo
  demorou: 'Você demorou demais para atender a ocorrência e a cafeteria não pôde ser salva.',
  // o curioso que entra na cafeteria sem a interdição da porta: fim de jogo
  curioso: 'Essa não, um curioso invadiu a cafeteria e prejudicou o combate ao incêndio!',
};
