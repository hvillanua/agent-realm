import Phaser from "phaser";
import {
  TILE_WIDTH,
  TILE_HEIGHT,
  MAP_COLS,
  MAP_ROWS,
  ZONE_REGIONS,
  tileToScreen,
  getZoneAt,
} from "../zones";
import {
  generateCreatureTextures,
  createCreatureAnimations,
  AgentSprite,
} from "../entities/AgentSprite";
import { AgentVisualSystem } from "../systems/AgentVisualSystem";
import { agentStore } from "../../store/AgentStore";
import { AgentSidebar } from "../../ui/AgentSidebar";

/** Map zone names to HoMM3 terrain types for tile rendering. */
const ZONE_TERRAIN: Record<string, string> = {
  Forge: "lava",
  Mine: "rock",
  Library: "snow",
  Tavern: "sand",
  Camp: "dirt",
};
const DEFAULT_TERRAIN = "grass";

/** Building marker colors (slightly lighter than zone ground). */
const BUILDING_COLORS: Record<string, number> = {
  Forge: 0xd2691e,
  Mine: 0xa9a9a9,
  Library: 0x4a7abf,
  Tavern: 0xa05aa0,
  Camp: 0x4a8e4a,
};

/** Building label text for each zone. */
const BUILDING_LABELS: Record<string, string> = {
  Forge: "Forge",
  Mine: "Mine",
  Library: "Library",
  Tavern: "Tavern",
  Camp: "Camp",
};

export class VillageScene extends Phaser.Scene {
  private dragStart: { x: number; y: number } | null = null;
  private visualSystem!: AgentVisualSystem;
  private storeUnsubscribe: (() => void) | null = null;
  private sidebar: AgentSidebar | null = null;
  private isDragging = false;

  constructor() {
    super({ key: "VillageScene" });
  }

  create(): void {
    this.createTilemap();
    this.createBuildingMarkers();
    this.setupCamera();

    // Set up agent sprite system
    generateCreatureTextures(this);
    createCreatureAnimations(this);
    this.visualSystem = new AgentVisualSystem(this);

    // Subscribe to agent store updates
    this.storeUnsubscribe = agentStore.onChange((agents) => {
      this.visualSystem.sync(agents);
      // Update sidebar if it's showing an agent
      if (this.sidebar && this.sidebar.isOpen()) {
        const agentId = this.sidebar.getAgentId();
        if (agentId) {
          const state = agents.get(agentId);
          if (state) {
            this.sidebar.updateAgent(agentId, state);
          } else {
            this.sidebar.removeAgent(agentId);
          }
        }
      }
    });

    // Initial sync with any existing agents
    const allAgents = agentStore.getAll();
    if (allAgents.length > 0) {
      const agentMap = new Map(allAgents.map((a) => [a.id, a]));
      this.visualSystem.sync(agentMap);
    }

    // Click-to-inspect: detect clicks on agent sprites vs background
    this.input.on(
      "gameobjectdown",
      (_pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject) => {
        if (!this.sidebar) return;
        if (gameObject instanceof AgentSprite) {
          // Find the agent ID for this sprite
          for (const [id, sprite] of this.visualSystem.getAllSprites()) {
            if (sprite === gameObject) {
              const state = agentStore.get(id);
              if (state) {
                this.sidebar.show(id, state, sprite.getCreatureType());
              }
              break;
            }
          }
        }
      },
    );

    // Close sidebar when clicking on empty map area (not dragging)
    this.input.on(
      "pointerup",
      (_pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
        if (!this.sidebar || !this.sidebar.isOpen()) return;
        // Only close if it was a click (not a drag) and not on an AgentSprite
        if (!this.isDragging) {
          const clickedAgent = currentlyOver.some(
            (obj) => obj instanceof AgentSprite,
          );
          if (!clickedAgent) {
            this.sidebar.close();
          }
        }
      },
    );
  }

  /** Get the visual system for external access (e.g., click handling). */
  getVisualSystem(): AgentVisualSystem {
    return this.visualSystem;
  }

  /** Set the sidebar for agent click-to-inspect. */
  setSidebar(sidebar: AgentSidebar): void {
    this.sidebar = sidebar;
  }

  shutdown(): void {
    if (this.storeUnsubscribe) {
      this.storeUnsubscribe();
      this.storeUnsubscribe = null;
    }
  }

  /** Place terrain tiles across the entire map grid using HoMM3 PNGs. */
  private createTilemap(): void {
    for (let row = 0; row < MAP_ROWS; row++) {
      for (let col = 0; col < MAP_COLS; col++) {
        const zone = getZoneAt(col, row);
        const terrain = zone ? (ZONE_TERRAIN[zone] ?? DEFAULT_TERRAIN) : DEFAULT_TERRAIN;
        const variant = (col * 7 + row * 13) % 8;
        const textureKey = `terrain_${terrain}_${variant}`;
        const { x, y } = tileToScreen(col, row);

        const tile = this.add.image(x, y, textureKey);
        tile.setOrigin(0, 0);
        tile.setDepth(y);
      }
    }
  }

  /** Place building markers and labels at zone centers. */
  private createBuildingMarkers(): void {
    for (const [name, [c0, r0, c1, r1]] of Object.entries(ZONE_REGIONS)) {
      const centerCol = Math.floor((c0 + c1) / 2);
      const centerRow = Math.floor((r0 + r1) / 2);
      const { x, y } = tileToScreen(centerCol, centerRow);
      const cx = x + TILE_WIDTH / 2;
      const cy = y + TILE_HEIGHT / 2;

      // Colored marker dot
      const color = BUILDING_COLORS[name] ?? 0xffffff;
      const g = this.add.graphics();
      g.fillStyle(color, 0.8);
      g.fillCircle(cx, cy - 4, 6);
      g.setDepth(cy + 1);

      // Zone label
      const label = this.add.text(cx, cy - 18, BUILDING_LABELS[name], {
        fontSize: "10px",
        color: "#ffffff",
        fontFamily: "monospace",
        stroke: "#000000",
        strokeThickness: 2,
      });
      label.setOrigin(0.5, 0.5);
      label.setDepth(cy + 2);
    }
  }

  /** Set up camera bounds, drag-to-pan, and scroll-to-zoom. */
  private setupCamera(): void {
    const cam = this.cameras.main;

    // Square grid world bounds
    const worldW = MAP_COLS * TILE_WIDTH;
    const worldH = MAP_ROWS * TILE_HEIGHT;
    const padding = 100;

    cam.setBounds(-padding, -padding, worldW + padding * 2, worldH + padding * 2);

    // Center camera on the middle of the square grid map
    cam.centerOn(worldW / 2, worldH / 2);

    // Drag-to-pan
    this.input.on("pointerdown", (pointer: Phaser.Input.Pointer) => {
      this.dragStart = { x: pointer.x, y: pointer.y };
      this.isDragging = false;
    });

    this.input.on("pointermove", (pointer: Phaser.Input.Pointer) => {
      if (!pointer.isDown || !this.dragStart) return;
      const dx = pointer.x - this.dragStart.x;
      const dy = pointer.y - this.dragStart.y;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
        this.isDragging = true;
      }
      cam.scrollX -= dx / cam.zoom;
      cam.scrollY -= dy / cam.zoom;
      this.dragStart = { x: pointer.x, y: pointer.y };
    });

    this.input.on("pointerup", () => {
      this.dragStart = null;
    });

    // Scroll-to-zoom
    this.input.on(
      "wheel",
      (
        _pointer: Phaser.Input.Pointer,
        _gameObjects: Phaser.GameObjects.GameObject[],
        _deltaX: number,
        deltaY: number,
      ) => {
        const zoomDelta = deltaY > 0 ? -0.1 : 0.1;
        cam.zoom = Phaser.Math.Clamp(cam.zoom + zoomDelta, 0.5, 3);
      },
    );
  }
}
