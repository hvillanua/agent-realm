const palette = require('../palette');
const { makeCanvas, addNoise, seededRandom } = require('../utils');

function generateWarrior() {
  const W = 48;
  const H = 64;
  const canvas = makeCanvas(W, H);
  const ctx = canvas.getContext('2d');
  const cx = W / 2;
  const baseY = H - 8;
  const rand = seededRandom(101);

  // === Shadow on ground ===
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = '#000';
  ctx.beginPath();
  ctx.ellipse(cx, baseY + 2, 10, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // === Legs (armored boots) ===
  // Left leg
  ctx.fillStyle = palette.metal.iron;
  ctx.fillRect(cx - 5, baseY - 14, 4, 10);
  ctx.fillStyle = palette.metal.ironDark;
  ctx.fillRect(cx - 5, baseY - 4, 5, 4); // boot
  // Right leg
  ctx.fillStyle = palette.metal.iron;
  ctx.fillRect(cx + 1, baseY - 14, 4, 10);
  ctx.fillStyle = palette.metal.ironDark;
  ctx.fillRect(cx + 1, baseY - 4, 5, 4); // boot

  // === Body (plate armor) ===
  const bodyTop = baseY - 30;

  // Torso armor
  ctx.fillStyle = palette.metal.ironLight;
  ctx.beginPath();
  ctx.moveTo(cx - 7, bodyTop + 4);
  ctx.lineTo(cx - 8, baseY - 14);
  ctx.lineTo(cx + 8, baseY - 14);
  ctx.lineTo(cx + 7, bodyTop + 4);
  ctx.closePath();
  ctx.fill();

  // Armor shading (right side darker)
  ctx.fillStyle = palette.metal.iron;
  ctx.beginPath();
  ctx.moveTo(cx, bodyTop + 4);
  ctx.lineTo(cx, baseY - 14);
  ctx.lineTo(cx + 8, baseY - 14);
  ctx.lineTo(cx + 7, bodyTop + 4);
  ctx.closePath();
  ctx.fill();

  // Chest plate highlight
  ctx.fillStyle = palette.metal.ironLight;
  ctx.fillRect(cx - 3, bodyTop + 7, 3, 4);

  // Belt
  ctx.fillStyle = palette.wood.dark;
  ctx.fillRect(cx - 7, baseY - 16, 14, 3);
  ctx.fillStyle = palette.metal.gold;
  ctx.fillRect(cx - 1, baseY - 16, 3, 3); // belt buckle

  // === Shield (left arm, facing viewer) ===
  ctx.fillStyle = palette.metal.ironDark;
  ctx.beginPath();
  ctx.moveTo(cx - 14, bodyTop + 6);
  ctx.lineTo(cx - 16, bodyTop + 14);
  ctx.lineTo(cx - 12, bodyTop + 20);
  ctx.lineTo(cx - 8, bodyTop + 14);
  ctx.lineTo(cx - 8, bodyTop + 6);
  ctx.closePath();
  ctx.fill();

  // Shield face
  ctx.fillStyle = palette.castle.banner;
  ctx.beginPath();
  ctx.moveTo(cx - 13, bodyTop + 7);
  ctx.lineTo(cx - 15, bodyTop + 14);
  ctx.lineTo(cx - 12, bodyTop + 19);
  ctx.lineTo(cx - 9, bodyTop + 14);
  ctx.lineTo(cx - 9, bodyTop + 7);
  ctx.closePath();
  ctx.fill();

  // Shield emblem (gold cross)
  ctx.fillStyle = palette.metal.gold;
  ctx.fillRect(cx - 13, bodyTop + 12, 3, 1);
  ctx.fillRect(cx - 12, bodyTop + 10, 1, 5);

  // === Sword (right arm) ===
  // Arm
  ctx.fillStyle = palette.metal.iron;
  ctx.fillRect(cx + 7, bodyTop + 6, 4, 12);

  // Sword blade
  ctx.fillStyle = palette.metal.ironLight;
  ctx.fillRect(cx + 10, bodyTop - 14, 2, 20);
  // Sword tip
  ctx.fillStyle = palette.metal.ironLight;
  ctx.beginPath();
  ctx.moveTo(cx + 10, bodyTop - 16);
  ctx.lineTo(cx + 11, bodyTop - 18);
  ctx.lineTo(cx + 12, bodyTop - 16);
  ctx.closePath();
  ctx.fill();
  // Sword guard
  ctx.fillStyle = palette.metal.gold;
  ctx.fillRect(cx + 8, bodyTop + 5, 6, 2);
  // Sword handle
  ctx.fillStyle = palette.wood.dark;
  ctx.fillRect(cx + 10, bodyTop + 7, 2, 5);

  // === Shoulders (pauldrons) ===
  ctx.fillStyle = palette.metal.ironLight;
  ctx.beginPath();
  ctx.arc(cx - 8, bodyTop + 5, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + 8, bodyTop + 5, 4, 0, Math.PI * 2);
  ctx.fill();
  // Pauldron detail
  ctx.fillStyle = palette.metal.iron;
  ctx.beginPath();
  ctx.arc(cx - 8, bodyTop + 5, 4, 0, Math.PI);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(cx + 8, bodyTop + 5, 4, 0, Math.PI);
  ctx.fill();

  // === Head ===
  const headY = bodyTop - 2;

  // Helmet
  ctx.fillStyle = palette.metal.iron;
  ctx.beginPath();
  ctx.arc(cx, headY - 4, 6, 0, Math.PI * 2);
  ctx.fill();

  // Helmet visor
  ctx.fillStyle = palette.metal.ironDark;
  ctx.fillRect(cx - 4, headY - 3, 8, 3);

  // Eye slit
  ctx.fillStyle = '#1a1a20';
  ctx.fillRect(cx - 3, headY - 2, 6, 1);

  // Helmet crest/plume
  ctx.fillStyle = palette.castle.banner;
  ctx.beginPath();
  ctx.moveTo(cx, headY - 10);
  ctx.lineTo(cx - 2, headY - 5);
  ctx.lineTo(cx + 2, headY - 5);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(cx - 1, headY - 13, 2, 5);

  // === Cape flowing behind ===
  ctx.save();
  ctx.globalAlpha = 0.8;
  ctx.fillStyle = palette.castle.banner;
  ctx.beginPath();
  ctx.moveTo(cx - 5, bodyTop + 2);
  ctx.lineTo(cx + 5, bodyTop + 2);
  ctx.lineTo(cx + 7, baseY - 6);
  ctx.lineTo(cx - 7, baseY - 8);
  ctx.closePath();
  ctx.fill();
  // Cape shading
  ctx.fillStyle = '#901818';
  ctx.beginPath();
  ctx.moveTo(cx, bodyTop + 2);
  ctx.lineTo(cx + 5, bodyTop + 2);
  ctx.lineTo(cx + 7, baseY - 6);
  ctx.lineTo(cx, baseY - 7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  addNoise(ctx, 0, 0, W, H, 5, 42);
  return canvas;
}

module.exports = { generateWarrior };
