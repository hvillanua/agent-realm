const palette = require('../palette');
const {
  makeCanvas, addNoise, drawWindow, drawDoor, drawSmoke, seededRandom,
} = require('../utils');

function generateTavern() {
  const W = 144;
  const H = 136;
  const canvas = makeCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const cx = W / 2;

  // Shadow
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(cx + 4, H - 14, 48, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const baseY = H - 30;
  const rand = seededRandom(444);

  // === Two-story tavern building ===
  const buildW = 50;
  const wallH = 55;
  const isoOff = 15;
  const topY = baseY - wallH;

  // Stone foundation (bottom portion)
  const foundH = 12;
  // Left foundation
  ctx.fillStyle = palette.stone.base;
  ctx.beginPath();
  ctx.moveTo(cx - buildW, baseY);
  ctx.lineTo(cx - buildW, baseY - foundH);
  ctx.lineTo(cx, baseY - foundH + isoOff);
  ctx.lineTo(cx, baseY + isoOff);
  ctx.closePath();
  ctx.fill();
  // Right foundation
  ctx.fillStyle = palette.stone.dark;
  ctx.beginPath();
  ctx.moveTo(cx + buildW, baseY);
  ctx.lineTo(cx + buildW, baseY - foundH);
  ctx.lineTo(cx, baseY - foundH + isoOff);
  ctx.lineTo(cx, baseY + isoOff);
  ctx.closePath();
  ctx.fill();

  // Left wall (wood, upper portion)
  ctx.fillStyle = palette.wood.base;
  ctx.beginPath();
  ctx.moveTo(cx - buildW, topY + 5);
  ctx.lineTo(cx - buildW, baseY - foundH);
  ctx.lineTo(cx, baseY - foundH + isoOff);
  ctx.lineTo(cx, topY + isoOff + 5);
  ctx.closePath();
  ctx.fill();

  // Right wall
  ctx.fillStyle = palette.wood.dark;
  ctx.beginPath();
  ctx.moveTo(cx + buildW, topY + 5);
  ctx.lineTo(cx + buildW, baseY - foundH);
  ctx.lineTo(cx, baseY - foundH + isoOff);
  ctx.lineTo(cx, topY + isoOff + 5);
  ctx.closePath();
  ctx.fill();

  // Wood plank lines - left wall
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.strokeStyle = palette.wood.shadow;
  ctx.lineWidth = 0.5;
  for (let r = 0; r < 7; r++) {
    const y = topY + 8 + r * 6;
    ctx.beginPath();
    ctx.moveTo(cx - buildW + 1, y);
    ctx.lineTo(cx - 1, y + isoOff);
    ctx.stroke();
  }
  // Right wall
  for (let r = 0; r < 7; r++) {
    const y = topY + 8 + r * 6;
    ctx.beginPath();
    ctx.moveTo(cx + buildW - 1, y);
    ctx.lineTo(cx + 1, y + isoOff);
    ctx.stroke();
  }
  ctx.restore();

  // Half-timber frame (cross beams)
  ctx.strokeStyle = palette.wood.dark;
  ctx.lineWidth = 2;
  // Left wall cross
  ctx.beginPath();
  ctx.moveTo(cx - buildW + 2, topY + 25);
  ctx.lineTo(cx - 5, topY + 25 + isoOff);
  ctx.stroke();
  // Right wall cross
  ctx.beginPath();
  ctx.moveTo(cx + buildW - 2, topY + 25);
  ctx.lineTo(cx + 5, topY + 25 + isoOff);
  ctx.stroke();

  // === Roof ===
  const roofPeak = topY - 8;

  // Left roof slope
  ctx.fillStyle = palette.roof.tile;
  ctx.beginPath();
  ctx.moveTo(cx, roofPeak);
  ctx.lineTo(cx - buildW - 5, topY + 8);
  ctx.lineTo(cx - 5, topY + isoOff + 8);
  ctx.closePath();
  ctx.fill();

  // Right roof slope
  ctx.fillStyle = palette.roof.tileDark;
  ctx.beginPath();
  ctx.moveTo(cx, roofPeak);
  ctx.lineTo(cx + buildW + 5, topY + 8);
  ctx.lineTo(cx + 5, topY + isoOff + 8);
  ctx.closePath();
  ctx.fill();

  // Roof tile lines
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.strokeStyle = palette.roof.tileLight;
  ctx.lineWidth = 0.5;
  for (let i = 1; i < 5; i++) {
    const t = i / 5;
    // Left slope lines
    const lx = cx + (cx - buildW - 5 - cx) * t;
    const ly = roofPeak + (topY + 8 - roofPeak) * t;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx + buildW * t, ly + isoOff * t);
    ctx.stroke();
  }
  ctx.restore();

  // === Chimney ===
  const chimX = cx + 20;
  const chimY = roofPeak - 5;

  ctx.fillStyle = palette.stone.base;
  ctx.fillRect(chimX - 4, chimY, 8, 18);
  ctx.fillStyle = palette.stone.dark;
  ctx.fillRect(chimX + 2, chimY, 4, 18);
  // Chimney cap
  ctx.fillStyle = palette.stone.light;
  ctx.fillRect(chimX - 5, chimY - 1, 10, 2);

  // Smoke
  drawSmoke(ctx, chimX, chimY - 2, 123);

  // === Windows (clipped to visible wall faces) ===
  // Left wall windows - clip to left wall polygon
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - buildW, topY + 5);
  ctx.lineTo(cx - buildW, baseY);
  ctx.lineTo(cx, baseY + isoOff);
  ctx.lineTo(cx, topY + isoOff + 5);
  ctx.closePath();
  ctx.clip();
  // First floor
  drawWindow(ctx, cx - 40, baseY - 28, 6, 7, true);
  drawWindow(ctx, cx - 28, baseY - 24, 6, 7, true);
  // Second floor
  drawWindow(ctx, cx - 38, topY + 28, 5, 6, true);
  ctx.restore();

  // Right wall windows - clip to right wall polygon
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx + buildW, topY + 5);
  ctx.lineTo(cx + buildW, baseY);
  ctx.lineTo(cx, baseY + isoOff);
  ctx.lineTo(cx, topY + isoOff + 5);
  ctx.closePath();
  ctx.clip();
  drawWindow(ctx, cx + 22, baseY - 26, 6, 7, true);
  drawWindow(ctx, cx + 36, baseY - 22, 6, 7, true);
  ctx.restore();

  // === Door ===
  drawDoor(ctx, cx - 5, baseY + 2, 8, 12);

  // === Hanging sign ===
  const signX = cx - buildW - 2;
  const signY = topY + 20;
  // Sign arm
  ctx.strokeStyle = palette.metal.iron;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(signX + 4, signY);
  ctx.lineTo(signX - 8, signY);
  ctx.stroke();
  // Sign board
  ctx.fillStyle = palette.wood.base;
  ctx.fillRect(signX - 12, signY + 1, 10, 7);
  ctx.fillStyle = palette.wood.dark;
  ctx.fillRect(signX - 11, signY + 2, 8, 5);
  // Mug icon on sign
  ctx.fillStyle = palette.metal.gold;
  ctx.fillRect(signX - 9, signY + 3, 3, 3);
  ctx.fillRect(signX - 6, signY + 4, 1, 1);

  // === Barrel outside ===
  const barrelX = cx + buildW + 3;
  const barrelY = baseY - 2;
  ctx.fillStyle = palette.wood.dark;
  ctx.beginPath();
  ctx.ellipse(barrelX, barrelY, 5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = palette.wood.base;
  ctx.fillRect(barrelX - 5, barrelY, 10, 8);
  ctx.fillStyle = palette.wood.dark;
  ctx.beginPath();
  ctx.ellipse(barrelX, barrelY + 8, 5, 3, 0, 0, Math.PI * 2);
  ctx.fill();
  // Barrel bands
  ctx.strokeStyle = palette.metal.iron;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(barrelX - 5, barrelY + 2);
  ctx.lineTo(barrelX + 5, barrelY + 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(barrelX - 5, barrelY + 6);
  ctx.lineTo(barrelX + 5, barrelY + 6);
  ctx.stroke();

  addNoise(ctx, 0, 0, W, H, 7, 42);

  return canvas;
}

module.exports = { generateTavern };
