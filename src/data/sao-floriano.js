// A medalha de São Floriano: o item ultra secreto (bônus, só conta para o segredo dos créditos finais).
// Fica no chão de uma sala do esgoto da fase 10, longe do caminho do mapa (ver fase-10.js,
// MEDALHA_FASE_10). Pegando-a ("A"), ela fica pendente no equipamento (equip.medalhaFloriano =
// 'pendente'); concluída a missão, vale de vez (true) e, como tudo no jogo, só vai para o jogo
// salvo quando o terço for rezado. A partir daí passa a aparecer num expositor (pedestal com redoma) no Escritório do Sargento. Ali,
// "A" relê quem foi São Floriano e pergunta se o herói quer refazer alguma missão: a lista
// traz a sala de entrada de cada fase (SaoFloriano.fases(), que se monta sozinha a partir
// de FASES, em mapas.js, e por isso já inclui as fases que ainda forem criadas).

const FALAS_SAO_FLORIANO = {
  pegou: 'Você pegou a medalha de São Floriano.',
  quem: [
    'São Floriano é o padroeiro dos bombeiros. Foi um oficial romano que viveu no século III.',
    'Era um cristão durante a perseguição do imperador Diocleciano.',
    'Segundo a tradição, tinha responsabilidade pela organização de combate a incêndios em sua região.',
  ],
  refazer: 'Você quer refazer alguma missão?',
  qual: 'Qual missão você quer refazer?',
  mais: 'Mais missões...',
};

const SaoFloriano = (function () {
  const K = '#101018';
  // main.js liga o módulo ao equipamento do jogo (como o Natal)
  let lerEquip = () => null;

  // a medalha: a fita vermelha e branca e o medalhão dourado com a cruz em relevo
  const MEDALHA = makeSprite([
    '.KKKKKKK.',
    '.KRRWRRK.',
    '.KRRWRRK.',
    '..KRWRK..',
    '...KYK...',
    '..KKKKK..',
    '.KYLLYYK.',
    'KYLYDYYDK',
    'KLYDDDYDK',
    'KYYYDYYDK',
    'KYYYDYYDK',
    '.KYYYYDK.',
    '..KKKKK..',
  ], { K, R: '#c02820', W: '#f8f8f8', Y: '#e8b830', L: '#fff0a0', D: '#a87818' });

  // o brilho que passa pela medalha de vez em quando (a cada ~2,5 s)
  function brilho(ctx, x, y) {
    const f = (performance.now() / 1000) % 2.5;
    if (f > 0.35) return;
    const r = f < 0.12 || f > 0.24 ? 1 : 2;
    rect(ctx, x - r, y, r * 2 + 1, 1, '#ffffff');
    rect(ctx, x, y - r, 1, r * 2 + 1, '#ffffff');
  }

  return {
    ligar: (fn) => { lerEquip = fn; },
    // a medalha é do herói de vez: pegou e concluiu a missão (só fica no jogo salvo depois do
    // terço, como tudo no jogo)
    tem() {
      const e = lerEquip();
      return !!(e && e.medalhaFloriano === true);
    },
    // já foi pega nesta missão, mesmo sem concluir ainda (não aparece mais no chão do esgoto)
    encontrada() {
      const e = lerEquip();
      return !!(e && e.medalhaFloriano);
    },
    // missão concluída, de volta ao quartel (main.js): a medalha pega na missão passa a valer
    confirmar(equip) {
      if (equip.medalhaFloriano === 'pendente') equip.medalhaFloriano = true;
    },

    // ---------- no esgoto ----------
    // (x, y: o pé da medalha, caída no chão)
    pintarNoChao(ctx, x, y) {
      fillEllipse(ctx, x, y, 5, 2, 'rgba(0,0,0,0.35)');
      ctx.drawImage(MEDALHA, x - 4, y - 12);
      brilho(ctx, x - 1, y - 5);
    },
    // o brilho da medalha caída, por cima do breu (o mesmo ponto de pintarNoChao)
    brilhoNoChao(ctx, x, y) {
      brilho(ctx, x - 1, y - 5);
    },
    pegar(equip) {
      if (equip.medalhaFloriano) return;
      // pendente até a missão ser concluída: num fim de jogo antes disso, o jogo volta ao último
      // terço rezado e a medalha volta para o chão do esgoto
      equip.medalhaFloriano = 'pendente';
      Som.conquista();
      CaixaTexto.abrir([FALAS_SAO_FLORIANO.pegou, ...FALAS_SAO_FLORIANO.quem]);
    },

    // ---------- no escritório do sargento ----------
    // o expositor no chão do escritório: o pedestal de madeira com a redoma de vidro em cima e a
    // medalha sobre a almofada de veludo (cx: o meio; pe: o chão)
    pintarExpositor(ctx, cx, pe) {
      const x = cx - 7;
      fillEllipse(ctx, cx, pe - 1, 8, 2, 'rgba(40,24,16,0.35)');
      // a base, a coluna e o tampo
      rect(ctx, x - 1, pe - 4, 16, 4, K);
      rect(ctx, x, pe - 3, 14, 2, '#6a4224');
      rect(ctx, x, pe - 3, 14, 1, '#9a6a3c');
      rect(ctx, x + 2, pe - 15, 10, 12, K);
      rect(ctx, x + 3, pe - 15, 8, 12, '#7a4c28');
      rect(ctx, x + 3, pe - 15, 2, 12, '#a87444');
      rect(ctx, x + 9, pe - 15, 2, 12, '#5c3a1c');
      rect(ctx, x - 1, pe - 18, 16, 4, K);
      rect(ctx, x, pe - 17, 14, 2, '#8a5a30');
      rect(ctx, x, pe - 17, 14, 1, '#b8844c');
      // a redoma: o veludo, a medalha e o vidro por cima
      const ty = pe - 34;
      rect(ctx, x, ty, 14, 16, K);
      rect(ctx, x + 1, ty + 1, 12, 15, '#3a4a58');
      rect(ctx, x + 2, ty + 11, 10, 4, '#8c2028');
      rect(ctx, x + 2, ty + 11, 10, 1, '#b83038');
      ctx.drawImage(MEDALHA, x + 3, ty + 1);
      ctx.globalAlpha = 0.25;
      rect(ctx, x + 1, ty + 1, 12, 15, '#c8e0f0');
      ctx.globalAlpha = 1;
      rect(ctx, x + 2, ty + 2, 1, 6, '#e8f4fc');
      px(ctx, x + 3, ty + 2, '#e8f4fc');
      rect(ctx, x + 11, ty + 3, 1, 2, '#e8f4fc');
    },
    brilhoExpositor(ctx, cx, pe) {
      if (this.tem()) brilho(ctx, cx - 1, pe - 26);
    },

    // as fases que dá para refazer: a sala de entrada de cada uma
    fases() {
      const vistas = new Set();
      return FASES.filter((f) => {
        if (!f.nome.startsWith('Fase ') || f.teste || !MAPAS[f.mapa] || vistas.has(f.mapa)) return false;
        vistas.add(f.mapa);
        return true;
      });
    },

    // "A" no expositor: relê quem foi São Floriano e pergunta se quer refazer uma missão.
    // api: { depoisDoTexto(fn), partir(mapa) } (dado pela cena da fase)
    usar(equip, api) {
      CaixaTexto.abrir(FALAS_SAO_FLORIANO.quem);
      api.depoisDoTexto(() => Escolha.abrir({
        pergunta: FALAS_SAO_FLORIANO.refazer,
        opcoes: ['Sim', 'Não'],
        aoEscolher: (i) => {
          if (i === 0) this.escolherFase(api, 0);
        },
      }));
    },
    // a lista das missões, em páginas (a janela não cabe todas de uma vez)
    escolherFase(api, pagina) {
      const POR_PAGINA = 7;
      const todas = this.fases();
      const paginas = Math.max(1, Math.ceil(todas.length / POR_PAGINA));
      const p = pagina % paginas;
      const aqui = todas.slice(p * POR_PAGINA, (p + 1) * POR_PAGINA);
      const opcoes = aqui.map((f) => f.nome);
      if (paginas > 1) opcoes.push(FALAS_SAO_FLORIANO.mais);
      Escolha.abrir({
        pergunta: FALAS_SAO_FLORIANO.qual,
        opcoes,
        vertical: true,
        aoEscolher: (i) => {
          if (i === null || i === undefined) return;
          if (i >= aqui.length) this.escolherFase(api, p + 1);
          else api.partir(aqui[i].mapa);
        },
      });
    },
  };
}());
