# PRD: Tiled Map Import & Full HoMM3 Terrain

## Introduction

Replace Agent Realm's procedural map generation with manually-designed maps created in the Tiled editor using authentic HoMM3 terrain tiles. Currently, the map is a hardcoded 16x16 grid where each zone is assigned a terrain type in code (`zones.ts`) and tiles are placed in a loop (`VillageScene.createTilemap()`). This limits visual quality — no terrain transitions, no decorations, only 48 tiles from a set of 802 available.

This feature introduces a proper map authoring pipeline: pack all 802 HoMM3 terrain tiles into a tileset atlas, design the map visually in Tiled with terrain layers and zone object layers, export as JSON, and load via Phaser 3's native tilemap API. The result is a much richer-looking map with smooth terrain blending, decorative objects, and zones defined spatially in the editor rather than hardcoded in TypeScript.

## Goals

- Pack all 802 HoMM3 terrain tiles (32x32) into a single tileset atlas image for use in Tiled
- Create a reusable script to generate the atlas + Tiled tileset definition
- Design the village map visually in Tiled with terrain painting and zone rectangles
- Replace procedural tilemap code with Phaser's native Tiled JSON loader
- Parse zone definitions from Tiled object layers at runtime instead of hardcoded constants
- Support placing HoMM3 decoration objects (forests, buildings, etc.) on a separate layer
- Remove old individual terrain PNGs and procedural map generation code

## User Stories

### US-001: Create terrain tileset atlas from HoMM3 tiles
**Description:** As a developer, I need all 802 HoMM3 terrain tiles packed into a single atlas PNG with a Tiled-compatible tileset definition, so I can use them in the Tiled map editor.

**Acceptance Criteria:**
- [ ] Node.js script at `scripts/build-tileset.ts` reads all 802 PNGs from source `bg/` folder
- [ ] Outputs a single atlas PNG at `public/assets/tilesets/terrain.png` (32 columns, ~26 rows, 1024x832 or similar)
- [ ] Outputs a Tiled JSON tileset file at `public/assets/tilesets/terrain.tsj` with tile IDs and original filenames
- [ ] Tiles are grouped by terrain type prefix (all grass tiles together, then dirt, etc.) for easy browsing in Tiled
- [ ] Atlas opens correctly in Tiled as an external tileset
- [ ] Script is documented with usage instructions

### US-002: Create village map in Tiled editor
**Description:** As a developer, I need to design the village map in the Tiled editor with terrain painting and zone definitions, so the map can be exported as JSON for Phaser to load.

**Acceptance Criteria:**
- [ ] Tiled project file saved at `public/assets/maps/village.tmx`
- [ ] Map is orthogonal, 16x16 tiles, 32x32 tile size
- [ ] "Terrain" tile layer painted with HoMM3 tiles:
  - Grass as default background
  - Lava area for Forge zone (~1,1 to 4,4)
  - Rock area for Mine zone (~11,1 to 14,4)
  - Snow area for Library zone (~1,8 to 4,11)
  - Sand area for Tavern zone (~7,6 to 10,9)
  - Dirt area for Camp zone (~11,11 to 14,14)
  - Transition tiles (TRDC prefix) used at terrain edges for smooth blending
- [ ] "Zones" object layer with 5 named rectangle objects: Forge, Mine, Library, Tavern, Camp
- [ ] Each zone rectangle covers the intended area in pixel coordinates
- [ ] Exported JSON at `public/assets/maps/village.json` is valid Tiled JSON format

### US-003: Update BootScene to load Tiled map assets
**Description:** As a developer, I need the asset preloading to load the Tiled JSON map and tileset atlas instead of 48 individual terrain PNGs.

**Acceptance Criteria:**
- [ ] `BootScene.preload()` loads `tilemapTiledJSON("village-map", "assets/maps/village.json")`
- [ ] `BootScene.preload()` loads `image("terrain-tileset", "assets/tilesets/terrain.png")`
- [ ] Old for-loop loading 48 individual terrain PNGs (`terrain_{type}_{variant}`) removed
- [ ] `TERRAIN_TYPES` and `TERRAIN_VARIANTS` constants removed
- [ ] Hero spritesheet loading unchanged
- [ ] Loading progress still shown to user
- [ ] Typecheck passes (`npx tsc --noEmit`)

### US-004: Replace procedural tilemap with Tiled JSON rendering
**Description:** As a user, I want the village map rendered from the Tiled-designed map so terrain looks richer with proper transitions and variety.

**Acceptance Criteria:**
- [ ] `VillageScene.createTilemap()` replaced with Phaser tilemap API:
  - `this.make.tilemap({ key: "village-map" })`
  - `map.addTilesetImage("terrain", "terrain-tileset")`
  - `map.createLayer("Terrain", tileset)`
- [ ] Old 16x16 loop with zone-to-terrain mapping removed
- [ ] `ZONE_TERRAIN` and `DEFAULT_TERRAIN` constants removed
- [ ] `getZoneAt()` removed from terrain rendering (no longer needed for tile selection)
- [ ] Camera bounds updated to use map dimensions from the tilemap object
- [ ] Map renders correctly matching the Tiled editor design
- [ ] Typecheck passes
- [ ] Verify in browser using dev-browser skill

### US-005: Parse zone definitions from Tiled object layer
**Description:** As a developer, I need zone positions read from the Tiled map's object layer at runtime so zones are defined in the map editor, not hardcoded in TypeScript.

**Acceptance Criteria:**
- [ ] New `ZoneRegistry` singleton class (or similar) in `zones.ts`
- [ ] `parseZonesFromMap(map: Phaser.Tilemaps.Tilemap)` function reads "Zones" object layer
- [ ] Converts pixel rectangles from Tiled objects to zone center positions (pixel coords for agent movement)
- [ ] `ZONE_REGIONS` hardcoded record removed
- [ ] Hardcoded `ZONE_FORGE`, `ZONE_MINE`, `ZONE_LIBRARY`, `ZONE_TAVERN`, `ZONE_CAMP` constants replaced by registry lookups
- [ ] `AgentVisualSystem` updated to use `ZoneRegistry` instead of direct constant imports
- [ ] `createBuildingMarkers()` reads zone positions from registry
- [ ] Changing zone rectangles in Tiled automatically changes zone positions in-game (no code changes needed)
- [ ] All 5 zones correctly parsed and agents route to correct positions
- [ ] Typecheck passes

### US-006: Add decoration object layer support
**Description:** As a user, I want to see HoMM3 adventure map decorations (forests, landmarks, etc.) on the map so it feels more like an authentic HoMM3 world.

**Acceptance Criteria:**
- [ ] Selected decoration PNGs copied to `public/assets/decorations/` with cyan background removed (made transparent)
- [ ] Decoration images loaded in `BootScene.preload()`
- [ ] "Decorations" object layer in Tiled map with placed decoration objects
- [ ] `VillageScene` renders decorations from the object layer using `map.createFromObjects()` or manual placement
- [ ] Decoration depth set based on bottom-edge Y position for correct rendering order with heroes
- [ ] Decorations do not block agent click-to-inspect interaction
- [ ] Verify in browser using dev-browser skill

### US-007: Clean up old terrain assets and code
**Description:** As a developer, I want all obsolete terrain assets and procedural map code removed so the codebase is clean.

**Acceptance Criteria:**
- [ ] `public/assets/terrain/{grass,dirt,sand,snow,lava,rock}/` directories removed (48 individual PNGs)
- [ ] No remaining references to `terrain_${type}_${variant}` texture keys
- [ ] No remaining references to removed constants (`ZONE_REGIONS`, `ZONE_TERRAIN`, `DEFAULT_TERRAIN`, `getZoneAt`)
- [ ] Full typecheck passes with no errors
- [ ] Application runs without console errors

## Functional Requirements

- FR-1: A build script must pack all 802 HoMM3 bg/ terrain tiles into a single tileset atlas PNG
- FR-2: The tileset atlas must have a Tiled-compatible TSJ definition with sequential tile IDs
- FR-3: The village map must be authored in the Tiled editor and exported as Tiled JSON
- FR-4: The Tiled map must contain a "Terrain" tile layer and a "Zones" object layer (minimum)
- FR-5: Phaser must load the map via `tilemapTiledJSON` and render it with `createLayer`
- FR-6: Zone positions must be parsed from the Tiled object layer at runtime
- FR-7: Zone center positions must be in pixel coordinates suitable for agent movement tweens
- FR-8: The tileset name in the Tiled JSON must match the name used in `addTilesetImage()`
- FR-9: Camera bounds must derive from the loaded tilemap dimensions
- FR-10: Decoration objects must render with correct depth sorting relative to hero sprites
- FR-11: All existing agent functionality (spawn, walk, inspect, overlays) must continue working

## Non-Goals (Out of Scope)

- Animated water tiles or terrain animations
- Multiple map support or map switching at runtime
- Map editor integration within the app (maps are edited externally in Tiled)
- Underground/subterranean layer (HoMM3 feature, not needed here)
- Pathfinding or collision with terrain (agents teleport/tween to zone centers)
- Larger map sizes beyond 16x16 (future consideration)

## Design Considerations

- The Tiled editor (https://www.mapeditor.org/) is free, cross-platform, and widely used. It exports to JSON natively, which Phaser 3 has first-class support for via `tilemapTiledJSON`.
- Terrain tiles in `bg/` follow HoMM3 naming conventions: `tgrb` = grass base, `trdd` = dirt, `tsnb` = snow base, `tsab` = sand, `tvlb` = volcanic/lava, `tswb` = swamp, `trob` = rough, `tsub` = subterranean, `watrtl` = water, `TRDC` = transition/coast, `EDG` = map edge, `clrrvr/icyrvr/lavrvr/mudrvr` = rivers.
- Decoration sprites (AVX* files, 192x128) have cyan (#00FFFF) backgrounds that serve as transparency keys — these need to be converted to proper alpha transparency.
- The `ZoneRegistry` singleton pattern matches the existing `agentStore` pattern in the codebase.

## Technical Considerations

- **Tileset atlas packing**: Use `sharp` (Node.js) or `Pillow` (Python) to composite 802 tiles into a grid. Layout: 32 columns × ceil(802/32) rows = 32×26 = 1024×832px.
- **Tiled tileset format**: Tiled JSON tileset (`.tsj`) references the atlas image and defines tilewidth/tileheight. The `firstgid` in the map JSON links to the tileset.
- **Phaser tilemap API**: `this.make.tilemap()` → `map.addTilesetImage(tilesetNameInJSON, phaserTextureKey)` → `map.createLayer(layerName, tileset)`. The tileset name must match exactly between Tiled export and Phaser code.
- **Object layer parsing**: `map.getObjectLayer("Zones")` returns `{ objects: TiledObject[] }` where each object has `name`, `x`, `y`, `width`, `height` in pixels.
- **Decoration transparency**: Use ImageMagick or sharp to batch-convert cyan backgrounds to alpha: `convert input.png -transparent "#00FFFF" output.png`.
- **Files to modify**: `BootScene.ts`, `VillageScene.ts`, `zones.ts`, `AgentVisualSystem.ts`
- **New files**: `scripts/build-tileset.ts`, `public/assets/tilesets/terrain.png`, `public/assets/tilesets/terrain.tsj`, `public/assets/maps/village.json`, `public/assets/maps/village.tmx`

## Success Metrics

- Map renders identically to its design in the Tiled editor
- All 5 zones are parsed correctly from the object layer and agents route to them
- Changing the map in Tiled and re-exporting JSON updates the in-game map with no code changes
- No regression in agent functionality (spawn, walk, inspect, overlays, status tracking)
- Asset loading is faster (1 atlas + 1 JSON vs 48 individual PNGs)

## Open Questions

- Should we include river tiles connecting zones for visual flair?
- Which specific decoration objects (from the 234 available) should be placed on the initial map?
- Should zone rectangles be visible in debug mode (drawn as semi-transparent overlays)?
