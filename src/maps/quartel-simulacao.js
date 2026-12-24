// Quartel dos Bombeiros — Simulação no pátio de treinamento (o treinamento do rádio)
// O mesmo pátio, com uma área simulada pintada na laje (a faixa zebrada em volta e
// SIMULAÇÃO escrito no chão): dentro dela, a caixa metálica (o quadro elétrico, de
// engine/systems/caixa-metalica.js), com o cabo que a alimentaria. Ela faz de conta que está
// energizada, sem faíscas nem choque de verdade: encostar nela, ou golpeá-la, com a energia
// "ligada" só faz o sargento avisar que seria choque, e a simulação recomeça (ver "simulação"
// em engine/scenes/fase.js). Com a energia cortada pelo serviço de energia (rádio), destrói-se
// a caixa metálica com o machado.

const QUARTEL_SIMULACAO = (function () {
  const BASE = QUARTEL_TREINAMENTO;
  const AREA = { x: 148, y: 44, w: 58, h: 68 }; // a área simulada pintada na laje
  const CAIXA = { x: 186, y: 84 }; // o pé (meio da base) da caixa metálica
  const K = PAL.contorno;

  // a faixa zebrada amarela e preta em volta da área e SIMULAÇÃO pintado no chão
  function pintarArea(ctx) {
    const { x, y, w, h } = AREA;
    const zebra = (i) => (Math.floor(i / 3) % 2 ? '#f8d030' : '#282830');
    for (let i = 0; i < w; i++) {
      rect(ctx, x + i, y, 1, 3, zebra(i));
      rect(ctx, x + i, y + h - 3, 1, 3, zebra(i));
    }
    for (let i = 0; i < h; i++) {
      rect(ctx, x, y + i, 3, 1, zebra(i));
      rect(ctx, x + w - 3, y + i, 3, 1, zebra(i));
    }
    // a tinta gasta: umas falhas na faixa
    for (let i = 0; i < 12; i++) {
      const fx = x + Math.floor(hash2(i, 7) * w);
      px(ctx, fx, y + 1, '#a8a4b0');
      px(ctx, x + 1, y + Math.floor(hash2(i, 9) * h), '#a8a4b0');
    }
    // o letreiro pintado no chão, embaixo da caixa
    const texto = 'SIMULAÇÃO';
    const tx = x + Math.round((w - FONTE.medir(texto)) / 2);
    FONTE.escrever(ctx, texto, tx, y + h - 16, '#f8d030', { sombra: '#806010' });
  }

  // o cabo que sai de trás da caixa metálica e sobe até a caixa de ligação no muro da direita
  function pintarCabo(ctx) {
    const pontos = [[CAIXA.x + 8, CAIXA.y - 30], [CAIXA.x + 14, 46], [226, 40], [WORLD_W - 12, 36]];
    for (let i = 0; i < pontos.length - 1; i++) {
      const [x0, y0] = pontos[i];
      const [x1, y1] = pontos[i + 1];
      const passos = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
      for (let s = 0; s <= passos; s++) {
        const cx = Math.round(x0 + ((x1 - x0) * s) / passos);
        const cy = Math.round(y0 + ((y1 - y0) * s) / passos);
        px(ctx, cx, cy, '#201c24');
        px(ctx, cx, cy + 1, '#484050');
      }
    }
    // a caixa de ligação, presa no muro
    rect(ctx, WORLD_W - 16, 30, 9, 12, K);
    rect(ctx, WORLD_W - 15, 31, 7, 10, '#98a2b0');
    rect(ctx, WORLD_W - 15, 31, 7, 1, '#d8e0e8');
    rect(ctx, WORLD_W - 13, 34, 3, 3, '#f8d030');
    px(ctx, WORLD_W - 12, 35, K);
  }

  return {
    nome: 'quartel-simulacao',
    local: 'Simulação de Treinamento',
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
    ],
    // o sargento acompanha a simulação de perto (soNoPatio: ver o pátio do treinamento)
    npcs: [
      { tipo: 'sargento', x: 214, y: 140, soNoPatio: true, instrutorPatio: true, fala: FALAS_RECRUTAMENTO.lembreteSimulacao },
    ],
    // a caixa metálica (três golpes de machado; ver engine/systems/caixa-metalica.js)
    caixaMetalica: CAIXA,
    caixas: [],
    // a caixa metálica "energizada" de faz de conta (a simulação não tem choque nem faíscas de
    // verdade: encostar nela só faz o sargento avisar), com uma folguinha em volta
    eletrificados: [{ x: CAIXA.x - 16, y: CAIXA.y - 36, w: 32, h: 39 }],
    enderecoRede: 'área de treinamento do quartel',
    // é só um treinamento: a energia cortada não volta
    podeReligar: () => false,
    simulacao: true,
    // empurrando para baixo na porta do vestiário: desistir da simulação (ver presoNoPatio)
    passagens: BASE.passagens,
    cones: [],
    focos: [],
    spawn: { x: 120, y: 146 },
    pintarFundo(ctx) {
      BASE.pintarFundo(ctx);
      pintarArea(ctx);
      pintarCabo(ctx);
    },
  };
}());
