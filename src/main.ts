import Phaser from "phaser";
import { BootScene } from "./game/scenes/BootScene";
import { VillageScene } from "./game/scenes/VillageScene";
import { initAgentEvents } from "./store/events";
import { SpawnPanel } from "./ui/SpawnPanel";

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

// Initialize Tauri event listeners for agent state management
initAgentEvents().catch((err) => {
  console.error("Failed to initialize agent events:", err);
});

// Initialize spawn panel UI overlay
new SpawnPanel();
