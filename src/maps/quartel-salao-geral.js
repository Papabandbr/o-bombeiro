// Quartel dos Bombeiros — Salão geral (ambiente interno)
// Fica ao norte da recepção. À esquerda, os armários e o soldado de farda laranja, de
// plantão sentado à mesa; à direita, a mesa da central de rádio, a sirene na parede e a
// saída leste, que leva à biblioteca; ao fundo, a porta de cima, com o sargento de um
// lado e o bebedouro do outro.

const QUARTEL_SALAO_GERAL = (function () {
  const portas = {
    cima: { x: 96, w: 32, passagem: true }, // vai para o vestiário
    baixo: { x: 136, w: 32, passagem: true }, // volta para a recepção
    direita: { y: 112, h: 32 }, // vai para a biblioteca
  };
  const q = QUARTEL;

  return {
    nome: 'quartel-salao-geral',
    vizinhos: { up: 'quartel-vestiario', down: 'quartel-recepcao', right: 'quartel-biblioteca' },
    grade: Array.from({ length: WORLD_ROWS }, () => 'p'.repeat(WORLD_COLS)),
    tileset: TILESET_QUARTEL,
    solidos: [
      // parede de cima, dos dois lados da passagem para o vestiário
      { x: 0, y: 0, w: portas.cima.x, h: q.paredeTopo },
      { x: portas.cima.x + portas.cima.w, y: 0, w: WORLD_W - portas.cima.x - portas.cima.w, h: q.paredeTopo },
      // parede da esquerda
      { x: 0, y: 0, w: q.lado, h: WORLD_H },
      // parede da direita, em cima e embaixo da saída leste
      { x: WORLD_W - q.lado, y: 0, w: q.lado, h: portas.direita.y },
      { x: WORLD_W - q.lado, y: portas.direita.y + portas.direita.h, w: q.lado, h: WORLD_H - portas.direita.y - portas.direita.h },
      // parede de baixo, dos dois lados da passagem para a recepção
      { x: 0, y: q.base, w: portas.baixo.x, h: WORLD_H - q.base },
      { x: portas.baixo.x + portas.baixo.w, y: q.base, w: WORLD_W - portas.baixo.x - portas.baixo.w, h: WORLD_H - q.base },
      // antes da chamada do sargento, o recruta não passa da porta de cima nem da saída leste
      // (bloqueioTreino: ver "chamada para o treinamento" em engine/scenes/fase.js)
      { x: portas.cima.x, y: 0, w: portas.cima.w, h: q.paredeTopo, bloqueioTreino: true },
      { x: WORLD_W - q.lado, y: portas.direita.y, w: q.lado, h: portas.direita.h, bloqueioTreino: true },
    ],
    props: [
      { tipo: 'armario', x: 26, y: 72 },
      { tipo: 'armario', x: 51, y: 72 },
      { tipo: 'mesaPlantao', x: 48, y: 136 },
      { tipo: 'bebedouro', x: 142, y: 64 },
      { tipo: 'bancoEspera', x: 56, y: 174 },
      { tipo: 'vasoPlanta', x: 22, y: 176 },
      { tipo: 'mesaRadio', x: 207, y: 94 },
      { tipo: 'vasoPlanta', x: 212, y: 176 },
    ],
    npcs: [
      // só com o herói Capitão: em pé atrás da mesa do rádio (ver filtrarPeloTreino em fase.js)
      {
        tipo: 'soldadoEmPe', x: 199, y: 71, fala: FALAS_CAPITAO.deixeComigo, soCapitao: true,
        alcanceFala: { ox: -12, oy: -14, w: 24, h: 40 },
      },
      // com a fila na frente da mesa, dá para falar com ele também pela lateral direita da mesa
      {
        tipo: 'soldado', x: 50, y: 110, fala: FALAS_QUARTEL.soldado,
        recusaRecruta: 'plantonista', // ver "recrutamento" em engine/scenes/fase.js
        alcanceFala: { ox: -12, oy: -14, w: 50, h: 40 },
      },
      // a fila dos candidatos na mesa do plantão (ordem: lugar na fila; as posições vêm de
      // LUGARES_FILA em engine/scenes/fase.js, conforme quantos já foram atendidos)
      { tipo: 'recrutaFila', variante: 1, ordem: 0, x: 50, y: 144, falasDaFila: true },
      { tipo: 'recrutaFila', variante: 0, ordem: 1, x: 70, y: 144, falasDaFila: true },
      { tipo: 'recrutaFila', variante: 2, ordem: 2, x: 90, y: 144, falasDaFila: true },
      {
        tipo: 'sargento', x: 76, y: 70, fala: FALAS_QUARTEL.sargento, promove: true,
        recusaRecruta: 'sargento',
        broncaFarda: true, // fardado no salão (de soldado para cima): ele só repete a bronca
      },
    ],
    // empurrando contra os bloqueios de antes da chamada, o aviso (ver bloqueioTreino acima)
    avisos: [
      { area: { x: portas.cima.x, y: q.paredeTopo - 4, w: portas.cima.w, h: 10 }, dir: 'up', texto: FALAS_RECRUTAMENTO.salaBloqueada, bloqueioTreino: true },
      { area: { x: WORLD_W - q.lado - 8, y: portas.direita.y, w: 10, h: portas.direita.h }, dir: 'right', texto: FALAS_RECRUTAMENTO.salaBloqueada, bloqueioTreino: true },
    ],
    // pontos da parede com que dá para mexer: de frente para a botoeira, "A" aciona a sirene
    pontos: [
      { x: 204, y: 28, w: 36, h: 12, interacao: 'sirene' },
    ],
    // luzes que mudam a cada quadro (por cima do cenário e da luz vermelha do ambiente):
    // o giroflex da sirene gira aceso enquanto ela toca
    pintarLuzes(ctx) {
      if (Sirene.ligada()) pintarGiroflexAceso(ctx, 231, 8, Sirene.giro());
    },
    caixas: [],
    focos: [],
    spawn: { x: 147, y: 164 },
    pintarFundo(ctx) {
      // passadeiras das duas portas até o tapete grande do meio
      pintarTapete(ctx, 102, q.paredeTopo + 1, 96);
      pintarTapete(ctx, 142, 146, q.base);
      pintarTapeteSalao(ctx, 88, 96, 88, 50);
      pintarSalaQuartel(ctx, portas);
      // o canto de cima à esquerda fica livre: é onde aparece o medidor do extintor
      pintarBrasao(ctx, 72, 10);
      pintarCrucifixo(ctx, 83, 12);
      pintarRelogio(ctx, 164, 18);
      pintarQuadroAvisos(ctx, 176, 10);
      pintarBotaoAlarme(ctx, 211, 18);
      pintarSirene(ctx, 231, 8);
    },
  };
}());
