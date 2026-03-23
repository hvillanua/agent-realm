const { createCanvas } = require('@napi-rs/canvas');

// Standard isometric tile dimensions
const TILE_W = 128;
const TILE_H = 64;

/**
 * Create a canvas with transparent background
 */
function makeCanvas(w, h) {
  return createCanvas(w, h);
}

/**
 * Convert hex color to RGBA components
 */
function hexToRgb(hex) {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return { r, g, b };
}

/**
 * Darken a hex color by a factor (0-1)
 */
function darken(hex, factor) {
  const { r, g, b } = hexToRgb(hex);
  const f = 1 - factor;
  return `rgb(${Math.floor(r * f)}, ${Math.floor(g * f)}, ${Math.floor(b * f)})`;
}

/**
 * Lighten a hex color by a factor (0-1)
 */
function lighten(hex, factor) {
  const { r, g, b } = hexToRgb(hex);
  return `rgb(${Math.min(255, Math.floor(r + (255 - r) * factor))}, ${Math.min(255, Math.floor(g + (255 - g) * factor))}, ${Math.min(255, Math.floor(b + (255 - b) * factor))})`;
}

/**
 * Simple seeded random for reproducible noise
 */
function seededRandom(seed) {
  let s = seed;
  return function () {
    s = (s * 16807 + 0) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/**
 * Draw a filled isometric diamond (flat tile base)
 * cx, cy = center of the diamond
 */
function drawIsoDiamond(ctx, cx, cy, w, h, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(cx, cy - h / 2);        // top
  ctx.lineTo(cx + w / 2, cy);        // right
  ctx.lineTo(cx, cy + h / 2);        // bottom
  ctx.lineTo(cx - w / 2, cy);        // left
  ctx.closePath();
  ctx.fill();
}

/**
 * Draw an isometric diamond outline
 */
function strokeIsoDiamond(ctx, cx, cy, w, h, color, lineWidth = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = lineWidth;
  ctx.beginPath();
  ctx.moveTo(cx, cy - h / 2);
  ctx.lineTo(cx + w / 2, cy);
  ctx.lineTo(cx, cy + h / 2);
  ctx.lineTo(cx - w / 2, cy);
  ctx.closePath();
  ctx.stroke();
}

/**
 * Draw a 3D isometric block (cuboid) with three visible faces
 * cx, cy = center of the top face
 * w, h = isometric width and height of the top face
 * depth = pixel depth (height of the block going down)
 */
function drawIsoBlock(ctx, cx, cy, w, h, depth, topColor, leftColor, rightColor) {
  // Top face
  drawIsoDiamond(ctx, cx, cy, w, h, topColor);

  // Left face
  ctx.fillStyle = leftColor;
  ctx.beginPath();
  ctx.moveTo(cx - w / 2, cy);           // top-left of diamond
  ctx.lineTo(cx, cy + h / 2);           // bottom of diamond
  ctx.lineTo(cx, cy + h / 2 + depth);   // bottom + depth
  ctx.lineTo(cx - w / 2, cy + depth);   // left + depth
  ctx.closePath();
  ctx.fill();

  // Right face
  ctx.fillStyle = rightColor;
  ctx.beginPath();
  ctx.moveTo(cx + w / 2, cy);           // top-right of diamond
  ctx.lineTo(cx, cy + h / 2);           // bottom of diamond
  ctx.lineTo(cx, cy + h / 2 + depth);   // bottom + depth
  ctx.lineTo(cx + w / 2, cy + depth);   // right + depth
  ctx.closePath();
  ctx.fill();
}

/**
 * Draw an isometric rectangular wall/panel
 * For building walls in isometric view
 */
function drawIsoWall(ctx, x1, y1, x2, y2, height, color, shadowColor) {
  // Front face
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineTo(x2, y2 + height);
  ctx.lineTo(x1, y1 + height);
  ctx.closePath();
  ctx.fill();
}

/**
 * Add pixel noise/texture to a region for that hand-painted HoMM feel
 */
function addNoise(ctx, x, y, w, h, intensity = 15, seed = 42) {
  const rand = seededRandom(seed);
  const imageData = ctx.getImageData(x, y, w, h);
  const data = imageData.data;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] === 0) continue; // skip transparent pixels
    const noise = (rand() - 0.5) * intensity * 2;
    data[i] = Math.max(0, Math.min(255, data[i] + noise));
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + noise));
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + noise));
  }
  ctx.putImageData(imageData, x, y);
}

/**
 * Add texture dots/details scattered within an iso diamond
 */
function addDiamondDetails(ctx, cx, cy, w, h, colors, count, seed = 1) {
  const rand = seededRandom(seed);
  for (let i = 0; i < count; i++) {
    // Random point within diamond using parametric coords
    let u = rand();
    let v = rand();
    if (u + v > 1) { u = 1 - u; v = 1 - v; }
    const side = rand() > 0.5 ? 1 : -1;

    const px = cx + (u * w / 2) * side - (v * w / 2) * side * (rand() > 0.5 ? 1 : -1);
    const py = cy - h / 2 + u * h / 2 + v * h / 2;

    // Clamp within diamond bounds (rough check)
    const relX = Math.abs(px - cx) / (w / 2);
    const relY = Math.abs(py - cy) / (h / 2);
    if (relX + relY > 0.9) continue;

    const color = colors[Math.floor(rand() * colors.length)];
    const size = 1 + Math.floor(rand() * 2);
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(px), Math.floor(py), size, size);
  }
}

/**
 * Draw a small flag on a pole
 */
function drawFlag(ctx, x, y, flagColor, poleHeight = 16) {
  // Pole
  ctx.fillStyle = '#555555';
  ctx.fillRect(x, y - poleHeight, 1, poleHeight);

  // Flag (small triangle/rectangle waving)
  ctx.fillStyle = flagColor;
  ctx.beginPath();
  ctx.moveTo(x + 1, y - poleHeight);
  ctx.lineTo(x + 8, y - poleHeight + 2);
  ctx.lineTo(x + 7, y - poleHeight + 5);
  ctx.lineTo(x + 1, y - poleHeight + 4);
  ctx.closePath();
  ctx.fill();
}

/**
 * Draw a simple isometric tree (pine style)
 */
function drawPineTree(ctx, x, y, scale = 1) {
  const s = scale;
  // Trunk
  ctx.fillStyle = '#6b4420';
  ctx.fillRect(x - 1 * s, y - 4 * s, 3 * s, 6 * s);

  // Three layers of foliage (bottom to top)
  const layers = [
    { w: 14, h: 6, yOff: -6 },
    { w: 11, h: 5, yOff: -10 },
    { w: 8, h: 4, yOff: -13 },
    { w: 4, h: 3, yOff: -15 },
  ];

  for (const layer of layers) {
    const lw = layer.w * s;
    const lh = layer.h * s;
    const ly = y + layer.yOff * s;

    // Dark layer
    ctx.fillStyle = '#1a4a1a';
    ctx.beginPath();
    ctx.moveTo(x, ly - lh);
    ctx.lineTo(x + lw / 2, ly);
    ctx.lineTo(x - lw / 2, ly);
    ctx.closePath();
    ctx.fill();

    // Light highlight on right
    ctx.fillStyle = '#2a5a28';
    ctx.beginPath();
    ctx.moveTo(x, ly - lh);
    ctx.lineTo(x + lw / 2 - 1, ly);
    ctx.lineTo(x, ly - 1);
    ctx.closePath();
    ctx.fill();
  }
}

/**
 * Draw a deciduous tree (oak style)
 */
function drawOakTree(ctx, x, y, scale = 1) {
  const s = scale;
  // Trunk
  ctx.fillStyle = '#6b4420';
  ctx.fillRect(x - 2 * s, y - 3 * s, 4 * s, 8 * s);

  // Canopy - rounded blob shape with multiple circles
  const canopyColor = '#3a7a2a';
  const canopyDark = '#2a6020';
  const canopyLight = '#4a8a3a';

  // Shadow layer
  ctx.fillStyle = canopyDark;
  drawEllipse(ctx, x + 1, y - 10 * s, 10 * s, 8 * s);

  // Main canopy
  ctx.fillStyle = canopyColor;
  drawEllipse(ctx, x, y - 12 * s, 10 * s, 8 * s);

  // Highlight blobs
  ctx.fillStyle = canopyLight;
  drawEllipse(ctx, x - 3 * s, y - 14 * s, 5 * s, 4 * s);
  drawEllipse(ctx, x + 2 * s, y - 13 * s, 4 * s, 3 * s);
}

/**
 * Draw a filled ellipse
 */
function drawEllipse(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
  ctx.fill();
}

/**
 * Draw stone/brick texture on a surface
 */
function drawBrickPattern(ctx, x, y, w, h, brickColor, mortarColor, brickW = 8, brickH = 4) {
  ctx.fillStyle = brickColor;
  ctx.fillRect(x, y, w, h);

  ctx.fillStyle = mortarColor;
  for (let row = 0; row < Math.ceil(h / brickH); row++) {
    const py = y + row * brickH;
    // Horizontal mortar line
    ctx.fillRect(x, py, w, 1);
    // Vertical mortar lines (offset every other row)
    const offset = (row % 2) * (brickW / 2);
    for (let col = 0; col < Math.ceil(w / brickW) + 1; col++) {
      const px = x + col * brickW + offset;
      if (px >= x && px <= x + w) {
        ctx.fillRect(px, py, 1, brickH);
      }
    }
  }
}

/**
 * Draw a shadow blob beneath a building
 */
function drawShadow(ctx, cx, cy, w, h) {
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.ellipse(cx + 4, cy + 2, w / 2, h / 2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draw crenellations (castle wall top)
 */
function drawCrenellations(ctx, x, y, width, color, merlonW = 4, merlonH = 4, gap = 3) {
  ctx.fillStyle = color;
  for (let px = x; px < x + width; px += merlonW + gap) {
    ctx.fillRect(px, y - merlonH, merlonW, merlonH);
  }
}

/**
 * Draw smoke particles
 */
function drawSmoke(ctx, x, y, seed = 99) {
  const rand = seededRandom(seed);
  ctx.save();
  for (let i = 0; i < 5; i++) {
    const sx = x + (rand() - 0.5) * 6;
    const sy = y - i * 4 - rand() * 3;
    const radius = 2 + rand() * 3;
    ctx.globalAlpha = 0.15 - i * 0.025;
    ctx.fillStyle = '#b0b0c0';
    ctx.beginPath();
    ctx.arc(sx, sy, radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Draw a window with warm glow
 */
function drawWindow(ctx, x, y, w, h, glowing = true) {
  if (glowing) {
    // Glow behind
    ctx.save();
    ctx.globalAlpha = 0.3;
    ctx.fillStyle = '#e8c840';
    ctx.fillRect(x - 1, y - 1, w + 2, h + 2);
    ctx.restore();
  }
  // Window frame
  ctx.fillStyle = '#3a3020';
  ctx.fillRect(x, y, w, h);
  // Window pane (lit)
  ctx.fillStyle = glowing ? '#e8c840' : '#4a6080';
  ctx.fillRect(x + 1, y + 1, w - 2, h - 2);
  // Cross frame
  ctx.fillStyle = '#3a3020';
  ctx.fillRect(x + Math.floor(w / 2), y, 1, h);
  ctx.fillRect(x, y + Math.floor(h / 2), w, 1);
}

/**
 * Draw a wooden door
 */
function drawDoor(ctx, x, y, w, h, color = '#6b4420') {
  ctx.fillStyle = darken(color, 0.2);
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x + 1, y + 1, w - 2, h - 1);
  // Planks
  ctx.fillStyle = darken(color, 0.1);
  ctx.fillRect(x + Math.floor(w / 2), y, 1, h);
  // Handle
  ctx.fillStyle = '#d4a017';
  ctx.fillRect(x + w - 3, y + Math.floor(h / 2), 1, 1);
}

module.exports = {
  TILE_W,
  TILE_H,
  makeCanvas,
  hexToRgb,
  darken,
  lighten,
  seededRandom,
  drawIsoDiamond,
  strokeIsoDiamond,
  drawIsoBlock,
  drawIsoWall,
  addNoise,
  addDiamondDetails,
  drawFlag,
  drawPineTree,
  drawOakTree,
  drawEllipse,
  drawBrickPattern,
  drawShadow,
  drawCrenellations,
  drawSmoke,
  drawWindow,
  drawDoor,
};
