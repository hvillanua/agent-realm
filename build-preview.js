#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;

function toDataURI(filePath) {
  const buf = fs.readFileSync(filePath);
  return 'data:image/png;base64,' + buf.toString('base64');
}

function loadAssets(dir) {
  const absDir = path.join(ROOT, dir);
  const files = fs.readdirSync(absDir).filter(f => f.endsWith('.png')).sort();
  const map = {};
  for (const f of files) {
    const key = dir + '/' + f;          // e.g. "assets/terrain/grass.png"
    map[key] = toDataURI(path.join(absDir, f));
  }
  return map;
}

const assets = {
  ...loadAssets('assets/terrain'),
  ...loadAssets('assets/buildings'),
  ...loadAssets('assets/heroes'),
};

// Build a JS lookup object literal
const assetEntries = Object.entries(assets)
  .map(([k, v]) => `    ${JSON.stringify(k)}: ${JSON.stringify(v)}`)
  .join(',\n');

const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=yes">
  <title>HoMM-Style Isometric Asset Preview</title>
  <style>
    * { box-sizing: border-box; }
    body {
      background: #1a1a2e; color: #eee; font-family: monospace;
      margin: 0; padding: 16px;
    }
    h1 { color: #e8c840; font-size: clamp(18px, 5vw, 28px); }
    h2 { color: #80b8e8; margin-top: 30px; font-size: clamp(14px, 4vw, 20px); }
    p { font-size: 14px; line-height: 1.5; }

    .gallery {
      display: flex; flex-wrap: wrap; gap: 12px; align-items: end;
    }
    .asset {
      text-align: center; background: #2a2a4e;
      padding: 10px; border-radius: 8px; border: 1px solid #3a3a5e;
      min-width: 100px; flex: 0 0 auto;
    }
    .asset img {
      image-rendering: pixelated; display: block;
      margin: 0 auto 6px; max-width: 128px; height: auto;
    }
    .asset .name { font-size: 12px; color: #aaa; }
    .asset .size { font-size: 10px; color: #666; }

    .iso-grid-wrapper {
      margin-top: 30px; overflow-x: auto; -webkit-overflow-scrolling: touch;
    }
    .iso-grid {
      position: relative; width: 900px; height: 500px;
    }
    .iso-grid img {
      position: absolute; image-rendering: pixelated;
    }

    @media (max-width: 600px) {
      body { padding: 10px; }
      .asset { min-width: 80px; padding: 8px; }
      .asset img { max-width: 96px; }
    }
  </style>
</head>
<body>
  <h1>HoMM-Style Isometric Assets</h1>
  <p>Procedurally generated isometric sprites for PhaserJS. All PNGs have transparent backgrounds.<br>
     This file is fully self-contained &mdash; no server needed.</p>

  <h2>Terrain Tiles</h2>
  <div class="gallery" id="terrain"></div>

  <h2>Building Sprites</h2>
  <div class="gallery" id="buildings"></div>

  <h2>Hero Sprites (AI Agents)</h2>
  <div class="gallery" id="heroes"></div>

  <h2>Isometric Grid Preview</h2>
  <div class="iso-grid-wrapper">
    <div class="iso-grid" id="grid"></div>
  </div>

  <script>
    // Embedded base64 asset map
    const B64 = {
${assetEntries}
    };

    function src(relativePath) {
      return B64[relativePath] || '';
    }

    const terrainAssets = [
      { name: 'Grass',      file: 'assets/terrain/grass.png' },
      { name: 'Grass v1',   file: 'assets/terrain/grass_v1.png' },
      { name: 'Grass v2',   file: 'assets/terrain/grass_v2.png' },
      { name: 'Water',      file: 'assets/terrain/water.png' },
      { name: 'Water v1',   file: 'assets/terrain/water_v1.png' },
      { name: 'Dirt',       file: 'assets/terrain/dirt.png' },
      { name: 'Dirt v1',    file: 'assets/terrain/dirt_v1.png' },
      { name: 'Stone',      file: 'assets/terrain/stone.png' },
      { name: 'Stone v1',   file: 'assets/terrain/stone_v1.png' },
      { name: 'Forest',     file: 'assets/terrain/forest.png' },
      { name: 'Forest v1',  file: 'assets/terrain/forest_v1.png' },
      { name: 'Sand',       file: 'assets/terrain/sand.png' },
      { name: 'Sand v1',    file: 'assets/terrain/sand_v1.png' },
      { name: 'Snow',       file: 'assets/terrain/snow.png' },
      { name: 'Snow v1',    file: 'assets/terrain/snow_v1.png' },
    ];

    const buildingAssets = [
      { name: 'Castle',      file: 'assets/buildings/castle.png' },
      { name: 'Watchtower',  file: 'assets/buildings/watchtower.png' },
      { name: 'Farm',        file: 'assets/buildings/farm.png' },
      { name: 'Mine',        file: 'assets/buildings/mine.png' },
      { name: 'Tavern',      file: 'assets/buildings/tavern.png' },
      { name: 'Mage Tower',  file: 'assets/buildings/mage_tower.png' },
      { name: 'Barracks',    file: 'assets/buildings/barracks.png' },
      { name: 'Marketplace', file: 'assets/buildings/marketplace.png' },
    ];

    const heroAssets = [
      { name: 'Warrior',  file: 'assets/heroes/warrior.png' },
      { name: 'Mage',     file: 'assets/heroes/mage.png' },
      { name: 'Ranger',   file: 'assets/heroes/ranger.png' },
      { name: 'Healer',   file: 'assets/heroes/healer.png' },
    ];

    function renderGallery(assets, containerId) {
      const container = document.getElementById(containerId);
      for (const asset of assets) {
        const div = document.createElement('div');
        div.className = 'asset';
        const img = new Image();
        img.src = src(asset.file);
        img.onload = () => {
          div.querySelector('.size').textContent = img.naturalWidth + 'x' + img.naturalHeight;
        };
        div.innerHTML = '<div class="name">' + asset.name + '</div><div class="size">...</div>';
        div.insertBefore(img, div.firstChild);
        container.appendChild(div);
      }
    }

    function renderGrid() {
      const grid = document.getElementById('grid');
      const tileW = 128, tileH = 64;
      const map = [
        ['grass', 'grass', 'grass', 'water', 'water', 'sand'],
        ['grass', 'grass', 'dirt',  'water', 'sand',  'sand'],
        ['forest','grass', 'dirt',  'grass', 'grass',  'stone'],
        ['forest','grass', 'grass', 'grass', 'snow',  'snow'],
        ['stone', 'dirt',  'grass', 'grass', 'snow',  'snow'],
      ];

      for (let row = 0; row < map.length; row++) {
        for (let col = 0; col < map[row].length; col++) {
          const img = new Image();
          const terrain = map[row][col];
          const variant = (row + col) % 2 === 0 ? '' : '_v1';
          const file = 'assets/terrain/' + terrain + variant + '.png';
          img.src = src(file);
          const x = 300 + (col - row) * tileW / 2;
          const y = 20 + (col + row) * tileH / 2;
          img.style.left = x + 'px';
          img.style.top = y + 'px';
          img.style.zIndex = row + col;
          grid.appendChild(img);
        }
      }

      const buildings = [
        { file: 'assets/buildings/castle.png',     row: 1, col: 1, offX: -30, offY: -150 },
        { file: 'assets/buildings/farm.png',        row: 3, col: 2, offX: -14, offY: -75 },
        { file: 'assets/buildings/watchtower.png',  row: 2, col: 4, offX: 16,  offY: -130 },
      ];

      for (const b of buildings) {
        const img = new Image();
        img.src = src(b.file);
        const x = 300 + (b.col - b.row) * tileW / 2 + b.offX;
        const y = 20 + (b.col + b.row) * tileH / 2 + b.offY;
        img.style.left = x + 'px';
        img.style.top = y + 'px';
        img.style.zIndex = 100 + b.row + b.col;
        grid.appendChild(img);
      }

      // Heroes on the map
      const heroes = [
        { file: 'assets/heroes/warrior.png', row: 2, col: 2, offX: 10, offY: -30 },
        { file: 'assets/heroes/mage.png',    row: 1, col: 3, offX: 20, offY: -30 },
        { file: 'assets/heroes/ranger.png',  row: 3, col: 4, offX: 10, offY: -30 },
        { file: 'assets/heroes/healer.png',  row: 4, col: 2, offX: 20, offY: -30 },
      ];

      for (const h of heroes) {
        const img = new Image();
        img.src = src(h.file);
        const x = 300 + (h.col - h.row) * tileW / 2 + h.offX;
        const y = 20 + (h.col + h.row) * tileH / 2 + h.offY;
        img.style.left = x + 'px';
        img.style.top = y + 'px';
        img.style.zIndex = 200 + h.row + h.col;
        grid.appendChild(img);
      }
    }

    renderGallery(terrainAssets, 'terrain');
    renderGallery(buildingAssets, 'buildings');
    renderGallery(heroAssets, 'heroes');
    renderGrid();
  </script>
</body>
</html>`;

const outPath = path.join(ROOT, 'preview-inline.html');
fs.writeFileSync(outPath, html);

const sizeKB = (fs.statSync(outPath).size / 1024).toFixed(1);
console.log('Written: ' + outPath + ' (' + sizeKB + ' KB)');
console.log('Assets embedded: ' + Object.keys(assets).length);
