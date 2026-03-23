/** Unique identifier for an agent instance. */
export type AgentId = string;

/**
 * Represents the current operational status of an agent.
 * Uses tagged union format matching Rust's #[serde(tag = "type", content = "data")].
 */
export type AgentStatus =
  | { type: "Starting" }
  | { type: "Working"; data: { tool: string | null } }
  | { type: "Idle" }
  | { type: "Blocked"; data: { reason: string } }
  | { type: "Done"; data: { summary: string } }
  | { type: "Error"; data: { message: string } };

/** The full state of a running agent. */
export interface AgentState {
  id: AgentId;
  name: string;
  task: string;
  status: AgentStatus;
  started_at: string;
}

/** Request payload for spawning a new agent. */
export interface SpawnRequest {
  task: string;
  working_dir?: string;
  model?: string;
  max_turns?: number;
}

/** Event payload emitted when an agent's status changes. */
export interface AgentStatusEvent {
  id: AgentId;
  status: AgentStatus;
  task: string;
  name: string;
  started_at: string;
}

/** Event payload emitted when agent output is received. */
export interface AgentOutputEvent {
  id: AgentId;
  content: string;
}

/** Event payload emitted when an agent is removed. */
export interface AgentRemovedEvent {
  id: AgentId;
}
