const palette = require('../palette');
const {
  makeCanvas, drawIsoBlock, drawIsoDiamond, drawFlag,
  addNoise, drawWindow, seededRandom,
} = require('../utils');

function generateWatchtower() {
  const W = 96;
  const H = 176;
  const canvas = makeCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const cx = W / 2;

  // Shadow
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(cx + 3, H - 12, 28, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const baseY = H - 24;
  const towerW = 32;
  const towerH = 120;
  const towerIsoH = 16;

  // Tower body - left face
  ctx.fillStyle = palette.castle.light;
  ctx.beginPath();
  ctx.moveTo(cx - towerW / 2, baseY - towerH);
  ctx.lineTo(cx - towerW / 2, baseY);
  ctx.lineTo(cx, baseY + towerIsoH / 2);
  ctx.lineTo(cx, baseY - towerH + towerIsoH / 2);
  ctx.closePath();
  ctx.fill();

  // Tower body - right face
  ctx.fillStyle = palette.castle.dark;
  ctx.beginPath();
  ctx.moveTo(cx + towerW / 2, baseY - towerH);
  ctx.lineTo(cx + towerW / 2, baseY);
  ctx.lineTo(cx, baseY + towerIsoH / 2);
  ctx.lineTo(cx, baseY - towerH + towerIsoH / 2);
  ctx.closePath();
  ctx.fill();

  // Stone lines on left face
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.strokeStyle = palette.castle.mortar;
  ctx.lineWidth = 0.5;
  for (let row = 0; row < 16; row++) {
    const y = baseY - towerH + 5 + row * 7;
    ctx.beginPath();
    ctx.moveTo(cx - towerW / 2 + 1, y);
    ctx.lineTo(cx - 1, y + towerIsoH / 2);
    ctx.stroke();
  }
  ctx.restore();

  // === Windows (drawn BEFORE platform/roof so they get covered) ===
  // Arrow slit windows - clipped to left wall
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - towerW / 2, baseY - towerH);
  ctx.lineTo(cx - towerW / 2, baseY);
  ctx.lineTo(cx, baseY + towerIsoH / 2);
  ctx.lineTo(cx, baseY - towerH + towerIsoH / 2);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = '#1a1a20';
  for (let i = 0; i < 4; i++) {
    const wy = baseY - 20 - i * 22;
    ctx.fillRect(cx - 12, wy, 1, 6);
  }
  drawWindow(ctx, cx - 13, baseY - towerH + 20, 4, 5, true);
  ctx.restore();

  // Arrow slits + window - clipped to right wall
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx + towerW / 2, baseY - towerH);
  ctx.lineTo(cx + towerW / 2, baseY);
  ctx.lineTo(cx, baseY + towerIsoH / 2);
  ctx.lineTo(cx, baseY - towerH + towerIsoH / 2);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = '#1a1a20';
  for (let i = 0; i < 4; i++) {
    const wy = baseY - 20 - i * 22;
    ctx.fillRect(cx + 10, wy - 2, 1, 6);
  }
  drawWindow(ctx, cx + 8, baseY - towerH + 22, 4, 5, true);
  ctx.restore();

  // Tower platform / balcony (wider than tower)
  const platY = baseY - towerH + 5;
  drawIsoBlock(ctx, cx, platY + towerIsoH / 2, towerW + 12, towerIsoH + 6, 4,
    palette.castle.highlight, palette.castle.base, palette.castle.dark);

  // Crenellations around platform
  ctx.fillStyle = palette.castle.light;
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(cx - 18 + i * 8, platY - 2, 3, 4);
    ctx.fillRect(cx + 4 + i * 5, platY + i * 2, 3, 4);
  }

  // Pointed roof
  const roofBase = platY - 2;
  const roofPeak = roofBase - 28;

  // Left roof face
  ctx.fillStyle = palette.roof.slate;
  ctx.beginPath();
  ctx.moveTo(cx, roofPeak);
  ctx.lineTo(cx - towerW / 2 - 4, roofBase + 2);
  ctx.lineTo(cx, roofBase + towerIsoH / 2 + 3);
  ctx.closePath();
  ctx.fill();

  // Right roof face
  ctx.fillStyle = palette.roof.slateDark;
  ctx.beginPath();
  ctx.moveTo(cx, roofPeak);
  ctx.lineTo(cx + towerW / 2 + 4, roofBase + 2);
  ctx.lineTo(cx, roofBase + towerIsoH / 2 + 3);
  ctx.closePath();
  ctx.fill();

  // Roof ridge line
  ctx.strokeStyle = palette.castle.highlight;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx, roofPeak);
  ctx.lineTo(cx, roofBase + towerIsoH / 2 + 3);
  ctx.stroke();

  // Flag at peak
  drawFlag(ctx, cx, roofPeak + 2, palette.castle.banner, 14);

  // Wooden door at base
  ctx.fillStyle = '#1a1a20';
  ctx.fillRect(cx + 2, baseY - 10, 7, 10);
  ctx.fillStyle = palette.wood.dark;
  ctx.fillRect(cx + 3, baseY - 9, 5, 9);
  ctx.fillStyle = palette.wood.base;
  ctx.fillRect(cx + 3, baseY - 9, 2, 9);
  // Door handle
  ctx.fillStyle = palette.metal.gold;
  ctx.fillRect(cx + 7, baseY - 5, 1, 1);

  addNoise(ctx, 0, 0, W, H, 7, 42);

  return canvas;
}

module.exports = { generateWatchtower };
