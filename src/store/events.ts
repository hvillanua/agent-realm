import { listen } from "@tauri-apps/api/event";
import { invoke } from "@tauri-apps/api/core";
import {
  AgentState,
  AgentStatusEvent,
  AgentOutputEvent,
  AgentRemovedEvent,
} from "../types/agent";
import { agentStore } from "./AgentStore";

/** Set up Tauri event listeners and restore existing agent state. */
export async function initAgentEvents(): Promise<void> {
  // Wait for Tauri IPC to be available (backend may start after frontend)
  if (!(window as any).__TAURI_INTERNALS__) {
    return;
  }
  // Restore existing agents from backend
  const agents = await invoke<AgentState[]>("list_agents");
  for (const agent of agents) {
    agentStore.update(agent.id, agent);
  }

  // Listen for agent status changes
  await listen<AgentStatusEvent>("agent:status", (event) => {
    const payload = event.payload;
    const existing = agentStore.get(payload.id);
    const updated: AgentState = {
      id: payload.id,
      name: payload.name,
      task: payload.task,
      status: payload.status,
      started_at: payload.started_at,
    };
    agentStore.update(payload.id, existing ? { ...existing, ...updated } : updated);
  });

  // Listen for agent output events
  await listen<AgentOutputEvent>("agent:output", (_event) => {
    // Output events are available for future use (e.g., log panel)
  });

  // Listen for agent removal events
  await listen<AgentRemovedEvent>("agent:removed", (event) => {
    agentStore.remove(event.payload.id);
  });
}
