// Menu de equipamento (botão START): duas janelas lado a lado.
// Esquerda: guia de botões, a fileira de itens (cursor), a carteira funcional do herói e a
// descrição do que está sob o cursor. Os dois extintores ficam um em cada canto da fileira
// (água à esquerda, pó químico à direita) e só um fica equipado por vez.
// Direita: submenu do item escolhido — o jato do extintor de água, ou o terço.

const Menu = (function () {
  const COR = {
    texto: '#f8f8f8',
    destaque: '#f8d030',
    apagado: '#8890b8',
    fundoSlot: '#0c1030',
    bordaSlot: '#6078d0',
  };

  const ESQ = { x: 4, y: 4, w: 170, h: 184 };
  const DIR = { x: 178, y: 4, w: 74, h: 184 };
  // a fileira de itens (6 espaços: extintor de água, machado, fita, rádio, terço, extintor de pó)
  const GRADE = { x: 15, y: 37, colunas: 6, linhas: 1, w: 20, h: 24, espaco: 5 };
  const CARTEIRA = { x: 12, y: 71 };
  const DESCRICAO = { x: 12, y: 119, w: 154 };
  const ESPACO_OPCAO = 11;

  // o terço só pergunta "Rezar?" (Sim/Não); rezar já salva o jogo, quando pode (ver main.js)
  const LISTA_TERCO = ['sim', 'nao'];
  // itens que vão no botão B (só um por vez)
  const ITENS_DO_B = ['machado', 'fita'];
  const NOME_CURTO = { machado: 'Machado', fita: 'Fita' };

  // abrir/fechar não é instantâneo: um estado de transição breve (fade + leve deslize)
  // deixa a entrada e a saída do menu mais suaves.
  const DURACAO_TRANSICAO = 0.50;
  let estado = 'fechado'; // fechado | abrindo | aberto | fechando
  let transicao = 0;
  let nivel = 'itens'; // itens | jato | terco
  let t = 0;
  let aviso = 0;
  let avisoTexto = [];
  // ação pedida no menu para o jogo cuidar: 'rezar' ou 'radio' (depois que o menu fechar)
  let acao = null;
  const cursor = { itens: 0, jato: 0, terco: 0 };

  function facilitarSaida(p) { return 1 - (1 - p) * (1 - p); }
  function facilitarEntrada(p) { return p * p; }

  // 0 = fechado, 1 = totalmente aberto
  function progresso() {
    if (estado === 'aberto') return 1;
    if (estado === 'fechado') return 0;
    const p = Math.min(1, transicao / DURACAO_TRANSICAO);
    return estado === 'abrindo' ? facilitarSaida(p) : 1 - facilitarEntrada(p);
  }

  // ---------- sprites do menu ----------

  const PALETA_EXTINTOR = {
    K: '#101018',
    R: '#e02818',
    r: '#901010',
    w: '#f89888',
    G: '#c8c8d0',
    g: '#707080',
    B: '#282830',
  };

  // Ícone do extintor de água: a etiqueta branca com as faixas azuis
  const EXTINTOR_ICONE = [
    '....KKKK....',
    '...KGggGK...',
    'KKKKGGGGKKKK',
    'KGGGGGGGGGGK',
    '.KKKKGgKKKK.',
    '...KKKKKK.K.',
    '..KrRRRRrKBK',
    '..KRwwRRrKBK',
    '..KRwRRRrKBK',
    '..KLLLLLLKBK',
    '..KLllllLKBK',
    '..KLLLLLLKBK',
    '..KLlllLLKBK',
    '..KLLLLLLKBK',
    '..KRwRRRrKBK',
    '..KRwRRRrKBK',
    '..KRRRRRrKBK',
    '..KrRRRRrKGK',
    '..KrrrrrrKK.',
    '...KKKKKK...',
  ];

  // o de pó químico: mais gordinho, com a etiqueta amarelada e "BC" escrito (as classes de
  // fogo que ele apaga)
  const EXTINTOR_ICONE_PO = [
    '.....KKKK.....',
    '....KGggGK....',
    '.KKKKGGGGKKKK.',
    '.KGGGGGGGGGGK.',
    '..KKKKGgKKKK..',
    '...KKKKKKKK.K.',
    '..KrRRRRRRrKBK',
    '..KRwwRRRRrKBK',
    '..KRwRRRRRrKBK',
    '..KLLLLLLLLKBK',
    '..KLllLLllLKBK',
    '..KLlLlLlLLKBK',
    '..KLllLLlLLKBK',
    '..KLlLlLlLLKBK',
    '..KLllLLllLKBK',
    '..KLLLLLLLLKBK',
    '..KRwRRRRRrKBK',
    '..KRRRRRRRrKBK',
    '..KrRRRRRRrKGK',
    '..KrrrrrrrrKK.',
    '...KKKKKKKK...',
  ];

  const ICONES_EXTINTOR = {
    agua: makeSprite(EXTINTOR_ICONE, { ...PALETA_EXTINTOR, L: '#e8f0f8', l: '#2c78d0' }),
    po: makeSprite(EXTINTOR_ICONE_PO, { ...PALETA_EXTINTOR, L: '#f8e8a0', l: '#282830' }),
  };

  function iconeDoItem(item, equip) {
    if (item.agente) return ICONES_EXTINTOR[item.agente];
    if (item.id === 'machado') return (equip.machadoMagico ? SPRITES_MACHADO_MAGICO : SPRITES_MACHADO).icone;
    if (item.id === 'fita') return SPRITES_FITA.icone;
    if (item.id === 'radio') return SPRITES_RADIO.icone;
    if (item.id === 'terco') return SPRITES_TERCO.icone;
    return null;
  }

  const SETA = makeSprite([
    'K....',
    'KYK..',
    'KYYK.',
    'KYYYK',
    'KYYK.',
    'KYK..',
    'K....',
  ], { K: '#101018', Y: '#f8d030' });

  const VISTO = makeSprite([
    '.....KK',
    '....KGK',
    'KK.KGK.',
    'KGKGK..',
    '.KGK...',
    '..K....',
  ], { K: '#101018', G: '#58d858' });

  // ---------- lógica ----------

  function abrir(equip) {
    estado = 'abrindo';
    transicao = 0;
    nivel = 'itens';
    aviso = 0;
    acao = null;
    cursor.itens = Math.max(0, Math.min(cursor.itens, itensDoMenu(equip).length - 1));
    cursor.jato = Math.max(0, AGENTES.agua.jatos.indexOf(equip.jato));
    Som.menuAbrir();
  }

  function fechar() {
    estado = 'fechando';
    transicao = 0;
  }

  function mover(chave, tamanho) {
    const antes = cursor[chave];
    if (apertou('up')) cursor[chave] = (cursor[chave] + tamanho - 1) % tamanho;
    if (apertou('down')) cursor[chave] = (cursor[chave] + 1) % tamanho;
    if (cursor[chave] !== antes) Som.menuCursor();
  }

  function avisar(texto, titulo = 'Pronto!', duracao = 1.6) {
    aviso = duracao;
    avisoTexto = [titulo, texto];
  }

  // na grade, o cursor anda nas 4 direções, só entre os espaços que têm item
  function moverNaGrade(equip) {
    const total = itensDoMenu(equip).length;
    let i = cursor.itens;
    if (apertou('left') && i % GRADE.colunas > 0) i -= 1;
    if (apertou('right') && i % GRADE.colunas < GRADE.colunas - 1 && i + 1 < total) i += 1;
    if (apertou('up') && i - GRADE.colunas >= 0) i -= GRADE.colunas;
    if (apertou('down') && i + GRADE.colunas < total) i += GRADE.colunas;
    if (i !== cursor.itens) Som.menuCursor();
    cursor.itens = i;
  }

  function atualizar(dt, equip) {
    t += dt;
    aviso = Math.max(0, aviso - dt);

    if (estado === 'abrindo') {
      transicao += dt;
      if (transicao >= DURACAO_TRANSICAO) estado = 'aberto';
      return;
    }
    if (estado === 'fechando') {
      transicao += dt;
      if (transicao >= DURACAO_TRANSICAO) estado = 'fechado';
      return;
    }

    if (apertou('start')) {
      fechar();
      Som.menuFechar();
      return;
    }

    if (nivel === 'itens') {
      moverNaGrade(equip);
      // o recruta começa sem item nenhum: a grade fica vazia
      const item = itensDoMenu(equip)[cursor.itens];
      if (!item) {
        if (apertou('a')) Som.negado();
      } else if (apertou('a') && item.agente === 'agua') {
        // o extintor de água tem o submenu do jato (só equipa ao escolher um)
        nivel = 'jato';
        cursor.jato = equip.agente === 'agua' ? Math.max(0, AGENTES.agua.jatos.indexOf(equip.jato)) : 0;
        Som.menuSelecionar();
      } else if (apertou('a') && item.agente) {
        // o de pó químico não tem escolha de jato: "A" já equipa
        equip.agente = item.agente;
        avisar(`Equipado: ${nomeEquipado(equip)}.`);
        Som.menuEquipar();
      } else if (apertou('a') && ITENS_DO_B.includes(item.id)) {
        // machado e fita não têm submenu: "A" equipa no botão B, ou guarda se já estiver lá
        equip.itemB = equip.itemB === item.id ? null : item.id;
        const nome = item.id === 'machado' && equip.machadoMagico ? 'Machado mágico' : NOME_CURTO[item.id];
        avisar(equip.itemB ? `${nome} no botão "B".` : `${nome} ${item.id === 'fita' ? 'guardada' : 'guardado'}.`);
        if (equip.itemB) Som.menuEquipar();
        else Som.menuVoltar();
      } else if (apertou('a') && item.id === 'radio') {
        // sai do menu; a pergunta do rádio abre assim que ele terminar de fechar
        acao = 'radio';
        fechar();
        Som.menuSelecionar();
        Som.menuFechar(0.12);
      } else if (apertou('a') && item.id === 'terco') {
        nivel = 'terco';
        cursor.terco = 0;
        Som.menuSelecionar();
      }
    } else if (nivel === 'terco') {
      mover('terco', LISTA_TERCO.length);
      if (apertou('a') && LISTA_TERCO[cursor.terco] === 'sim') {
        // sai do menu; a oração abre assim que ele terminar de fechar
        acao = 'rezar';
        fechar();
        Som.menuSelecionar();
        Som.menuFechar(0.12);
      } else if (apertou('a') || apertou('b')) {
        // "Não" (ou "B") volta para a fileira de itens
        nivel = 'itens';
        Som.menuVoltar();
      }
    } else if (nivel === 'jato') {
      const jatos = AGENTES.agua.jatos;
      mover('jato', jatos.length);
      if (apertou('a')) {
        equip.agente = 'agua';
        equip.jato = jatos[cursor.jato];
        avisar(`Equipado: ${nomeEquipado(equip)}.`);
        Som.menuEquipar();
      } else if (apertou('b')) {
        nivel = 'itens';
        Som.menuVoltar();
      }
    }
  }

  function nomeEquipado(equip) {
    const agente = AGENTES[equip.agente];
    return agente.jatos ? `${agente.nome} - jato ${JATOS[equip.jato].nome.toLowerCase()}` : agente.nome;
  }

  function descricaoAtual(equip) {
    if (nivel === 'terco') {
      return LISTA_TERCO[cursor.terco] === 'sim'
        ? ['TERÇO.', 'Sim: reza uma Ave Maria.']
        : ['TERÇO.', 'Não: guarda o terço.'];
    }
    if (nivel === 'jato') return AGENTES.agua.descricao;
    const item = itensDoMenu(equip)[cursor.itens];
    if (!item) return ['Você não tem nenhum item.'];
    if (item.id === 'terco') return ['TERÇO.', 'Aperte "A" para usar.'];
    if (item.id === 'radio') return ['RÁDIO.', 'Aperte "A" para solicitar apoio operacional de um serviço de emergência.'];
    if (ITENS_DO_B.includes(item.id)) {
      const estadoB = equip.itemB === item.id ? 'Equipado no botão "B".' : 'Aperte "A" para equipar.';
      if (item.id === 'machado' && equip.machadoMagico) {
        return ['MACHADO MÁGICO.', 'Um machado lendário, imune à eletricidade.', estadoB];
      }
      return [`${item.nome.toUpperCase()}.`, estadoB];
    }
    if (item.agente === 'agua') {
      const uso = equip.agente === 'agua' ? `Em uso: jato ${JATOS[equip.jato].nome.toLowerCase()}.` : 'Aperte "A" para escolher o jato.';
      return ['EXTINTOR DE ÁGUA (A).', 'Papel, madeira, tecidos e plásticos.', uso];
    }
    const uso = equip.agente === 'po' ? 'Em uso.' : 'Aperte "A" para equipar.';
    return ['EXTINTOR DE PÓ QUÍMICO (BC).', 'Líquidos inflamáveis e equipamentos elétricos.', uso];
  }

  // ---------- desenho ----------

  function desenharSeta(ctx, x, y) {
    const balanca = Math.floor(t * 4) % 2;
    ctx.drawImage(SETA, x + balanca, y);
  }

  function divisoria(ctx, x, y, w) {
    rect(ctx, x, y, w, 1, '#101848');
    rect(ctx, x, y + 1, w, 1, '#6078d0');
  }

  function moldura(ctx, x, y, w, h, cor) {
    rect(ctx, x - 1, y - 1, w + 2, 1, cor);
    rect(ctx, x - 1, y + h, w + 2, 1, cor);
    rect(ctx, x - 1, y, 1, h, cor);
    rect(ctx, x + w, y, 1, h, cor);
  }

  function desenharParagrafos(ctx, paragrafos, x, y, w, cor) {
    let cy = y;
    paragrafos.forEach((p) => {
      FONTE.quebrar(p, w).forEach((linha) => {
        FONTE.escrever(ctx, linha, x, cy, cor);
        cy += FONTE.ALTURA_LINHA;
      });
      cy += 2;
    });
    return cy;
  }

  function desenharGrade(ctx, equip) {
    const itens = itensDoMenu(equip);
    for (let i = 0; i < GRADE.colunas * GRADE.linhas; i++) {
      const x = GRADE.x + (i % GRADE.colunas) * (GRADE.w + GRADE.espaco);
      const y = GRADE.y + Math.floor(i / GRADE.colunas) * (GRADE.h + GRADE.espaco);
      rect(ctx, x, y, GRADE.w, GRADE.h, COR.fundoSlot);
      const item = itens[i];
      let cor = COR.bordaSlot;
      if (item && i === cursor.itens) {
        // piscando enquanto escolhe; fixo quando o submenu está aberto
        cor = nivel !== 'itens' || Math.floor(t * 3) % 2 ? COR.destaque : COR.texto;
      }
      moldura(ctx, x, y, GRADE.w, GRADE.h, cor);
      if (!item) continue;
      const icone = iconeDoItem(item, equip);
      if (icone) ctx.drawImage(icone, x + Math.floor((GRADE.w - icone.width) / 2), y + Math.floor((GRADE.h - icone.height) / 2));
      // item preso no botão B ganha o botãozinho no canto; o extintor equipado, o visto
      if (item.id === equip.itemB) ctx.drawImage(BOTAO_B_SPRITE.solto, x + GRADE.w - 5, y + GRADE.h - 5);
      if (item.agente && item.agente === equip.agente) ctx.drawImage(VISTO, x + GRADE.w - 6, y + GRADE.h - 5);
    }
  }

  function desenharEsquerda(ctx, equip) {
    ctx.drawImage(janelaSnes(ESQ.w, ESQ.h), ESQ.x, ESQ.y);

    // guia dos botões, em cima
    let y = ESQ.y + 3;
    FONTE.quebrar(GUIA_MENU, ESQ.w - 16).forEach((linha) => {
      FONTE.escrever(ctx, linha, ESQ.x + 8, y, COR.texto, { destaque: COR.destaque });
      y += FONTE.ALTURA_LINHA;
    });
    divisoria(ctx, ESQ.x + 6, 29, ESQ.w - 12);

    desenharGrade(ctx, equip);
    divisoria(ctx, ESQ.x + 6, 66, ESQ.w - 12);

    // a carteira funcional (patente, nome, tipo sanguíneo e foto)
    Carteira.desenhar(ctx, CARTEIRA.x, CARTEIRA.y, Carteira.dadosDe(equip));
    divisoria(ctx, ESQ.x + 6, 113, ESQ.w - 12);

    // descrição (ou confirmação da escolha). Na fase 10, com o mapa do esgoto em mãos, o mapa
    // toma o lugar da descrição (quem decide é a sala, com "mapaNoMenu")
    const sala = MAPAS[Fase.nomeDoMapa()];
    if (aviso <= 0 && sala && sala.mapaNoMenu && sala.mapaNoMenu(ctx, DESCRICAO.x, DESCRICAO.y, DESCRICAO.w, t)) return;
    if (aviso > 0) {
      desenharParagrafos(ctx, avisoTexto, DESCRICAO.x, DESCRICAO.y, DESCRICAO.w, COR.destaque);
    } else {
      desenharParagrafos(ctx, descricaoAtual(equip), DESCRICAO.x, DESCRICAO.y, DESCRICAO.w, COR.texto);
    }
  }

  // a janela da direita fica toda em maiúsculas
  function escreverCaixaAlta(ctx, texto, y, cor) {
    let cy = y;
    FONTE.quebrar(texto.toUpperCase(), DIR.w - 12).forEach((linha) => {
      FONTE.escrever(ctx, linha, DIR.x + 6, cy, cor);
      cy += FONTE.ALTURA_LINHA;
    });
    return cy;
  }

  function desenharOpcoes(ctx, lista, nomes, y, ativo, idxCursor, equipado) {
    lista.forEach((id, i) => {
      const oy = y + i * ESPACO_OPCAO;
      const selecionado = i === idxCursor;
      const cor = !ativo ? COR.apagado : selecionado ? COR.destaque : COR.texto;
      if (ativo && selecionado) desenharSeta(ctx, DIR.x + 4, oy + 2);
      FONTE.escrever(ctx, nomes[id].toUpperCase(), DIR.x + 11, oy, cor);
      if (id === equipado) ctx.drawImage(VISTO, DIR.x + DIR.w - 11, oy + 3);
    });
    return y + lista.length * ESPACO_OPCAO;
  }

  // terço em tamanho grande, com um brilho que pisca de vez em quando na cruz
  function desenharTercoGrande(ctx, x, y) {
    ctx.drawImage(SPRITES_TERCO.grande, x, y);
    const fase = t % 2.2;
    if (fase > 0.45) return;
    const tamanho = fase < 0.15 || fase > 0.3 ? 1 : 2;
    const bx = x + 14;
    const by = y + 51;
    rect(ctx, bx - tamanho, by, tamanho * 2 + 1, 1, '#ffffff');
    rect(ctx, bx, by - tamanho, 1, tamanho * 2 + 1, '#ffffff');
  }

  function desenharTerco(ctx) {
    const tx = DIR.x + 5;
    const tw = DIR.w - 10;
    ctx.drawImage(janelaSnes(tw, 16), tx, DIR.y + 5);
    FONTE.escrever(ctx, 'TERÇO', tx + Math.floor((tw - FONTE.medir('TERÇO')) / 2), DIR.y + 7, COR.destaque);

    const img = SPRITES_TERCO.grande;
    desenharTercoGrande(ctx, DIR.x + Math.floor((DIR.w - img.width) / 2), DIR.y + 25);

    const y = escreverCaixaAlta(ctx, 'Rezar?', DIR.y + 94, COR.texto);
    desenharOpcoes(ctx, LISTA_TERCO, { sim: 'Sim', nao: 'Não' }, y + 3, true, cursor.terco, null);
  }

  // o submenu do extintor de água: o título, o ícone grande e a escolha do jato
  function desenharJatos(ctx, equip) {
    const tx = DIR.x + 5;
    const tw = DIR.w - 10;
    ctx.drawImage(janelaSnes(tw, 26), tx, DIR.y + 5);
    ['EXTINTOR', 'DE ÁGUA'].forEach((linha, i) => {
      FONTE.escrever(ctx, linha, tx + Math.floor((tw - FONTE.medir(linha)) / 2), DIR.y + 5 + i * 10, COR.destaque);
    });

    const icone = ICONES_EXTINTOR.agua;
    const ix = DIR.x + Math.floor((DIR.w - icone.width * 2) / 2);
    ctx.drawImage(icone, ix, DIR.y + 38, icone.width * 2, icone.height * 2);

    const y = escreverCaixaAlta(ctx, 'Escolha um jato:', DIR.y + 86, COR.texto);
    const jatos = AGENTES.agua.jatos;
    const nomesJatos = Object.fromEntries(jatos.map((j) => [j, JATOS[j].nome]));
    const jatoEquipado = equip.agente === 'agua' ? equip.jato : null;
    desenharOpcoes(ctx, jatos, nomesJatos, y + 3, true, cursor.jato, jatoEquipado);
  }

  function desenharDireita(ctx, equip) {
    ctx.drawImage(janelaSnes(DIR.w, DIR.h), DIR.x, DIR.y);
    if (nivel === 'terco') desenharTerco(ctx);
    if (nivel === 'jato') desenharJatos(ctx, equip);
  }

  function desenhar(ctx, equip) {
    const p = progresso();
    ctx.save();
    ctx.globalAlpha = p;
    rect(ctx, 0, 0, WORLD_W, WORLD_H, PAL.contorno);
    // leve deslize: as janelas entram/saem um pouco de cima enquanto esmaecem
    ctx.translate(0, -Math.round((1 - p) * 6));
    desenharEsquerda(ctx, equip);
    desenharDireita(ctx, equip);
    ctx.restore();
  }

  return {
    aberto: () => estado !== 'fechado',
    // devolve (uma vez só) a ação pedida no menu (rezar ou rádio), só depois que ele fechou
    tomarAcao() {
      if (!acao || estado !== 'fechado') return null;
      const a = acao;
      acao = null;
      return a;
    },
    avisar,
    abrir,
    atualizar,
    desenhar,
  };
}());
