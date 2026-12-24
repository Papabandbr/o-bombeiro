// Carteira funcional do herói: um cartão creme com a faixa vermelha do Corpo de Bombeiros,
// a patente, o tipo sanguíneo (com a gotinha de sangue), o nome e a "foto" (o rosto do
// herói com a roupa da patente, sobre o tapete vermelho e a parede da recepção).
// Aparece no menu (START) e no formulário de recrutamento. Dado ausente sai como "???".

const Carteira = (function () {
  const W = 154;
  const H = 38;
  const FOTO = { w: 22, h: 28 };

  const COR = {
    contorno: '#101018',
    papel: '#f4ecd4',
    papelSombra: '#d8ccac',
    faixa: '#c83028',
    faixaSombra: '#8c1c18',
    faixaBrilho: '#e85848',
    patente: '#b02818',
    texto: '#202038',
    rotulo: '#8a7a60',
  };

  const GOTA = makeSprite([
    '..K..',
    '.KRK.',
    '.KRK.',
    'KRRRK',
    'KRwRK',
    'KRRrK',
    '.KKK.',
  ], { K: '#101018', R: '#d82818', r: '#901010', w: '#f89888' });

  // fundo da foto: o tapete vermelho com losangos à esquerda, o friso dourado e a parede bege
  function pintarFundoFoto(ctx) {
    for (let y = 0; y < FOTO.h; y++) {
      for (let x = 0; x < 9; x++) {
        // losangos: as diagonais se cruzam a cada 8px, com um pontinho dourado no cruzamento
        const a = (x + y) % 8;
        const b = (x - y + 64) % 8;
        let cor = '#b02820';
        if (a === 0 || b === 0) cor = '#801818';
        if (a === 0 && b === 0) cor = '#d8a030';
        px(ctx, x, y, cor);
      }
    }
    rect(ctx, 9, 0, 1, FOTO.h, '#f8d030');
    rect(ctx, 10, 0, 1, FOTO.h, '#c89818');
    rect(ctx, 11, 0, FOTO.w - 11, FOTO.h, '#e0d0b0');
    for (let y = 0; y < FOTO.h; y++) {
      for (let x = 11; x < FOTO.w; x++) if (hash2(x * 7, y * 3) < 0.08) px(ctx, x, y, '#c8b490');
    }
    // rodameio da parede
    rect(ctx, 11, 7, FOTO.w - 11, 1, '#f0e4c8');
    rect(ctx, 11, 8, FOTO.w - 11, 1, '#b8a480');
  }

  // a "pessoa" da foto: cabeça e ombros, com a roupa de cada patente
  function linhasDaFoto(patente) {
    if (!patente || patente === 'recruta') {
      return { linhas: [...RECRUTA_CABECA_FRENTE, ...RECRUTA_CORPO_FRENTE.slice(0, 5)], paleta: RECRUTA_PALETA };
    }
    const paleta = FARDA_PALETAS[patente] || FARDA_PALETAS.sargento;
    return { linhas: [...FARDA_CABECA_FRENTE, ...FARDA_CORPO_FRENTE.slice(0, 5)], paleta };
  }

  const fotos = new Map();
  function foto(patente) {
    const chave = patente || 'recruta';
    if (fotos.has(chave)) return fotos.get(chave);
    const { linhas, paleta } = linhasDaFoto(patente);
    const pessoa = makeSprite(linhas, paleta);
    const c = makeCanvas(FOTO.w, FOTO.h, (ctx) => {
      pintarFundoFoto(ctx);
      ctx.drawImage(pessoa, Math.floor((FOTO.w - pessoa.width) / 2), FOTO.h - pessoa.height);
    });
    fotos.set(chave, c);
    return c;
  }

  const CARTAO = makeCanvas(W, H, (ctx) => {
    // papel com os cantos arredondados e uma sombrinha embaixo
    rect(ctx, 1, 0, W - 2, H, COR.contorno);
    rect(ctx, 0, 1, W, H - 2, COR.contorno);
    rect(ctx, 1, 1, W - 2, H - 2, COR.papel);
    rect(ctx, 2, H - 3, W - 4, 1, COR.papelSombra);
    rect(ctx, W - 3, 2, 1, H - 4, COR.papelSombra);
    // faixa vermelha do Corpo de Bombeiros, à esquerda da foto
    const fw = W - FOTO.w - 10;
    rect(ctx, 3, 3, fw, 9, COR.faixa);
    rect(ctx, 3, 3, fw, 1, COR.faixaBrilho);
    rect(ctx, 3, 11, fw, 1, COR.faixaSombra);
    // linha pontilhada embaixo do nome, como num documento
    for (let x = 5; x < fw; x += 2) px(ctx, x, 33, COR.papelSombra);
  });

  // dados: { patente, nome, sangue }
  function desenhar(ctx, x, y, dados) {
    const nome = dados.nome || '???';
    const sangue = dados.sangue || '???';
    const patente = (dados.patente || '???').toUpperCase();
    ctx.drawImage(CARTAO, x, y);
    FONTE.escrever(ctx, 'CORPO DE BOMBEIROS', x + 6, y + 1, '#f8f8f8', { sombra: COR.faixaSombra });
    // patente em "negrito" (escrita duas vezes, 1px de lado)
    FONTE.escrever(ctx, patente, x + 6, y + 12, COR.patente, { sombra: null });
    FONTE.escrever(ctx, patente, x + 7, y + 12, COR.patente, { sombra: null });
    ctx.drawImage(GOTA, x + 86, y + 14);
    FONTE.escrever(ctx, sangue, x + 93, y + 12, COR.texto, { sombra: null });
    FONTE.escrever(ctx, 'NOME', x + 6, y + 23, COR.rotulo, { sombra: null });
    FONTE.escrever(ctx, nome, x + 30, y + 23, COR.texto, { sombra: null });
    // a foto, com moldura escura
    const fx = x + W - FOTO.w - 5;
    const fy = y + 5;
    rect(ctx, fx - 1, fy - 1, FOTO.w + 2, FOTO.h + 2, COR.contorno);
    ctx.drawImage(foto(dados.patente), fx, fy);
  }

  // os dados da carteira a partir do equipamento (a ficha) e da patente atual
  function dadosDe(equip) {
    return { patente: Missoes.patente(), nome: equip.nome, sangue: equip.sangue };
  }

  return { W, H, desenhar, dadosDe };
}());
