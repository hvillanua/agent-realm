const palette = require('../palette');
const {
  makeCanvas, drawIsoBlock, drawIsoDiamond, drawFlag,
  drawBrickPattern, drawCrenellations, addNoise, seededRandom,
  drawWindow, drawDoor,
} = require('../utils');

function generateCastle() {
  const W = 192;
  const H = 208;
  const canvas = makeCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const cx = W / 2;

  // === Shadow on ground ===
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(cx + 6, H - 16, 70, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const baseY = H - 40;

  // === Foundation / base platform ===
  drawIsoBlock(ctx, cx, baseY, 140, 70, 12, palette.castle.dark, palette.castle.shadow, palette.stone.shadow);

  // === Main keep body ===
  const keepW = 80;
  const keepH = 70;
  const keepTop = baseY - keepH;

  // Back wall (left face)
  ctx.fillStyle = palette.castle.base;
  ctx.beginPath();
  ctx.moveTo(cx - 40, keepTop + 10);
  ctx.lineTo(cx - 40, baseY);
  ctx.lineTo(cx, baseY + 20);
  ctx.lineTo(cx, keepTop + 30);
  ctx.closePath();
  ctx.fill();

  // Front wall (right face)
  ctx.fillStyle = palette.castle.dark;
  ctx.beginPath();
  ctx.moveTo(cx + 40, keepTop + 10);
  ctx.lineTo(cx + 40, baseY);
  ctx.lineTo(cx, baseY + 20);
  ctx.lineTo(cx, keepTop + 30);
  ctx.closePath();
  ctx.fill();

  // === Windows (drawn BEFORE roof so roof covers any overlap) ===
  // Left wall windows - clip to left wall polygon
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - 40, keepTop + 10);
  ctx.lineTo(cx - 40, baseY);
  ctx.lineTo(cx, baseY + 20);
  ctx.lineTo(cx, keepTop + 30);
  ctx.closePath();
  ctx.clip();
  drawWindow(ctx, cx - 32, keepTop + 44, 5, 6, true);
  drawWindow(ctx, cx - 26, keepTop + 54, 5, 6, true);
  ctx.restore();

  // Right wall windows - clip to right wall polygon
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx + 40, keepTop + 10);
  ctx.lineTo(cx + 40, baseY);
  ctx.lineTo(cx, baseY + 20);
  ctx.lineTo(cx, keepTop + 30);
  ctx.closePath();
  ctx.clip();
  drawWindow(ctx, cx + 26, keepTop + 44, 5, 6, true);
  drawWindow(ctx, cx + 20, keepTop + 54, 5, 6, true);
  ctx.restore();

  // Roof top face
  drawIsoDiamond(ctx, cx, keepTop + 20, 80, 40, palette.castle.light);

  // Stone brick pattern on left wall
  const rand = seededRandom(777);
  ctx.save();
  ctx.globalAlpha = 0.3;
  for (let row = 0; row < 10; row++) {
    const y = keepTop + 12 + row * 7;
    const offset = (row % 2) * 5;
    ctx.strokeStyle = palette.castle.mortar;
    ctx.lineWidth = 0.5;
    // Horizontal line
    ctx.beginPath();
    ctx.moveTo(cx - 38, y);
    ctx.lineTo(cx - 2, y + 18);
    ctx.stroke();
    // Vertical brick dividers
    for (let col = 0; col < 4; col++) {
      const bx = cx - 36 + col * 10 + offset;
      const by = y + col * 5;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx, by + 7);
      ctx.stroke();
    }
  }
  ctx.restore();

  // Stone pattern on right wall
  ctx.save();
  ctx.globalAlpha = 0.3;
  for (let row = 0; row < 10; row++) {
    const y = keepTop + 12 + row * 7;
    const offset = (row % 2) * 5;
    ctx.strokeStyle = palette.castle.mortar;
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(cx + 38, y);
    ctx.lineTo(cx + 2, y + 18);
    ctx.stroke();
    for (let col = 0; col < 4; col++) {
      const bx = cx + 36 - col * 10 - offset;
      const by = y + col * 5;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(bx, by + 7);
      ctx.stroke();
    }
  }
  ctx.restore();

  // === Corner towers (4) ===
  const towerPositions = [
    { x: cx - 40, y: baseY - 2 },       // back-left
    { x: cx + 40, y: baseY - 2 },       // back-right
    { x: cx, y: baseY + 18 },           // front
    { x: cx, y: keepTop + 18 },         // rear
  ];

  for (let i = 0; i < 4; i++) {
    const tp = towerPositions[i];
    const towerH = 45 + (i < 2 ? 15 : 0);
    const tw = 18;
    const th = 9;

    // Tower body (left face)
    ctx.fillStyle = i % 2 === 0 ? palette.castle.light : palette.castle.base;
    ctx.beginPath();
    ctx.moveTo(tp.x - tw / 2, tp.y - towerH);
    ctx.lineTo(tp.x - tw / 2, tp.y);
    ctx.lineTo(tp.x, tp.y + th / 2);
    ctx.lineTo(tp.x, tp.y - towerH + th / 2);
    ctx.closePath();
    ctx.fill();

    // Tower body (right face)
    ctx.fillStyle = i % 2 === 0 ? palette.castle.base : palette.castle.dark;
    ctx.beginPath();
    ctx.moveTo(tp.x + tw / 2, tp.y - towerH);
    ctx.lineTo(tp.x + tw / 2, tp.y);
    ctx.lineTo(tp.x, tp.y + th / 2);
    ctx.lineTo(tp.x, tp.y - towerH + th / 2);
    ctx.closePath();
    ctx.fill();

    // Tower top
    drawIsoDiamond(ctx, tp.x, tp.y - towerH + th / 2, tw, th, palette.castle.highlight);

    // Crenellations on top
    ctx.fillStyle = palette.castle.light;
    const crenY = tp.y - towerH + th / 2 - 2;
    for (let c = 0; c < 3; c++) {
      ctx.fillRect(tp.x - 6 + c * 5, crenY - 3, 3, 3);
    }

    // Arrow slits
    ctx.fillStyle = '#2a2a30';
    for (let s = 0; s < 2; s++) {
      ctx.fillRect(tp.x - 2, tp.y - towerH + 15 + s * 14, 1, 5);
    }

    // Flag on front two towers
    if (i < 2) {
      drawFlag(ctx, tp.x, tp.y - towerH + th / 2 - 2,
        i === 0 ? palette.castle.banner : palette.castle.bannerAlt, 12);
    }
  }

  // === Gate ===
  const gateX = cx + 2;
  const gateY = baseY + 2;

  // Arched gate opening
  ctx.fillStyle = '#1a1a20';
  ctx.beginPath();
  ctx.moveTo(gateX - 6, gateY + 8);
  ctx.lineTo(gateX - 6, gateY);
  ctx.arc(gateX, gateY, 6, Math.PI, 0);
  ctx.lineTo(gateX + 6, gateY + 8);
  ctx.closePath();
  ctx.fill();

  // Gate portcullis lines
  ctx.strokeStyle = '#555560';
  ctx.lineWidth = 0.5;
  for (let g = 0; g < 3; g++) {
    ctx.beginPath();
    ctx.moveTo(gateX - 4 + g * 3, gateY - 4);
    ctx.lineTo(gateX - 4 + g * 3, gateY + 8);
    ctx.stroke();
  }

  // === Royal banner hanging from front ===
  ctx.fillStyle = palette.castle.banner;
  ctx.fillRect(cx - 3, keepTop + 30, 7, 12);
  // Banner detail (gold cross/crest)
  ctx.fillStyle = palette.metal.gold;
  ctx.fillRect(cx - 1, keepTop + 33, 3, 1);
  ctx.fillRect(cx, keepTop + 32, 1, 3);

  addNoise(ctx, 0, 0, W, H, 8, 42);

  return canvas;
}

module.exports = { generateCastle };
