use super::types::AgentState;

/// Manages the lifecycle of all spawned agents.
pub struct AgentManager {
    _agents: Vec<AgentState>,
}

impl AgentManager {
    pub fn new() -> Self {
        Self {
            _agents: Vec::new(),
        }
    }
}
