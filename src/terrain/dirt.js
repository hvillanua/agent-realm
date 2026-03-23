const palette = require('../palette');
const {
  TILE_W, TILE_H, makeCanvas, drawIsoDiamond,
  addDiamondDetails, addNoise, seededRandom,
} = require('../utils');

function generateDirt(variant = 0) {
  const canvas = makeCanvas(TILE_W, TILE_H + 8);
  const ctx = canvas.getContext('2d');
  const cx = TILE_W / 2;
  const cy = TILE_H / 2 + 4;

  // Base dirt diamond
  drawIsoDiamond(ctx, cx, cy, TILE_W - 2, TILE_H - 2, palette.dirt.base);

  // Color variation patches
  const rand = seededRandom(variant * 1000 + 21);
  for (let i = 0; i < 8; i++) {
    let u = rand(), v = rand();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const px = cx + (u - v) * (TILE_W / 2 - 6);
    const py = cy + (u + v - 1) * (TILE_H / 2 - 3);
    const relX = Math.abs(px - cx) / (TILE_W / 2);
    const relY = Math.abs(py - cy) / (TILE_H / 2);
    if (relX + relY > 0.85) continue;

    const colors = [palette.dirt.dark, palette.dirt.light, palette.dirt.highlight];
    ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
    ctx.globalAlpha = 0.35 + rand() * 0.3;
    ctx.beginPath();
    ctx.ellipse(px, py, 4 + rand() * 8, 2 + rand() * 4, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Wheel tracks (subtle ruts)
  if (variant === 0) {
    ctx.strokeStyle = palette.dirt.shadow;
    ctx.lineWidth = 1;
    ctx.globalAlpha = 0.3;
    // Two parallel tracks diagonally
    for (let t = 0; t < 2; t++) {
      const offset = t * 8 - 4;
      ctx.beginPath();
      ctx.moveTo(cx - 30 + offset, cy + 15);
      ctx.lineTo(cx + 30 + offset, cy - 15);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }

  // Pebbles and small rocks
  addDiamondDetails(ctx, cx, cy, TILE_W - 8, TILE_H - 4,
    [palette.dirt.pebble, '#7a7060', '#6a6050'], 12, variant * 100 + 33);

  // Darker dirt spots
  addDiamondDetails(ctx, cx, cy, TILE_W - 6, TILE_H - 3,
    [palette.dirt.shadow, palette.dirt.dark], 8, variant * 100 + 77);

  addNoise(ctx, 0, 0, TILE_W, TILE_H + 8, 10, variant * 100 + 1);

  return canvas;
}

module.exports = { generateDirt };
