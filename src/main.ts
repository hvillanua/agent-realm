import Phaser from "phaser";
import { BootScene } from "./game/scenes/BootScene";
import { VillageScene } from "./game/scenes/VillageScene";
import { initAgentEvents } from "./store/events";
import { SpawnPanel } from "./ui/SpawnPanel";
import { AgentSidebar } from "./ui/AgentSidebar";
import { StatusBar } from "./ui/StatusBar";

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  width: 800,
  height: 600,
  parent: "game-container",
  pixelArt: true,
  backgroundColor: "#1a1a2e",
  scene: [BootScene, VillageScene],
};

const game = new Phaser.Game(config);

// Initialize Tauri event listeners for agent state management
initAgentEvents().catch((err) => {
  console.error("Failed to initialize agent events:", err);
});

// Initialize UI overlays
new StatusBar();
new SpawnPanel();
const agentSidebar = new AgentSidebar();

// Pass sidebar to VillageScene once it's ready
game.events.on("step", () => {
  const villageScene = game.scene.getScene("VillageScene") as VillageScene;
  if (villageScene && villageScene.scene.isActive()) {
    villageScene.setSidebar(agentSidebar);
    game.events.off("step");
  }
});
