import Phaser from "phaser";

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: "BootScene" });
  }

  create(): void {
    this.add
      .text(400, 300, "Loading...", {
        fontSize: "24px",
        color: "#ffffff",
        fontFamily: "monospace",
      })
      .setOrigin(0.5);

    // Transition to VillageScene after a brief delay
    this.time.delayedCall(1000, () => {
      this.scene.start("VillageScene");
    });
  }
}
