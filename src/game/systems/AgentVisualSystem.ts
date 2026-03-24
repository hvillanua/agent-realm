import Phaser from "phaser";
import { AgentState, AgentStatus } from "../../types/agent";
import {
  AgentSprite,
  AnimationName,
  CREATURE_TYPES,
  CreatureType,
} from "../entities/AgentSprite";
import { OverlayType } from "../entities/StateOverlay";
import { zoneRegistry, ZonePosition } from "../zones";

/** Maps an AgentStatus to a target zone, animation, and overlay icon. */
function statusToZoneAndAnim(status: AgentStatus): {
  zone: ZonePosition;
  anim: AnimationName;
  overlay: OverlayType;
} {
  switch (status.type) {
    case "Starting":
      return { zone: zoneRegistry.getCenter("Camp"), anim: "walk", overlay: "none" };

    case "Working": {
      const tool = status.data.tool;
      if (tool === "Bash") {
        return { zone: zoneRegistry.getCenter("Forge"), anim: "idle", overlay: "hammer" };
      }
      if (tool === "Edit" || tool === "Write") {
        return { zone: zoneRegistry.getCenter("Library"), anim: "idle", overlay: "quill" };
      }
      return { zone: zoneRegistry.getCenter("Mine"), anim: "idle", overlay: "pickaxe" };
    }

    case "Idle":
      return { zone: zoneRegistry.getCenter("Tavern"), anim: "idle", overlay: "hourglass" };

    case "Blocked":
      // Stay in current zone handled by caller; default to Camp
      return { zone: zoneRegistry.getCenter("Camp"), anim: "idle", overlay: "blocked" };

    case "Done":
      return { zone: zoneRegistry.getCenter("Camp"), anim: "idle", overlay: "star" };

    case "Error":
      return { zone: zoneRegistry.getCenter("Camp"), anim: "idle", overlay: "sleep" };
  }
}

/** Pick a deterministic creature type from agent id. */
function creatureFromId(id: string): CreatureType {
  let hash = 0;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  return CREATURE_TYPES[Math.abs(hash) % CREATURE_TYPES.length];
}

/**
 * Manages AgentSprite lifecycle and maps agent status changes
 * to zone positions, animations, and notifications.
 */
export class AgentVisualSystem {
  private scene: Phaser.Scene;
  private sprites: Map<string, AgentSprite> = new Map();
  /** Track last zone per agent so Blocked stays in current zone. */
  private lastZone: Map<string, ZonePosition> = new Map();

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
  }

  /**
   * Sync the visual state with the current agent store snapshot.
   * Called whenever the AgentStore changes.
   */
  sync(agents: Map<string, AgentState>): void {
    // Remove sprites for agents no longer in the store
    for (const [id, sprite] of this.sprites) {
      if (!agents.has(id)) {
        sprite.destroy();
        this.sprites.delete(id);
        this.lastZone.delete(id);
      }
    }

    // Create or update sprites for each agent
    for (const [id, state] of agents) {
      let sprite = this.sprites.get(id);

      if (!sprite) {
        // New agent — create sprite at Camp
        const creature = creatureFromId(id);
        const camp = zoneRegistry.getCenter("Camp");
        sprite = new AgentSprite(
          this.scene,
          camp.x,
          camp.y,
          state.name,
          creature,
        );
        this.sprites.set(id, sprite);
        this.lastZone.set(id, camp);
      }

      this.applyStatus(id, sprite, state.status);
    }
  }

  /** Apply status-driven zone, animation, and notification to a sprite. */
  private applyStatus(
    id: string,
    sprite: AgentSprite,
    status: AgentStatus,
  ): void {
    const { zone, anim, overlay } = statusToZoneAndAnim(status);

    // For Blocked, stay in the last known zone
    const targetZone = status.type === "Blocked"
      ? (this.lastZone.get(id) ?? zone)
      : zone;

    // Move to target zone if not already there
    const currentX = (sprite as Phaser.GameObjects.Container).x;
    const currentY = (sprite as Phaser.GameObjects.Container).y;
    const dx = Math.abs(currentX - targetZone.x);
    const dy = Math.abs(currentY - targetZone.y);

    if (dx > 2 || dy > 2) {
      sprite.walkTo(targetZone.x, targetZone.y, 1000);
      // After arriving, play the target animation and show overlay
      this.scene.time.delayedCall(1050, () => {
        sprite.playAnimation(anim);
        sprite.setOverlay(overlay);
      });
    } else {
      sprite.playAnimation(anim);
      sprite.setOverlay(overlay);
    }

    // Track zone for Blocked fallback
    if (status.type !== "Blocked") {
      this.lastZone.set(id, targetZone);
    }
  }

  /** Get a sprite by agent ID (for click handling etc). */
  getSprite(id: string): AgentSprite | undefined {
    return this.sprites.get(id);
  }

  /** Get all active sprites. */
  getAllSprites(): Map<string, AgentSprite> {
    return this.sprites;
  }
}
