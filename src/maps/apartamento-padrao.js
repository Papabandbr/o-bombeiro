// apartamento-padrao — O PADRÃO DE APARTAMENTO INTERNO (usar este para todo apartamento novo).
//
// Um único cômodo, com os elementos da casa da fase 1 (assoalho, papel de parede, lambri e
// a mobília), mas claro e alegre, de dia (paleta APARTAMENTO_COR): nada do clima escuro da
// casa. À esquerda, a sala (estante, mesinha com duas cadeiras e o tapete); à direita, o
// canto do quarto (guarda-roupa, cama e criado-mudo); embaixo à direita, uma poltrona;
// vasos de planta nos cantos, janelas com sol e cortinas abertas, e um quadro de flores.
// A porta de entrada fica no meio da parede de baixo e é a mesma que o herói estourou no
// hall do andar: entrando por ela, ele aparece de frente para o cômodo; saindo (empurrando
// para baixo no vão), volta ao hall.
//
// Uso: criarApartamento({ nome, saida, retirar, extra })
// - nome: o nome do mapa (o mesmo que vai em MAPAS)
// - saida: função que devolve o destino da porta ({ mapa, x, y, dir }); é uma função porque
//   o apartamento pode ser sorteado (ex.: fase 2 - B), e então o hall de volta muda a cada jogo
// - retirar: móveis do padrão que a ocorrência tira da sala, para abrir espaço ([{ tipo, x? }];
//   sem "x", saem todos daquele tipo)
// - extra: dados que a ocorrência acrescenta ou troca (focos, caixas, npcs, escuro, penumbra...)

const APARTAMENTO = {
  porta: { x: 116, w: 24 }, // na parede de baixo
  // o lado de fora da porta: o piso claro do hall do prédio
  fora: ['#bcae96', '#dcd0bc', '#e6dccb'],
};

function criarApartamento({ nome, saida, retirar = [], extra = {} }) {
  const c = APARTAMENTO_COR;
  const porta = { ...APARTAMENTO.porta, fora: APARTAMENTO.fora };
  const portas = { baixo: porta };

  const sala = {
    nome,
    // de dia e com tudo aceso: sem penumbra nem breu. A claridade do hall pela porta só
    // apareceria se uma ocorrência deixasse a sala às escuras ("escuro" no extra)
    luzes: [{ x: porta.x + porta.w / 2, y: WORLD_H - 4, rx: 24, ry: 40, forca: 0.6 }],
    grade: Array.from({ length: WORLD_ROWS }, () => 't'.repeat(WORLD_COLS)),
    tileset: TILESET_APARTAMENTO,
    solidos: [
      { x: 0, y: 0, w: WORLD_W, h: c.paredeTopo },
      { x: 0, y: 0, w: c.lado, h: WORLD_H },
      { x: WORLD_W - c.lado, y: 0, w: c.lado, h: WORLD_H },
      // parede de baixo, dos dois lados da porta, e a soleira
      { x: 0, y: c.base, w: porta.x, h: WORLD_H - c.base },
      { x: porta.x + porta.w, y: c.base, w: WORLD_W - porta.x - porta.w, h: WORLD_H - c.base },
      { x: porta.x, y: c.base + 4, w: porta.w, h: WORLD_H - c.base - 4 },
    ],
    props: [
      // a sala
      { tipo: 'estante', x: 40, y: 54 },
      { tipo: 'mesaPequena', x: 72, y: 128 },
      { tipo: 'cadeiraDir', x: 47, y: 126 },
      { tipo: 'cadeiraEsq', x: 96, y: 126 },
      // o canto do quarto
      { tipo: 'criadoMudo', x: 158, y: 70 },
      { tipo: 'cama', x: 184, y: 92 },
      { tipo: 'guardaRoupa', x: 224, y: 58 },
      { tipo: 'poltrona', x: 214, y: 166 },
      // plantas: no canto e dos dois lados da porta
      { tipo: 'vasoPlanta', x: 26, y: 174 },
      { tipo: 'vasoPlanta', x: 104, y: 174 },
      { tipo: 'vasoPlanta', x: 152, y: 174 },
    ].filter((p) => !retirar.some((r) => r.tipo === p.tipo && (r.x === undefined || r.x === p.x))),
    caixas: [],
    // empurrando para baixo na porta, o herói sai para o hall (a tela escurece e volta)
    passagens: [
      {
        area: { x: porta.x, y: c.base - 4, w: porta.w, h: 12 },
        dir: 'down',
        get destino() { return saida(); },
      },
    ],
    focos: [],
    spawn: { x: porta.x + porta.w / 2 - 5, y: 164 },
    pintarFundo(ctx) {
      // o sol que entra pelas duas janelas
      pintarSolNoChao(ctx, 64, 44, 26, 22);
      pintarSolNoChao(ctx, 170, 44, 26, 22);
      // tapetes novos e coloridos
      pintarTapeteGasto(ctx, 44, 102, 56, 38,
        { novo: true, borda: '#7c2c20', esc: '#c84838', friso: '#f8d878', base: '#e86848', franja: '#fff4dc' });
      pintarTapeteGasto(ctx, 166, 108, 40, 22,
        { novo: true, borda: '#24508c', esc: '#3c78c0', friso: '#f8f0c8', base: '#68a8e8', franja: '#fff4dc' });
      pintarSalaCasa(ctx, portas, c);
      // o canto de cima à esquerda fica livre: é onde aparece o medidor do extintor
      pintarJanelaEnsolarada(ctx, 66, 13);
      pintarCrucifixo(ctx, 106, 13);
      pintarQuadroFlores(ctx, 128, 13);
      pintarJanelaEnsolarada(ctx, 172, 13);
    },
  };
  // os dados da ocorrência entram por cima, com os getters copiados como getters (um "...extra"
  // os avaliaria agora, antes do sorteio da fase)
  return Object.defineProperties(sala, Object.getOwnPropertyDescriptors(extra));
}
