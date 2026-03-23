const fs = require('fs');
const path = require('path');

// Terrain generators
const { generateGrass } = require('./src/terrain/grass');
const { generateWater } = require('./src/terrain/water');
const { generateDirt } = require('./src/terrain/dirt');
const { generateStone } = require('./src/terrain/stone');
const { generateForest } = require('./src/terrain/forest');
const { generateSand } = require('./src/terrain/sand');
const { generateSnow } = require('./src/terrain/snow');

// Building generators
const { generateCastle } = require('./src/buildings/castle');
const { generateWatchtower } = require('./src/buildings/watchtower');
const { generateFarm } = require('./src/buildings/farm');
const { generateMine } = require('./src/buildings/mine');
const { generateTavern } = require('./src/buildings/tavern');
const { generateMageTower } = require('./src/buildings/mage-tower');
const { generateBarracks } = require('./src/buildings/barracks');
const { generateMarketplace } = require('./src/buildings/marketplace');

// Hero generators
const { generateWarrior } = require('./src/heroes/warrior');
const { generateMage } = require('./src/heroes/mage');
const { generateRanger } = require('./src/heroes/ranger');
const { generateHealer } = require('./src/heroes/healer');

// Ensure output directories exist
const dirs = ['assets/terrain', 'assets/buildings', 'assets/heroes'];
for (const dir of dirs) {
  fs.mkdirSync(path.join(__dirname, dir), { recursive: true });
}

function saveCanvas(canvas, filePath) {
  const buffer = canvas.toBuffer('image/png');
  const fullPath = path.join(__dirname, filePath);
  fs.writeFileSync(fullPath, buffer);
  console.log(`  ✓ ${filePath} (${canvas.width}x${canvas.height})`);
}

console.log('Generating HoMM-style isometric assets...\n');

// === Terrain tiles ===
console.log('Terrain tiles:');
saveCanvas(generateGrass(0), 'assets/terrain/grass.png');
saveCanvas(generateGrass(1), 'assets/terrain/grass_v1.png');
saveCanvas(generateGrass(2), 'assets/terrain/grass_v2.png');
saveCanvas(generateWater(0), 'assets/terrain/water.png');
saveCanvas(generateWater(1), 'assets/terrain/water_v1.png');
saveCanvas(generateDirt(0), 'assets/terrain/dirt.png');
saveCanvas(generateDirt(1), 'assets/terrain/dirt_v1.png');
saveCanvas(generateStone(0), 'assets/terrain/stone.png');
saveCanvas(generateStone(1), 'assets/terrain/stone_v1.png');
saveCanvas(generateForest(0), 'assets/terrain/forest.png');
saveCanvas(generateForest(1), 'assets/terrain/forest_v1.png');
saveCanvas(generateSand(0), 'assets/terrain/sand.png');
saveCanvas(generateSand(1), 'assets/terrain/sand_v1.png');
saveCanvas(generateSnow(0), 'assets/terrain/snow.png');
saveCanvas(generateSnow(1), 'assets/terrain/snow_v1.png');

// === Building sprites ===
console.log('\nBuilding sprites:');
saveCanvas(generateCastle(), 'assets/buildings/castle.png');
saveCanvas(generateWatchtower(), 'assets/buildings/watchtower.png');
saveCanvas(generateFarm(), 'assets/buildings/farm.png');
saveCanvas(generateMine(), 'assets/buildings/mine.png');
saveCanvas(generateTavern(), 'assets/buildings/tavern.png');
saveCanvas(generateMageTower(), 'assets/buildings/mage_tower.png');
saveCanvas(generateBarracks(), 'assets/buildings/barracks.png');
saveCanvas(generateMarketplace(), 'assets/buildings/marketplace.png');

// === Hero sprites ===
console.log('\nHero sprites:');
saveCanvas(generateWarrior(), 'assets/heroes/warrior.png');
saveCanvas(generateMage(), 'assets/heroes/mage.png');
saveCanvas(generateRanger(), 'assets/heroes/ranger.png');
saveCanvas(generateHealer(), 'assets/heroes/healer.png');

console.log('\nDone! All assets generated in assets/ directory.');
console.log(`Total: 15 terrain tiles + 8 building sprites + 4 hero sprites = 27 assets`);
