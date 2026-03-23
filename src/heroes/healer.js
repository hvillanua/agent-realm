const palette = require('../palette');
const { makeCanvas, addNoise, seededRandom } = require('../utils');

function generateHealer() {
  const W = 48;
  const H = 64;
  const canvas = makeCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const cx = W / 2;
  const baseY = H - 8;
  const rand = seededRandom(404);

  // === Shadow on ground ===
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 2, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const bodyTop = baseY - 32;

  // === Robe (white/gold, long) ===
  // Main robe
  ctx.fillStyle = '#e0d8d0';
  ctx.beginPath();
  ctx.moveTo(cx - 8, bodyTop + 6);
  ctx.lineTo(cx - 11, baseY);
  ctx.lineTo(cx + 11, baseY);
  ctx.lineTo(cx + 8, bodyTop + 6);
  ctx.closePath();
  ctx.fill();

  // Robe darker right side
  ctx.fillStyle = '#c8c0b8';
  ctx.beginPath();
  ctx.moveTo(cx, bodyTop + 6);
  ctx.lineTo(cx, baseY);
  ctx.lineTo(cx + 11, baseY);
  ctx.lineTo(cx + 8, bodyTop + 6);
  ctx.closePath();
  ctx.fill();

  // Robe hem flare
  ctx.fillStyle = '#e0d8d0';
  ctx.beginPath();
  ctx.moveTo(cx - 11, baseY);
  ctx.lineTo(cx - 13, baseY + 2);
  ctx.lineTo(cx + 13, baseY + 2);
  ctx.lineTo(cx + 11, baseY);
  ctx.closePath();
  ctx.fill();

  // Gold trim at bottom
  ctx.fillStyle = palette.metal.gold;
  ctx.fillRect(cx - 11, baseY - 1, 22, 1);

  // Central tabard stripe
  ctx.fillStyle = palette.metal.gold;
  ctx.fillRect(cx - 2, bodyTop + 8, 4, baseY - bodyTop - 10);
  // Cross emblem on tabard
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 3, bodyTop + 14, 6, 2);
  ctx.fillRect(cx - 1, bodyTop + 12, 2, 6);

  // Sash
  ctx.fillStyle = palette.metal.goldDark;
  ctx.fillRect(cx - 8, bodyTop + 18, 16, 2);

  // === Sleeves/arms ===
  // Left arm (holding staff)
  ctx.fillStyle = '#e0d8d0';
  ctx.fillRect(cx - 11, bodyTop + 8, 4, 12);
  // Right arm (extended with healing glow)
  ctx.fillStyle = '#c8c0b8';
  ctx.fillRect(cx + 7, bodyTop + 8, 4, 10);

  // Right hand with healing light
  ctx.fillStyle = '#e0c8a0';
  ctx.fillRect(cx + 8, bodyTop + 17, 3, 3);

  // Healing glow from right hand
  ctx.save();
  for (let r = 10; r > 0; r -= 2) {
    ctx.globalAlpha = 0.05;
    ctx.fillStyle = '#80e080';
    ctx.beginPath();
    ctx.arc(cx + 9, bodyTop + 16, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // Bright healing center
  ctx.fillStyle = '#60e060';
  ctx.globalAlpha = 0.7;
  ctx.beginPath();
  ctx.arc(cx + 9, bodyTop + 16, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.globalAlpha = 0.5;
  ctx.fillRect(cx + 8, bodyTop + 15, 2, 2);
  ctx.globalAlpha = 1;

  // === Staff (left side) - healing staff with ankh/cross ===
  // Staff pole
  ctx.fillStyle = '#c8b880';
  ctx.fillRect(cx - 13, bodyTop - 12, 2, 44);

  // Staff head - golden cross/ankh
  ctx.fillStyle = palette.metal.gold;
  // Vertical bar
  ctx.fillRect(cx - 13, bodyTop - 18, 2, 8);
  // Horizontal bar
  ctx.fillRect(cx - 16, bodyTop - 16, 8, 2);
  // Circle at top
  ctx.fillStyle = palette.metal.goldLight;
  ctx.beginPath();
  ctx.arc(cx - 12, bodyTop - 20, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = palette.metal.gold;
  ctx.beginPath();
  ctx.arc(cx - 12, bodyTop - 20, 2, 0, Math.PI * 2);
  ctx.fill();

  // Healing glow around staff head
  ctx.save();
  for (let r = 8; r > 0; r -= 2) {
    ctx.globalAlpha = 0.04;
    ctx.fillStyle = '#80e080';
    ctx.beginPath();
    ctx.arc(cx - 12, bodyTop - 18, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // === Shoulders ===
  ctx.fillStyle = '#e0d8d0';
  ctx.beginPath();
  ctx.arc(cx - 8, bodyTop + 7, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + 8, bodyTop + 7, 3, 0, Math.PI * 2);
  ctx.fill();

  // === Head ===
  const headY = bodyTop + 2;

  // Face
  ctx.fillStyle = '#e0c8a0';
  ctx.beginPath();
  ctx.arc(cx, headY - 3, 5, 0, Math.PI * 2);
  ctx.fill();

  // Eyes (gentle, wise)
  ctx.fillStyle = '#5080a0';
  ctx.fillRect(cx - 3, headY - 4, 2, 2);
  ctx.fillRect(cx + 1, headY - 4, 2, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 3, headY - 4, 1, 1);
  ctx.fillRect(cx + 1, headY - 4, 1, 1);

  // Hair (shoulder-length, light)
  ctx.fillStyle = '#c8b880';
  ctx.beginPath();
  ctx.arc(cx, headY - 4, 6, Math.PI, 0);
  ctx.fill();
  // Side hair
  ctx.fillRect(cx - 6, headY - 4, 2, 8);
  ctx.fillRect(cx + 4, headY - 4, 2, 8);

  // Circlet/halo
  ctx.fillStyle = palette.metal.gold;
  ctx.fillRect(cx - 5, headY - 8, 10, 1);
  // Central gem
  ctx.fillStyle = '#60e060';
  ctx.fillRect(cx - 1, headY - 9, 2, 2);

  // === Floating healing particles ===
  ctx.save();
  for (let i = 0; i < 6; i++) {
    const sx = cx + (rand() - 0.5) * 28;
    const sy = bodyTop - 5 + rand() * 35;
    ctx.globalAlpha = 0.2 + rand() * 0.3;
    ctx.fillStyle = rand() > 0.5 ? '#80e080' : '#ffffff';
    ctx.fillRect(Math.floor(sx), Math.floor(sy), 1, 1);
  }
  ctx.restore();

  addNoise(ctx, 0, 0, W, H, 4, 42);
  return canvas;
}

module.exports = { generateHealer };
