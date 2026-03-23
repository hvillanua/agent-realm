const palette = require('../palette');
const { makeCanvas, addNoise, seededRandom } = require('../utils');

function generateRanger() {
  const W = 48;
  const H = 64;
  const canvas = makeCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const cx = W / 2;
  const baseY = H - 8;
  const rand = seededRandom(303);

  // === Shadow on ground ===
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 2, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  const bodyTop = baseY - 30;

  // === Legs (leather boots) ===
  // Left leg
  ctx.fillStyle = '#5a4a30';
  ctx.fillRect(cx - 5, baseY - 14, 4, 10);
  ctx.fillStyle = palette.wood.dark;
  ctx.fillRect(cx - 5, baseY - 4, 5, 4); // boot
  // Right leg
  ctx.fillStyle = '#5a4a30';
  ctx.fillRect(cx + 1, baseY - 14, 4, 10);
  ctx.fillStyle = palette.wood.dark;
  ctx.fillRect(cx + 1, baseY - 4, 5, 4); // boot

  // === Body (leather tunic) ===
  // Torso
  ctx.fillStyle = '#4a6838';
  ctx.beginPath();
  ctx.moveTo(cx - 7, bodyTop + 4);
  ctx.lineTo(cx - 7, baseY - 14);
  ctx.lineTo(cx + 7, baseY - 14);
  ctx.lineTo(cx + 7, bodyTop + 4);
  ctx.closePath();
  ctx.fill();

  // Darker right side
  ctx.fillStyle = '#3a5828';
  ctx.beginPath();
  ctx.moveTo(cx, bodyTop + 4);
  ctx.lineTo(cx, baseY - 14);
  ctx.lineTo(cx + 7, baseY - 14);
  ctx.lineTo(cx + 7, bodyTop + 4);
  ctx.closePath();
  ctx.fill();

  // Belt with pouches
  ctx.fillStyle = palette.wood.dark;
  ctx.fillRect(cx - 7, baseY - 16, 14, 2);
  ctx.fillStyle = palette.metal.iron;
  ctx.fillRect(cx - 1, baseY - 16, 2, 2); // buckle
  // Pouch
  ctx.fillStyle = '#5a4a30';
  ctx.fillRect(cx + 4, baseY - 15, 3, 4);
  ctx.fillStyle = '#4a3a20';
  ctx.fillRect(cx + 4, baseY - 15, 3, 1);

  // === Cloak (draped over shoulders) ===
  ctx.save();
  ctx.globalAlpha = 0.85;
  ctx.fillStyle = '#3a5030';
  ctx.beginPath();
  ctx.moveTo(cx - 6, bodyTop + 2);
  ctx.lineTo(cx + 6, bodyTop + 2);
  ctx.lineTo(cx + 8, baseY - 10);
  ctx.lineTo(cx - 8, baseY - 8);
  ctx.closePath();
  ctx.fill();
  // Cloak darker side
  ctx.fillStyle = '#2a4020';
  ctx.beginPath();
  ctx.moveTo(cx, bodyTop + 2);
  ctx.lineTo(cx + 6, bodyTop + 2);
  ctx.lineTo(cx + 8, baseY - 10);
  ctx.lineTo(cx, baseY - 9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // === Arms ===
  // Left arm (holding bow)
  ctx.fillStyle = '#4a6838';
  ctx.fillRect(cx - 10, bodyTop + 6, 4, 10);
  // Right arm (pulling string)
  ctx.fillStyle = '#3a5828';
  ctx.fillRect(cx + 6, bodyTop + 6, 4, 10);

  // Hand
  ctx.fillStyle = '#d0b890';
  ctx.fillRect(cx - 10, bodyTop + 15, 3, 3);

  // === Bow (left side) ===
  // Bow arc
  ctx.strokeStyle = palette.wood.base;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx - 14, bodyTop + 8, 16, -Math.PI * 0.4, Math.PI * 0.4);
  ctx.stroke();

  // Bowstring
  ctx.strokeStyle = '#c0c0c0';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(cx - 14 + 16 * Math.cos(-Math.PI * 0.4), bodyTop + 8 + 16 * Math.sin(-Math.PI * 0.4));
  ctx.lineTo(cx - 14 + 16 * Math.cos(Math.PI * 0.4), bodyTop + 8 + 16 * Math.sin(Math.PI * 0.4));
  ctx.stroke();

  // Arrow nocked
  ctx.fillStyle = palette.wood.base;
  ctx.fillRect(cx - 13, bodyTop + 7, 16, 1);
  // Arrowhead
  ctx.fillStyle = palette.metal.ironLight;
  ctx.beginPath();
  ctx.moveTo(cx + 4, bodyTop + 7);
  ctx.lineTo(cx + 2, bodyTop + 6);
  ctx.lineTo(cx + 2, bodyTop + 9);
  ctx.closePath();
  ctx.fill();
  // Fletching
  ctx.fillStyle = '#e0e0e0';
  ctx.beginPath();
  ctx.moveTo(cx - 12, bodyTop + 6);
  ctx.lineTo(cx - 10, bodyTop + 7);
  ctx.lineTo(cx - 12, bodyTop + 8);
  ctx.closePath();
  ctx.fill();

  // === Quiver on back ===
  ctx.fillStyle = '#5a4a30';
  ctx.fillRect(cx + 3, bodyTop - 2, 4, 16);
  // Arrow tips poking out
  ctx.fillStyle = palette.metal.ironLight;
  for (let i = 0; i < 3; i++) {
    ctx.fillRect(cx + 3 + i, bodyTop - 4 - i, 1, 3);
  }

  // === Shoulders ===
  ctx.fillStyle = '#4a6838';
  ctx.beginPath();
  ctx.arc(cx - 7, bodyTop + 5, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + 7, bodyTop + 5, 3, 0, Math.PI * 2);
  ctx.fill();

  // === Head ===
  const headY = bodyTop;

  // Face
  ctx.fillStyle = '#d0b890';
  ctx.beginPath();
  ctx.arc(cx, headY - 3, 5, 0, Math.PI * 2);
  ctx.fill();

  // Eyes (sharp, focused)
  ctx.fillStyle = '#2a5020';
  ctx.fillRect(cx - 3, headY - 4, 2, 2);
  ctx.fillRect(cx + 1, headY - 4, 2, 2);
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(cx - 2, headY - 4, 1, 1);
  ctx.fillRect(cx + 2, headY - 4, 1, 1);

  // === Hood ===
  ctx.fillStyle = '#3a5030';
  ctx.beginPath();
  ctx.arc(cx, headY - 4, 7, Math.PI, 0);
  ctx.fill();

  // Hood edge
  ctx.fillStyle = '#2a4020';
  ctx.beginPath();
  ctx.arc(cx, headY - 4, 7, Math.PI + 0.3, -0.3);
  ctx.lineTo(cx + 6, headY - 1);
  ctx.lineTo(cx - 6, headY - 1);
  ctx.closePath();
  ctx.fill();

  // Hood point
  ctx.fillStyle = '#3a5030';
  ctx.beginPath();
  ctx.moveTo(cx, headY - 11);
  ctx.lineTo(cx - 3, headY - 5);
  ctx.lineTo(cx + 3, headY - 5);
  ctx.closePath();
  ctx.fill();

  addNoise(ctx, 0, 0, W, H, 4, 42);
  return canvas;
}

module.exports = { generateRanger };
