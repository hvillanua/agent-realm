const palette = require('../palette');
const {
  TILE_W, TILE_H, makeCanvas, drawIsoDiamond,
  seededRandom, addNoise,
} = require('../utils');

function generateWater(variant = 0) {
  const canvas = makeCanvas(TILE_W, TILE_H + 8);
  const ctx = canvas.getContext('2d');
  const cx = TILE_W / 2;
  const cy = TILE_H / 2 + 4;

  // Deep water base
  drawIsoDiamond(ctx, cx, cy, TILE_W - 2, TILE_H - 2, palette.water.deep);

  // Mid-tone water layer
  drawIsoDiamond(ctx, cx, cy, TILE_W - 4, TILE_H - 3, palette.water.base);

  // Wave patterns - lighter streaks across the diamond
  const rand = seededRandom(variant * 1000 + 13);
  ctx.strokeStyle = palette.water.light;
  ctx.lineWidth = 1;

  for (let i = 0; i < 8; i++) {
    const yOff = (cy - TILE_H / 2 + 6) + (i / 8) * (TILE_H - 12);
    const xRange = (1 - Math.abs((yOff - cy) / (TILE_H / 2))) * (TILE_W / 2 - 4);
    if (xRange < 4) continue;

    ctx.globalAlpha = 0.3 + rand() * 0.3;
    ctx.beginPath();
    const startX = cx - xRange + rand() * xRange * 0.3;
    ctx.moveTo(startX, yOff);
    for (let j = 0; j < 4; j++) {
      const wx = startX + (j + 1) * (xRange * 2 / 5);
      const wy = yOff + (rand() - 0.5) * 3;
      ctx.lineTo(wx, wy);
    }
    ctx.stroke();
  }

  // Reflection highlights
  ctx.globalAlpha = 1;
  for (let i = 0; i < 6; i++) {
    let u = rand(), v = rand();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const px = cx + (u - v) * (TILE_W / 2 - 8);
    const py = cy + (u + v - 1) * (TILE_H / 2 - 4);
    const relX = Math.abs(px - cx) / (TILE_W / 2);
    const relY = Math.abs(py - cy) / (TILE_H / 2);
    if (relX + relY > 0.8) continue;

    ctx.fillStyle = palette.water.highlight;
    ctx.globalAlpha = 0.2 + rand() * 0.2;
    ctx.fillRect(Math.floor(px), Math.floor(py), 2 + Math.floor(rand() * 4), 1);
  }

  // Foam/white caps (sparse)
  ctx.globalAlpha = 1;
  for (let i = 0; i < 3; i++) {
    let u = rand(), v = rand();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const px = cx + (u - v) * (TILE_W / 2 - 10);
    const py = cy + (u + v - 1) * (TILE_H / 2 - 5);
    const relX = Math.abs(px - cx) / (TILE_W / 2);
    const relY = Math.abs(py - cy) / (TILE_H / 2);
    if (relX + relY > 0.75) continue;

    ctx.fillStyle = palette.water.foam;
    ctx.globalAlpha = 0.15;
    ctx.fillRect(Math.floor(px), Math.floor(py), 3, 1);
  }

  ctx.globalAlpha = 1;
  addNoise(ctx, 0, 0, TILE_W, TILE_H + 8, 6, variant * 100 + 1);

  return canvas;
}

module.exports = { generateWater };
