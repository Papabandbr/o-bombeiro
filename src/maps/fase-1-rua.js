// fase-1-rua — parte externa da fase 1: duas casas depois da ventania.
// O vento derrubou o poste em cima da casa da direita, que tem a porta de madeira
// que dá para arrombar com o machado.
//
// Antes de entrar, o herói precisa isolar a casa (os cones em volta dela): sem a fita toda
// esticada, 2 segundos depois de ele entrar, a moradora corre atrás e é fim de jogo (ver
// fase-1-casa-sala.js).

const FASE_1_RUA = (function () {
  const casas = [
    {
      x: 32, w: 80, porta: 40, janelas: [10, 56], chamine: true, portaAberta: true,
      parede: { base: '#a0c4e0', esc: '#7098c0', clara: '#c8e0f0' },
      telhado: { base: '#5a6a94', esc: '#3a4670', clara: '#8090b8' },
    },
    {
      x: 144, w: 80, porta: 40, janelas: [10, 56], portaAberta: true,
      parede: { base: '#e8d8a8', esc: '#c0a878', clara: '#f8ecc8' },
      telhado: { base: '#c85830', esc: '#8c3420', clara: '#e8804c' },
    },
  ];
  const casaDoPoste = casas[1];
  const pePoste = { x: 126, y: 86 };

  return {
    nome: 'fase-1-rua',
    tempoLimite: { segundos: 360, fala: FALAS_FASE_1.demorou },
    grade: [
      'gggggggggggggggg',
      'gggggggggggggggg',
      'gggggggggggggggg',
      'gggggggggggggggg',
      'ggffpffggffpffgg',
      'ssssssssssssssss',
      'ssssssssssssssss',
      'cccccccccccccccc',
      'rrrrrrrrrrrrrrrr',
      'dddddddddddddddd',
      'bbbbbbbbbbbbbbbb',
      'ssssssssssssssss',
    ],
    tileset: TILESET_URBANO,
    solidos: casas.map((c) => ({ x: c.x, y: 0, w: c.w, h: 64 })),
    props: [
      { tipo: 'posteCaido', x: pePoste.x, y: pePoste.y },
      { tipo: 'arvore', x: 15, y: 72 },
      { tipo: 'arbusto', x: 241, y: 76 },
      { tipo: 'hidrante', x: 60, y: 106 },
    ],
    // portas das casas (x: meio da porta; y: soleira). A da direita é a que precisa ser
    // arrombada; a da esquerda, vermelha, não tem por que apanhar: danificá-la é fim de jogo
    portas: [
      { x: casaDoPoste.x + casaDoPoste.porta, y: 64 },
      { x: casas[0].x + casas[0].porta, y: 64, cor: 'vermelha', danoProibido: FALAS_FASE_1.danoPropriedade },
    ],
    // com a porta arrombada, empurrando para cima no vão o herói entra na casa
    // (a tela escurece e volta já na sala)
    passagens: [
      {
        area: { x: casaDoPoste.x + casaDoPoste.porta - 3, y: 62, w: 6, h: 8 },
        dir: 'up',
        porta: 0,
        destino: { mapa: 'fase-1-casa-sala', x: 35, y: 164, dir: 'up' },
      },
    ],
    // o poste caído deixou a casa da direita energizada: encostar nela (ou bater com o
    // machado, inclusive na porta) dá choque
    eletrificados: [{ x: casaDoPoste.x, y: 0, w: casaDoPoste.w, h: 64 }],
    // a moradora aflita, no canto esquerdo da calçada; entregar o gato a ela conclui a missão
    npcs: [{
      tipo: 'moradora', x: 16, y: 100, fala: FALAS_MORADORA.gatinho,
      recebeGato: FALAS_MORADORA.obrigada,
    }],
    // cones da fita de isolamento em volta da casa do poste (e do pé do poste caído), na
    // ordem do traçado da fita: o lado da parede dos fundos fica aberto
    cones: [
      { x: 118, y: 70 },
      { x: 118, y: 106 },
      { x: 230, y: 106 },
      { x: 230, y: 70 },
    ],
    focos: [],
    spawn: { x: 123, y: 180 },
    pintarFundo(ctx) {
      pintarBueiro(ctx, 64, 136);
      casas.forEach((c) => pintarCasa(ctx, c));

      // estragos da ventania: o poste arrancado da calçada e o telhado onde ele bateu
      pintarRomboNoTelhado(ctx, 153, 19);
      pintarRomboNoTelhado(ctx, 163, 9);
      pintarTelhasSoltas(ctx, [[173, 21], [149, 13], [136, 74], [150, 69]], casaDoPoste.telhado);
      pintarSombraPosteCaido(ctx, pePoste.x, pePoste.y);
      pintarCalcadaQuebrada(ctx, pePoste.x, pePoste.y);
      pintarFolhasCaidas(ctx, [
        [22, 92], [47, 84], [88, 99], [104, 72], [118, 104], [156, 96], [171, 86], [203, 101],
        [229, 90], [240, 106], [34, 150], [97, 131], [140, 158], [190, 142], [226, 127], [70, 184],
        [168, 182], [212, 186], [122, 70], [8, 108],
      ]);
    },
  };
}());
