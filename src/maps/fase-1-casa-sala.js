// fase-1-casa-sala — a sala da casa atingida pelo poste (ambiente interno, às escuras).
// Entra-se pela porta da rua, embaixo à esquerda (a que foi arrombada lá fora); a
// passagem da direita leva ao quarto. No canto de cima, o entulho do telhado, bem
// debaixo do rombo aberto pelo poste.

// Invasão da casa: sem o isolamento lá na rua, 2 segundos depois de o herói entrar em qualquer
// cômodo, a moradora corre atrás dele e é fim de jogo (na rua, a contagem zera). É o mesmo
// padrão do curioso das outras fases. entra: por onde ela chega no cômodo; rota: até onde anda
function invasaoFase1(entra, rota) {
  return {
    npc: 'moradora',
    fala: FALAS_MORADORA.invadiu,
    prazo: 2,
    soNasSalas: ['fase-1-casa-sala', 'fase-1-casa-quarto'],
    visivel: true, // a casa está no breu
    entra,
    rota,
  };
}

const FASE_1_CASA_SALA = (function () {
  const portas = {
    baixo: { x: 28, w: 24 }, // porta da rua
    direita: { y: 96, h: 32 }, // vai para o quarto
  };
  const c = CASA;

  return {
    nome: 'fase-1-casa-sala',
    vizinhos: { right: 'fase-1-casa-quarto' },
    // o gato se esconde numa das caixas do quarto; da casa toda dá para ouvir os miados
    gato: 'fase-1-casa-quarto',
    // sem o isolamento da casa, lá na rua, a moradora entra pela porta atrás do herói
    isolar: 'fase-1-rua',
    invasao: invasaoFase1({ x: portas.baixo.x + portas.baixo.w / 2, y: 190 },
      [{ x: portas.baixo.x + portas.baixo.w / 2, y: 146 }]),
    // se a energia da rua for religada com o herói aqui dentro, é choque na hora
    energizado: true,
    penumbra: c.penumbra,
    escuro: true, // breu total: só se vê o que a lanterna do capacete ilumina
    // a luz da rua entra pela porta arrombada: um brilho leve na saída, mesmo no breu
    // (e outro, mais fraco, na passagem para o quarto, para ela não sumir no escuro)
    luzes: [
      { x: portas.baixo.x + portas.baixo.w / 2, y: WORLD_H - 4, rx: 24, ry: 40, forca: 0.6 },
      { x: WORLD_W - 4, y: portas.direita.y + portas.direita.h / 2, rx: 30, ry: 30, forca: 0.55 },
    ],
    grade: Array.from({ length: WORLD_ROWS }, () => 't'.repeat(WORLD_COLS)),
    tileset: TILESET_CASA,
    solidos: [
      { x: 0, y: 0, w: WORLD_W, h: c.paredeTopo },
      { x: 0, y: 0, w: c.lado, h: WORLD_H },
      // parede da direita, em cima e embaixo da passagem para o quarto
      { x: WORLD_W - c.lado, y: 0, w: c.lado, h: portas.direita.y },
      { x: WORLD_W - c.lado, y: portas.direita.y + portas.direita.h, w: c.lado, h: WORLD_H - portas.direita.y - portas.direita.h },
      // parede de baixo, dos dois lados da porta da rua, e a soleira
      { x: 0, y: c.base, w: portas.baixo.x, h: WORLD_H - c.base },
      { x: portas.baixo.x + portas.baixo.w, y: c.base, w: WORLD_W - portas.baixo.x - portas.baixo.w, h: WORLD_H - c.base },
      { x: portas.baixo.x, y: c.base + 4, w: portas.baixo.w, h: WORLD_H - c.base - 4 },
    ],
    props: [
      { tipo: 'mesaPequena', x: 128, y: 132 },
      { tipo: 'cadeiraDir', x: 103, y: 130 },
      { tipo: 'cadeiraEsq', x: 152, y: 130 },
      { tipo: 'poltrona', x: 34, y: 122 },
      { tipo: 'estante', x: 206, y: 54 },
      { tipo: 'entulho', x: 54, y: 78 },
    ],
    caixas: [
      { x: 92, y: 62 },
      { x: 188, y: 70 },
      { x: 226, y: 170 },
      { x: 100, y: 172 },
    ],
    // empurrando para baixo na porta da rua, o herói sai da casa (a tela escurece e volta)
    passagens: [
      {
        area: { x: portas.baixo.x, y: c.base - 4, w: portas.baixo.w, h: 12 },
        dir: 'down',
        destino: { mapa: 'fase-1-rua', x: 179, y: 66, dir: 'down' },
      },
    ],
    focos: [],
    spawn: { x: 35, y: 164 },
    pintarFundo(ctx) {
      pintarTapeteGasto(ctx, 100, 108, 56, 38,
        { borda: '#2c1016', esc: '#42202a', friso: '#6a5c3c', base: '#56303a', franja: '#7c7464' });
      pintarLuzDoRombo(ctx, 54, 72);
      pintarSalaCasa(ctx, portas);
      // o canto de cima à esquerda fica livre: é onde aparece o medidor do extintor
      pintarRachadura(ctx, 50, 9, 15);
      pintarRachadura(ctx, 58, 9, 8);
      pintarJanelaCasa(ctx, 76, 13);
      pintarLareira(ctx, 118);
      pintarCrucifixo(ctx, 105, 13);
      pintarQuadroTorto(ctx, 168, 12);
      pintarTeia(ctx, c.lado, c.tampa + 1, 1);
      pintarTeia(ctx, WORLD_W - c.lado - 1, c.tampa + 1, -1);
      pintarCantosEscuros(ctx);
    },
  };
}());
