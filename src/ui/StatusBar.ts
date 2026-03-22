import { AgentState } from "../types/agent";
import { agentStore } from "../store/AgentStore";

const STATUS_BAR_CSS = `
.fleet-status-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  height: 36px;
  background: linear-gradient(180deg, #2a1f3d 0%, #1a1a2e 100%);
  border-bottom: 2px solid #c9a84c;
  z-index: 997;
  font-family: monospace;
  color: #e0d8c8;
  display: flex;
  align-items: center;
  padding: 0 16px;
  font-size: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.4);
}

.fleet-status-bar .fleet-label {
  color: #c9a84c;
  text-transform: uppercase;
  letter-spacing: 2px;
  font-size: 11px;
  font-weight: bold;
  margin-right: 16px;
}

.fleet-status-bar .fleet-counts {
  display: flex;
  gap: 12px;
  align-items: center;
}

.fleet-status-bar .fleet-count {
  display: flex;
  align-items: center;
  gap: 4px;
}

.fleet-status-bar .fleet-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
}

.fleet-status-bar .fleet-dot.Starting { background: #c9a84c; }
.fleet-status-bar .fleet-dot.Working { background: #44cc88; }
.fleet-status-bar .fleet-dot.Idle { background: #8888cc; }
.fleet-status-bar .fleet-dot.Blocked { background: #e05555; }
.fleet-status-bar .fleet-dot.Done { background: #44aacc; }
.fleet-status-bar .fleet-dot.Error { background: #e05555; }

.fleet-status-bar .fleet-total {
  color: #a09880;
  margin-right: 8px;
}

.fleet-status-bar .fleet-separator {
  color: #3d2f5c;
  margin: 0 4px;
}
`;

type StatusType = AgentState["status"]["type"];

const STATUS_ORDER: StatusType[] = [
  "Working",
  "Starting",
  "Idle",
  "Blocked",
  "Done",
  "Error",
];

const STATUS_LABELS: Record<StatusType, string> = {
  Starting: "starting",
  Working: "working",
  Idle: "idle",
  Blocked: "blocked",
  Done: "done",
  Error: "error",
};

export class StatusBar {
  private bar: HTMLDivElement;
  private totalEl: HTMLSpanElement;
  private countsEl: HTMLDivElement;
  private unsubscribe: (() => void) | null = null;

  constructor() {
    // Inject styles
    const style = document.createElement("style");
    style.textContent = STATUS_BAR_CSS;
    document.head.appendChild(style);

    // Create bar
    this.bar = document.createElement("div");
    this.bar.className = "fleet-status-bar";
    this.bar.innerHTML = `
      <span class="fleet-label">Fleet</span>
      <span class="fleet-total" data-field="total">0 agents</span>
      <span class="fleet-separator">|</span>
      <div class="fleet-counts" data-field="counts"></div>
    `;
    document.body.appendChild(this.bar);

    this.totalEl = this.bar.querySelector('[data-field="total"]')!;
    this.countsEl = this.bar.querySelector('[data-field="counts"]')!;

    // Prevent Phaser input when interacting with status bar
    this.bar.addEventListener("pointerdown", (e) => e.stopPropagation());
    this.bar.addEventListener("wheel", (e) => e.stopPropagation());

    // Subscribe to store changes
    this.unsubscribe = agentStore.onChange((agents) => this.render(agents));

    // Initial render
    this.render(new Map());
  }

  private render(agents: Map<string, AgentState>): void {
    const total = agents.size;
    this.totalEl.textContent = `${total} agent${total !== 1 ? "s" : ""}`;

    // Count by status type
    const counts = new Map<StatusType, number>();
    for (const agent of agents.values()) {
      const type = agent.status.type;
      counts.set(type, (counts.get(type) || 0) + 1);
    }

    // Build count elements for non-zero statuses
    const parts: string[] = [];
    for (const status of STATUS_ORDER) {
      const count = counts.get(status);
      if (count && count > 0) {
        parts.push(
          `<span class="fleet-count"><span class="fleet-dot ${status}"></span>${count} ${STATUS_LABELS[status]}</span>`,
        );
      }
    }

    this.countsEl.innerHTML = parts.join("");
  }

  destroy(): void {
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
    this.bar.remove();
  }
}
