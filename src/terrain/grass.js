const palette = require('../palette');
const {
  TILE_W, TILE_H, makeCanvas, drawIsoDiamond,
  addDiamondDetails, addNoise, seededRandom,
} = require('../utils');

function generateGrass(variant = 0) {
  const canvas = makeCanvas(TILE_W, TILE_H + 8);
  const ctx = canvas.getContext('2d');
  const cx = TILE_W / 2;
  const cy = TILE_H / 2 + 4;

  // Base grass diamond
  drawIsoDiamond(ctx, cx, cy, TILE_W - 2, TILE_H - 2, palette.grass.base);

  // Add color variation patches
  const rand = seededRandom(variant * 1000 + 7);
  for (let i = 0; i < 12; i++) {
    let u = rand(), v = rand();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const px = cx + (u - v) * (TILE_W / 2 - 6);
    const py = cy + (u + v - 1) * (TILE_H / 2 - 3);
    const relX = Math.abs(px - cx) / (TILE_W / 2);
    const relY = Math.abs(py - cy) / (TILE_H / 2);
    if (relX + relY > 0.85) continue;

    const colors = [palette.grass.dark, palette.grass.light, palette.grass.highlight];
    ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
    const sw = 4 + rand() * 10;
    const sh = 2 + rand() * 5;
    ctx.globalAlpha = 0.4 + rand() * 0.3;
    ctx.beginPath();
    ctx.ellipse(px, py, sw, sh, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }

  // Small flowers
  const flowerColors = [palette.grass.flower1, palette.grass.flower2, palette.grass.flower3];
  addDiamondDetails(ctx, cx, cy, TILE_W - 10, TILE_H - 6,
    flowerColors, 8 + variant * 3, variant * 100 + 42);

  // Grass tufts / dark accents at edges
  addDiamondDetails(ctx, cx, cy, TILE_W - 4, TILE_H - 2,
    [palette.grass.shadow, palette.grass.dark], 15, variant * 100 + 99);

  // Small pebbles
  addDiamondDetails(ctx, cx, cy, TILE_W - 8, TILE_H - 4,
    ['#8a8a7a', '#7a7a6a'], 3, variant * 100 + 55);

  // Texture noise
  addNoise(ctx, 0, 0, TILE_W, TILE_H + 8, 8, variant * 100 + 1);

  return canvas;
}

module.exports = { generateGrass };
