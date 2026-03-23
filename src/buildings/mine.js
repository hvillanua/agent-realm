const palette = require('../palette');
const {
  makeCanvas, drawIsoBlock, addNoise, seededRandom,
} = require('../utils');

function generateMine() {
  const W = 144;
  const H = 128;
  const canvas = makeCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const cx = W / 2;

  // Shadow
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(cx + 4, H - 14, 50, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const baseY = H - 28;
  const rand = seededRandom(333);

  // === Rock face / cliff ===
  // Large rocky mass behind the mine entrance
  ctx.fillStyle = palette.stone.base;
  ctx.beginPath();
  ctx.moveTo(cx - 50, baseY + 10);
  ctx.lineTo(cx - 55, baseY - 30);
  ctx.lineTo(cx - 40, baseY - 55);
  ctx.lineTo(cx - 15, baseY - 65);
  ctx.lineTo(cx + 15, baseY - 60);
  ctx.lineTo(cx + 40, baseY - 45);
  ctx.lineTo(cx + 55, baseY - 25);
  ctx.lineTo(cx + 50, baseY + 10);
  ctx.closePath();
  ctx.fill();

  // Rock face shading (right side darker)
  ctx.fillStyle = palette.stone.dark;
  ctx.beginPath();
  ctx.moveTo(cx + 10, baseY - 60);
  ctx.lineTo(cx + 40, baseY - 45);
  ctx.lineTo(cx + 55, baseY - 25);
  ctx.lineTo(cx + 50, baseY + 10);
  ctx.lineTo(cx, baseY + 10);
  ctx.lineTo(cx, baseY - 55);
  ctx.closePath();
  ctx.fill();

  // Rock texture - cracks and variation
  ctx.save();
  ctx.globalAlpha = 0.3;
  for (let i = 0; i < 12; i++) {
    const rx = cx - 40 + rand() * 80;
    const ry = baseY - 55 + rand() * 55;
    ctx.fillStyle = rand() > 0.5 ? palette.stone.light : palette.stone.highlight;
    ctx.fillRect(rx, ry, 3 + rand() * 8, 2 + rand() * 4);
  }

  // Crack lines
  ctx.strokeStyle = palette.stone.crack;
  ctx.lineWidth = 1;
  for (let i = 0; i < 5; i++) {
    const sx = cx - 30 + rand() * 60;
    const sy = baseY - 50 + rand() * 40;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + (rand() - 0.5) * 15, sy + rand() * 10);
    ctx.stroke();
  }
  ctx.restore();

  // === Mine entrance (dark tunnel) ===
  const entranceX = cx - 5;
  const entranceY = baseY - 10;
  const entranceW = 28;
  const entranceH = 24;

  // Dark opening
  ctx.fillStyle = '#0a0a10';
  ctx.beginPath();
  ctx.moveTo(entranceX - entranceW / 2, entranceY + entranceH);
  ctx.lineTo(entranceX - entranceW / 2, entranceY);
  ctx.arc(entranceX, entranceY, entranceW / 2, Math.PI, 0);
  ctx.lineTo(entranceX + entranceW / 2, entranceY + entranceH);
  ctx.closePath();
  ctx.fill();

  // Slight inner glow (torch light from within)
  ctx.save();
  ctx.globalAlpha = 0.15;
  ctx.fillStyle = '#e08020';
  ctx.beginPath();
  ctx.arc(entranceX, entranceY + 5, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // === Wooden support beams ===
  // Left beam
  ctx.fillStyle = palette.wood.dark;
  ctx.fillRect(entranceX - entranceW / 2 - 1, entranceY - 2, 4, entranceH + 4);
  // Right beam
  ctx.fillRect(entranceX + entranceW / 2 - 3, entranceY - 2, 4, entranceH + 4);
  // Top beam (lintel)
  ctx.fillStyle = palette.wood.base;
  ctx.fillRect(entranceX - entranceW / 2 - 2, entranceY - 3, entranceW + 4, 4);

  // Cross-beam detail
  ctx.fillStyle = palette.wood.light;
  ctx.fillRect(entranceX - entranceW / 2 - 1, entranceY - 2, entranceW + 2, 1);

  // === Mine cart on rails ===
  const cartX = cx + 25;
  const cartY = baseY + 5;

  // Rails
  ctx.strokeStyle = palette.metal.iron;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(entranceX + 12, entranceY + entranceH - 2);
  ctx.lineTo(cartX + 12, cartY + 5);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(entranceX + 8, entranceY + entranceH);
  ctx.lineTo(cartX + 8, cartY + 7);
  ctx.stroke();

  // Cart body
  ctx.fillStyle = palette.wood.dark;
  ctx.fillRect(cartX, cartY - 6, 14, 10);
  ctx.fillStyle = palette.wood.base;
  ctx.fillRect(cartX + 1, cartY - 5, 12, 8);

  // Ore in cart
  ctx.fillStyle = '#8a7050';
  ctx.beginPath();
  ctx.moveTo(cartX + 1, cartY - 5);
  ctx.lineTo(cartX + 3, cartY - 8);
  ctx.lineTo(cartX + 7, cartY - 9);
  ctx.lineTo(cartX + 11, cartY - 7);
  ctx.lineTo(cartX + 13, cartY - 5);
  ctx.closePath();
  ctx.fill();

  // Ore sparkles
  ctx.fillStyle = palette.metal.gold;
  ctx.fillRect(cartX + 5, cartY - 8, 1, 1);
  ctx.fillRect(cartX + 9, cartY - 7, 1, 1);
  ctx.fillRect(cartX + 3, cartY - 6, 1, 1);

  // Wheels
  ctx.fillStyle = palette.metal.ironDark;
  ctx.beginPath();
  ctx.arc(cartX + 3, cartY + 5, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cartX + 11, cartY + 5, 2, 0, Math.PI * 2);
  ctx.fill();

  // === Ore pile outside ===
  const pileX = cx - 35;
  const pileY = baseY + 8;

  ctx.fillStyle = '#6a6060';
  ctx.beginPath();
  ctx.moveTo(pileX - 10, pileY + 5);
  ctx.lineTo(pileX - 5, pileY - 5);
  ctx.lineTo(pileX + 3, pileY - 8);
  ctx.lineTo(pileX + 10, pileY - 4);
  ctx.lineTo(pileX + 12, pileY + 5);
  ctx.closePath();
  ctx.fill();

  // Individual rocks in pile
  for (let i = 0; i < 6; i++) {
    ctx.fillStyle = rand() > 0.5 ? '#7a7070' : '#5a5050';
    const rx = pileX - 8 + rand() * 16;
    const ry = pileY - 6 + rand() * 8;
    ctx.fillRect(rx, ry, 2 + rand() * 3, 2 + rand() * 2);
  }

  // Gold flecks in pile
  ctx.fillStyle = palette.metal.gold;
  ctx.fillRect(pileX - 3, pileY - 4, 1, 1);
  ctx.fillRect(pileX + 5, pileY - 2, 1, 1);

  // === Pickaxe leaning against rock ===
  ctx.strokeStyle = palette.wood.base;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(cx + 42, baseY - 15);
  ctx.lineTo(cx + 48, baseY + 8);
  ctx.stroke();
  // Pickaxe head
  ctx.strokeStyle = palette.metal.iron;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(cx + 38, baseY - 18);
  ctx.lineTo(cx + 46, baseY - 14);
  ctx.stroke();

  addNoise(ctx, 0, 0, W, H, 8, 42);

  return canvas;
}

module.exports = { generateMine };
