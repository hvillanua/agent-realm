const palette = require('../palette');
const {
  TILE_W, TILE_H, makeCanvas, drawIsoDiamond,
  addDiamondDetails, addNoise, seededRandom,
} = require('../utils');

function generateStone(variant = 0) {
  const canvas = makeCanvas(TILE_W, TILE_H + 12);
  const ctx = canvas.getContext('2d');
  const cx = TILE_W / 2;
  const cy = TILE_H / 2 + 6;

  // Slightly raised stone - draw depth first
  const depth = 4;

  // Left depth face
  ctx.fillStyle = palette.stone.dark;
  ctx.beginPath();
  ctx.moveTo(cx - TILE_W / 2 + 1, cy);
  ctx.lineTo(cx, cy + TILE_H / 2 - 1);
  ctx.lineTo(cx, cy + TILE_H / 2 - 1 + depth);
  ctx.lineTo(cx - TILE_W / 2 + 1, cy + depth);
  ctx.closePath();
  ctx.fill();

  // Right depth face
  ctx.fillStyle = palette.stone.shadow;
  ctx.beginPath();
  ctx.moveTo(cx + TILE_W / 2 - 1, cy);
  ctx.lineTo(cx, cy + TILE_H / 2 - 1);
  ctx.lineTo(cx, cy + TILE_H / 2 - 1 + depth);
  ctx.lineTo(cx + TILE_W / 2 - 1, cy + depth);
  ctx.closePath();
  ctx.fill();

  // Top face
  drawIsoDiamond(ctx, cx, cy, TILE_W - 2, TILE_H - 2, palette.stone.base);

  // Large stone chunks with slight color variation
  const rand = seededRandom(variant * 1000 + 31);
  for (let i = 0; i < 6; i++) {
    let u = rand(), v = rand();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const px = cx + (u - v) * (TILE_W / 2 - 8);
    const py = cy + (u + v - 1) * (TILE_H / 2 - 4);
    const relX = Math.abs(px - cx) / (TILE_W / 2);
    const relY = Math.abs(py - cy) / (TILE_H / 2);
    if (relX + relY > 0.8) continue;

    ctx.fillStyle = rand() > 0.5 ? palette.stone.light : palette.stone.highlight;
    ctx.globalAlpha = 0.3 + rand() * 0.2;
    const sw = 6 + rand() * 12;
    const sh = 3 + rand() * 6;
    ctx.fillRect(Math.floor(px - sw / 2), Math.floor(py - sh / 2), sw, sh);
  }
  ctx.globalAlpha = 1;

  // Crack lines
  ctx.strokeStyle = palette.stone.crack;
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    let u = rand(), v = rand();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const px = cx + (u - v) * (TILE_W / 2 - 10);
    const py = cy + (u + v - 1) * (TILE_H / 2 - 5);
    const relX = Math.abs(px - cx) / (TILE_W / 2);
    const relY = Math.abs(py - cy) / (TILE_H / 2);
    if (relX + relY > 0.75) continue;

    ctx.globalAlpha = 0.4;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + (rand() - 0.5) * 12, py + (rand() - 0.5) * 6);
    if (rand() > 0.5) {
      ctx.lineTo(px + (rand() - 0.5) * 8, py + (rand() - 0.5) * 8);
    }
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // Moss patches
  addDiamondDetails(ctx, cx, cy, TILE_W - 12, TILE_H - 6,
    [palette.stone.moss, '#4a6a2a'], 5, variant * 100 + 44);

  addNoise(ctx, 0, 0, TILE_W, TILE_H + 12, 10, variant * 100 + 1);

  return canvas;
}

module.exports = { generateStone };
