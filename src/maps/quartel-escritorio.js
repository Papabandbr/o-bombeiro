// Quartel dos Bombeiros — Escritório do Sargento (ambiente interno)
// Fica a leste do vestiário. Na parede do fundo, a janela com cortinas e, na frente dela,
// a mesa do sargento com o computador de tela voltada para a sala (as funções dele ainda
// vão ser definidas); dos lados, as duas estantes de manuais e regulamentos. As bandeiras
// do Império do Brasil e do Vaticano nos mastros, uma de cada lado da mesa, a cadeira de escritório afastada da mesa, o arquivo de aço e o
// tapete com a chama do brasão completam a sala.

const QUARTEL_ESCRITORIO = (function () {
  const portas = {
    esquerda: { y: 112, h: 32 }, // volta para o vestiário
  };
  const q = QUARTEL;
  // o expositor da medalha de São Floriano (o item secreto da fase 10): só aparece depois que
  // o herói a encontra, no canto livre à esquerda, debaixo da estante
  const EXPOSITOR = { cx: 24, pe: 88 };
  // (sólido até a estante: ninguém passa por trás da redoma)
  const SOLIDO_EXPOSITOR = { x: EXPOSITOR.cx - 7, y: EXPOSITOR.pe - 30, w: 14, h: 30 };

  return {
    nome: 'quartel-escritorio',
    vizinhos: { left: 'quartel-vestiario' },
    grade: Array.from({ length: WORLD_ROWS }, () => 't'.repeat(WORLD_COLS)),
    tileset: TILESET_QUARTEL,
    get solidos() {
      return SaoFloriano.tem() ? [...this.solidosSala, SOLIDO_EXPOSITOR] : this.solidosSala;
    },
    // "A" no expositor: a leitura sobre São Floriano e "Você quer refazer alguma missão?"
    get pontos() {
      if (!SaoFloriano.tem()) return [];
      const { x, y, w, h } = SOLIDO_EXPOSITOR;
      return [{ x: x - 4, y, w: w + 8, h: h + 6, interacao: 'doMapa', usar: (equip, api) => SaoFloriano.usar(equip, api) }];
    },
    pintarChao(ctx) {
      SaoFloriano.brilhoExpositor(ctx, EXPOSITOR.cx, EXPOSITOR.pe);
    },
    solidosSala: [
      // parede de cima, inteira
      { x: 0, y: 0, w: WORLD_W, h: q.paredeTopo },
      // parede da esquerda, em cima e embaixo da passagem para o vestiário
      { x: 0, y: 0, w: q.lado, h: portas.esquerda.y },
      { x: 0, y: portas.esquerda.y + portas.esquerda.h, w: q.lado, h: WORLD_H - portas.esquerda.y - portas.esquerda.h },
      // parede da direita e a de baixo, inteiras
      { x: WORLD_W - q.lado, y: 0, w: q.lado, h: WORLD_H },
      { x: 0, y: q.base, w: WORLD_W, h: WORLD_H - q.base },
    ],
    props: [
      { tipo: 'estanteEscritorio', x: 58, y: 72 },
      { tipo: 'estanteEscritorio2', x: 220, y: 72 },
      { tipo: 'mesaSargento', x: 128, y: 86 },
      { tipo: 'cadeiraEscritorio', x: 76, y: 104 },
      { tipo: 'bandeira', x: 176, y: 80 },
      // do outro lado da mesa, a do Vaticano (o pano cai para a esquerda, sobre a estante)
      { tipo: 'bandeiraVaticano', x: 82, y: 80 },
      // o arquivo cinza: numa das gavetas, o papel com a senha do computador (só o sargento abre)
      { tipo: 'arquivoSargento', x: 232, y: 128 },
      { tipo: 'vasoPlanta', x: 22, y: 176 },
      { tipo: 'vasoPlanta', x: 234, y: 176 },
    ],
    npcs: [],
    caixas: [],
    focos: [],
    spawn: { x: 16, y: 124 },
    pintarFundo(ctx) {
      pintarTapeteSalao(ctx, 84, 112, 88, 48);
      pintarSalaQuartel(ctx, portas);
      // o canto de cima à esquerda fica livre: é onde aparece o medidor do extintor
      pintarDiploma(ctx, 85, 12);
      pintarCrucifixo(ctx, 151, 12);
      pintarJanelaCortina(ctx, 115, 11);
      pintarBrasao(ctx, 170, 10);
      pintarRelogio(ctx, 188, 18);
      if (SaoFloriano.tem()) SaoFloriano.pintarExpositor(ctx, EXPOSITOR.cx, EXPOSITOR.pe);
    },
  };
}());
