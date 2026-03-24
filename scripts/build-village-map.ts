/**
 * build-village-map.ts
 *
 * Generates a Tiled-compatible JSON map file at public/assets/maps/village.json.
 * The map is 16x16 tiles (32x32 each) with a "Terrain" tile layer and a "Zones"
 * object layer. Terrain types are painted per zone using tile IDs from tile-index.json.
 *
 * Usage: npx tsx scripts/build-village-map.ts
 */

import * as fs from "fs";
import * as path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const TILE_SIZE = 32;
const MAP_COLS = 16;
const MAP_ROWS = 16;
const FIRSTGID = 1; // Tiled GIDs are 1-indexed; 0 = empty

// Zone regions: [startCol, startRow, endCol, endRow] (inclusive)
const ZONE_REGIONS: Record<string, [number, number, number, number]> = {
  Forge: [1, 1, 4, 4],
  Mine: [11, 1, 14, 4],
  Library: [1, 8, 4, 11],
  Tavern: [7, 6, 10, 9],
  Camp: [11, 11, 14, 14],
};

// Terrain type prefix to zone mapping
const ZONE_TERRAIN_PREFIX: Record<string, string> = {
  Forge: "tvlb",   // volcanic/lava
  Mine: "rocktl",  // rock
  Library: "tsnb",  // snow
  Tavern: "tsab",   // sand
  Camp: "trdd",     // dirt
};
const DEFAULT_PREFIX = "tgrb"; // grass

function getZoneAt(col: number, row: number): string | null {
  for (const [name, [c0, r0, c1, r1]] of Object.entries(ZONE_REGIONS)) {
    if (col >= c0 && col <= c1 && row >= r0 && row <= r1) {
      return name;
    }
  }
  return null;
}

function main() {
  // Read tile-index.json to find tile IDs by prefix
  const tilesetDir = path.resolve(__dirname, "../public/assets/tilesets");
  const tileIndex: Record<string, string> = JSON.parse(
    fs.readFileSync(path.join(tilesetDir, "tile-index.json"), "utf-8")
  );

  // Build prefix → tile IDs mapping (0-based)
  const prefixTiles: Record<string, number[]> = {};
  for (const [idStr, filename] of Object.entries(tileIndex)) {
    const prefix = filename.replace(/[0-9]*\.png$/, "");
    if (!prefixTiles[prefix]) prefixTiles[prefix] = [];
    prefixTiles[prefix].push(parseInt(idStr, 10));
  }

  // Pick base tiles for each terrain prefix (use first few "base" tiles for variety)
  function getTilesForPrefix(prefix: string): number[] {
    const tiles = prefixTiles[prefix];
    if (!tiles || tiles.length === 0) {
      throw new Error(`No tiles found for prefix: ${prefix}`);
    }
    return tiles;
  }

  // Build the terrain data array (row-major, GIDs)
  const data: number[] = [];
  for (let row = 0; row < MAP_ROWS; row++) {
    for (let col = 0; col < MAP_COLS; col++) {
      const zone = getZoneAt(col, row);
      const prefix = zone ? (ZONE_TERRAIN_PREFIX[zone] ?? DEFAULT_PREFIX) : DEFAULT_PREFIX;
      const tiles = getTilesForPrefix(prefix);
      // Use deterministic pseudo-random variant for visual variety
      const variant = ((col * 7 + row * 13) % tiles.length);
      const tileId = tiles[variant];
      data.push(tileId + FIRSTGID); // Convert to GID
    }
  }

  // Build Tiled JSON map
  const tiledMap = {
    compressionlevel: -1,
    height: MAP_ROWS,
    infinite: false,
    layers: [
      {
        data,
        height: MAP_ROWS,
        id: 1,
        name: "Terrain",
        opacity: 1,
        type: "tilelayer",
        visible: true,
        width: MAP_COLS,
        x: 0,
        y: 0,
      },
      {
        draworder: "topdown",
        id: 2,
        name: "Zones",
        objects: Object.entries(ZONE_REGIONS).map(([name, [c0, r0, c1, r1]], idx) => ({
          height: (r1 - r0 + 1) * TILE_SIZE,
          id: idx + 1,
          name,
          rotation: 0,
          type: "",
          visible: true,
          width: (c1 - c0 + 1) * TILE_SIZE,
          x: c0 * TILE_SIZE,
          y: r0 * TILE_SIZE,
        })),
        opacity: 1,
        type: "objectgroup",
        visible: true,
        x: 0,
        y: 0,
      },
    ],
    nextlayerid: 3,
    nextobjectid: Object.keys(ZONE_REGIONS).length + 1,
    orientation: "orthogonal",
    renderorder: "right-down",
    tiledversion: "1.10.2",
    tileheight: TILE_SIZE,
    tilesets: [
      {
        firstgid: FIRSTGID,
        // Embed tileset data inline — Phaser 3 doesn't resolve external .tsj references
        ...JSON.parse(fs.readFileSync(path.join(tilesetDir, "terrain.tsj"), "utf-8")),
        image: "../tilesets/terrain.png",
      },
    ],
    tilewidth: TILE_SIZE,
    type: "map",
    version: "1.10",
    width: MAP_COLS,
  };

  // Write output
  const outDir = path.resolve(__dirname, "../public/assets/maps");
  fs.mkdirSync(outDir, { recursive: true });
  const outPath = path.join(outDir, "village.json");
  fs.writeFileSync(outPath, JSON.stringify(tiledMap, null, 2));
  console.log(`Written: ${outPath}`);
  console.log(`Map: ${MAP_COLS}x${MAP_ROWS} tiles, ${MAP_COLS * TILE_SIZE}x${MAP_ROWS * TILE_SIZE}px`);
  console.log(`Terrain layer: ${data.length} tiles`);
  console.log(`Zones: ${Object.keys(ZONE_REGIONS).join(", ")}`);
}

main();
