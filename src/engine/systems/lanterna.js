// Efeito lanterna: nas salas marcadas com "escuro: true" no mapa, tudo fica 100% preto,
// menos o facho da lanterna do capacete, que alcança uns 4 passos à frente do herói, e
// uma rodinha de claridade em volta dele. Dentro do facho o ambiente aparece como ele é
// (inclusive com a penumbra da sala). A lanterna acende sozinha: basta o mapa ser escuro.
//
// Para usar em outra sala: ponha "escuro: true" nos dados do mapa. A cena (fase.js) cuida
// do resto: chama Lanterna.atualizar a cada quadro e Lanterna.desenhar por cima do cenário.

const Lanterna = (function () {
  const ALCANCE = TILE * 4; // até onde o facho chega, a partir do herói
  const LARGURA = 8; // meia largura do facho junto do herói
  const ABERTURA = 0.4; // quanto o facho abre a cada pixel de distância
  const HALO = 17; // raio da claridade em volta do herói
  const HALO_SEM_LANTERNA = 12; // sem capacete (recruta) só sobra uma rodinha menor
  const BORDA = 7; // largura da passagem do claro para o escuro, nos lados do facho
  const BORDA_PONTA = 16; // o facho vai morrendo devagar na ponta
  const GIRO = 16; // velocidade (rad/s) com que o facho acompanha a virada do herói
  const NIVEIS = 4; // degraus de escuridão, pontilhados entre si (à moda retrô)
  const BAYER = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]];
  const ANGULOS = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };

  let ang = ANGULOS.up;
  let tela = null; // a máscara de escuridão, do tamanho da tela
  let pixels = null;

  // vira o facho de uma vez (ao entrar numa sala, por exemplo)
  function apontar(dir) {
    ang = ANGULOS[dir];
  }

  // o facho acompanha a direção do herói girando rápido, pelo caminho mais curto
  function atualizar(dt, dir) {
    let falta = ANGULOS[dir] - ang;
    while (falta > Math.PI) falta -= Math.PI * 2;
    while (falta < -Math.PI) falta += Math.PI * 2;
    const passo = GIRO * dt;
    ang += Math.abs(falta) <= passo ? falta : Math.sign(falta) * passo;
  }

  // claridade (0 a 1) de um ponto, a (vx, vy) do herói; (dx, dy) é para onde o facho aponta
  function claridade(vx, vy, dx, dy, acesa) {
    const dist = Math.hypot(vx, vy);
    const halo = clamp(((acesa ? HALO : HALO_SEM_LANTERNA) - dist) / BORDA, 0, 1);
    if (!acesa) return halo;
    const frente = vx * dx + vy * dy;
    if (frente <= 0 || dist >= ALCANCE) return halo;
    const lado = Math.abs(vx * dy - vy * dx);
    const facho = clamp((LARGURA + frente * ABERTURA - lado) / BORDA, 0, 1)
      * clamp((ALCANCE - dist) / BORDA_PONTA, 0, 1);
    return Math.max(halo, facho);
  }

  // Cobre a tela de preto, deixando à mostra o que a lanterna ilumina.
  // origem: o meio do corpo do herói, na tela; acesa: false para quem está sem capacete;
  // luzes: claridades fixas da sala (ex.: a porta da rua), cada uma { x, y, rx, ry, forca },
  // uma mancha oval que vai de "forca" (0 a 1) no meio até nada na beirada
  function desenhar(ctx, origem, acesa = true, luzes = []) {
    if (!tela) {
      tela = makeCanvas(WORLD_W, WORLD_H, () => {});
      pixels = tela.getContext('2d').createImageData(WORLD_W, WORLD_H);
    }
    const dx = Math.cos(ang);
    const dy = Math.sin(ang);
    const dados = pixels.data;
    const alcance = ALCANCE + 1;
    let i = 3;
    for (let y = 0; y < WORLD_H; y++) {
      const vy = y + 0.5 - origem.y;
      for (let x = 0; x < WORLD_W; x++, i += 4) {
        const vx = x + 0.5 - origem.x;
        // longe do herói a lanterna não chega: nem precisa fazer a conta
        const longe = vx > alcance || vx < -alcance || vy > alcance || vy < -alcance;
        let luz = longe ? 0 : claridade(vx, vy, dx, dy, acesa);
        for (const l of luzes) {
          const d = ((x + 0.5 - l.x) / l.rx) ** 2 + ((y + 0.5 - l.y) / l.ry) ** 2;
          if (d < 1) luz = Math.max(luz, l.forca * (1 - Math.sqrt(d)));
        }
        const v = luz * NIVEIS;
        const degrau = Math.floor(v);
        const nivel = Math.min(NIVEIS, degrau + ((v - degrau) * 16 > BAYER[y & 3][x & 3] ? 1 : 0));
        dados[i] = 255 - Math.round((nivel / NIVEIS) * 255);
      }
    }
    tela.getContext('2d').putImageData(pixels, 0, 0);
    ctx.drawImage(tela, 0, 0);
  }

  return { apontar, atualizar, desenhar, ALCANCE };
}());
