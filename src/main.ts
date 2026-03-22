import Phaser from "phaser";
import { BootScene } from "./game/scenes/BootScene";
import { VillageScene } from "./game/scenes/VillageScene";

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: "game-container",
  pixelArt: true,
  backgroundColor: "#1a1a2e",
  scene: [BootScene, VillageScene],
};

new Phaser.Game(config);
