import Phaser from "phaser";

/** Available creature types for agent sprites. */
export type CreatureType = "knight" | "mage" | "goblin";

/** All creature types available for random assignment. */
export const CREATURE_TYPES: CreatureType[] = ["knight", "mage", "goblin"];

/** Animation names used by AgentSprite. */
export type AnimationName =
  | "walk"
  | "idle"
  | "work-forge"
  | "work-mine"
  | "work-desk"
  | "celebrate"
  | "sleep";

/** Sprite size in pixels (before scaling). */
const SPRITE_SIZE = 16;
/** Display scale for pixel-art crispness. */
const DISPLAY_SCALE = 2;
/** Number of frames per animation. */
const FRAME_COUNT = 2;

/** Colors per creature type: [body, detail]. */
const CREATURE_COLORS: Record<CreatureType, [number, number]> = {
  knight: [0x4488cc, 0xcccccc],
  mage: [0x8844aa, 0xffcc44],
  goblin: [0x44aa44, 0x886644],
};

/** Notification flag color. */
const NOTIFY_COLOR = 0xff3333;

/**
 * Generate all spritesheet textures for a creature type.
 * Each animation gets a 2-frame spritesheet (SPRITE_SIZE * 2 wide, SPRITE_SIZE tall).
 */
export function generateCreatureTextures(scene: Phaser.Scene): void {
  for (const creature of CREATURE_TYPES) {
    const [bodyColor, detailColor] = CREATURE_COLORS[creature];

    for (const anim of [
      "walk",
      "idle",
      "work-forge",
      "work-mine",
      "work-desk",
      "celebrate",
      "sleep",
    ] as AnimationName[]) {
      const key = `${creature}_${anim}`;
      if (scene.textures.exists(key)) continue;

      const g = scene.add.graphics();
      for (let frame = 0; frame < FRAME_COUNT; frame++) {
        const ox = frame * SPRITE_SIZE;
        drawCreatureFrame(g, ox, 0, bodyColor, detailColor, anim, frame);
      }
      g.generateTexture(key, SPRITE_SIZE * FRAME_COUNT, SPRITE_SIZE);
      g.destroy();

      // Add individual frames to the texture so generateFrameNumbers works
      const texture = scene.textures.get(key);
      for (let f = 0; f < FRAME_COUNT; f++) {
        texture.add(f, 0, f * SPRITE_SIZE, 0, SPRITE_SIZE, SPRITE_SIZE);
      }
    }
  }

  // Notification flag texture
  if (!scene.textures.exists("notify_flag")) {
    const g = scene.add.graphics();
    g.fillStyle(NOTIFY_COLOR, 1);
    g.fillRect(3, 0, 2, 8);
    g.fillRect(1, 0, 6, 4);
    g.generateTexture("notify_flag", 8, 8);
    g.destroy();
  }
}

/** Draw a single frame of a creature sprite. */
function drawCreatureFrame(
  g: Phaser.GameObjects.Graphics,
  ox: number,
  oy: number,
  bodyColor: number,
  detailColor: number,
  anim: AnimationName,
  frame: number,
): void {
  // Body (main rectangle)
  g.fillStyle(bodyColor, 1);
  g.fillRect(ox + 4, oy + 4, 8, 10);

  // Head
  g.fillRect(ox + 5, oy + 1, 6, 5);

  // Eyes
  g.fillStyle(0xffffff, 1);
  g.fillRect(ox + 6, oy + 2, 2, 2);
  g.fillRect(ox + 9, oy + 2, 2, 2);
  g.fillStyle(0x000000, 1);
  g.fillRect(ox + 7, oy + 3, 1, 1);
  g.fillRect(ox + 10, oy + 3, 1, 1);

  // Detail/accessory varies by animation
  g.fillStyle(detailColor, 1);

  switch (anim) {
    case "walk":
      // Legs alternate per frame
      if (frame === 0) {
        g.fillRect(ox + 5, oy + 13, 3, 3);
        g.fillRect(ox + 9, oy + 14, 3, 2);
      } else {
        g.fillRect(ox + 5, oy + 14, 3, 2);
        g.fillRect(ox + 9, oy + 13, 3, 3);
      }
      break;

    case "idle":
      // Standing still, slight bob
      g.fillRect(ox + 5, oy + 13, 3, 3);
      g.fillRect(ox + 9, oy + 13, 3, 3);
      if (frame === 1) {
        // Small blink
        g.fillStyle(bodyColor, 1);
        g.fillRect(ox + 6, oy + 2, 2, 2);
        g.fillRect(ox + 9, oy + 2, 2, 2);
      }
      break;

    case "work-forge":
      // Hammer motion
      g.fillRect(ox + 5, oy + 13, 3, 3);
      g.fillRect(ox + 9, oy + 13, 3, 3);
      if (frame === 0) {
        g.fillRect(ox + 12, oy + 3, 3, 2);
        g.fillRect(ox + 13, oy + 1, 2, 4);
      } else {
        g.fillRect(ox + 12, oy + 7, 3, 2);
        g.fillRect(ox + 13, oy + 5, 2, 4);
      }
      break;

    case "work-mine":
      // Pickaxe motion
      g.fillRect(ox + 5, oy + 13, 3, 3);
      g.fillRect(ox + 9, oy + 13, 3, 3);
      if (frame === 0) {
        g.fillRect(ox + 12, oy + 2, 2, 6);
        g.fillRect(ox + 14, oy + 2, 2, 2);
      } else {
        g.fillRect(ox + 12, oy + 6, 2, 6);
        g.fillRect(ox + 14, oy + 6, 2, 2);
      }
      break;

    case "work-desk":
      // Sitting at desk, typing
      g.fillRect(ox + 5, oy + 12, 3, 4);
      g.fillRect(ox + 9, oy + 12, 3, 4);
      // Desk
      g.fillStyle(0x8b6914, 1);
      g.fillRect(ox + 0, oy + 10, 5, 2);
      if (frame === 1) {
        // Arm moves
        g.fillStyle(detailColor, 1);
        g.fillRect(ox + 1, oy + 8, 2, 2);
      } else {
        g.fillStyle(detailColor, 1);
        g.fillRect(ox + 2, oy + 8, 2, 2);
      }
      break;

    case "celebrate":
      // Arms up, jumping
      g.fillRect(ox + 5, oy + 13, 3, 3);
      g.fillRect(ox + 9, oy + 13, 3, 3);
      if (frame === 0) {
        g.fillRect(ox + 1, oy + 2, 3, 2);
        g.fillRect(ox + 12, oy + 2, 3, 2);
      } else {
        g.fillRect(ox + 1, oy + 1, 3, 2);
        g.fillRect(ox + 12, oy + 1, 3, 2);
      }
      break;

    case "sleep":
      // Lying down / Z's
      g.fillRect(ox + 5, oy + 13, 3, 3);
      g.fillRect(ox + 9, oy + 13, 3, 3);
      // Z bubbles
      g.fillStyle(0xffffff, 0.7);
      if (frame === 0) {
        g.fillRect(ox + 12, oy + 0, 3, 2);
      } else {
        g.fillRect(ox + 13, oy + 0, 3, 2);
        g.fillRect(ox + 11, oy + 3, 2, 1);
      }
      break;
  }
}

/**
 * Create Phaser animations for all creature types.
 * Call once after textures are generated.
 */
export function createCreatureAnimations(scene: Phaser.Scene): void {
  const anims: AnimationName[] = [
    "walk",
    "idle",
    "work-forge",
    "work-mine",
    "work-desk",
    "celebrate",
    "sleep",
  ];

  for (const creature of CREATURE_TYPES) {
    for (const anim of anims) {
      const key = `${creature}_${anim}`;
      if (scene.anims.exists(key)) continue;

      scene.anims.create({
        key,
        frames: scene.anims.generateFrameNumbers(key, {
          start: 0,
          end: FRAME_COUNT - 1,
        }),
        frameRate: anim === "walk" ? 4 : 2,
        repeat: -1,
      });
    }
  }
}

/**
 * An agent sprite container with animated character, name label,
 * and notification flag.
 */
export class AgentSprite extends Phaser.GameObjects.Container {
  private sprite: Phaser.GameObjects.Sprite;
  private nameLabel: Phaser.GameObjects.Text;
  private notifyFlag: Phaser.GameObjects.Image;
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

    // Animated sprite
    this.sprite = scene.add.sprite(0, 0, `${creatureType}_idle`);
    this.sprite.setScale(DISPLAY_SCALE);
    this.sprite.play(`${creatureType}_idle`);
    this.add(this.sprite);

    // Floating name label above sprite
    this.nameLabel = scene.add.text(0, -SPRITE_SIZE * DISPLAY_SCALE + 2, name, {
      fontSize: "9px",
      color: "#ffffff",
      fontFamily: "monospace",
      stroke: "#000000",
      strokeThickness: 2,
    });
    this.nameLabel.setOrigin(0.5, 1);
    this.add(this.nameLabel);

    // Notification flag (hidden by default)
    this.notifyFlag = scene.add.image(
      SPRITE_SIZE * 0.6,
      -SPRITE_SIZE * DISPLAY_SCALE,
      "notify_flag",
    );
    this.notifyFlag.setScale(DISPLAY_SCALE);
    this.notifyFlag.setVisible(false);
    this.add(this.notifyFlag);

    // Enable input on the container
    this.setSize(
      SPRITE_SIZE * DISPLAY_SCALE,
      SPRITE_SIZE * DISPLAY_SCALE + 16,
    );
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

  /** Show the red notification flag above the agent. */
  showNotification(): void {
    this.notifyFlag.setVisible(true);
  }

  /** Hide the notification flag. */
  hideNotification(): void {
    this.notifyFlag.setVisible(false);
  }

  /** Get the creature type of this agent. */
  getCreatureType(): CreatureType {
    return this.creatureType;
  }
}
