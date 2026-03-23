import Phaser from "phaser";
import type { CreatureType } from "../entities/AgentSprite";

const TERRAIN_TYPES = ["grass", "dirt", "sand", "snow", "lava", "rock"] as const;
const TERRAIN_VARIANTS = 8;

/**
 * Hero spritesheet frame data.
 *
 * The spritesheet (4320x1350) is a uniform grid of 96x75 px cells:
 *   - 45 columns: each column is a distinct hero type
 *   - 18 rows: rows 0-7 = idle poses in 8 directions,
 *              rows 8-15 = walk poses in 8 directions
 *
 * Direction order per 8-row block (HoMM3 convention):
 *   0=N, 1=NE, 2=E, 3=SE, 4=S, 5=SW, 6=W, 7=NW
 */
export const HERO_FRAME_WIDTH = 96;
export const HERO_FRAME_HEIGHT = 75;
export const HERO_SHEET_COLS = 45; // total columns in spritesheet
export const HERO_IDLE_ROW_START = 0; // rows 0-7: idle, 8 directions
export const HERO_WALK_ROW_START = 8; // rows 8-15: walk, 8 directions
export const HERO_DIRECTIONS = 8;

/** Maps creature types to hero spritesheet column indices. */
export const HERO_COLUMN: Record<CreatureType, number> = {
  knight: 0, // Castle knight — silver armor, white horse
  mage: 20, // Tower wizard — purple cape, white horse
  goblin: 37, // Stronghold — dark mount, distinct silhouette
};

/**
 * Get the spritesheet frame index for a hero.
 * Frame index = row * HERO_SHEET_COLS + column.
 */
export function heroFrameIndex(
  heroCol: number,
  anim: "idle" | "walk",
  direction: number,
): number {
  const rowStart = anim === "idle" ? HERO_IDLE_ROW_START : HERO_WALK_ROW_START;
  const row = rowStart + (direction % HERO_DIRECTIONS);
  return row * HERO_SHEET_COLS + heroCol;
}

export class BootScene extends Phaser.Scene {
  private loadingText!: Phaser.GameObjects.Text;

  constructor() {
    super({ key: "BootScene" });
  }

  preload(): void {
    // Create loading text
    this.loadingText = this.add
      .text(400, 300, "Loading... 0%", {
        fontSize: "24px",
        color: "#ffffff",
        fontFamily: "monospace",
      })
      .setOrigin(0.5);

    // Update loading progress
    this.load.on("progress", (value: number) => {
      this.loadingText.setText(`Loading... ${Math.round(value * 100)}%`);
    });

    // Load terrain tile PNGs: 6 types x 8 variants = 48 images
    for (const type of TERRAIN_TYPES) {
      for (let variant = 0; variant < TERRAIN_VARIANTS; variant++) {
        this.load.image(
          `terrain_${type}_${variant}`,
          `assets/terrain/${type}/${variant}.png`,
        );
      }
    }

    // Load hero spritesheet: 45 hero types x 18 rows = 810 frames at 96x75 each
    this.load.spritesheet("hero-spritesheet", "assets/heroes/hero-spritesheet.png", {
      frameWidth: HERO_FRAME_WIDTH,
      frameHeight: HERO_FRAME_HEIGHT,
    });
  }

  create(): void {
    this.loadingText.setText("Loading... 100%");

    // Transition to VillageScene after all assets are loaded
    this.time.delayedCall(500, () => {
      this.scene.start("VillageScene");
    });
  }
}
