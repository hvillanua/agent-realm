import Phaser from "phaser";

const TERRAIN_TYPES = ["grass", "dirt", "sand", "snow", "lava", "rock"] as const;
const TERRAIN_VARIANTS = 8;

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
  }

  create(): void {
    this.loadingText.setText("Loading... 100%");

    // Transition to VillageScene after all assets are loaded
    this.time.delayedCall(500, () => {
      this.scene.start("VillageScene");
    });
  }
}
