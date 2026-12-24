// fase-1-casa-quarto — o quarto da casa (ambiente interno, às escuras), à direita da sala.
// Cama com a cabeceira na parede, criado-mudo com o abajur apagado, guarda-roupa com uma
// porta entreaberta e caixas de mudança espalhadas.

const FASE_1_CASA_QUARTO = (function () {
  const portas = {
    esquerda: { y: 96, h: 32 }, // volta para a sala
  };
  const c = CASA;

  return {
    nome: 'fase-1-casa-quarto',
    vizinhos: { left: 'fase-1-casa-sala' },
    // o gato se esconde numa das caixas do quarto; da casa toda dá para ouvir os miados
    gato: 'fase-1-casa-quarto',
    // sem o isolamento da casa, lá na rua, a moradora vem da sala atrás do herói
    isolar: 'fase-1-rua',
    invasao: invasaoFase1({ x: 4, y: portas.esquerda.y + portas.esquerda.h / 2 },
      [{ x: 36, y: portas.esquerda.y + portas.esquerda.h / 2 }]),
    // se a energia da rua for religada com o herói aqui dentro, é choque na hora
    energizado: true,
    penumbra: c.penumbra,
    escuro: true, // breu total: só se vê o que a lanterna do capacete ilumina
    // um brilho fraco na passagem para a sala, para ela não sumir no escuro
    luzes: [{ x: 4, y: portas.esquerda.y + portas.esquerda.h / 2, rx: 30, ry: 30, forca: 0.55 }],
    grade: Array.from({ length: WORLD_ROWS }, () => 't'.repeat(WORLD_COLS)),
    tileset: TILESET_CASA,
    solidos: [
      { x: 0, y: 0, w: WORLD_W, h: c.paredeTopo },
      // parede da esquerda, em cima e embaixo da passagem para a sala
      { x: 0, y: 0, w: c.lado, h: portas.esquerda.y },
      { x: 0, y: portas.esquerda.y + portas.esquerda.h, w: c.lado, h: WORLD_H - portas.esquerda.y - portas.esquerda.h },
      { x: WORLD_W - c.lado, y: 0, w: c.lado, h: WORLD_H },
      { x: 0, y: c.base, w: WORLD_W, h: WORLD_H - c.base },
    ],
    props: [
      { tipo: 'cama', x: 150, y: 90 },
      { tipo: 'criadoMudo', x: 124, y: 70 },
      { tipo: 'guardaRoupa', x: 204, y: 58 },
    ],
    caixas: [
      { x: 38, y: 62 },
      { x: 60, y: 172 },
      { x: 224, y: 132 },
      { x: 198, y: 172 },
    ],
    focos: [],
    spawn: { x: 20, y: 110 },
    pintarFundo(ctx) {
      pintarTapeteGasto(ctx, 112, 102, 68, 36,
        { borda: '#14182a', esc: '#222a40', friso: '#5c5a48', base: '#2e3a54', franja: '#7c7464' });
      pintarSalaCasa(ctx, portas);
      // o canto de cima à esquerda fica livre: é onde aparece o medidor do extintor
      pintarJanelaCasa(ctx, 78, 13);
      pintarCrucifixo(ctx, 147, 13);
      pintarQuadroTorto(ctx, 167, 12);
      pintarRachadura(ctx, 240, 9, 12);
      pintarTeia(ctx, c.lado, c.tampa + 1, 1);
      pintarTeia(ctx, WORLD_W - c.lado - 1, c.tampa + 1, -1);
      pintarCantosEscuros(ctx);
    },
  };
}());
