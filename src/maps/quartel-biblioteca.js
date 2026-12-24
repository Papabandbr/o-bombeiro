// Quartel dos Bombeiros — Biblioteca (ambiente interno)
// Fica a leste do salão geral. Encostadas na parede do fundo, as duas estantes: à
// esquerda, a dos livros práticos de primeiros socorros; à direita, a dos santos. Entre
// elas, a janela com cortinas, o crucifixo e o retrato do santo; no meio da sala, a mesa
// de estudo sobre o tapete verde, o globo num canto e a poltrona de leitura no outro.

const QUARTEL_BIBLIOTECA = (function () {
  const portas = {
    esquerda: { y: 112, h: 32 }, // volta para o salão geral
  };
  const q = QUARTEL;

  return {
    nome: 'quartel-biblioteca',
    vizinhos: { left: 'quartel-salao-geral' },
    grade: Array.from({ length: WORLD_ROWS }, () => 't'.repeat(WORLD_COLS)),
    tileset: TILESET_QUARTEL,
    solidos: [
      // parede de cima, inteira
      { x: 0, y: 0, w: WORLD_W, h: q.paredeTopo },
      // parede da esquerda, em cima e embaixo da passagem para o salão
      { x: 0, y: 0, w: q.lado, h: portas.esquerda.y },
      { x: 0, y: portas.esquerda.y + portas.esquerda.h, w: q.lado, h: WORLD_H - portas.esquerda.y - portas.esquerda.h },
      // parede da direita e a de baixo, inteiras
      { x: WORLD_W - q.lado, y: 0, w: q.lado, h: WORLD_H },
      { x: 0, y: q.base, w: WORLD_W, h: WORLD_H - q.base },
    ],
    props: [
      { tipo: 'estanteSocorros', x: 72, y: 72 },
      { tipo: 'estanteSantos', x: 200, y: 72 },
      { tipo: 'mesaEstudo', x: 128, y: 140 },
      { tipo: 'globo', x: 30, y: 100 },
      { tipo: 'poltrona', x: 220, y: 136 },
      { tipo: 'vasoPlanta', x: 22, y: 176 },
      { tipo: 'vasoPlanta', x: 234, y: 176 },
    ],
    npcs: [],
    caixas: [],
    focos: [],
    spawn: { x: 16, y: 124 },
    pintarFundo(ctx) {
      pintarTapeteLeitura(ctx, 80, 98, 96, 56);
      pintarSalaQuartel(ctx, portas);
      // o canto de cima à esquerda fica livre: é onde aparece o medidor do extintor
      pintarCrucifixo(ctx, 99, 12);
      pintarJanelaCortina(ctx, 115, 11);
      pintarQuadroSanto(ctx, 155, 10);
    },
  };
}());
