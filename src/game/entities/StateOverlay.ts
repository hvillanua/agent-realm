import Phaser from "phaser";

/**
 * Overlay icon types corresponding to agent states.
 * "none" hides the overlay entirely.
 */
export type OverlayType =
  | "hammer"
  | "quill"
  | "pickaxe"
  | "hourglass"
  | "blocked"
  | "star"
  | "sleep"
  | "none";

/** Map overlay types to unicode/emoji characters. */
const OVERLAY_ICONS: Record<Exclude<OverlayType, "none">, string> = {
  hammer: "\u{1F528}",    // 🔨
  quill: "\u{270F}",      // ✏
  pickaxe: "\u{26CF}",    // ⛏
  hourglass: "\u{23F3}",  // ⏳
  blocked: "\u{2757}",    // ❗
  star: "\u{2B50}",       // ⭐
  sleep: "zzZ",
};

/**
 * A floating state overlay icon rendered above an agent's hero sprite.
 * Uses a small speech-bubble background with an icon/text inside.
 * Add as a child of AgentSprite container so it moves automatically.
 */
export class StateOverlay extends Phaser.GameObjects.Container {
  private bg: Phaser.GameObjects.Graphics;
  private icon: Phaser.GameObjects.Text;
  private currentType: OverlayType = "none";

  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    // Speech bubble background
    this.bg = scene.add.graphics();
    this.add(this.bg);

    // Icon text
    this.icon = scene.add.text(0, 0, "", {
      fontSize: "12px",
      fontFamily: "monospace",
      color: "#ffffff",
      stroke: "#000000",
      strokeThickness: 1,
    });
    this.icon.setOrigin(0.5, 0.5);
    this.add(this.icon);

    // Start hidden
    this.setVisible(false);
  }

  /** Show a specific overlay type, or hide if "none". */
  show(type: OverlayType): void {
    if (type === this.currentType) return;
    this.currentType = type;

    if (type === "none") {
      this.setVisible(false);
      return;
    }

    const iconText = OVERLAY_ICONS[type];
    this.icon.setText(iconText);

    // Redraw bubble background to fit icon
    this.bg.clear();
    const pad = 4;
    const w = Math.max(this.icon.width + pad * 2, 20);
    const h = this.icon.height + pad * 2;

    // Bubble fill
    this.bg.fillStyle(0x1a1a2e, 0.85);
    this.bg.fillRoundedRect(-w / 2, -h / 2, w, h, 4);
    // Bubble border
    this.bg.lineStyle(1, 0xc9a84c, 0.9);
    this.bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 4);

    // Small triangle pointer at bottom
    this.bg.fillStyle(0x1a1a2e, 0.85);
    this.bg.fillTriangle(-3, h / 2, 3, h / 2, 0, h / 2 + 4);

    this.setVisible(true);
  }

  /** Hide the overlay. */
  hide(): void {
    this.show("none");
  }

  /** Get the current overlay type. */
  getType(): OverlayType {
    return this.currentType;
  }
}
