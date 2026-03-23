const palette = require('../palette');
const { makeCanvas, addNoise, seededRandom } = require('../utils');

function generateMage() {
  const W = 48;
  const H = 64;
  const canvas = makeCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const cx = W / 2;
  const baseY = H - 8;
  const rand = seededRandom(202);

  // === Shadow on ground ===
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 2, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // === Robe (long, flowing) ===
  const bodyTop = baseY - 34;

  // Robe base (covers legs)
  ctx.fillStyle = '#3030a0';
  ctx.beginPath();
  ctx.moveTo(cx - 8, bodyTop + 8);
  ctx.lineTo(cx - 10, baseY);
  ctx.lineTo(cx + 10, baseY);
  ctx.lineTo(cx + 8, bodyTop + 8);
  ctx.closePath();
  ctx.fill();

  // Robe darker right side
  ctx.fillStyle = '#242480';
  ctx.beginPath();
  ctx.moveTo(cx, bodyTop + 8);
  ctx.lineTo(cx, baseY);
  ctx.lineTo(cx + 10, baseY);
  ctx.lineTo(cx + 8, bodyTop + 8);
  ctx.closePath();
  ctx.fill();

  // === Chest area (V-neck robe opening with inner tunic) ===
  // Inner tunic visible through V-neck opening
  ctx.fillStyle = '#4848c0';
  ctx.beginPath();
  ctx.moveTo(cx - 3, bodyTop + 6);
  ctx.lineTo(cx, bodyTop + 14);
  ctx.lineTo(cx + 3, bodyTop + 6);
  ctx.closePath();
  ctx.fill();

  // Robe lapel edges
  ctx.strokeStyle = '#2020a0';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - 3, bodyTop + 6);
  ctx.lineTo(cx, bodyTop + 14);
  ctx.lineTo(cx + 3, bodyTop + 6);
  ctx.stroke();

  // Brooch/clasp at V-neck point
  ctx.fillStyle = palette.metal.gold;
  ctx.fillRect(cx - 1, bodyTop + 12, 2, 2);
  ctx.fillStyle = palette.magic.crystal;
  ctx.fillRect(cx, bodyTop + 12, 1, 1);

  // Chest rune embroidery
  ctx.fillStyle = palette.magic.rune;
  ctx.globalAlpha = 0.5;
  ctx.fillRect(cx - 5, bodyTop + 10, 2, 1);
  ctx.fillRect(cx + 3, bodyTop + 10, 2, 1);
  ctx.fillRect(cx - 4, bodyTop + 12, 1, 1);
  ctx.fillRect(cx + 4, bodyTop + 12, 1, 1);
  ctx.globalAlpha = 1;

  // Robe bottom flare
  ctx.fillStyle = '#3030a0';
  ctx.beginPath();
  ctx.moveTo(cx - 10, baseY);
  ctx.lineTo(cx - 12, baseY + 2);
  ctx.lineTo(cx + 12, baseY + 2);
  ctx.lineTo(cx + 10, baseY);
  ctx.closePath();
  ctx.fill();

  // Arcane trim at robe bottom
  ctx.fillStyle = palette.metal.gold;
  ctx.fillRect(cx - 10, baseY - 2, 20, 1);
  // Rune symbols on trim
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(cx - 8 + i * 5, baseY - 1, 2, 1);
  }

  // Sash/belt
  ctx.fillStyle = palette.metal.gold;
  ctx.fillRect(cx - 7, bodyTop + 16, 14, 2);
  // Belt gem
  ctx.fillStyle = palette.magic.crystal;
  ctx.fillRect(cx - 1, bodyTop + 15, 3, 3);

  // === Arms/sleeves ===
  // Left arm (holding staff closer to body)
  ctx.fillStyle = '#3030a0';
  ctx.fillRect(cx - 11, bodyTop + 8, 4, 14);
  // Right arm (casting hand extended)
  ctx.fillStyle = '#242480';
  ctx.fillRect(cx + 7, bodyTop + 8, 4, 10);

  // Hand with magic glow
  ctx.fillStyle = '#e0c8a0';
  ctx.fillRect(cx + 8, bodyTop + 17, 3, 3);
  // Magic sparkle from hand
  ctx.save();
  for (let r = 8; r > 0; r -= 2) {
    ctx.globalAlpha = 0.06;
    ctx.fillStyle = palette.magic.glowLight;
    ctx.beginPath();
    ctx.arc(cx + 9, bodyTop + 16, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = palette.magic.glow;
  ctx.globalAlpha = 0.8;
  ctx.fillRect(cx + 8, bodyTop + 16, 2, 2);
  ctx.globalAlpha = 1;

  // === Staff (left hand) ===
  // Staff pole
  ctx.fillStyle = palette.wood.dark;
  ctx.fillRect(cx - 13, bodyTop - 18, 2, 48);

  // Staff crystal orb on top
  ctx.save();
  for (let r = 7; r > 0; r -= 1) {
    ctx.globalAlpha = 0.08;
    ctx.fillStyle = palette.magic.glowLight;
    ctx.beginPath();
    ctx.arc(cx - 12, bodyTop - 20, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = palette.magic.crystal;
  ctx.beginPath();
  ctx.arc(cx - 12, bodyTop - 20, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = palette.magic.crystalLight;
  ctx.beginPath();
  ctx.arc(cx - 13, bodyTop - 21, 2, 0, Math.PI * 2);
  ctx.fill();

  // Staff prongs holding crystal
  ctx.fillStyle = palette.metal.gold;
  ctx.fillRect(cx - 14, bodyTop - 17, 1, 3);
  ctx.fillRect(cx - 11, bodyTop - 17, 1, 3);

  // === Head ===
  const headY = bodyTop;

  // Face
  ctx.fillStyle = '#e0c8a0';
  ctx.beginPath();
  ctx.arc(cx, headY - 3, 5, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = '#2040a0';
  ctx.fillRect(cx - 3, headY - 4, 2, 2);
  ctx.fillRect(cx + 1, headY - 4, 2, 2);
  // Eye glint
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 3, headY - 4, 1, 1);
  ctx.fillRect(cx + 1, headY - 4, 1, 1);

  // Beard (trimmed shorter so chest details show)
  ctx.fillStyle = '#a0a0b0';
  ctx.beginPath();
  ctx.moveTo(cx - 3, headY - 1);
  ctx.lineTo(cx - 2, headY + 4);
  ctx.lineTo(cx, headY + 6);
  ctx.lineTo(cx + 2, headY + 4);
  ctx.lineTo(cx + 3, headY - 1);
  ctx.closePath();
  ctx.fill();

  // === Wizard hat ===
  // Hat brim
  ctx.fillStyle = '#2020a0';
  ctx.beginPath();
  ctx.ellipse(cx, headY - 7, 8, 3, 0, 0, Math.PI * 2);
  ctx.fill();

  // Hat cone
  ctx.fillStyle = '#2828a8';
  ctx.beginPath();
  ctx.moveTo(cx, headY - 24);
  ctx.lineTo(cx - 7, headY - 7);
  ctx.lineTo(cx + 7, headY - 7);
  ctx.closePath();
  ctx.fill();

  // Hat darker side
  ctx.fillStyle = '#1818a0';
  ctx.beginPath();
  ctx.moveTo(cx, headY - 24);
  ctx.lineTo(cx, headY - 7);
  ctx.lineTo(cx + 7, headY - 7);
  ctx.closePath();
  ctx.fill();

  // Hat band
  ctx.fillStyle = palette.metal.gold;
  ctx.fillRect(cx - 6, headY - 9, 12, 2);

  // Star on hat
  ctx.fillStyle = palette.metal.goldLight;
  ctx.fillRect(cx - 1, headY - 17, 2, 2);
  ctx.fillRect(cx - 2, headY - 16, 4, 1);

  // === Floating arcane particles ===
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const sx = cx + (rand() - 0.5) * 30;
    const sy = bodyTop - 10 + rand() * 40;
    ctx.globalAlpha = 0.3 + rand() * 0.4;
    ctx.fillStyle = rand() > 0.5 ? palette.magic.glowLight : palette.magic.crystalLight;
    ctx.fillRect(Math.floor(sx), Math.floor(sy), 1, 1);
  }
  ctx.restore();

  addNoise(ctx, 0, 0, W, H, 4, 42);
  return canvas;
}

module.exports = { generateMage };
