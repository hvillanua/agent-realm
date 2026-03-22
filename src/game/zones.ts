/** Zone definitions for the isometric village map. */

export interface ZonePosition {
  /** Center tile X coordinate */
  tileX: number;
  /** Center tile Y coordinate */
  tileY: number;
  /** Pixel X (computed from tileX/tileY at runtime) */
  x: number;
  /** Pixel Y (computed from tileX/tileY at runtime) */
  y: number;
}

export const TILE_WIDTH = 64;
export const TILE_HEIGHT = 32;
export const MAP_COLS = 16;
export const MAP_ROWS = 16;

/** Convert isometric tile coords to screen pixel coords. */
export function isoToScreen(
  tileX: number,
  tileY: number,
): { x: number; y: number } {
  return {
    x: (tileX - tileY) * (TILE_WIDTH / 2),
    y: (tileX + tileY) * (TILE_HEIGHT / 2),
  };
}

/** Zone tile color (fill color for the zone's ground tiles). */
export const ZONE_COLORS: Record<string, number> = {
  Forge: 0x8b4513,
  Mine: 0x696969,
  Library: 0x2e4a7a,
  Tavern: 0x6b3a6b,
  Camp: 0x2e5e2e,
};

/** Default ground tile color for areas outside zones. */
export const GROUND_COLOR = 0x3a5a3a;

/** Zone regions on the tile grid: [startCol, startRow, endCol, endRow] (inclusive). */
export const ZONE_REGIONS: Record<string, [number, number, number, number]> = {
  Forge: [1, 1, 4, 4],
  Mine: [11, 1, 14, 4],
  Library: [1, 8, 4, 11],
  Tavern: [7, 6, 10, 9],
  Camp: [11, 11, 14, 14],
};

function zoneCenter(name: string): ZonePosition {
  const [c0, r0, c1, r1] = ZONE_REGIONS[name];
  const tileX = Math.floor((c0 + c1) / 2);
  const tileY = Math.floor((r0 + r1) / 2);
  const { x, y } = isoToScreen(tileX, tileY);
  return { tileX, tileY, x, y };
}

export const ZONE_FORGE: ZonePosition = zoneCenter("Forge");
export const ZONE_MINE: ZonePosition = zoneCenter("Mine");
export const ZONE_LIBRARY: ZonePosition = zoneCenter("Library");
export const ZONE_TAVERN: ZonePosition = zoneCenter("Tavern");
export const ZONE_CAMP: ZonePosition = zoneCenter("Camp");

/** Look up which zone a tile belongs to, or null. */
export function getZoneAt(col: number, row: number): string | null {
  for (const [name, [c0, r0, c1, r1]] of Object.entries(ZONE_REGIONS)) {
    if (col >= c0 && col <= c1 && row >= r0 && row <= r1) {
      return name;
    }
  }
  return null;
}
