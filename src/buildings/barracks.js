const palette = require('../palette');
const {
  makeCanvas, addNoise, drawWindow, drawDoor, drawFlag, seededRandom,
} = require('../utils');

function generateBarracks() {
  const W = 160;
  const H = 120;
  const canvas = makeCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const cx = W / 2;

  // Shadow
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(cx + 4, H - 12, 55, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const baseY = H - 26;
  const rand = seededRandom(222);

  // === Long military building ===
  const buildW = 60;
  const isoOff = 18;
  const wallH = 35;
  const topY = baseY - wallH;

  // Stone base (lower 1/3)
  const stoneH = 12;
  // Left stone base
  ctx.fillStyle = palette.stone.base;
  ctx.beginPath();
  ctx.moveTo(cx - buildW, baseY);
  ctx.lineTo(cx - buildW, baseY - stoneH);
  ctx.lineTo(cx, baseY - stoneH + isoOff);
  ctx.lineTo(cx, baseY + isoOff);
  ctx.closePath();
  ctx.fill();

  // Right stone base
  ctx.fillStyle = palette.stone.dark;
  ctx.beginPath();
  ctx.moveTo(cx + buildW, baseY);
  ctx.lineTo(cx + buildW, baseY - stoneH);
  ctx.lineTo(cx, baseY - stoneH + isoOff);
  ctx.lineTo(cx, baseY + isoOff);
  ctx.closePath();
  ctx.fill();

  // Upper walls (wood/plaster)
  // Left wall
  ctx.fillStyle = '#c8b898';
  ctx.beginPath();
  ctx.moveTo(cx - buildW, topY + 5);
  ctx.lineTo(cx - buildW, baseY - stoneH);
  ctx.lineTo(cx, baseY - stoneH + isoOff);
  ctx.lineTo(cx, topY + isoOff + 5);
  ctx.closePath();
  ctx.fill();

  // Right wall
  ctx.fillStyle = '#a89878';
  ctx.beginPath();
  ctx.moveTo(cx + buildW, topY + 5);
  ctx.lineTo(cx + buildW, baseY - stoneH);
  ctx.lineTo(cx, baseY - stoneH + isoOff);
  ctx.lineTo(cx, topY + isoOff + 5);
  ctx.closePath();
  ctx.fill();

  // Half-timber frame on left wall
  ctx.strokeStyle = palette.wood.dark;
  ctx.lineWidth = 2;
  // Vertical beams
  for (let i = 0; i < 4; i++) {
    const bx = cx - buildW + 3 + i * 16;
    const offset = i * (isoOff / 4);
    ctx.beginPath();
    ctx.moveTo(bx, topY + 6 + offset);
    ctx.lineTo(bx, baseY - stoneH + offset);
    ctx.stroke();
  }
  // Horizontal beam
  ctx.beginPath();
  ctx.moveTo(cx - buildW + 1, topY + 18);
  ctx.lineTo(cx - 1, topY + 18 + isoOff);
  ctx.stroke();

  // Right wall beams
  for (let i = 0; i < 4; i++) {
    const bx = cx + buildW - 3 - i * 16;
    const offset = i * (isoOff / 4);
    ctx.beginPath();
    ctx.moveTo(bx, topY + 6 + offset);
    ctx.lineTo(bx, baseY - stoneH + offset);
    ctx.stroke();
  }

  // === Windows (drawn BEFORE roof so roof covers any overlap) ===
  // Left wall windows - clip to left wall polygon
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - buildW, topY + 5);
  ctx.lineTo(cx - buildW, baseY);
  ctx.lineTo(cx, baseY + isoOff);
  ctx.lineTo(cx, topY + isoOff + 5);
  ctx.closePath();
  ctx.clip();
  for (let i = 0; i < 3; i++) {
    drawWindow(ctx, cx - 52 + i * 14, baseY - 18 + i * 4, 5, 6, false);
  }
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
  for (let i = 0; i < 3; i++) {
    drawWindow(ctx, cx + 18 + i * 14, baseY - 16 + i * 3, 5, 6, false);
  }
  ctx.restore();

  // === Roof ===
  const roofPeak = topY - 6;

  // Left slope
  ctx.fillStyle = palette.roof.tile;
  ctx.beginPath();
  ctx.moveTo(cx, roofPeak);
  ctx.lineTo(cx - buildW - 4, topY + 7);
  ctx.lineTo(cx - 4, topY + isoOff + 7);
  ctx.closePath();
  ctx.fill();

  // Right slope
  ctx.fillStyle = palette.roof.tileDark;
  ctx.beginPath();
  ctx.moveTo(cx, roofPeak);
  ctx.lineTo(cx + buildW + 4, topY + 7);
  ctx.lineTo(cx + 4, topY + isoOff + 7);
  ctx.closePath();
  ctx.fill();

  // === Door ===
  drawDoor(ctx, cx - 4, baseY + 5, 8, 12);

  // === Red banners on walls ===
  for (let i = 0; i < 2; i++) {
    const bx = cx - 44 + i * 28;
    const by = topY + 10 + i * 6;
    ctx.fillStyle = palette.castle.banner;
    ctx.fillRect(bx, by, 5, 10);
    ctx.fillStyle = palette.metal.gold;
    ctx.fillRect(bx, by, 5, 1); // Gold top bar
    // Simple sword/shield icon
    ctx.fillRect(bx + 2, by + 3, 1, 5);
    ctx.fillRect(bx + 1, by + 4, 3, 1);
  }

  // === Weapon rack outside ===
  const rackX = cx + buildW + 8;
  const rackY = baseY - 5;

  // Rack frame
  ctx.fillStyle = palette.wood.base;
  ctx.fillRect(rackX, rackY, 2, 14);
  ctx.fillRect(rackX + 8, rackY + 3, 2, 14);
  ctx.fillRect(rackX, rackY + 2, 10, 2);

  // Weapons on rack (spears/swords)
  ctx.strokeStyle = palette.metal.iron;
  ctx.lineWidth = 1;
  for (let i = 0; i < 3; i++) {
    const wx = rackX + 2 + i * 3;
    ctx.beginPath();
    ctx.moveTo(wx, rackY - 8);
    ctx.lineTo(wx, rackY + 10);
    ctx.stroke();
    // Spearhead
    ctx.fillStyle = palette.metal.ironLight;
    ctx.beginPath();
    ctx.moveTo(wx, rackY - 10);
    ctx.lineTo(wx - 1, rackY - 7);
    ctx.lineTo(wx + 1, rackY - 7);
    ctx.closePath();
    ctx.fill();
  }

  // === Training dummy ===
  const dummyX = cx - buildW - 12;
  const dummyY = baseY + 2;

  // Pole
  ctx.fillStyle = palette.wood.base;
  ctx.fillRect(dummyX, dummyY - 16, 2, 18);
  // Cross bar
  ctx.fillRect(dummyX - 4, dummyY - 12, 10, 2);
  // Stuffed body
  ctx.fillStyle = '#c8b898';
  ctx.fillRect(dummyX - 3, dummyY - 14, 8, 8);
  // Head
  ctx.fillStyle = '#a89878';
  ctx.beginPath();
  ctx.arc(dummyX + 1, dummyY - 17, 3, 0, Math.PI * 2);
  ctx.fill();

  // === Flag on roof ===
  drawFlag(ctx, cx + 2, roofPeak + 2, palette.castle.banner, 10);

  addNoise(ctx, 0, 0, W, H, 7, 42);

  return canvas;
}

module.exports = { generateBarracks };
