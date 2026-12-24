// fase-3-parque — o parque verde da fase 3. Na praça de areia, no meio, há caixas-surpresa
// (o jogo da memória): cada uma esconde uma fruta, e cada fruta está em duas caixas.
// Achados todos os pares, a missão está concluída; esgotadas as chances (os erros), é fim de
// jogo. O guarda do parque, na entrada, explica como se joga.
//
// O mesmo parque serve à fase 3 (10 caixas, 5 frutas) e à fase 3 - 2 (12 caixas, com a uva
// verde): muda o nome, as frutas e a arrumação das caixas (e, com elas, a praça e os
// objetos das beiradas, que abrem espaço quando a praça precisa ser mais larga).

function criarParqueFase3({ nome, frutas, chances, colunas, linhas, praca, beirada }) {
  const trilha = { x: 110, y: 158, w: 36, h: 40 };
  const lago = { x: 210, y: 26, rx: 32, ry: 16 };
  const esq = beirada.esquerda;
  const dir = beirada.direita;

  return {
    nome,
    local: 'Parque da Cidade',
    // fase 3 e fase 3 - 2: 5 minutos
    tempoLimite: { segundos: 300, fala: FALAS_FASE_3.demorou },
    grade: [
      'gggggggggggggggg',
      'gggggggggggggggg',
      'gggggggggggggggg',
      'gggggggggggggggg',
      'gggggggggggggggg',
      'gggggggggggggggg',
      'gggggggggggggggg',
      'gggggggggggggggg',
      'gggggggggggggggg',
      'gggggggggggggggg',
      'gffffggggggffffg',
      'gggggggggggggggg',
    ],
    tileset: TILESET_URBANO,
    // o lago (a água e o anel de pedras)
    solidos: [
      { x: lago.x - lago.rx - 2, y: lago.y - 10, w: lago.rx * 2 + 4, h: 22 },
      { x: lago.x - lago.rx + 8, y: lago.y - lago.ry - 2, w: lago.rx * 2 - 16, h: lago.ry * 2 + 4 },
    ],
    props: [
      { tipo: 'arvore', x: 16, y: 42 },
      { tipo: 'arvoreFlorida', x: 52, y: 36 },
      { tipo: 'arvore', x: 92, y: 42 },
      { tipo: 'arvoreFlorida', x: 134, y: 38 },
      { tipo: 'arbusto', x: 162, y: 44 },
      { tipo: 'arvoreFlorida', x: 14, y: 190 },
      { tipo: 'arvore', x: 244, y: 190 },
      { tipo: 'arbusto', x: 244, y: 64 },
      { tipo: 'lampiao', x: esq.lampiao, y: 76 },
      { tipo: 'lampiao', x: dir.lampiao, y: 94 },
      { tipo: 'banco', x: esq.banco, y: 124 },
      { tipo: 'banco', x: dir.banco, y: 124 },
      { tipo: 'lixeira', x: esq.lixeira, y: 154 },
      { tipo: 'lixeira', x: dir.lixeira, y: 154 },
    ],
    npcs: [
      {
        tipo: 'guardaParque', x: 162, y: 184, fala: FALAS_FASE_3.guarda(chances),
        falaMemoria: FALAS_FASE_3.guardaFalta,
      },
    ],
    // as caixas-surpresa, em fileiras no meio da praça
    memoria: {
      cartas: linhas.flatMap((y) => colunas.map((x) => ({ x, y }))),
      figuras: escolherFrutas(frutas),
      fim: FALAS_FASE_3.parabens,
      maxErros: chances,
      derrota: FALAS_FASE_3.derrota,
    },
    focos: [],
    spawn: { x: 123, y: 178 },
    pintarFundo(ctx) {
      pintarLago(ctx, lago.x, lago.y, lago.rx, lago.ry);
      pintarAreia(ctx, praca.x, praca.y, praca.w, praca.h, 10);
      pintarAreia(ctx, trilha.x, trilha.y, trilha.w, trilha.h, 3, true);
      pintarFolhasCaidas(ctx, [[30, 56], [70, 48], [112, 52], [150, 30], [8, 170], [236, 172], [20, 96]]);
    },
  };
}

const FRUTAS_FASE_3 = ['banana', 'abacate', 'morango', 'uva', 'laranja'];

// fase 3: 10 caixas, em duas fileiras de 5
const FASE_3_PARQUE = criarParqueFase3({
  nome: 'fase-3-parque',
  frutas: FRUTAS_FASE_3,
  chances: 5,
  colunas: [52, 90, 128, 166, 204],
  linhas: [90, 154],
  praca: { x: 28, y: 54, w: 200, h: 112 },
  beirada: {
    esquerda: { lampiao: 14, banco: 14, lixeira: 12 },
    direita: { lampiao: 242, banco: 242, lixeira: 244 },
  },
});

// fase 3 - 2: 12 caixas, em duas fileiras de 6, com a uva verde, e 6 chances em vez de 5.
// A praça fica mais larga e os bancos, lampiões e lixeiras se encostam nas beiradas da tela
// (sem fechar a passagem entre eles e as caixas das pontas).
const FASE_32_PARQUE = criarParqueFase3({
  nome: 'fase-32-parque',
  frutas: [...FRUTAS_FASE_3, 'uvaVerde'],
  chances: 6,
  colunas: [46, 79, 112, 145, 178, 211],
  linhas: [90, 154],
  praca: { x: 24, y: 54, w: 208, h: 112 },
  beirada: {
    esquerda: { lampiao: 8, banco: 12, lixeira: 8 },
    direita: { lampiao: 248, banco: 245, lixeira: 248 },
  },
});
