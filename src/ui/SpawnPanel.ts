import { invoke } from "@tauri-apps/api/core";
import { SpawnRequest } from "../types/agent";

const PANEL_CSS = `
.spawn-toggle {
  position: fixed;
  bottom: 20px;
  right: 20px;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  border: 2px solid #c9a84c;
  background: linear-gradient(135deg, #2a1f3d 0%, #1a1a2e 100%);
  color: #c9a84c;
  font-size: 24px;
  cursor: pointer;
  z-index: 1000;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 0 12px rgba(201, 168, 76, 0.3);
  transition: transform 0.15s, box-shadow 0.15s;
  font-family: monospace;
}
.spawn-toggle:hover {
  transform: scale(1.1);
  box-shadow: 0 0 20px rgba(201, 168, 76, 0.5);
}

.spawn-panel {
  position: fixed;
  bottom: 80px;
  right: 20px;
  width: 320px;
  background: linear-gradient(180deg, #2a1f3d 0%, #1a1a2e 100%);
  border: 2px solid #c9a84c;
  border-radius: 8px;
  padding: 16px;
  z-index: 999;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.6);
  font-family: monospace;
  color: #e0d8c8;
  display: none;
}
.spawn-panel.open {
  display: block;
}

.spawn-panel h3 {
  margin: 0 0 12px 0;
  font-size: 14px;
  color: #c9a84c;
  text-transform: uppercase;
  letter-spacing: 2px;
  border-bottom: 1px solid #3d2f5c;
  padding-bottom: 8px;
}

.spawn-panel label {
  display: block;
  font-size: 11px;
  color: #a09880;
  margin-bottom: 4px;
  text-transform: uppercase;
  letter-spacing: 1px;
}

.spawn-panel textarea {
  width: 100%;
  height: 100px;
  background: #12101e;
  border: 1px solid #3d2f5c;
  border-radius: 4px;
  color: #e0d8c8;
  font-family: monospace;
  font-size: 13px;
  padding: 8px;
  resize: vertical;
  margin-bottom: 12px;
}
.spawn-panel textarea:focus {
  outline: none;
  border-color: #c9a84c;
}
.spawn-panel textarea::placeholder {
  color: #5a5060;
}

.spawn-panel select {
  width: 100%;
  background: #12101e;
  border: 1px solid #3d2f5c;
  border-radius: 4px;
  color: #e0d8c8;
  font-family: monospace;
  font-size: 13px;
  padding: 6px 8px;
  margin-bottom: 16px;
  cursor: pointer;
}
.spawn-panel select:focus {
  outline: none;
  border-color: #c9a84c;
}

.spawn-panel .spawn-btn {
  width: 100%;
  padding: 10px;
  background: linear-gradient(135deg, #3d2f5c 0%, #2a1f3d 100%);
  border: 2px solid #c9a84c;
  border-radius: 4px;
  color: #c9a84c;
  font-family: monospace;
  font-size: 13px;
  font-weight: bold;
  text-transform: uppercase;
  letter-spacing: 2px;
  cursor: pointer;
  transition: background 0.15s, box-shadow 0.15s;
}
.spawn-panel .spawn-btn:hover {
  background: linear-gradient(135deg, #4d3f6c 0%, #3a2f4d 100%);
  box-shadow: 0 0 12px rgba(201, 168, 76, 0.3);
}
.spawn-panel .spawn-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.spawn-panel .spawn-error {
  color: #e05555;
  font-size: 11px;
  margin-top: 8px;
  display: none;
}
`;

export class SpawnPanel {
  private panel: HTMLDivElement;
  private toggleBtn: HTMLButtonElement;
  private textarea: HTMLTextAreaElement;
  private modelSelect: HTMLSelectElement;
  private spawnBtn: HTMLButtonElement;
  private errorMsg: HTMLDivElement;
  private isOpen = false;

  constructor() {
    // Inject styles
    const style = document.createElement("style");
    style.textContent = PANEL_CSS;
    document.head.appendChild(style);

    // Create toggle button
    this.toggleBtn = document.createElement("button");
    this.toggleBtn.className = "spawn-toggle";
    this.toggleBtn.textContent = "+";
    this.toggleBtn.title = "Spawn Agent (S)";
    this.toggleBtn.addEventListener("click", () => this.toggle());
    document.body.appendChild(this.toggleBtn);

    // Create panel
    this.panel = document.createElement("div");
    this.panel.className = "spawn-panel";
    this.panel.innerHTML = `
      <h3>Spawn Agent</h3>
      <label for="spawn-task">Task</label>
      <textarea id="spawn-task" placeholder="Describe the task for the agent..."></textarea>
      <label for="spawn-model">Model</label>
      <select id="spawn-model">
        <option value="sonnet" selected>Sonnet</option>
        <option value="opus">Opus</option>
        <option value="haiku">Haiku</option>
      </select>
      <button class="spawn-btn">Spawn</button>
      <div class="spawn-error"></div>
    `;
    document.body.appendChild(this.panel);

    this.textarea = this.panel.querySelector("textarea")!;
    this.modelSelect = this.panel.querySelector("select")!;
    this.spawnBtn = this.panel.querySelector(".spawn-btn")!;
    this.errorMsg = this.panel.querySelector(".spawn-error")!;

    this.spawnBtn.addEventListener("click", () => this.spawn());

    // Keyboard shortcut: S to toggle, Escape to close
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.isOpen) {
        this.close();
        return;
      }
      // Only toggle on 'S' if not typing in an input
      const target = e.target as HTMLElement;
      const isInput =
        target.tagName === "TEXTAREA" ||
        target.tagName === "INPUT" ||
        target.tagName === "SELECT";
      if (e.key === "s" && !isInput && !e.ctrlKey && !e.metaKey && !e.altKey) {
        this.toggle();
      }
    });

    // Prevent Phaser from receiving input when panel is open
    this.panel.addEventListener("pointerdown", (e) => e.stopPropagation());
    this.panel.addEventListener("wheel", (e) => e.stopPropagation());
  }

  toggle(): void {
    this.isOpen ? this.close() : this.open();
  }

  open(): void {
    this.isOpen = true;
    this.panel.classList.add("open");
    this.toggleBtn.textContent = "×";
    this.errorMsg.style.display = "none";
    this.textarea.focus();
  }

  close(): void {
    this.isOpen = false;
    this.panel.classList.remove("open");
    this.toggleBtn.textContent = "+";
  }

  private async spawn(): Promise<void> {
    const task = this.textarea.value.trim();
    if (!task) {
      this.showError("Task description is required.");
      return;
    }

    const model = this.modelSelect.value;
    this.spawnBtn.disabled = true;
    this.errorMsg.style.display = "none";

    try {
      const request: SpawnRequest = { task, model };
      await invoke("spawn_agent", { request });
      // Success — clear and close
      this.textarea.value = "";
      this.close();
    } catch (err) {
      this.showError(String(err));
    } finally {
      this.spawnBtn.disabled = false;
    }
  }

  private showError(message: string): void {
    this.errorMsg.textContent = message;
    this.errorMsg.style.display = "block";
  }
}
