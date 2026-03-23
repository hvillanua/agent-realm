import Phaser from "phaser";
import {
  HERO_FRAME_WIDTH,
  HERO_FRAME_HEIGHT,
  HERO_COLUMN,
  heroFrameIndex,
} from "../scenes/BootScene";
import { StateOverlay, OverlayType } from "./StateOverlay";

/** Available creature types for agent sprites. */
export type CreatureType = "knight" | "mage" | "goblin";

/** All creature types available for random assignment. */
export const CREATURE_TYPES: CreatureType[] = ["knight", "mage", "goblin"];

/** Animation names used by AgentSprite. */
export type AnimationName = "walk" | "idle";

/** Display scale for hero sprites on the 32px tile grid. */
const DISPLAY_SCALE = 0.5;

/** Default facing direction: South (index 4 in HoMM3 convention). */
const DEFAULT_DIRECTION = 4;

/**
 * Create Phaser animations for all creature types using the hero spritesheet.
 * Each creature gets idle and walk animations that cycle through 2 direction frames
 * for a subtle movement effect.
 * Call once in the scene's create() method.
 */
export function createHeroAnimations(scene: Phaser.Scene): void {
  for (const creature of CREATURE_TYPES) {
    const col = HERO_COLUMN[creature];

    // Idle animation: cycle between S and SE facing for subtle bob
    const idleKey = `${creature}_idle`;
    if (!scene.anims.exists(idleKey)) {
      scene.anims.create({
        key: idleKey,
        frames: [
          { key: "hero-spritesheet", frame: heroFrameIndex(col, "idle", DEFAULT_DIRECTION) },
          { key: "hero-spritesheet", frame: heroFrameIndex(col, "idle", DEFAULT_DIRECTION) },
          { key: "hero-spritesheet", frame: heroFrameIndex(col, "idle", 3) }, // SE
        ],
        frameRate: 2,
        repeat: -1,
      });
    }

    // Walk animation: cycle between S and SE walk frames
    const walkKey = `${creature}_walk`;
    if (!scene.anims.exists(walkKey)) {
      scene.anims.create({
        key: walkKey,
        frames: [
          { key: "hero-spritesheet", frame: heroFrameIndex(col, "walk", DEFAULT_DIRECTION) },
          { key: "hero-spritesheet", frame: heroFrameIndex(col, "walk", 3) }, // SE
          { key: "hero-spritesheet", frame: heroFrameIndex(col, "walk", DEFAULT_DIRECTION) },
          { key: "hero-spritesheet", frame: heroFrameIndex(col, "walk", 5) }, // SW
        ],
        frameRate: 4,
        repeat: -1,
      });
    }
  }
}

/**
 * An agent sprite container with HoMM3 hero sprite, name label,
 * and notification flag.
 */
export class AgentSprite extends Phaser.GameObjects.Container {
  private sprite: Phaser.GameObjects.Sprite;
  private nameLabel: Phaser.GameObjects.Text;
  private overlay: StateOverlay;
  private creatureType: CreatureType;
  private currentTween: Phaser.Tweens.Tween | null = null;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    name: string,
    creatureType: CreatureType,
  ) {
    super(scene, x, y);

    this.creatureType = creatureType;

    // Hero sprite from spritesheet
    const idleFrame = heroFrameIndex(HERO_COLUMN[creatureType], "idle", DEFAULT_DIRECTION);
    this.sprite = scene.add.sprite(0, 0, "hero-spritesheet", idleFrame);
    this.sprite.setScale(DISPLAY_SCALE);
    this.sprite.play(`${creatureType}_idle`);
    this.add(this.sprite);

    // Floating name label above sprite
    const labelY = -(HERO_FRAME_HEIGHT * DISPLAY_SCALE) / 2 - 2;
    this.nameLabel = scene.add.text(0, labelY, name, {
      fontSize: "9px",
      color: "#ffffff",
      fontFamily: "monospace",
      stroke: "#000000",
      strokeThickness: 2,
    });
    this.nameLabel.setOrigin(0.5, 1);
    this.add(this.nameLabel);

    // State overlay icon above the name label
    const overlayY = labelY - 14;
    this.overlay = new StateOverlay(scene, 0, overlayY);
    this.add(this.overlay);

    // Enable input on the container
    const hitW = HERO_FRAME_WIDTH * DISPLAY_SCALE;
    const hitH = HERO_FRAME_HEIGHT * DISPLAY_SCALE + 16;
    this.setSize(hitW, hitH);
    this.setInteractive();

    // Depth sort by Y position
    this.setDepth(y + 100);

    scene.add.existing(this);
  }

  /** Play a named animation on this agent's sprite. */
  playAnimation(name: AnimationName): void {
    const key = `${this.creatureType}_${name}`;
    if (this.sprite.anims.currentAnim?.key !== key) {
      this.sprite.play(key);
    }
  }

  /** Smoothly move the agent to a target position using a tween. */
  walkTo(targetX: number, targetY: number, duration = 1000): void {
    // Stop any existing movement tween
    if (this.currentTween) {
      this.currentTween.stop();
      this.currentTween = null;
    }

    this.playAnimation("walk");

    this.currentTween = this.scene.tweens.add({
      targets: this,
      x: targetX,
      y: targetY,
      duration,
      ease: "Sine.easeInOut",
      onUpdate: () => {
        // Update depth as we move
        this.setDepth(this.y + 100);
      },
      onComplete: () => {
        this.currentTween = null;
      },
    });
  }

  /** Set the state overlay icon shown above the hero. */
  setOverlay(type: OverlayType): void {
    this.overlay.show(type);
  }

  /** Get the creature type of this agent. */
  getCreatureType(): CreatureType {
    return this.creatureType;
  }
}
