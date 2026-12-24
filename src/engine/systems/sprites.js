// Utilidades de pixel art: sprites a partir de texto, espelhamento e primitivas

function makeCanvas(w, h, paint) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  paint(ctx);
  return c;
}

// Cada string é uma linha; cada caractere é uma cor da paleta ('.' = transparente)
function makeSprite(rows, palette) {
  return makeCanvas(rows[0].length, rows.length, (ctx) => {
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const color = palette[row[x]];
        if (!color) continue;
        ctx.fillStyle = color;
        ctx.fillRect(x, y, 1, 1);
      }
    });
  });
}

function flipSprite(src) {
  return makeCanvas(src.width, src.height, (ctx) => {
    ctx.translate(src.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(src, 0, 0);
  });
}

function px(ctx, x, y, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, 1, 1);
}

function rect(ctx, x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}

function fillEllipse(ctx, cx, cy, rx, ry, color) {
  ctx.fillStyle = color;
  const ryy = Math.max(1, ry);
  for (let y = -ryy; y <= ryy; y++) {
    const half = Math.floor(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ryy * ryy))) + 0.5);
    ctx.fillRect(cx - half, cy + y, half * 2 + 1, 1);
  }
}
