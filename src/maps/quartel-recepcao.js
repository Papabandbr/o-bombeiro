// Quartel dos Bombeiros — Recepção (ambiente interno)
// O herói chega em serviço. Atrás do balcão, a recepcionista dá bom dia; a porta de
// vidro, embaixo, é a saída para a rua (bloqueada durante o serviço); a porta de cima,
// aberta, leva ao salão geral do quartel.

const QUARTEL_RECEPCAO = (function () {
  const portas = {
    cima: { x: 136, w: 32, passagem: true }, // vai para o salão geral
    baixo: { x: 136, w: 32 },
  };
  const q = QUARTEL;

  return {
    nome: 'quartel-recepcao',
    vizinhos: { up: 'quartel-salao-geral' },
    grade: Array.from({ length: WORLD_ROWS }, () => 'p'.repeat(WORLD_COLS)),
    tileset: TILESET_QUARTEL,
    solidos: [
      // parede de cima, dos dois lados da porta
      { x: 0, y: 0, w: portas.cima.x, h: q.paredeTopo },
      { x: portas.cima.x + portas.cima.w, y: 0, w: WORLD_W - portas.cima.x - portas.cima.w, h: q.paredeTopo },
      // paredes dos lados
      { x: 0, y: 0, w: q.lado, h: WORLD_H },
      { x: WORLD_W - q.lado, y: 0, w: q.lado, h: WORLD_H },
      // parede de baixo e a porta de vidro (fechada)
      { x: 0, y: q.base, w: portas.baixo.x, h: WORLD_H - q.base },
      { x: portas.baixo.x + portas.baixo.w, y: q.base, w: WORLD_W - portas.baixo.x - portas.baixo.w, h: WORLD_H - q.base },
      { x: portas.baixo.x, y: q.base + 4, w: portas.baixo.w, h: WORLD_H - q.base - 4 },
    ],
    props: [
      { tipo: 'mesaRecepcao', x: 54, y: 122 },
      { tipo: 'arquivo', x: 22, y: 64 },
      { tipo: 'vasoPlanta', x: 86, y: 62 },
      { tipo: 'bancoEspera', x: 220, y: 62 },
      { tipo: 'bebedouro', x: 234, y: 110 },
      { tipo: 'cabideiro', x: 183, y: 60 },
      { tipo: 'vasoPlanta', x: 24, y: 176 },
      { tipo: 'vasoPlanta', x: 230, y: 176 },
    ],
    npcs: [
      // recebeFormulario: sem o formulário preenchido, ela entrega (ver o fim de dialogues/quartel.js)
      { tipo: 'recepcionista', x: 48, y: 96, fala: FALAS_QUARTEL.recepcionista, recebeFormulario: true },
    ],
    // ao empurrar a porta de vidro, aparece o aviso (e o herói não sai); com a sirene de uma
    // missão acionada, é por ela que ele parte para a ocorrência (ver saidaDoQuartel em fase.js)
    avisos: [
      { area: { x: portas.baixo.x, y: q.base - 4, w: portas.baixo.w, h: 10 }, dir: 'down', texto: FALAS_QUARTEL.saidaBloqueada, saidaMissao: true },
    ],
    caixas: [],
    focos: [],
    spawn: { x: 152, y: 142 },
    pintarFundo(ctx) {
      pintarTapete(ctx, 142, q.paredeTopo + 1, 166);
      pintarCapacho(ctx, 134, 166, 36, 14);
      pintarSalaQuartel(ctx, portas);
      // o canto de cima à esquerda fica livre: é onde aparece o medidor do extintor
      pintarBrasao(ctx, 64, 10);
      pintarQuadroCaminhao(ctx, 78, 11);
      pintarRelogio(ctx, 113, 18);
      pintarCrucifixo(ctx, 122, 12);
      pintarQuadroAvisos(ctx, 195, 10);
      pintarExtintorParede(ctx, 230, 10);
    },
  };
}());
