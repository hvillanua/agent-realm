use serde::{Deserialize, Serialize};

/// Unique identifier for an agent instance.
pub type AgentId = String;

/// Represents the current operational status of an agent.
#[derive(Clone, Debug, Serialize, Deserialize)]
#[serde(tag = "type", content = "data")]
pub enum AgentStatus {
    Starting,
    Working { tool: Option<String> },
    Idle,
    Blocked { reason: String },
    Done { summary: String },
    Error { message: String },
}

/// The full state of a running agent.
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct AgentState {
    pub id: AgentId,
    pub name: String,
    pub task: String,
    pub status: AgentStatus,
    pub started_at: String,
}

/// Request payload for spawning a new agent.
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct SpawnRequest {
    pub task: String,
    pub working_dir: Option<String>,
    pub model: Option<String>,
    pub max_turns: Option<u32>,
}

/// Event payload emitted to the frontend when an agent's status changes.
#[derive(Clone, Debug, Serialize, Deserialize)]
pub struct AgentStatusEvent {
    pub id: AgentId,
    pub status: AgentStatus,
    pub task: String,
    pub name: String,
    pub started_at: String,
}
