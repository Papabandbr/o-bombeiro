// Abertura: antes da tela inicial, o logo da Papa Band BR sobre fundo todo preto.
// 0s: o logo aparece (o relógio só começa quando a imagem termina de carregar);
// 2s: surge "APRESENTA" em letras brancas; a partir de 3s, A, B ou START pulam para a
// tela inicial. Sem pular, a tela escurece sozinha e terminou() passa a valer true.

const Abertura = (function () {
  const ARQUIVO = '../assets/sprites/logos/papa-band-br.png';
  const T_APRESENTA = 2;
  const T_PULAR = 3;
  const T_SAIR = 5.5; // sem pular, começa a escurecer aqui
  const DURACAO_FADE = 0.5;
  const LARGURA_MAX = (WORLD_W - 24) / 2; // o logo ocupa cerca de metade da largura da tela
  const ALTURA_MAX = WORLD_H * 0.275;
  const ESCALA_TEXTO = 1;

  let imagem = null; // o logo recortado e reduzido, pronto para desenhar
  let erroImagem = false;
  let tempo = 0;
  let saindo = -1; // >= 0: tempo desde o início do escurecer
  let acabou = false;
  let textoApresenta = null;

  // onde o logo está dentro do PNG: aberto direto do disco (file://), o navegador não deixa ler
  // os pixels da imagem, e o corte usa estas medidas
  const CORTE_LOGO = { x0: 0, y0: 113, x1: 493, y1: 311 };

  function pixelsDe(g, w, h) {
    try {
      return g.getImageData(0, 0, w, h).data;
    } catch (e) {
      return null;
    }
  }

  // corta as bordas pretas do PNG e reduz com suavização (o logo é de traço liso, e
  // o vizinho mais próximo deixaria as letras serrilhadas na tela de 256x192)
  function prepararLogo(img) {
    const c = document.createElement('canvas');
    c.width = img.naturalWidth;
    c.height = img.naturalHeight;
    const g = c.getContext('2d');
    g.drawImage(img, 0, 0);
    const data = pixelsDe(g, c.width, c.height);
    let x0 = c.width, y0 = c.height, x1 = -1, y1 = -1;
    if (!data) ({ x0, y0, x1, y1 } = CORTE_LOGO);
    for (let y = 0; data && y < c.height; y++) {
      for (let x = 0; x < c.width; x++) {
        const i = (y * c.width + x) * 4;
        if (data[i] + data[i + 1] + data[i + 2] > 48) {
          if (x < x0) x0 = x;
          if (x > x1) x1 = x;
          if (y < y0) y0 = y;
          if (y > y1) y1 = y;
        }
      }
    }
    if (x1 < 0) { x0 = 0; y0 = 0; x1 = c.width - 1; y1 = c.height - 1; }
    const w = x1 - x0 + 1;
    const h = y1 - y0 + 1;
    const escala = Math.min(1, LARGURA_MAX / w, ALTURA_MAX / h);
    const saida = document.createElement('canvas');
    saida.width = Math.round(w * escala);
    saida.height = Math.round(h * escala);
    const s = saida.getContext('2d');
    s.imageSmoothingEnabled = true;
    s.imageSmoothingQuality = 'high';
    s.drawImage(c, x0, y0, w, h, 0, 0, saida.width, saida.height);
    return saida;
  }

  // "APRESENTA" na fonte do jogo, ampliada em pixels inteiros
  function prepararTexto() {
    const texto = 'APRESENTA';
    const c = document.createElement('canvas');
    c.width = FONTE.medir(texto) + 2;
    c.height = FONTE.ALTURA_LINHA;
    FONTE.escrever(c.getContext('2d'), texto, 0, 0, '#f8f8f8', { sombra: null });
    return c;
  }

  function iniciar() {
    tempo = 0;
    saindo = -1;
    acabou = false;
    textoApresenta = prepararTexto();
    if (imagem) return;
    const img = new Image();
    img.onload = () => { imagem = prepararLogo(img); };
    img.onerror = () => { erroImagem = true; };
    img.src = ARQUIVO;
  }

  function atualizar(dt) {
    if (acabou) return;
    // o relógio só anda com o logo na tela (se a imagem falhar, a abertura segue sem ela)
    if (!imagem && !erroImagem) return;
    tempo += dt;
    if (saindo >= 0) {
      saindo += dt;
      if (saindo >= DURACAO_FADE) acabou = true;
      return;
    }
    const pulou = tempo >= T_PULAR && (apertou('a') || apertou('b') || apertou('start'));
    if (pulou || tempo >= T_SAIR) saindo = 0;
  }

  function desenhar(ctx) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    if (!imagem && !erroImagem) return;

    const altTexto = textoApresenta.height * ESCALA_TEXTO;
    const altLogo = imagem ? imagem.height : 0;
    const vao = 8;
    const altTotal = altLogo + vao + altTexto;
    const topo = Math.round((WORLD_H - altTotal) / 2);

    if (imagem) {
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(imagem, Math.round((WORLD_W - imagem.width) / 2), topo);
    }
    if (tempo >= T_APRESENTA) {
      const w = textoApresenta.width * ESCALA_TEXTO;
      ctx.drawImage(textoApresenta, Math.round((WORLD_W - w) / 2), topo + altLogo + vao, w, altTexto);
    }

    // escurece em degraus, como a transição das outras telas
    if (saindo >= 0) {
      ctx.globalAlpha = Math.min(1, Math.ceil((saindo / DURACAO_FADE) * 5) / 5);
      ctx.fillStyle = '#000000';
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.globalAlpha = 1;
    }
  }

  return { iniciar, atualizar, desenhar, terminou: () => acabou };
})();
