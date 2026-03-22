use tokio::process::Child;

use super::types::AgentId;

/// Represents a running agent child process.
pub struct AgentProcess {
    pub id: AgentId,
    pub child: Child,
}

impl AgentProcess {
    pub fn new(id: AgentId, child: Child) -> Self {
        Self { id, child }
    }

    /// Send SIGTERM to the child process.
    pub fn kill(&mut self) -> Result<(), std::io::Error> {
        // On Unix, start_kill sends SIGKILL. We use it as the available method.
        self.child.start_kill()
    }
}
