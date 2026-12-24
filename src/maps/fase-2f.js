// fase-2f — fase 2 - F: o mesmo prédio e a mesma rua da fase 2, com um incêndio num dos
// apartamentos. Como na fase 2 - B, a cada jogo é sorteado um dos 16 (do 1º ao 8º andar,
// 1/16 cada); o porteiro diz qual é e só a porta dele pode ser estourada com o machado sem
// fim de jogo. Pelo vão, o herói entra no apartamento (o padrão de apartamento-padrao.js),
// onde há vários focos:
// - o abajur do criado-mudo pegando fogo: fogo elétrico (classe C), só o pó químico apaga;
// - a cama (dois focos), o guarda-roupa e a poltrona: fogo comum (classe A), a água apaga.
//
// Para não ter um curioso invadindo, o herói precisa interditar o apartamento antes, como
// na fase 2 - B: os cones ficam no hall, diante da porta estourada, e a fita tem que passar
// por todos eles. Sem isso, 2 segundos depois de ele entrar, o morador do térreo entra pela
// porta e é fim de jogo.
//
// Apagados todos os focos do apartamento, depois de 2 segundos vem o "MISSÃO CONCLUÍDA". O
// elevador não pode ser usado: em situação de incêndio, isso é fim de jogo.
//
// O sorteio fica guardado no jogo salvo (ver "sorteio" em fase.js).
//
// O ITEM SECRETO: dois andares acima do incêndio (até o 5º andar) ou dois abaixo (do 6º em
// diante), do mesmo lado do prédio, há um apartamento com a porta aberta: o de um bombeiro, com o
// MACHADO MÁGICO no meio da sala (ver data/machado-magico.js).

const OCORRENCIA_FASE_2F = (function () {
  let apto = null;

  return {
    iniciar(salvo) {
      apto = retomarApartamento(salvo);
    },
    ler: () => ({ ...apto }),
    get apto() {
      if (!apto) apto = sortearApartamento();
      return apto;
    },
    eh(andar, lado) {
      const a = this.apto;
      return a.andar === andar && a.lado === lado;
    },
    // o apartamento do Machado Mágico: sai do andar do incêndio, sem sorteio próprio
    get secreto() {
      const { andar, lado } = this.apto;
      const n = andar <= 5 ? andar + 2 : andar - 2;
      return { andar: n, lado, numero: `${n}0${lado + 1}` };
    },
    // a porta que já começa aberta (ver criarPredioFase2)
    get aberta() {
      return { ...this.secreto, mapa: 'fase-2f-apto-machado' };
    },
    apoioRadio: null,
    get xPorta() {
      return this.apto.lado === 0 ? HALL_PREDIO.portaOeste : HALL_PREDIO.portaLeste;
    },
    get hall() {
      return `fase-2f-predio-andar-${this.apto.andar}`;
    },
    // a interdição: os cones ficam no hall, diante da porta estourada
    cones() {
      return conesDiantePorta(this.xPorta);
    },
    // por enquanto, ninguém no hall
    npcsDoHall: () => [],
    noTerreo: () => true,
    // em situação de incêndio, usar o elevador é fim de jogo
    elevadorProibido: FALAS_FASE_2F.elevador,
    get falaPorteiro() {
      return FALAS_FASE_2F.porteiro(this.apto.numero);
    },
  };
}());

// o apartamento em chamas: a porta de saída leva ao hall do andar sorteado
const FASE_2F_APARTAMENTO = criarApartamento({
  nome: 'fase-2f-apartamento',
  saida: () => {
    const x = OCORRENCIA_FASE_2F.xPorta;
    return { mapa: OCORRENCIA_FASE_2F.hall, x: x - 5, y: PREDIO.paredeTopo + 2, dir: 'down' };
  },
  extra: {
    sorteio: OCORRENCIA_FASE_2F,
    // os focos ficam em cima dos móveis: o y é o pé do móvel (para a chama ser desenhada na
    // frente dele) e a elevação sobe a chama até onde ela está
    focos: [
      // o abajur, sobre o criado-mudo (x 158, pé em 70): a chama sai da cúpula
      { x: 158, y: 71, elevacao: 23, tamanho: 0.55, eletrico: true },
      // a cama (x 184, pé em 92): um foco no cobertor e outro no travesseiro, desencontrados
      // (é preciso mirar em cada um)
      { x: 178, y: 93, elevacao: 11, tamanho: 0.8, classe: 'A' },
      { x: 191, y: 93, elevacao: 28, tamanho: 0.7, classe: 'A' },
      // as portas do guarda-roupa (x 224, pé em 58)
      { x: 224, y: 59, elevacao: 14, tamanho: 1, classe: 'A' },
      // o assento da poltrona (x 214, pé em 166)
      { x: 214, y: 167, elevacao: 12, tamanho: 0.8, classe: 'A' },
    ],
    // apagado o último foco, depois de 2 segundos vem o "MISSÃO CONCLUÍDA"
    concluiApagando: true,
    // a interdição: sem ela, 2 segundos depois de o herói entrar, o morador do térreo entra
    // pela porta e é fim de jogo
    get isolar() {
      return OCORRENCIA_FASE_2F.hall;
    },
    invasao: {
      npc: 'homem',
      fala: FALAS_FASE_2F.curioso,
      prazo: 2,
      soNaSala: true, // voltando ao hall, a contagem é zerada
      entra: { x: 128, y: 188 },
      rota: [{ x: 128, y: 162 }],
    },
  },
});

// ---------- o apartamento do bombeiro (o do Machado Mágico) ----------
// O mesmo padrão de apartamento, arrumado como a casa de um bombeiro que trabalha muito: a farda
// pronta no cabide, as botas ao lado da porta, os halteres no tapete de borracha, a mangueira que
// veio para remendo; na parede, a foto do caminhão, o quadro de avisos com a escala, o relógio,
// o extintor, o crucifixo e a janela. No meio da sala, o Machado Mágico.
const MACHADO_2F = { x: 128, y: 120 }; // o pé do machado

const FASE_2F_APTO_MACHADO = criarApartamento({
  nome: 'fase-2f-apto-machado',
  saida: () => {
    const { lado } = OCORRENCIA_FASE_2F.secreto;
    const x = lado === 0 ? HALL_PREDIO.portaOeste : HALL_PREDIO.portaLeste;
    return {
      mapa: `fase-2f-predio-andar-${OCORRENCIA_FASE_2F.secreto.andar}`,
      x: x - 5, y: PREDIO.paredeTopo + 2, dir: 'down',
    };
  },
  extra: {
    sorteio: OCORRENCIA_FASE_2F,
    props: [
      // a sala: os livros, a mesa do café e a farda pronta
      { tipo: 'estante', x: 40, y: 54 },
      { tipo: 'fardaDeCasa', x: 78, y: 60 },
      { tipo: 'mesaPequena', x: 62, y: 124 },
      { tipo: 'cadeiraDir', x: 37, y: 122 },
      // o canto do quarto
      { tipo: 'criadoMudo', x: 158, y: 70 },
      { tipo: 'cama', x: 184, y: 92 },
      { tipo: 'guardaRoupa', x: 224, y: 58 },
      { tipo: 'poltrona', x: 214, y: 140 },
      // o canto do treino e do equipamento
      { tipo: 'halteres', x: 48, y: 170 },
      { tipo: 'botasCombate', x: 102, y: 175 },
      { tipo: 'mangueiraEnrolada', x: 176, y: 172 },
      { tipo: 'coneTreino', x: 224, y: 172 },
    ],
    // a xícara de café e o rádio portátil em cima da mesa, e o Machado Mágico (até ser pego)
    camadas(ctx) {
      const lista = [{
        y: 124.5,
        draw: () => {
          const K = PAL.contorno;
          rect(ctx, 52, 101, 6, 7, K);
          rect(ctx, 53, 102, 4, 5, '#f8f8f8');
          rect(ctx, 53, 102, 4, 1, '#5a3420');
          rect(ctx, 57, 103, 2, 3, K);
          rect(ctx, 66, 99, 7, 11, K);
          rect(ctx, 67, 100, 5, 9, '#383848');
          rect(ctx, 68, 101, 3, 3, '#88d0a0');
          rect(ctx, 71, 94, 1, 5, K);
          px(ctx, 68, 106, '#e02818');
        },
      }];
      if (!MachadoMagico.tem()) {
        lista.push({ y: MACHADO_2F.y, draw: () => MachadoMagico.pintar(ctx, MACHADO_2F.x, MACHADO_2F.y) });
      }
      return lista;
    },
    // "A" junto do machado (de frente para ele, ou em cima dele)
    get pontos() {
      return MachadoMagico.tem() ? []
        : [{ x: MACHADO_2F.x - 12, y: MACHADO_2F.y - 16, w: 24, h: 30, interacao: 'machadoMagico' }];
    },
    pintarFundo(ctx) {
      const c = APARTAMENTO_COR;
      const porta = { ...APARTAMENTO.porta, fora: APARTAMENTO.fora };
      pintarSolNoChao(ctx, 98, 44, 24, 22);
      pintarSolNoChao(ctx, 168, 44, 24, 22);
      // o tapete vermelho do meio, a borracha do canto do treino e o tapetinho do quarto
      pintarTapeteGasto(ctx, 100, 100, 56, 36,
        { novo: true, borda: '#701810', esc: '#b83820', friso: '#f8d030', base: '#d85030', franja: '#fff4dc' });
      pintarTapeteBorracha(ctx, 28, 146, 42, 30);
      pintarSalaCasa(ctx, { baixo: porta }, c);
      // o canto de cima à esquerda fica livre: é onde aparece o medidor do extintor
      pintarRelogio(ctx, 62, 22);
      pintarJanelaEnsolarada(ctx, 98, 13);
      pintarQuadroCaminhao(ctx, 124, 14);
      pintarCrucifixo(ctx, 154, 13);
      pintarJanelaEnsolarada(ctx, 166, 13);
      pintarQuadroAvisos(ctx, 192, 9);
      pintarExtintorParede(ctx, 232, 10);
    },
    // o halo azul do machado, no chão
    pintarChao(ctx) {
      if (!MachadoMagico.tem()) MachadoMagico.pintarHalo(ctx, MACHADO_2F.x, MACHADO_2F.y - 1);
    },
    focos: [],
  },
});
