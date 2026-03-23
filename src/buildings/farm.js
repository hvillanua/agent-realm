const palette = require('../palette');
const {
  makeCanvas, drawIsoBlock, drawIsoDiamond, addNoise,
  drawWindow, drawDoor, seededRandom,
} = require('../utils');

function generateFarm() {
  const W = 160;
  const H = 128;
  const canvas = makeCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const cx = W / 2;

  // Shadow
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(cx + 4, H - 14, 55, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const baseY = H - 28;
  const rand = seededRandom(555);

  // === Crop field (behind/right of building) ===
  const fieldCX = cx + 30;
  const fieldCY = baseY - 5;
  drawIsoDiamond(ctx, fieldCX, fieldCY, 60, 30, '#8a7a20');

  // Crop rows
  ctx.strokeStyle = '#6a8a2a';
  ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    const ry = fieldCY - 10 + i * 5;
    const rx = fieldCX - 20 + i * 2;
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx + 20, ry + 10);
    ctx.stroke();
  }

  // Crop plants (small green dots)
  for (let i = 0; i < 20; i++) {
    const px = fieldCX - 18 + rand() * 36;
    const py = fieldCY - 10 + rand() * 20;
    ctx.fillStyle = rand() > 0.5 ? '#5a8a2a' : '#7a9a3a';
    ctx.fillRect(px, py, 2, 2);
  }

  // === Main farmhouse ===
  const houseW = 60;
  const houseIsoH = 30;
  const wallH = 30;
  const houseTop = baseY - wallH;

  // Left wall
  ctx.fillStyle = palette.wood.light;
  ctx.beginPath();
  ctx.moveTo(cx - 25 - houseW / 2 + 25, houseTop);
  ctx.lineTo(cx - 25 - houseW / 2 + 25, baseY - 5);
  ctx.lineTo(cx - 25, baseY - 5 + houseIsoH / 2);
  ctx.lineTo(cx - 25, houseTop + houseIsoH / 2);
  ctx.closePath();
  ctx.fill();

  // Right wall
  ctx.fillStyle = palette.wood.dark;
  ctx.beginPath();
  ctx.moveTo(cx - 25 + houseW / 2 - 25, houseTop);
  ctx.lineTo(cx - 25 + houseW / 2 - 25, baseY - 5);
  ctx.lineTo(cx - 25, baseY - 5 + houseIsoH / 2);
  ctx.lineTo(cx - 25, houseTop + houseIsoH / 2);
  ctx.closePath();
  ctx.fill();

  // Wider with proper iso walls
  // Front-left wall
  ctx.fillStyle = palette.wood.base;
  ctx.beginPath();
  ctx.moveTo(cx - 55, houseTop + 5);
  ctx.lineTo(cx - 55, baseY);
  ctx.lineTo(cx - 25, baseY + 15);
  ctx.lineTo(cx - 25, houseTop + 20);
  ctx.closePath();
  ctx.fill();

  // Front-right wall
  ctx.fillStyle = palette.wood.dark;
  ctx.beginPath();
  ctx.moveTo(cx + 5, houseTop + 5);
  ctx.lineTo(cx + 5, baseY);
  ctx.lineTo(cx - 25, baseY + 15);
  ctx.lineTo(cx - 25, houseTop + 20);
  ctx.closePath();
  ctx.fill();

  // Horizontal wood plank lines
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.strokeStyle = palette.wood.shadow;
  ctx.lineWidth = 0.5;
  for (let r = 0; r < 5; r++) {
    const y = houseTop + 8 + r * 6;
    ctx.beginPath();
    ctx.moveTo(cx - 54, y);
    ctx.lineTo(cx - 26, y + 14);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx + 4, y);
    ctx.lineTo(cx - 24, y + 14);
    ctx.stroke();
  }
  ctx.restore();

  // Windows (drawn BEFORE roof so roof covers any overlap)
  // Left wall - clip to left wall polygon
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 55, houseTop + 5);
  ctx.lineTo(cx - 55, baseY);
  ctx.lineTo(cx - 25, baseY + 15);
  ctx.lineTo(cx - 25, houseTop + 20);
  ctx.closePath();
  ctx.clip();
  drawWindow(ctx, cx - 45, houseTop + 20, 5, 5, true);
  ctx.restore();

  // Right wall - clip to right wall polygon
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx + 5, houseTop + 5);
  ctx.lineTo(cx + 5, baseY);
  ctx.lineTo(cx - 25, baseY + 15);
  ctx.lineTo(cx - 25, houseTop + 20);
  ctx.closePath();
  ctx.clip();
  drawWindow(ctx, cx - 8, houseTop + 18, 5, 5, true);
  ctx.restore();

  // === Thatched roof ===
  const roofPeak = houseTop - 12;

  // Left roof slope
  ctx.fillStyle = palette.roof.thatch;
  ctx.beginPath();
  ctx.moveTo(cx - 25, roofPeak);
  ctx.lineTo(cx - 60, houseTop + 8);
  ctx.lineTo(cx - 30, houseTop + 23);
  ctx.closePath();
  ctx.fill();

  // Right roof slope
  ctx.fillStyle = palette.roof.thatchDark;
  ctx.beginPath();
  ctx.moveTo(cx - 25, roofPeak);
  ctx.lineTo(cx + 10, houseTop + 8);
  ctx.lineTo(cx - 30, houseTop + 23);
  ctx.closePath();
  ctx.fill();

  // Thatch texture lines
  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.strokeStyle = palette.roof.thatchLight;
  ctx.lineWidth = 0.5;
  for (let i = 0; i < 6; i++) {
    const t = i / 6;
    ctx.beginPath();
    ctx.moveTo(cx - 25 - 30 * t, roofPeak + 5 + 15 * t);
    ctx.lineTo(cx - 25 + 30 * t, roofPeak + 5 + 15 * t);
    ctx.stroke();
  }
  ctx.restore();

  // Door
  drawDoor(ctx, cx - 28, baseY + 3, 6, 10);

  // === Hay bales ===
  for (let i = 0; i < 2; i++) {
    const hx = cx + 8 + i * 12;
    const hy = baseY + 4 + i * 3;
    ctx.fillStyle = '#c8a840';
    ctx.beginPath();
    ctx.ellipse(hx, hy, 5, 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#b89830';
    ctx.beginPath();
    ctx.ellipse(hx, hy + 1, 5, 3, 0, 0, Math.PI);
    ctx.fill();
  }

  // === Fence posts ===
  ctx.strokeStyle = palette.wood.base;
  ctx.lineWidth = 1;
  for (let i = 0; i < 4; i++) {
    const fx = cx + 10 + i * 10;
    const fy = baseY + 6 + i * 3;
    // Post
    ctx.fillStyle = palette.wood.base;
    ctx.fillRect(fx, fy - 6, 2, 8);
  }
  // Fence rail
  ctx.beginPath();
  ctx.moveTo(cx + 10, baseY + 2);
  ctx.lineTo(cx + 42, baseY + 14);
  ctx.stroke();

  addNoise(ctx, 0, 0, W, H, 7, 42);

  return canvas;
}

module.exports = { generateFarm };
