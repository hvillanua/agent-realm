import { AgentId, AgentState } from "../types/agent";

export type AgentStoreCallback = (agents: Map<string, AgentState>) => void;

export class AgentStore {
  private agents: Map<string, AgentState> = new Map();
  private listeners: AgentStoreCallback[] = [];

  getAll(): AgentState[] {
    return Array.from(this.agents.values());
  }

  get(id: AgentId): AgentState | undefined {
    return this.agents.get(id);
  }

  update(id: AgentId, state: AgentState): void {
    this.agents.set(id, state);
    this.notify();
  }

  remove(id: AgentId): void {
    this.agents.delete(id);
    this.notify();
  }

  onChange(callback: AgentStoreCallback): () => void {
    this.listeners.push(callback);
    return () => {
      this.listeners = this.listeners.filter((cb) => cb !== callback);
    };
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener(this.agents);
    }
  }
}

/** Singleton store instance shared across the application. */
export const agentStore = new AgentStore();
