import sharp from "sharp";
import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const SOURCE_DIR = process.argv.find((a) => a.startsWith("--source="))?.split("=")[1]
  ?? "/mnt/d/Descargas/PC _ Computer - Heroes of Might and Magic 3 - Miscellaneous - Terrains/bg/";
const OUT_DIR = path.resolve(__dirname, "../public/assets/tilesets");

const TILE_SIZE = 32;
const COLUMNS = 32;

// Group ordering: terrain types grouped logically
const PREFIX_ORDER = [
  // Grass
  "tgrb", "tgrd", "tgrm", "tgrs",
  // Dirt
  "trdd", "trdg", "tdtb", "tdtm", "tdts",
  // Snow
  "tsnb", "tsnd", "tsnm", "tsns",
  // Sand
  "tsab",
  // Lava/Volcanic
  "tvlb", "tvld", "tvlm", "tvls",
  // Swamp
  "tswb", "tswd", "tswm", "tsws",
  // Subterranean
  "tsub", "tsud", "tsum", "tsus",
  // Rough
  "trob", "trod", "trom", "tros",
  // Water
  "watrtl",
  // Rivers
  "clrrvr", "icyrvr", "lavrvr", "mudrvr",
  // Shores
  "Tshrc", "Tshre",
  // Rock
  "rocktl",
  // Edges
  "EDG",
  // Transitions
  "TRDC",
];

function getPrefix(filename: string): string {
  return filename.replace(/[0-9]*\.png$/, "");
}

function getNumber(filename: string): number {
  const match = filename.match(/(\d+)\.png$/);
  return match ? parseInt(match[1], 10) : 0;
}

async function main() {
  // Read all PNG files
  const allFiles = fs
    .readdirSync(SOURCE_DIR)
    .filter((f) => f.endsWith(".png"))
    .sort((a, b) => {
      const prefA = getPrefix(a);
      const prefB = getPrefix(b);
      const idxA = PREFIX_ORDER.indexOf(prefA);
      const idxB = PREFIX_ORDER.indexOf(prefB);
      if (idxA !== idxB) return idxA - idxB;
      return getNumber(a) - getNumber(b);
    });

  console.log(`Found ${allFiles.length} tiles`);

  const rows = Math.ceil(allFiles.length / COLUMNS);
  const atlasWidth = COLUMNS * TILE_SIZE;
  const atlasHeight = rows * TILE_SIZE;

  console.log(`Atlas: ${atlasWidth}x${atlasHeight} (${COLUMNS} cols, ${rows} rows)`);

  // Build composite operations
  const composites: sharp.OverlayOptions[] = allFiles.map((file, i) => ({
    input: path.join(SOURCE_DIR, file),
    left: (i % COLUMNS) * TILE_SIZE,
    top: Math.floor(i / COLUMNS) * TILE_SIZE,
  }));

  // Create atlas
  fs.mkdirSync(OUT_DIR, { recursive: true });

  await sharp({
    create: {
      width: atlasWidth,
      height: atlasHeight,
      channels: 4,
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    },
  })
    .composite(composites)
    .png()
    .toFile(path.join(OUT_DIR, "terrain.png"));

  console.log("Written: terrain.png");

  // Build tile-index.json: tileId -> original filename
  const tileIndex: Record<number, string> = {};
  allFiles.forEach((file, i) => {
    tileIndex[i] = file;
  });
  fs.writeFileSync(
    path.join(OUT_DIR, "tile-index.json"),
    JSON.stringify(tileIndex, null, 2)
  );
  console.log("Written: tile-index.json");

  // Build Tiled JSON tileset (.tsj)
  const tileset = {
    columns: COLUMNS,
    image: "terrain.png",
    imageheight: atlasHeight,
    imagewidth: atlasWidth,
    margin: 0,
    name: "terrain",
    spacing: 0,
    tilecount: allFiles.length,
    tiledversion: "1.10.2",
    tileheight: TILE_SIZE,
    tilewidth: TILE_SIZE,
    type: "tileset",
    version: "1.10",
  };
  fs.writeFileSync(
    path.join(OUT_DIR, "terrain.tsj"),
    JSON.stringify(tileset, null, 2)
  );
  console.log("Written: terrain.tsj");

  console.log("Done!");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
