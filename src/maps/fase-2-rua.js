// fase-2-rua — parte externa da fase 2: a rua em frente ao prédio. Ele é tão alto que não
// cabe na tela: a fachada sobe até sumir lá em cima. A porta de vidro, no meio do térreo,
// dá no hall de entrada.
//
// A mesma rua serve à fase 2 e à fase 2 - A (pane elétrica): muda o nome, o prédio para
// onde ela dá e o que o porteiro diz.

// encerraPorteiro (opcional): função que devolve a fala com que o porteiro encerra a missão
// (ou null, enquanto não for a hora); aoFalarPorteiro (opcional): avisado a cada conversa
function criarRuaFase2({ nome, andarTerreo, falaPorteiro, encerraPorteiro = null, aoFalarPorteiro = null, extra = {} }) {
  const predio = { x: 48, w: 160, base: 80, porta: 80 };
  const entrada = predio.x + predio.porta; // meio da porta

  return {
    nome,
    grade: [
      'gggggggggggggggg',
      'gggggggggggggggg',
      'gggggggggggggggg',
      'gggggggggggggggg',
      'fffggggggggggfff',
      'ssssssssssssssss',
      'ssssssssssssssss',
      'cccccccccccccccc',
      'rrrrrrrrrrrrrrrr',
      'dddddddddddddddd',
      'bbbbbbbbbbbbbbbb',
      'ssssssssssssssss',
    ],
    tileset: TILESET_URBANO,
    solidos: [{ x: predio.x, y: 0, w: predio.w, h: predio.base }],
    props: [
      { tipo: 'arvore', x: 24, y: 60 },
      { tipo: 'arvore', x: 232, y: 60 },
      { tipo: 'arbusto', x: 22, y: 108 },
      { tipo: 'hidrante', x: 76, y: 106 },
      { tipo: 'poste', x: 228, y: 109 },
    ],
    // o porteiro, de pé ao lado da porta de entrada
    // (falaPorteiro pode ser uma função: a fala é montada na hora, ex.: com o apartamento sorteado)
    npcs: [
      {
        tipo: 'porteiro', x: entrada + 25, y: predio.base + 8, fechaMissao: !!extra.redeEletrica,
        get fala() { return typeof falaPorteiro === 'function' ? falaPorteiro() : falaPorteiro; },
        get encerra() { return encerraPorteiro ? encerraPorteiro() : null; },
        aoFalar: aoFalarPorteiro,
      },
    ],
    // empurrando para cima na porta de vidro, o herói entra no prédio (a tela escurece e
    // volta já no hall do térreo)
    passagens: [
      {
        area: { x: entrada - 8, y: predio.base - 2, w: 16, h: 8 },
        dir: 'up',
        destino: { mapa: andarTerreo, x: 123, y: 164, dir: 'up' },
      },
    ],
    focos: [],
    spawn: { x: 123, y: 180 },
    pintarFundo(ctx) {
      pintarBueiro(ctx, 190, 136);
      pintarFaixaPedestre(ctx, entrada - 14, 120, 28, 50);
      pintarPredio(ctx, predio);
    },
    ...extra,
  };
}

const FASE_2_RUA = criarRuaFase2({
  nome: 'fase-2-rua',
  andarTerreo: 'fase-2-predio-andar-0',
  falaPorteiro: FALAS_FASE_2.bomDia,
});

// fase 2 - A: o serviço de energia pode ser chamado de qualquer lugar da rua
const FASE_2A_RUA = criarRuaFase2({
  nome: 'fase-2a-rua',
  andarTerreo: 'fase-2a-predio-andar-0',
  falaPorteiro: FALAS_FASE_2A.porteiro,
  extra: {
    redeEletrica: true, enderecoRede: ENDERECO_FASE_2A,
    tempoLimite: { segundos: 420, fala: FALAS_FASE_2A.demorou },
  },
});

// fase 2 - B: o porteiro diz em qual apartamento é a ocorrência (sorteado a cada jogo)
const FASE_2B_RUA = criarRuaFase2({
  nome: 'fase-2b-rua',
  andarTerreo: 'fase-2b-predio-andar-0',
  // (depois, cobra uma providência com o ladrão e, chamada a polícia, encerra a missão)
  falaPorteiro: () => OCORRENCIA_FASE_2B.falaPorteiro,
  encerraPorteiro: () => OCORRENCIA_FASE_2B.encerraPorteiro,
  aoFalarPorteiro: () => OCORRENCIA_FASE_2B.liberarPolicia(),
  extra: { sorteio: OCORRENCIA_FASE_2B, tempoLimite: { segundos: 420, fala: FALAS_FASE_2B.demorou } },
});

// fase 2 - F: o porteiro diz em qual apartamento é o incêndio (sorteado a cada jogo)
const FASE_2F_RUA = criarRuaFase2({
  nome: 'fase-2f-rua',
  andarTerreo: 'fase-2f-predio-andar-0',
  falaPorteiro: () => OCORRENCIA_FASE_2F.falaPorteiro,
  extra: { sorteio: OCORRENCIA_FASE_2F, tempoLimite: { segundos: 360, fala: FALAS_FASE_2F.demorou } },
});
