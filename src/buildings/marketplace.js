const palette = require('../palette');
const {
  makeCanvas, addNoise, seededRandom,
} = require('../utils');

function generateMarketplace() {
  const W = 160;
  const H = 112;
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

  const baseY = H - 24;
  const rand = seededRandom(888);

  // === Ground platform / cobblestones ===
  ctx.fillStyle = '#8a8070';
  ctx.beginPath();
  ctx.moveTo(cx, baseY - 20);
  ctx.lineTo(cx + 60, baseY);
  ctx.lineTo(cx, baseY + 20);
  ctx.lineTo(cx - 60, baseY);
  ctx.closePath();
  ctx.fill();

  // Cobblestone detail
  ctx.save();
  ctx.globalAlpha = 0.2;
  for (let i = 0; i < 30; i++) {
    let u = rand(), v = rand();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const px = cx + (u - v) * 55;
    const py = baseY + (u + v - 1) * 18;
    ctx.fillStyle = rand() > 0.5 ? '#9a9080' : '#7a7060';
    ctx.fillRect(px, py, 3 + rand() * 3, 2 + rand() * 2);
  }
  ctx.restore();

  // === Three market stalls ===
  const stalls = [
    { x: cx - 35, y: baseY - 8, color: '#c03030', label: 'fruit' },
    { x: cx, y: baseY + 4, color: '#2040a0', label: 'cloth' },
    { x: cx + 35, y: baseY - 4, color: '#c0a020', label: 'goods' },
  ];

  for (const stall of stalls) {
    const sx = stall.x;
    const sy = stall.y;

    // Wooden counter/table
    const tableW = 28;
    const tableH = 14;
    const tableDepth = 10;

    // Counter top
    ctx.fillStyle = palette.wood.base;
    ctx.beginPath();
    ctx.moveTo(sx, sy - tableH / 2);
    ctx.lineTo(sx + tableW / 2, sy);
    ctx.lineTo(sx, sy + tableH / 2);
    ctx.lineTo(sx - tableW / 2, sy);
    ctx.closePath();
    ctx.fill();

    // Counter front (left face)
    ctx.fillStyle = palette.wood.dark;
    ctx.beginPath();
    ctx.moveTo(sx - tableW / 2, sy);
    ctx.lineTo(sx, sy + tableH / 2);
    ctx.lineTo(sx, sy + tableH / 2 + tableDepth);
    ctx.lineTo(sx - tableW / 2, sy + tableDepth);
    ctx.closePath();
    ctx.fill();

    // Counter front (right face)
    ctx.fillStyle = palette.wood.shadow;
    ctx.beginPath();
    ctx.moveTo(sx + tableW / 2, sy);
    ctx.lineTo(sx, sy + tableH / 2);
    ctx.lineTo(sx, sy + tableH / 2 + tableDepth);
    ctx.lineTo(sx + tableW / 2, sy + tableDepth);
    ctx.closePath();
    ctx.fill();

    // Awning / canopy above
    const awningH = 28;
    const awningW = tableW + 8;
    const awningIso = tableH + 4;

    // Poles
    ctx.fillStyle = palette.wood.base;
    ctx.fillRect(sx - tableW / 2 - 1, sy - awningH, 2, awningH + 5);
    ctx.fillRect(sx + tableW / 2 - 1, sy - awningH + 4, 2, awningH + 1);

    // Awning fabric - left slope
    ctx.fillStyle = stall.color;
    ctx.beginPath();
    ctx.moveTo(sx - 2, sy - awningH - 4);
    ctx.lineTo(sx - awningW / 2 - 2, sy - awningH + 8);
    ctx.lineTo(sx - 2, sy - awningH + awningIso / 2 + 8);
    ctx.closePath();
    ctx.fill();

    // Awning fabric - right slope
    const darkerColor = stall.label === 'fruit' ? '#901818' :
      stall.label === 'cloth' ? '#183080' : '#908018';
    ctx.fillStyle = darkerColor;
    ctx.beginPath();
    ctx.moveTo(sx - 2, sy - awningH - 4);
    ctx.lineTo(sx + awningW / 2 + 2, sy - awningH + 8);
    ctx.lineTo(sx - 2, sy - awningH + awningIso / 2 + 8);
    ctx.closePath();
    ctx.fill();

    // Striped pattern on awning
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    for (let stripe = 1; stripe < 4; stripe++) {
      const t = stripe / 4;
      ctx.beginPath();
      ctx.moveTo(sx - 2 - awningW / 2 * t, sy - awningH - 4 + 12 * t);
      ctx.lineTo(sx - 2 + awningW / 2 * t, sy - awningH - 4 + 12 * t);
      ctx.stroke();
    }
    ctx.restore();

    // Wares on counter
    if (stall.label === 'fruit') {
      // Fruit piles
      const fruits = ['#e04040', '#e0a020', '#40a040', '#e06020'];
      for (let f = 0; f < 6; f++) {
        ctx.fillStyle = fruits[Math.floor(rand() * fruits.length)];
        const fx = sx - 8 + rand() * 16;
        const fy = sy - tableH / 2 - 2 + rand() * 4;
        ctx.beginPath();
        ctx.arc(fx, fy, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (stall.label === 'cloth') {
      // Fabric rolls
      const fabrics = ['#c04040', '#4040c0', '#c0c040', '#40c040'];
      for (let f = 0; f < 3; f++) {
        ctx.fillStyle = fabrics[f];
        const fx = sx - 6 + f * 5;
        const fy = sy - 3 + f * 2;
        ctx.fillRect(fx, fy - 4, 4, 4);
        ctx.fillStyle = fabrics[f + 1] || fabrics[0];
        ctx.fillRect(fx, fy - 6, 4, 2);
      }
    } else {
      // Various goods - pots, jars
      for (let g = 0; g < 4; g++) {
        const gx = sx - 8 + g * 5;
        const gy = sy - tableH / 2 - 1 + (g % 2) * 2;
        ctx.fillStyle = g % 2 === 0 ? '#a06030' : '#806040';
        ctx.fillRect(gx, gy - 4, 3, 4);
        ctx.fillStyle = '#604020';
        ctx.fillRect(gx, gy - 5, 3, 1);
      }
    }
  }

  // === Crates and barrels around the edges ===
  // Crate stack
  const crateX = cx - 58;
  const crateY = baseY - 2;
  ctx.fillStyle = palette.wood.base;
  ctx.fillRect(crateX, crateY - 6, 8, 8);
  ctx.fillStyle = palette.wood.dark;
  ctx.fillRect(crateX + 8, crateY - 4, 4, 6);
  // Crate lines
  ctx.strokeStyle = palette.wood.shadow;
  ctx.lineWidth = 0.5;
  ctx.strokeRect(crateX, crateY - 6, 8, 8);

  // Second crate on top
  ctx.fillStyle = palette.wood.light;
  ctx.fillRect(crateX + 1, crateY - 12, 6, 6);
  ctx.strokeRect(crateX + 1, crateY - 12, 6, 6);

  // Barrel
  const bx = cx + 55;
  const by = baseY + 2;
  ctx.fillStyle = palette.wood.dark;
  ctx.beginPath();
  ctx.ellipse(bx, by - 2, 4, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = palette.wood.base;
  ctx.fillRect(bx - 4, by - 2, 8, 7);
  ctx.fillStyle = palette.wood.dark;
  ctx.beginPath();
  ctx.ellipse(bx, by + 5, 4, 2.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = palette.metal.iron;
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(bx - 4, by);
  ctx.lineTo(bx + 4, by);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(bx - 4, by + 3);
  ctx.lineTo(bx + 4, by + 3);
  ctx.stroke();

  addNoise(ctx, 0, 0, W, H, 6, 42);

  return canvas;
}

module.exports = { generateMarketplace };
