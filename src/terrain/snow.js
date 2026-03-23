const palette = require('../palette');
const {
  TILE_W, TILE_H, makeCanvas, drawIsoDiamond,
  addDiamondDetails, addNoise, seededRandom,
} = require('../utils');

function generateSnow(variant = 0) {
  const canvas = makeCanvas(TILE_W, TILE_H + 8);
  const ctx = canvas.getContext('2d');
  const cx = TILE_W / 2;
  const cy = TILE_H / 2 + 4;

  // Base snow diamond
  drawIsoDiamond(ctx, cx, cy, TILE_W - 2, TILE_H - 2, palette.snow.base);

  const rand = seededRandom(variant * 1000 + 47);

  // Shadow/depth variation in snow
  for (let i = 0; i < 8; i++) {
    let u = rand(), v = rand();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const px = cx + (u - v) * (TILE_W / 2 - 6);
    const py = cy + (u + v - 1) * (TILE_H / 2 - 3);
    const relX = Math.abs(px - cx) / (TILE_W / 2);
    const relY = Math.abs(py - cy) / (TILE_H / 2);
    if (relX + relY > 0.85) continue;

    const colors = [palette.snow.shadow, palette.snow.ice, palette.snow.light];
    ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
    ctx.globalAlpha = 0.2 + rand() * 0.15;
    ctx.beginPath();
    ctx.ellipse(px, py, 5 + rand() * 10, 2 + rand() * 5, rand(), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Blue-ish shadow along bottom edge
  ctx.fillStyle = palette.snow.shadow;
  ctx.globalAlpha = 0.15;
  ctx.beginPath();
  ctx.moveTo(cx - TILE_W / 4, cy + 2);
  ctx.lineTo(cx, cy + TILE_H / 2 - 3);
  ctx.lineTo(cx + TILE_W / 4, cy + 2);
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;

  // Sparkle dots (bright white points)
  for (let i = 0; i < 8; i++) {
    let u = rand(), v = rand();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const px = cx + (u - v) * (TILE_W / 2 - 8);
    const py = cy + (u + v - 1) * (TILE_H / 2 - 4);
    const relX = Math.abs(px - cx) / (TILE_W / 2);
    const relY = Math.abs(py - cy) / (TILE_H / 2);
    if (relX + relY > 0.8) continue;

    ctx.fillStyle = palette.snow.sparkle;
    ctx.globalAlpha = 0.5 + rand() * 0.5;
    ctx.fillRect(Math.floor(px), Math.floor(py), 1, 1);
  }
  ctx.globalAlpha = 1;

  // Rocks poking through
  if (variant > 0) {
    addDiamondDetails(ctx, cx, cy, TILE_W - 16, TILE_H - 8,
      [palette.snow.rock, '#707880'], 3, variant * 100 + 66);
  }

  addNoise(ctx, 0, 0, TILE_W, TILE_H + 8, 4, variant * 100 + 1);

  return canvas;
}

module.exports = { generateSnow };
