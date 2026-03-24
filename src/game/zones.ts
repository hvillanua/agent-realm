/** Zone definitions for the village map, parsed from Tiled object layers. */

import Phaser from "phaser";

export interface ZonePosition {
  /** Pixel X center of the zone */
  x: number;
  /** Pixel Y center of the zone */
  y: number;
}

export const TILE_WIDTH = 32;
export const TILE_HEIGHT = 32;

/** Convert tile coords to screen pixel coords (square grid). */
export function tileToScreen(
  col: number,
  row: number,
): { x: number; y: number } {
  return {
    x: col * TILE_WIDTH,
    y: row * TILE_HEIGHT,
  };
}

/**
 * Registry that parses zone rectangles from a Tiled map's "Zones" object layer.
 * Singleton — call init() once after creating the tilemap, then use getCenter().
 */
export class ZoneRegistry {
  private zones: Map<string, ZonePosition> = new Map();
  private initialized = false;

  /** Parse zone rectangles from the Tiled "Zones" object layer. */
  init(map: Phaser.Tilemaps.Tilemap): void {
    const objectLayer = map.getObjectLayer("Zones");
    if (!objectLayer) {
      throw new Error('Tiled map missing "Zones" object layer');
    }

    this.zones.clear();
    for (const obj of objectLayer.objects) {
      if (obj.name && obj.width && obj.height) {
        this.zones.set(obj.name, {
          x: (obj.x ?? 0) + obj.width / 2,
          y: (obj.y ?? 0) + obj.height / 2,
        });
      }
    }
    this.initialized = true;
  }

  /** Get the center pixel position of a named zone. */
  getCenter(zoneName: string): ZonePosition {
    if (!this.initialized) {
      throw new Error("ZoneRegistry.init() must be called before getCenter()");
    }
    const pos = this.zones.get(zoneName);
    if (!pos) {
      throw new Error(`Zone "${zoneName}" not found in registry. Available: ${[...this.zones.keys()].join(", ")}`);
    }
    return pos;
  }

  /** Get all registered zone names. */
  getNames(): string[] {
    return [...this.zones.keys()];
  }
}

export const zoneRegistry = new ZoneRegistry();
