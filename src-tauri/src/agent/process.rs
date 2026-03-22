/// Represents a running agent child process.
pub struct AgentProcess {
    _id: String,
}

impl AgentProcess {
    pub fn new(id: String) -> Self {
        Self { _id: id }
    }
}
