const palette = require('../palette');
const {
  makeCanvas, drawIsoDiamond, addNoise, drawWindow, seededRandom, drawFlag,
} = require('../utils');

function generateMageTower() {
  const W = 112;
  const H = 200;
  const canvas = makeCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const cx = W / 2;

  // Shadow
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(cx + 3, H - 12, 30, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const baseY = H - 24;
  const towerH = 140;
  const towerW = 28;
  const towerIsoH = 14;
  const rand = seededRandom(666);

  // === Tower body ===
  // Slight taper - wider at base
  const baseWidth = towerW + 6;
  const topWidth = towerW - 2;

  // Left face (blue-purple stone)
  ctx.fillStyle = '#5050a0';
  ctx.beginPath();
  ctx.moveTo(cx - topWidth / 2, baseY - towerH);
  ctx.lineTo(cx - baseWidth / 2, baseY);
  ctx.lineTo(cx, baseY + towerIsoH / 2);
  ctx.lineTo(cx, baseY - towerH + towerIsoH / 2);
  ctx.closePath();
  ctx.fill();

  // Right face (darker)
  ctx.fillStyle = '#3a3a80';
  ctx.beginPath();
  ctx.moveTo(cx + topWidth / 2, baseY - towerH);
  ctx.lineTo(cx + baseWidth / 2, baseY);
  ctx.lineTo(cx, baseY + towerIsoH / 2);
  ctx.lineTo(cx, baseY - towerH + towerIsoH / 2);
  ctx.closePath();
  ctx.fill();

  // Stone texture
  ctx.save();
  ctx.globalAlpha = 0.2;
  ctx.strokeStyle = '#4040a0';
  ctx.lineWidth = 0.5;
  for (let row = 0; row < 20; row++) {
    const y = baseY - towerH + 5 + row * 7;
    const t = row / 20;
    const w = topWidth / 2 + (baseWidth - topWidth) / 2 * t;
    ctx.beginPath();
    ctx.moveTo(cx - w, y);
    ctx.lineTo(cx, y + towerIsoH / 2);
    ctx.stroke();
  }
  ctx.restore();

  // === Arcane band / ring decoration ===
  for (let band = 0; band < 3; band++) {
    const bandY = baseY - towerH + 30 + band * 40;
    const t = (bandY - (baseY - towerH)) / towerH;
    const bw = topWidth + (baseWidth - topWidth) * t;

    ctx.strokeStyle = palette.metal.gold;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - bw / 2, bandY);
    ctx.lineTo(cx, bandY + towerIsoH / 2);
    ctx.lineTo(cx + bw / 2, bandY);
    ctx.stroke();

    // Rune symbols on the band
    ctx.fillStyle = palette.magic.rune;
    ctx.globalAlpha = 0.6;
    for (let r = 0; r < 3; r++) {
      const rx = cx - bw / 3 + r * (bw / 3);
      const ry = bandY + 2 + r * 2;
      ctx.fillRect(rx, ry, 2, 2);
      ctx.fillRect(rx - 1, ry + 1, 1, 1);
      ctx.fillRect(rx + 2, ry + 1, 1, 1);
    }
    ctx.globalAlpha = 1;
  }

  // === Windows (drawn BEFORE balcony/spire so they get covered) ===
  // Left wall windows - clip to left wall polygon (tapered)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - topWidth / 2, baseY - towerH);
  ctx.lineTo(cx - baseWidth / 2, baseY);
  ctx.lineTo(cx, baseY + towerIsoH / 2);
  ctx.lineTo(cx, baseY - towerH + towerIsoH / 2);
  ctx.closePath();
  ctx.clip();
  for (let i = 0; i < 4; i++) {
    const wy = baseY - 25 - i * 28;
    const t = (baseY - wy) / towerH;
    const wOffset = (topWidth / 2 + (baseWidth - topWidth) / 2 * (1 - t)) - 6;

    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = palette.magic.glowLight;
    ctx.fillRect(cx - wOffset - 2, wy - 1, 6, 8);
    ctx.restore();
    ctx.fillStyle = '#1a1a30';
    ctx.fillRect(cx - wOffset - 1, wy, 4, 6);
    ctx.fillStyle = palette.magic.glow;
    ctx.globalAlpha = 0.7;
    ctx.fillRect(cx - wOffset, wy + 1, 2, 4);
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // Right wall windows - clip to right wall polygon (tapered)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx + topWidth / 2, baseY - towerH);
  ctx.lineTo(cx + baseWidth / 2, baseY);
  ctx.lineTo(cx, baseY + towerIsoH / 2);
  ctx.lineTo(cx, baseY - towerH + towerIsoH / 2);
  ctx.closePath();
  ctx.clip();
  for (let i = 0; i < 4; i++) {
    const wy = baseY - 25 - i * 28;
    const t = (baseY - wy) / towerH;
    const wOffset = (topWidth / 2 + (baseWidth - topWidth) / 2 * (1 - t)) - 6;

    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = palette.magic.glowLight;
    ctx.fillRect(cx + wOffset - 4, wy + 2, 6, 8);
    ctx.restore();
    ctx.fillStyle = '#1a1a30';
    ctx.fillRect(cx + wOffset - 3, wy + 3, 4, 6);
    ctx.fillStyle = palette.magic.glow;
    ctx.globalAlpha = 0.7;
    ctx.fillRect(cx + wOffset - 2, wy + 4, 2, 4);
    ctx.globalAlpha = 1;
  }
  ctx.restore();

  // === Balcony near top ===
  const balcY = baseY - towerH + 15;
  drawIsoDiamond(ctx, cx, balcY + towerIsoH / 2, towerW + 16, towerIsoH + 8, '#6060b0');

  // Balcony railing dots
  ctx.fillStyle = '#8080c0';
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const bx = cx + Math.cos(angle) * (towerW / 2 + 4);
    const by = balcY + towerIsoH / 2 - 2 + Math.sin(angle) * 3;
    ctx.fillRect(bx, by - 3, 1, 4);
  }

  // === Pointed spire roof ===
  const spireBase = balcY - 2;
  const spirePeak = spireBase - 35;

  // Left spire face
  ctx.fillStyle = '#4040c0';
  ctx.beginPath();
  ctx.moveTo(cx, spirePeak);
  ctx.lineTo(cx - topWidth / 2 - 6, spireBase);
  ctx.lineTo(cx, spireBase + towerIsoH / 2 + 2);
  ctx.closePath();
  ctx.fill();

  // Right spire face
  ctx.fillStyle = '#3030a0';
  ctx.beginPath();
  ctx.moveTo(cx, spirePeak);
  ctx.lineTo(cx + topWidth / 2 + 6, spireBase);
  ctx.lineTo(cx, spireBase + towerIsoH / 2 + 2);
  ctx.closePath();
  ctx.fill();

  // === Glowing orb at top ===
  const orbY = spirePeak - 6;

  // Outer glow
  ctx.save();
  for (let r = 12; r > 0; r -= 2) {
    ctx.globalAlpha = 0.05;
    ctx.fillStyle = palette.magic.glowLight;
    ctx.beginPath();
    ctx.arc(cx, orbY, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Inner orb
  ctx.fillStyle = palette.magic.crystal;
  ctx.beginPath();
  ctx.arc(cx, orbY, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = palette.magic.crystalLight;
  ctx.beginPath();
  ctx.arc(cx - 1, orbY - 1, 2, 0, Math.PI * 2);
  ctx.fill();

  // === Floating sparkles around tower ===
  ctx.save();
  for (let i = 0; i < 8; i++) {
    const sx = cx + (rand() - 0.5) * 50;
    const sy = baseY - towerH + rand() * towerH;
    ctx.globalAlpha = 0.3 + rand() * 0.4;
    ctx.fillStyle = rand() > 0.5 ? palette.magic.glowLight : palette.magic.crystalLight;
    ctx.fillRect(Math.floor(sx), Math.floor(sy), 1, 1);
  }
  ctx.restore();

  // === Crystal formations at base ===
  const crystals = [
    { x: cx - 22, y: baseY + 4, h: 10, color: palette.magic.crystal },
    { x: cx - 18, y: baseY + 6, h: 7, color: palette.magic.crystalLight },
    { x: cx + 20, y: baseY + 3, h: 8, color: palette.magic.crystal },
  ];

  for (const c of crystals) {
    ctx.fillStyle = c.color;
    ctx.beginPath();
    ctx.moveTo(c.x, c.y);
    ctx.lineTo(c.x - 2, c.y - c.h * 0.4);
    ctx.lineTo(c.x, c.y - c.h);
    ctx.lineTo(c.x + 2, c.y - c.h * 0.3);
    ctx.closePath();
    ctx.fill();

    // Crystal highlight
    ctx.fillStyle = '#ffffff';
    ctx.globalAlpha = 0.3;
    ctx.fillRect(c.x, c.y - c.h + 1, 1, 2);
    ctx.globalAlpha = 1;
  }

  // Door at base
  ctx.fillStyle = '#1a1a30';
  ctx.fillRect(cx - 4, baseY + 2, 8, 12);
  ctx.fillStyle = '#3030a0';
  ctx.fillRect(cx - 3, baseY + 3, 6, 10);
  // Arcane symbol on door
  ctx.fillStyle = palette.magic.rune;
  ctx.fillRect(cx - 1, baseY + 6, 2, 2);
  ctx.fillRect(cx, baseY + 5, 1, 1);
  ctx.fillRect(cx, baseY + 9, 1, 1);

  addNoise(ctx, 0, 0, W, H, 6, 42);

  return canvas;
}

module.exports = { generateMageTower };
