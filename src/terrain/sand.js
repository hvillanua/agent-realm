const palette = require('../palette');
const {
  TILE_W, TILE_H, makeCanvas, drawIsoDiamond,
  addDiamondDetails, addNoise, seededRandom,
} = require('../utils');

function generateSand(variant = 0) {
  const canvas = makeCanvas(TILE_W, TILE_H + 8);
  const ctx = canvas.getContext('2d');
  const cx = TILE_W / 2;
  const cy = TILE_H / 2 + 4;

  // Base sand diamond
  drawIsoDiamond(ctx, cx, cy, TILE_W - 2, TILE_H - 2, palette.sand.base);

  // Subtle dune ripple lines
  const rand = seededRandom(variant * 1000 + 43);
  ctx.strokeStyle = palette.sand.dark;
  ctx.lineWidth = 1;

  for (let i = 0; i < 6; i++) {
    const yOff = cy - TILE_H / 2 + 8 + (i / 6) * (TILE_H - 16);
    const xRange = (1 - Math.abs((yOff - cy) / (TILE_H / 2))) * (TILE_W / 2 - 6);
    if (xRange < 6) continue;

    ctx.globalAlpha = 0.15 + rand() * 0.1;
    ctx.beginPath();
    const startX = cx - xRange * 0.8;
    ctx.moveTo(startX, yOff);
    for (let j = 1; j <= 5; j++) {
      const wx = startX + j * (xRange * 1.6 / 5);
      const wy = yOff + Math.sin(j * 1.2 + variant) * 1.5;
      ctx.lineTo(wx, wy);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Light patches (wind-swept highlights)
  for (let i = 0; i < 5; i++) {
    let u = rand(), v = rand();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const px = cx + (u - v) * (TILE_W / 2 - 8);
    const py = cy + (u + v - 1) * (TILE_H / 2 - 4);
    const relX = Math.abs(px - cx) / (TILE_W / 2);
    const relY = Math.abs(py - cy) / (TILE_H / 2);
    if (relX + relY > 0.8) continue;

    ctx.fillStyle = palette.sand.highlight;
    ctx.globalAlpha = 0.2;
    ctx.beginPath();
    ctx.ellipse(px, py, 5 + rand() * 8, 2 + rand() * 3, 0.3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Small shells and pebbles
  addDiamondDetails(ctx, cx, cy, TILE_W - 12, TILE_H - 6,
    [palette.sand.shell, '#d0c8b0', palette.sand.shadow], 5, variant * 100 + 55);

  addNoise(ctx, 0, 0, TILE_W, TILE_H + 8, 6, variant * 100 + 1);

  return canvas;
}

module.exports = { generateSand };
