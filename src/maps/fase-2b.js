// fase-2b — fase 2 - B: o mesmo prédio e a mesma rua da fase 2, com uma ocorrência num dos
// apartamentos. A cada jogo é sorteado um dos 16 (dois por andar, do 1º ao 8º; o térreo
// fica de fora), todos com a mesma chance (1/16). O porteiro diz qual é,
// e a porta dele (só a dele) pode ser estourada com o machado sem fim de jogo: pelo vão,
// o herói entra no apartamento (o padrão de apartamento-padrao.js).
//
// Para não ter um curioso invadindo, o herói precisa interditar o apartamento antes: os
// cones ficam no hall, diante da porta estourada, e a fita tem que passar por todos eles.
// Sem isso, 2 segundos depois de ele entrar, o morador do térreo entra pela porta e é fim
// de jogo. Entregue o gato à moradora, a fase passa à etapa do ladrão: no hall do andar,
// o morador do térreo e um vizinho seguram o ladrão que eles acabaram de prender.
//
// O sorteio e a etapa ficam guardados no jogo salvo (ver "sorteio" em fase.js).

// O sorteio do apartamento, também usado por outras ocorrências do prédio (ex.: fase 2 - F):
// os 16 com a mesma chance (1/16 cada).
// { andar, lado (0 = oeste, x01; 1 = leste, x02), numero, etapa }
function sortearApartamento() {
  const i = Math.floor(Math.random() * 16);
  const andar = 1 + Math.floor(i / 2);
  const lado = i % 2;
  return { andar, lado, numero: `${andar}0${lado + 1}`, etapa: null };
}

// começo da fase: retoma o sorteio do jogo salvo ou sorteia de novo
function retomarApartamento(salvo) {
  const valido = salvo && salvo.andar >= 1 && salvo.andar <= 8 && (salvo.lado === 0 || salvo.lado === 1);
  return valido
    ? { ...salvo, numero: `${salvo.andar}0${salvo.lado + 1}`, etapa: salvo.etapa || null }
    : sortearApartamento();
}

// os cones da interdição de um apartamento, no hall, diante da porta (x: o meio dela): um
// "U" aberto para a parede, largo o bastante para o herói passar entre eles e entrar
function conesDiantePorta(x) {
  return [
    { x: x - 22, y: 56 },
    { x: x - 22, y: 82 },
    { x: x + 22, y: 82 },
    { x: x + 22, y: 56 },
  ];
}

const OCORRENCIA_FASE_2B = (function () {
  // { andar, lado, numero, etapa (null ou 'ladrao'...) }
  let apto = null;
  const sortear = sortearApartamento;

  return {
    iniciar(salvo) {
      apto = retomarApartamento(salvo);
    },
    ler: () => ({ ...apto }),
    get apto() {
      if (!apto) apto = sortear();
      return apto;
    },
    // a porta "lado" do andar "andar" é a do apartamento da ocorrência
    eh(andar, lado) {
      const a = this.apto;
      return a.andar === andar && a.lado === lado;
    },
    // em que pé está a ocorrência:
    // null (o resgate) -> 'ladrao' (o gato foi entregue; o ladrão está preso no hall) ->
    // 'policia' (o herói falou com um dos moradores ou com o porteiro: a polícia está
    // liberada no rádio) -> 'aguardando' (a polícia foi chamada: o porteiro encerra a missão)
    get etapa() {
      return this.apto.etapa;
    },
    avancar(etapa) {
      this.apto.etapa = etapa;
    },
    get depoisDoGato() {
      return ['ladrao', 'policia', 'aguardando'].includes(this.etapa);
    },
    // conversar com os moradores do hall ou com o porteiro: "temos que fazer algo com ele"
    liberarPolicia() {
      if (this.etapa === 'ladrao') this.avancar('policia');
    },
    // o serviço que o rádio oferece agora (ver "apoioRadio" em fase.js)
    get apoioRadio() {
      if (this.etapa !== 'policia') return null;
      return {
        id: 'policia',
        fala: FALAS_FASE_2B.policia(this.apto.andar),
        aoAtender: () => this.avancar('aguardando'),
      };
    },
    // x do meio da porta do apartamento, no hall
    get xPorta() {
      return this.apto.lado === 0 ? HALL_PREDIO.portaOeste : HALL_PREDIO.portaLeste;
    },
    // o hall do andar da ocorrência
    get hall() {
      return `fase-2b-predio-andar-${this.apto.andar}`;
    },
    // os cones da interdição, diante da porta
    cones() {
      return conesDiantePorta(this.xPorta);
    },
    // etapa do ladrão: no hall, o morador do térreo e um vizinho seguram o ladrão preso
    // Falar com um dos dois libera a polícia; chamada a polícia, os dois agradecem
    npcsDoHall() {
      if (!this.depoisDoGato) return [];
      const oc = this;
      const x = this.xPorta;
      const morador = (tipo, dx, fala) => ({
        tipo,
        x: x + dx,
        y: 112,
        get fala() { return oc.etapa === 'aguardando' ? FALAS_FASE_2B.aguardarPolicia : fala; },
        aoFalar: () => oc.liberarPolicia(),
      });
      return [
        morador('homem', -22, FALAS_FASE_2B.prendemos),
        morador('vizinho', 22, FALAS_FASE_2B.oQueFazer),
        { tipo: 'ladrao', x, y: 106, fala: FALAS_FASE_2B.ladrao },
      ];
    },
    // o morador do térreo só fica lá embaixo até subir com o ladrão
    noTerreo(npc) {
      return !(this.depoisDoGato && npc.tipo === 'homem');
    },
    // o porteiro: diz onde é a ocorrência; com o ladrão preso, cobra uma providência (e
    // conversar com ele também libera a polícia); chamada a polícia, encerra a missão
    get falaPorteiro() {
      return this.depoisDoGato ? FALAS_FASE_2B.porteiroLadrao : FALAS_FASE_2B.porteiro(this.apto.numero);
    },
    get encerraPorteiro() {
      return this.etapa === 'aguardando' ? FALAS_FASE_2B.parabens : null;
    },
  };
}());

// O depósito: a moradora (a morena da fase 1) entulhou o apartamento de caixas e ficou
// cercada por elas. As caixas são só desta ocorrência, não do apartamento padrão, e ficam
// espaçadas, sem se amontoar: juntas só o bastante para o herói não passar entre elas.
// São duas barreiras, então é preciso quebrar ao menos duas caixas para chegar até ela:
// 1. uma fileira de parede a parede, logo acima da porta: separa a entrada do resto da sala;
// 2. o cerco em volta dela, de todos os lados:
//    - em cima e embaixo, fileiras de 3 caixas;
//    - dos lados, duas colunas encostadas e desencontradas, como tijolos: na de dentro, as
//      caixas a cada 24 px; na de fora, uma no meio de cada vão da de dentro.
// Nas fileiras, 8 px entre uma caixa e outra (o herói tem 10 de largura: não cabe no vão);
// nas colunas, os vãos que sobram (4 ou 5 px) são menores que a altura dele (6).
// A mesinha, as cadeiras, a poltrona e as plantas da porta saem da sala para abrir espaço.
const DEPOSITO_2B = (function () {
  // barreira 1: 9 caixas de parede a parede (4 px da parede da esquerda, 2 da direita)
  const corredor = Array.from({ length: 9 }, (_, i) => ({ x: 25 + i * 26, y: 144 }));
  // barreira 2: o cerco
  const topo = 74;
  const base = 122;
  const dentro = [64, 116]; // as colunas de dentro (são também as pontas das fileiras)
  const fora = [46, 134]; // as colunas de fora, encostadas nas de dentro
  const fileira = [64, 90, 116];
  const cerco = [
    ...fileira.map((x) => ({ x, y: topo })),
    ...fileira.map((x) => ({ x, y: base })),
    ...dentro.map((x) => ({ x, y: 98 })),
    ...fora.flatMap((x) => [86, 110].map((y) => ({ x, y }))),
  ];
  // ela fica no meio do cerco, alta o bastante para não dar para conversar por cima da
  // fileira de baixo (e com a franja do tapete fora dos pés dela)
  return { centro: { x: 90, y: 104 }, caixas: [...corredor, ...cerco] };
}());

// o apartamento da ocorrência: a porta de saída leva ao hall do andar sorteado, logo abaixo
// da porta estourada
const FASE_2B_APARTAMENTO = criarApartamento({
  nome: 'fase-2b-apartamento',
  saida: () => {
    const x = OCORRENCIA_FASE_2B.xPorta;
    return { mapa: OCORRENCIA_FASE_2B.hall, x: x - 5, y: PREDIO.paredeTopo + 2, dir: 'down' };
  },
  retirar: [
    { tipo: 'mesaPequena' }, { tipo: 'cadeiraDir' }, { tipo: 'cadeiraEsq' }, { tipo: 'poltrona' },
    { tipo: 'vasoPlanta', x: 104 }, { tipo: 'vasoPlanta', x: 152 },
  ],
  extra: {
    sorteio: OCORRENCIA_FASE_2B,
    caixas: DEPOSITO_2B.caixas,
    // ela, presa no centro, aos pulinhos (só se fala com ela abrindo caminho até lá).
    // Entregue o gato, ainda há uma etapa seguinte na fase
    npcs: [{
      tipo: 'moradora',
      ...DEPOSITO_2B.centro,
      presa: true,
      fala: FALAS_FASE_2B.socorro,
      recebeGato: FALAS_MORADORA.obrigada,
      continuaDepois: true,
      aoEntregar: () => OCORRENCIA_FASE_2B.avancar('ladrao'),
    }],
    // a interdição: os cones ficam no hall, diante da porta estourada. Sem ela, 2 segundos
    // depois de o herói entrar, o morador do térreo entra pela porta e é fim de jogo
    get isolar() {
      return OCORRENCIA_FASE_2B.hall;
    },
    invasao: {
      npc: 'homem',
      fala: FALAS_FASE_2B.curioso,
      prazo: 2,
      soNaSala: true, // voltando ao hall, a contagem é zerada

      entra: { x: 128, y: 188 },
      rota: [{ x: 128, y: 162 }],
    },
    resgate: {
      chegada: FALAS_FASE_2B.socorro,
      falas: FALAS_FASE_2B.resgatada,
      falasUltimaCaixa: FALAS_FASE_2B.ultimaCaixa,
    },
    // o gato se esconde nas caixas desta sala (só depois que ela é alcançada)
    gato: 'fase-2b-apartamento',
  },
});
