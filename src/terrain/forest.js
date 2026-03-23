const palette = require('../palette');
const {
  TILE_W, TILE_H, makeCanvas, drawIsoDiamond,
  addDiamondDetails, addNoise, seededRandom,
  drawPineTree, drawOakTree,
} = require('../utils');

function generateForest(variant = 0) {
  const W = TILE_W + 32;
  const H = TILE_H + 80; // Extra height for trees
  const canvas = makeCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const cx = W / 2;
  const tileTop = H - TILE_H / 2 - 8;

  // Ground - forest floor
  drawIsoDiamond(ctx, cx, tileTop, TILE_W - 2, TILE_H - 2, palette.grass.dark);

  // Darker undergrowth patches
  const rand = seededRandom(variant * 1000 + 37);
  for (let i = 0; i < 6; i++) {
    let u = rand(), v = rand();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const px = cx + (u - v) * (TILE_W / 2 - 6);
    const py = tileTop + (u + v - 1) * (TILE_H / 2 - 3);
    const relX = Math.abs(px - cx) / (TILE_W / 2);
    const relY = Math.abs(py - tileTop) / (TILE_H / 2);
    if (relX + relY > 0.85) continue;

    ctx.fillStyle = palette.grass.shadow;
    ctx.globalAlpha = 0.3;
    ctx.beginPath();
    ctx.ellipse(px, py, 4 + rand() * 6, 2 + rand() * 3, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Fallen leaves / forest floor detail
  addDiamondDetails(ctx, cx, tileTop, TILE_W - 8, TILE_H - 4,
    ['#5a4020', '#4a5020', '#6a5030'], 10, variant * 100 + 22);

  // Draw trees (2-3 per tile)
  const treeCount = 2 + (variant % 2);
  const treePositions = [];

  for (let i = 0; i < treeCount; i++) {
    let u = rand() * 0.6 + 0.2, v = rand() * 0.6 + 0.2;
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const tx = cx + (u - v) * (TILE_W / 2 - 12);
    const ty = tileTop + (u + v - 1) * (TILE_H / 2 - 6);
    treePositions.push({ x: tx, y: ty });
  }

  // Sort by y for depth ordering
  treePositions.sort((a, b) => a.y - b.y);

  for (const pos of treePositions) {
    // Shadow at base
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.ellipse(pos.x + 2, pos.y + 1, 6, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    if (rand() > 0.4) {
      drawPineTree(ctx, pos.x, pos.y, 1.2 + rand() * 0.4);
    } else {
      drawOakTree(ctx, pos.x, pos.y, 0.8 + rand() * 0.3);
    }
  }

  addNoise(ctx, 0, H - TILE_H - 10, TILE_W + 32, TILE_H + 10, 6, variant * 100 + 1);

  return canvas;
}

module.exports = { generateForest };
