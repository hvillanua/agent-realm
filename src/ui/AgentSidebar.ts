import { invoke } from "@tauri-apps/api/core";
import { AgentState } from "../types/agent";
import { CreatureType } from "../game/entities/AgentSprite";

const SIDEBAR_CSS = `
.agent-sidebar {
  position: fixed;
  top: 0;
  right: 0;
  width: 280px;
  height: 100%;
  background: linear-gradient(180deg, #2a1f3d 0%, #1a1a2e 100%);
  border-left: 2px solid #c9a84c;
  z-index: 998;
  font-family: monospace;
  color: #e0d8c8;
  padding: 16px;
  box-shadow: -4px 0 24px rgba(0, 0, 0, 0.6);
  display: none;
  overflow-y: auto;
}
.agent-sidebar.open {
  display: block;
}

.agent-sidebar h3 {
  margin: 0 0 16px 0;
  font-size: 14px;
  color: #c9a84c;
  text-transform: uppercase;
  letter-spacing: 2px;
  border-bottom: 1px solid #3d2f5c;
  padding-bottom: 8px;
}

.agent-sidebar .close-btn {
  position: absolute;
  top: 12px;
  right: 12px;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 1px solid #3d2f5c;
  background: transparent;
  color: #a09880;
  font-size: 16px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-family: monospace;
}
.agent-sidebar .close-btn:hover {
  border-color: #c9a84c;
  color: #c9a84c;
}

.agent-sidebar .field {
  margin-bottom: 14px;
}
.agent-sidebar .field-label {
  font-size: 10px;
  color: #a09880;
  text-transform: uppercase;
  letter-spacing: 1px;
  margin-bottom: 3px;
}
.agent-sidebar .field-value {
  font-size: 13px;
  color: #e0d8c8;
  word-break: break-word;
}
.agent-sidebar .field-value.status {
  font-weight: bold;
}
.agent-sidebar .field-value.status.Starting { color: #c9a84c; }
.agent-sidebar .field-value.status.Working { color: #44cc88; }
.agent-sidebar .field-value.status.Idle { color: #8888cc; }
.agent-sidebar .field-value.status.Blocked { color: #e05555; }
.agent-sidebar .field-value.status.Done { color: #44aacc; }
.agent-sidebar .field-value.status.Error { color: #e05555; }

.agent-sidebar .task-text {
  font-size: 12px;
  color: #c8c0b0;
  background: #12101e;
  border: 1px solid #3d2f5c;
  border-radius: 4px;
  padding: 8px;
  max-height: 120px;
  overflow-y: auto;
  white-space: pre-wrap;
}

.agent-sidebar .kill-btn {
  width: 100%;
  padding: 10px;
  margin-top: 20px;
  background: linear-gradient(135deg, #5c2f2f 0%, #3d1a1a 100%);
  border: 2px solid #cc4444;
  border-radius: 4px;
  color: #cc4444;
  font-family: monospace;
  font-size: 13px;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 2px;
  cursor: pointer;
  transition: background 0.15s, box-shadow 0.15s;
}
.agent-sidebar .kill-btn:hover {
  background: linear-gradient(135deg, #6c3f3f 0%, #4d2a2a 100%);
  box-shadow: 0 0 12px rgba(204, 68, 68, 0.3);
}
.agent-sidebar .kill-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
`;

/** Format a status to a human-readable string. */
function formatStatus(status: AgentState["status"]): string {
  switch (status.type) {
    case "Starting":
      return "Starting";
    case "Working":
      return status.data.tool ? `Working (${status.data.tool})` : "Working";
    case "Idle":
      return "Idle";
    case "Blocked":
      return `Blocked: ${status.data.reason}`;
    case "Done":
      return "Done";
    case "Error":
      return `Error: ${status.data.message}`;
  }
}

/** Format elapsed time from a timestamp string. */
function formatElapsed(startedAt: string): string {
  const start = new Date(startedAt).getTime();
  const now = Date.now();
  const elapsed = Math.max(0, Math.floor((now - start) / 1000));

  const hours = Math.floor(elapsed / 3600);
  const minutes = Math.floor((elapsed % 3600) / 60);
  const seconds = elapsed % 60;

  if (hours > 0) {
    return `${hours}h ${minutes}m ${seconds}s`;
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

export class AgentSidebar {
  private sidebar: HTMLDivElement;
  private nameEl: HTMLDivElement;
  private creatureEl: HTMLDivElement;
  private statusEl: HTMLDivElement;
  private taskEl: HTMLDivElement;
  private elapsedEl: HTMLDivElement;
  private killBtn: HTMLButtonElement;
  private currentAgentId: string | null = null;
  private currentState: AgentState | null = null;
  private currentCreatureType: CreatureType | null = null;
  private timerInterval: ReturnType<typeof setInterval> | null = null;

  /** Callback to be set externally — called when sidebar opens/closes. */
  onSelect: ((agentId: string | null) => void) | null = null;

  constructor() {
    // Inject styles
    const style = document.createElement("style");
    style.textContent = SIDEBAR_CSS;
    document.head.appendChild(style);

    // Create sidebar
    this.sidebar = document.createElement("div");
    this.sidebar.className = "agent-sidebar";
    this.sidebar.innerHTML = `
      <button class="close-btn" title="Close">&times;</button>
      <h3>Agent Details</h3>
      <div class="field">
        <div class="field-label">Name</div>
        <div class="field-value" data-field="name"></div>
      </div>
      <div class="field">
        <div class="field-label">Creature Type</div>
        <div class="field-value" data-field="creature"></div>
      </div>
      <div class="field">
        <div class="field-label">Status</div>
        <div class="field-value status" data-field="status"></div>
      </div>
      <div class="field">
        <div class="field-label">Elapsed Time</div>
        <div class="field-value" data-field="elapsed"></div>
      </div>
      <div class="field">
        <div class="field-label">Task</div>
        <div class="task-text" data-field="task"></div>
      </div>
      <button class="kill-btn">Kill Agent</button>
    `;
    document.body.appendChild(this.sidebar);

    this.nameEl = this.sidebar.querySelector('[data-field="name"]')!;
    this.creatureEl = this.sidebar.querySelector('[data-field="creature"]')!;
    this.statusEl = this.sidebar.querySelector('[data-field="status"]')!;
    this.taskEl = this.sidebar.querySelector('[data-field="task"]')!;
    this.elapsedEl = this.sidebar.querySelector('[data-field="elapsed"]')!;
    this.killBtn = this.sidebar.querySelector(".kill-btn")!;

    // Close button
    this.sidebar.querySelector(".close-btn")!.addEventListener("click", () => {
      this.close();
    });

    // Kill button
    this.killBtn.addEventListener("click", () => this.killAgent());

    // Escape to close
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.isOpen()) {
        this.close();
      }
    });

    // Prevent Phaser input when interacting with sidebar
    this.sidebar.addEventListener("pointerdown", (e) => e.stopPropagation());
    this.sidebar.addEventListener("wheel", (e) => e.stopPropagation());
  }

  /** Show the sidebar for a given agent. */
  show(agentId: string, state: AgentState, creatureType: CreatureType): void {
    this.currentAgentId = agentId;
    this.currentState = state;
    this.currentCreatureType = creatureType;

    this.nameEl.textContent = state.name;
    this.creatureEl.textContent =
      creatureType.charAt(0).toUpperCase() + creatureType.slice(1);
    this.updateStatus(state);
    this.taskEl.textContent = state.task;

    this.sidebar.classList.add("open");
    this.startTimer(state.started_at);

    if (this.onSelect) {
      this.onSelect(agentId);
    }
  }

  /** Close the sidebar. */
  close(): void {
    this.sidebar.classList.remove("open");
    this.stopTimer();
    this.currentAgentId = null;
    this.currentState = null;
    this.currentCreatureType = null;

    if (this.onSelect) {
      this.onSelect(null);
    }
  }

  /** Whether the sidebar is currently visible. */
  isOpen(): boolean {
    return this.sidebar.classList.contains("open");
  }

  /** Get the currently displayed agent ID. */
  getAgentId(): string | null {
    return this.currentAgentId;
  }

  /** Update the sidebar if it's showing the given agent. */
  updateAgent(agentId: string, state: AgentState): void {
    if (this.currentAgentId !== agentId) return;
    this.currentState = state;
    this.updateStatus(state);
  }

  /** Remove the sidebar if it's showing the given agent. */
  removeAgent(agentId: string): void {
    if (this.currentAgentId !== agentId) return;
    this.close();
  }

  private updateStatus(state: AgentState): void {
    const statusText = formatStatus(state.status);
    this.statusEl.textContent = statusText;
    // Reset status color classes
    this.statusEl.className = "field-value status " + state.status.type;
  }

  private startTimer(startedAt: string): void {
    this.stopTimer();
    // Update immediately
    this.elapsedEl.textContent = formatElapsed(startedAt);
    // Then update every second
    this.timerInterval = setInterval(() => {
      this.elapsedEl.textContent = formatElapsed(startedAt);
    }, 1000);
  }

  private stopTimer(): void {
    if (this.timerInterval !== null) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  private async killAgent(): Promise<void> {
    if (!this.currentAgentId) return;

    this.killBtn.disabled = true;
    try {
      await invoke("kill_agent", { id: this.currentAgentId });
      this.close();
    } catch (err) {
      console.error("Failed to kill agent:", err);
    } finally {
      this.killBtn.disabled = false;
    }
  }
}
