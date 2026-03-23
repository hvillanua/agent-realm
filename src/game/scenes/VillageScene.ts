import Phaser from "phaser";
import {
  TILE_WIDTH,
  TILE_HEIGHT,
  MAP_COLS,
  MAP_ROWS,
  ZONE_COLORS,
  GROUND_COLOR,
  ZONE_REGIONS,
  isoToScreen,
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
    this.createTileTextures();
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

  /** Generate tile textures programmatically using Phaser Graphics. */
  private createTileTextures(): void {
    // Ground tile
    this.createDiamondTexture("tile_ground", GROUND_COLOR);

    // Zone tiles
    for (const [name, color] of Object.entries(ZONE_COLORS)) {
      this.createDiamondTexture(`tile_${name}`, color);
    }

    // Building marker tiles (larger, brighter)
    for (const [name, color] of Object.entries(BUILDING_COLORS)) {
      this.createDiamondTexture(`building_${name}`, color, true);
    }
  }

  /** Draw an isometric diamond tile texture. */
  private createDiamondTexture(
    key: string,
    color: number,
    isBuilding = false,
  ): void {
    const w = TILE_WIDTH;
    const h = TILE_HEIGHT;
    const g = this.add.graphics();

    // Main diamond face
    g.fillStyle(color, 1);
    g.beginPath();
    g.moveTo(w / 2, 0);
    g.lineTo(w, h / 2);
    g.lineTo(w / 2, h);
    g.lineTo(0, h / 2);
    g.closePath();
    g.fillPath();

    // Subtle edge highlight
    g.lineStyle(1, 0xffffff, 0.15);
    g.beginPath();
    g.moveTo(w / 2, 0);
    g.lineTo(w, h / 2);
    g.moveTo(w / 2, 0);
    g.lineTo(0, h / 2);
    g.strokePath();

    if (isBuilding) {
      // Draw a small "building" block on top
      const bh = 12;
      g.fillStyle(color, 1);
      g.beginPath();
      g.moveTo(w / 2, -bh);
      g.lineTo(w * 0.75, h / 4 - bh);
      g.lineTo(w / 2, h / 2 - bh);
      g.lineTo(w * 0.25, h / 4 - bh);
      g.closePath();
      g.fillPath();

      // Building side faces
      const darkerColor = this.darkenColor(color, 0.7);
      g.fillStyle(darkerColor, 1);
      // Left face
      g.beginPath();
      g.moveTo(w * 0.25, h / 4 - bh);
      g.lineTo(w / 2, h / 2 - bh);
      g.lineTo(w / 2, h / 2);
      g.lineTo(w * 0.25, h / 4);
      g.closePath();
      g.fillPath();
      // Right face
      const darkerColor2 = this.darkenColor(color, 0.5);
      g.fillStyle(darkerColor2, 1);
      g.beginPath();
      g.moveTo(w / 2, h / 2 - bh);
      g.lineTo(w * 0.75, h / 4 - bh);
      g.lineTo(w * 0.75, h / 4);
      g.lineTo(w / 2, h / 2);
      g.closePath();
      g.fillPath();
    }

    g.generateTexture(key, w, h + (isBuilding ? 12 : 0));
    g.destroy();
  }

  /** Darken a hex color by a factor (0-1). */
  private darkenColor(color: number, factor: number): number {
    const r = Math.floor(((color >> 16) & 0xff) * factor);
    const g = Math.floor(((color >> 8) & 0xff) * factor);
    const b = Math.floor((color & 0xff) * factor);
    return (r << 16) | (g << 8) | b;
  }

  /** Place isometric tiles across the entire map grid. */
  private createTilemap(): void {
    for (let row = 0; row < MAP_ROWS; row++) {
      for (let col = 0; col < MAP_COLS; col++) {
        const zone = getZoneAt(col, row);
        const textureKey = zone ? `tile_${zone}` : "tile_ground";
        const { x, y } = isoToScreen(col, row);

        const tile = this.add.image(x, y, textureKey);
        tile.setOrigin(0.5, 0.5);
        // Depth sort: tiles further down (higher y) render on top
        tile.setDepth(y);
      }
    }
  }

  /** Place building markers and labels at zone centers. */
  private createBuildingMarkers(): void {
    for (const [name, [c0, r0, c1, r1]] of Object.entries(ZONE_REGIONS)) {
      const centerCol = Math.floor((c0 + c1) / 2);
      const centerRow = Math.floor((r0 + r1) / 2);
      const { x, y } = isoToScreen(centerCol, centerRow);

      // Building sprite
      const building = this.add.image(x, y - 6, `building_${name}`);
      building.setOrigin(0.5, 0.5);
      building.setDepth(y + 1);

      // Zone label
      const label = this.add.text(x, y - 24, BUILDING_LABELS[name], {
        fontSize: "10px",
        color: "#ffffff",
        fontFamily: "monospace",
        stroke: "#000000",
        strokeThickness: 2,
      });
      label.setOrigin(0.5, 0.5);
      label.setDepth(y + 2);
    }
  }

  /** Set up camera bounds, drag-to-pan, and scroll-to-zoom. */
  private setupCamera(): void {
    const cam = this.cameras.main;

    // Calculate world bounds from the isometric grid
    const topLeft = isoToScreen(0, MAP_ROWS - 1);
    const topRight = isoToScreen(MAP_COLS - 1, 0);
    const bottomRight = isoToScreen(MAP_COLS - 1, MAP_ROWS - 1);
    const topTop = isoToScreen(0, 0);

    const padding = 100;
    const minX = topLeft.x - TILE_WIDTH / 2 - padding;
    const maxX = topRight.x + TILE_WIDTH / 2 + padding;
    const minY = topTop.y - TILE_HEIGHT / 2 - padding;
    const maxY = bottomRight.y + TILE_HEIGHT / 2 + padding;

    cam.setBounds(minX, minY, maxX - minX, maxY - minY);

    // Center camera on the middle of the map
    const center = isoToScreen(
      Math.floor(MAP_COLS / 2),
      Math.floor(MAP_ROWS / 2),
    );
    cam.centerOn(center.x, center.y);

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
