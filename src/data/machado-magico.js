// O Machado Mágico: o item secreto da fase 2 - F. Fica no meio do apartamento de um bombeiro, no
// mesmo prédio, com a porta aberta (ver fase-2f.js). Pegando-o ("A"), ele passa a ser o machado
// do herói (equip.machadoMagico) e, como tudo no jogo, só vai para o jogo salvo quando o terço
// for rezado.
//
// É igual ao machado comum, só que azul (ver SPRITES_MACHADO_MAGICO em engine/systems/machado.js),
// e na hora de quebrar e de mexer com eletricidade é mais forte (ver "acertarComMachado" em
// engine/scenes/fase.js): portas e caixas caem com um golpe só, e golpear algo energizado corta a
// energia em vez de dar choque. Só o machado é imune: encostar no que está energizado continua
// sendo fatal para o herói. As funções próprias de cada fase (as caixas que mudam de cor, a
// máquina que esquenta) não mudam.

const FALAS_MACHADO_MAGICO = [
  'Você encontrou o MACHADO MÁGICO.',
  'Esse é um machado lendário do Corpo de Bombeiros que estava perdido.',
  'Ele é muito mais forte e tem imunidade a eletricidade.',
];

const MachadoMagico = (function () {
  // main.js liga o módulo ao equipamento do jogo (como a medalha de São Floriano)
  let lerEquip = () => null;

  // o brilho: um halo azul que pulsa e faíscas em cruz que acendem em volta do machado
  function halo(ctx, x, y) {
    const t = performance.now() / 1000;
    const pulso = 0.5 + 0.5 * Math.sin(t * 3);
    [[17, 8, 0.12], [12, 6, 0.18], [7, 4, 0.28]].forEach(([rx, ry, alfa]) => {
      ctx.globalAlpha = alfa * (0.6 + 0.4 * pulso);
      fillEllipse(ctx, x, y, rx + Math.round(pulso * 2), ry + Math.round(pulso), '#58c0ff');
    });
    ctx.globalAlpha = 1;
  }

  function faiscas(ctx, x, y) {
    const t = performance.now() / 1000;
    [[-9, -19, 0], [8, -22, 0.35], [10, -8, 0.7], [-8, -5, 1.05], [0, -26, 1.4]].forEach(([dx, dy, atraso]) => {
      const f = (t + atraso) % 1.75;
      if (f > 0.4) return;
      const r = f < 0.13 || f > 0.27 ? 1 : 2;
      rect(ctx, x + dx - r, y + dy, r * 2 + 1, 1, '#d8f4ff');
      rect(ctx, x + dx, y + dy - r, 1, r * 2 + 1, '#d8f4ff');
      px(ctx, x + dx, y + dy, '#ffffff');
    });
  }

  return {
    ligar: (fn) => { lerEquip = fn; },
    tem() {
      const e = lerEquip();
      return !!(e && e.machadoMagico);
    },

    // o machado em pé no meio da sala, de cabeça para cima, flutuando de leve (x, y: o chão)
    pintarHalo: halo,
    pintar(ctx, x, y) {
      const sobe = Math.round(Math.sin(performance.now() / 420) * 1.5) - 3;
      const s = SPRITES_MACHADO_MAGICO.reto.img;
      fillEllipse(ctx, x, y, 5, 2, 'rgba(16,24,56,0.3)');
      ctx.drawImage(s, x - 7, y - s.height + sobe);
      faiscas(ctx, x, y);
    },

    pegar(equip) {
      if (equip.machadoMagico) return;
      equip.machadoMagico = true;
      equip.machado = true;
      Som.conquista();
      CaixaTexto.abrir(FALAS_MACHADO_MAGICO);
    },
  };
}());
