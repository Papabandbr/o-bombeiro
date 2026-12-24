// Quartel dos Bombeiros — Treinamento de combate a incêndio (a última parte do treinamento)
// O mesmo pátio de treinamento, agora com fogo de verdade: um foco comum (Classe A) na
// bandeja de queima e o quadro de força em chamas (fogo elétrico, Classe C). O recruta chega
// aqui num fade lento, depois da sirene da missão do estágio do rádio; o sargento entrega os
// dois extintores, adverte na hora quem usa o errado e, apagados os dois focos, ensina a
// recarga (o hidrante à esquerda, para a água; o extintor do poste à direita, para o pó).
// Como no resto do treinamento, sair pela porta do vestiário é demissão (ver "treinamento de
// combate a incêndio" em engine/scenes/fase.js).

const QUARTEL_TREINO_FOGO = (function () {
  const BASE = QUARTEL_TREINAMENTO;
  const QUADRO = { x: 186, y: 84 }; // o pé (meio da base) do quadro de força
  // o fogo comum precisa de 11 s de água sem parar: o recruta gasta pelo menos um traço do
  // medidor (cada traço são 10 s de jato normal) antes de apagá-lo
  const DURACAO_FOGO_COMUM = 11;

  return {
    nome: 'quartel-treino-fogo',
    local: 'Área de Treinamento',
    grade: BASE.grade,
    tileset: BASE.tileset,
    // os muros do pátio, o quartel e a bandeja de queima (os mesmos da área de treinamento)
    solidos: [...BASE.solidos],
    props: [
      { tipo: 'arvore', x: 22, y: 58 },
      { tipo: 'arvore', x: 234, y: 58 },
      { tipo: 'arbusto', x: 22, y: 152 },
      { tipo: 'arbusto', x: 234, y: 152 },
      { tipo: 'hidrante', x: 30, y: 108 },
      { tipo: 'extintorPoste', x: 226, y: 112 },
      { tipo: 'tambor', x: 66, y: 70 },
      { tipo: 'tambor', x: 80, y: 70 },
      { tipo: 'tambor', x: 73, y: 80 },
      { tipo: 'quadroForca', x: QUADRO.x, y: QUADRO.y },
    ],
    // o sargento acompanha o exercício (instrutorFogo: as falas dele aqui)
    npcs: [
      { tipo: 'sargento', x: 214, y: 140, instrutorFogo: true, fala: FALAS_RECRUTAMENTO.lembreteFogo },
    ],
    treinoFogo: true,
    // empurrando para baixo na porta do vestiário: fuga do treinamento (demissão)
    passagens: BASE.passagens,
    cones: [],
    caixas: [],
    focos: [
      // o fogo comum, dentro da bandeja de queima
      { x: 128, y: 101, classe: 'A', duracao: DURACAO_FOGO_COMUM },
      // o quadro de força energizado em chamas: só o pó químico apaga
      FOGO_DA_MAQUINA.quadroForca(QUADRO.x, QUADRO.y),
    ],
    spawn: { x: 120, y: 146 },
    pintarFundo(ctx) {
      BASE.pintarFundo(ctx);
    },
  };
}());
