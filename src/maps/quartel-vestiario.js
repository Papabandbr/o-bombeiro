// Quartel dos Bombeiros — Vestiário e sala dos equipamentos (ambiente interno)
// Fica ao norte do salão geral. Encostados na parede do fundo, à esquerda, os armários
// dos bombeiros; à direita da porta do pátio, o painel de ferramentas (machado, fitas de
// isolamento, mangueira, lanterna e capacetes) e o suporte com os extintores. No meio, os
// bancos de madeira sobre o tapete de borracha; no canto esquerdo, o cabide para trocar
// de roupa. A saída leste leva ao escritório do sargento; a porta de cima dá para a área
// de treinamento, ao ar livre: por ela não há rolagem, e sim o fade de entrar ou sair de
// um prédio (ver "passagens").

const QUARTEL_VESTIARIO = (function () {
  const portas = {
    cima: { x: 112, w: 32, patio: true }, // sai para a área de treinamento
    baixo: { x: 96, w: 32, passagem: true }, // volta para o salão geral
    direita: { y: 112, h: 32 }, // vai para o escritório do sargento
  };
  const q = QUARTEL;

  return {
    nome: 'quartel-vestiario',
    vizinhos: { down: 'quartel-salao-geral', right: 'quartel-escritorio' },
    grade: Array.from({ length: WORLD_ROWS }, () => 'v'.repeat(WORLD_COLS)),
    tileset: TILESET_QUARTEL,
    solidos: [
      // parede de cima, dos dois lados da porta do pátio, e o batente lá no alto do vão
      { x: 0, y: 0, w: portas.cima.x, h: q.paredeTopo },
      { x: portas.cima.x + portas.cima.w, y: 0, w: WORLD_W - portas.cima.x - portas.cima.w, h: q.paredeTopo },
      { x: portas.cima.x, y: 0, w: portas.cima.w, h: 28 },
      // parede da esquerda
      { x: 0, y: 0, w: q.lado, h: WORLD_H },
      // parede da direita, em cima e embaixo da saída leste
      { x: WORLD_W - q.lado, y: 0, w: q.lado, h: portas.direita.y },
      { x: WORLD_W - q.lado, y: portas.direita.y + portas.direita.h, w: q.lado, h: WORLD_H - portas.direita.y - portas.direita.h },
      // parede de baixo, dos dois lados da passagem para o salão
      { x: 0, y: q.base, w: portas.baixo.x, h: WORLD_H - q.base },
      { x: portas.baixo.x + portas.baixo.w, y: q.base, w: WORLD_W - portas.baixo.x - portas.baixo.w, h: WORLD_H - q.base },
    ],
    props: [
      { tipo: 'armario', x: 26, y: 72 },
      { tipo: 'armario', x: 51, y: 72 },
      { tipo: 'armario', x: 76, y: 72 },
      { tipo: 'painelFerramentas', x: 176, y: 70 },
      { tipo: 'suporteExtintores', x: 222, y: 72 },
      { tipo: 'cabideiro', x: 24, y: 136 },
      { tipo: 'bancoVestiario', x: 64, y: 112 },
      { tipo: 'bancoVestiario', x: 64, y: 150 },
      { tipo: 'vasoPlanta', x: 232, y: 176 },
    ],
    // a formação para o treinamento (soNoTreino: só depois da chamada do sargento, ver
    // "chamada para o treinamento" em engine/scenes/fase.js): os três recrutas em fila na
    // horizontal, de frente para o sargento. ordemMarcha: a vez de cada um na marcha (o
    // sargento primeiro); durante a marcha eles entram pela porta de baixo, um de cada vez
    npcs: [
      { tipo: 'sargento', x: 164, y: 102, fala: FALAS_RECRUTAMENTO.emForma, soNoTreino: true, ordemMarcha: 0 },
      { tipo: 'recrutaFila', variante: 1, olhar: 'up', x: 140, y: 144, falasDaFila: true, soNoTreino: true, ordemMarcha: 1 },
      { tipo: 'recrutaFila', variante: 0, olhar: 'up', x: 164, y: 144, falasDaFila: true, soNoTreino: true, ordemMarcha: 2 },
      { tipo: 'recrutaFila', variante: 2, olhar: 'up', x: 188, y: 144, falasDaFila: true, soNoTreino: true, ordemMarcha: 3 },
    ],
    // empurrando para cima na porta do pátio, o herói sai para a área de treinamento
    passagens: [
      {
        area: { x: portas.cima.x + 4, y: 28, w: portas.cima.w - 8, h: 8 },
        dir: 'up',
        destino: { mapa: 'quartel-treinamento', x: 123, y: 152, dir: 'up' },
      },
    ],
    caixas: [],
    focos: [],
    // a área da forma: ao chegar depois da chamada, o recruta tem 5 s para estar aqui dentro
    // (ver "em forma" em engine/scenes/fase.js)
    areaForma: { x: 97, y: 112, w: 124, h: 67 },
    spawn: { x: 107, y: 160 },
    pintarFundo(ctx) {
      pintarTapeteBorracha(ctx, 36, 94, 56, 76);
      pintarSalaQuartel(ctx, portas);
      // o canto de cima à esquerda fica livre: é onde aparece o medidor do extintor
      pintarRelogio(ctx, 76, 18);
      pintarPlacaSaida(ctx, 91, 14);
      pintarQuadroAvisos(ctx, 204, 10);
    },
  };
}());
