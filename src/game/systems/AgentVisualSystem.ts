import Phaser from "phaser";
import { AgentState, AgentStatus } from "../../types/agent";
import {
  AgentSprite,
  AnimationName,
  CREATURE_TYPES,
  CreatureType,
} from "../entities/AgentSprite";
import {
  ZONE_FORGE,
  ZONE_MINE,
  ZONE_LIBRARY,
  ZONE_TAVERN,
  ZONE_CAMP,
  ZonePosition,
} from "../zones";

/** Maps an AgentStatus to a target zone and animation. */
function statusToZoneAndAnim(status: AgentStatus): {
  zone: ZonePosition;
  anim: AnimationName;
  notify: boolean;
} {
  switch (status.type) {
    case "Starting":
      return { zone: ZONE_CAMP, anim: "walk", notify: false };

    case "Working": {
      const tool = status.data.tool;
      if (tool === "Bash") {
        return { zone: ZONE_FORGE, anim: "work-forge", notify: false };
      }
      if (tool === "Edit" || tool === "Write") {
        return { zone: ZONE_LIBRARY, anim: "work-desk", notify: false };
      }
      return { zone: ZONE_MINE, anim: "work-mine", notify: false };
    }

    case "Idle":
      return { zone: ZONE_TAVERN, anim: "idle", notify: false };

    case "Blocked":
      // Stay in current zone handled by caller; default to Camp
      return { zone: ZONE_CAMP, anim: "idle", notify: true };

    case "Done":
      return { zone: ZONE_CAMP, anim: "celebrate", notify: false };

    case "Error":
      return { zone: ZONE_CAMP, anim: "sleep", notify: false };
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
        sprite = new AgentSprite(
          this.scene,
          ZONE_CAMP.x,
          ZONE_CAMP.y,
          state.name,
          creature,
        );
        this.sprites.set(id, sprite);
        this.lastZone.set(id, ZONE_CAMP);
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
    const { zone, anim, notify } = statusToZoneAndAnim(status);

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
      // After arriving, play the target animation
      this.scene.time.delayedCall(1050, () => {
        sprite.playAnimation(anim);
      });
    } else {
      sprite.playAnimation(anim);
    }

    // Update notification flag
    if (notify) {
      sprite.showNotification();
    } else {
      sprite.hideNotification();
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
