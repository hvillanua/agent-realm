use std::sync::Arc;

use dashmap::DashMap;
use tauri::AppHandle;
use tokio::process::Command;
use uuid::Uuid;

use super::process::AgentProcess;
use super::types::{AgentId, AgentState, AgentStatus, SpawnRequest};

/// Manages the lifecycle of all spawned agents.
pub struct AgentManager {
    agents: Arc<DashMap<AgentId, AgentState>>,
    processes: Arc<DashMap<AgentId, AgentProcess>>,
    app_handle: AppHandle,
}

impl AgentManager {
    pub fn new(app_handle: AppHandle) -> Self {
        Self {
            agents: Arc::new(DashMap::new()),
            processes: Arc::new(DashMap::new()),
            app_handle,
        }
    }

    /// Returns a reference to the app handle.
    pub fn app_handle(&self) -> &AppHandle {
        &self.app_handle
    }

    /// Spawn a new Claude agent process.
    pub async fn spawn_agent(&self, request: SpawnRequest) -> Result<AgentState, String> {
        let id = Uuid::new_v4().to_string();
        let name = format!("Agent-{}", &id[..8]);
        let started_at = chrono::Utc::now().to_rfc3339();

        let state = AgentState {
            id: id.clone(),
            name: name.clone(),
            task: request.task.clone(),
            status: AgentStatus::Starting,
            started_at,
        };

        // Build the claude command
        let mut cmd = Command::new("claude");
        cmd.arg("-p")
            .arg("--output-format")
            .arg("stream-json")
            .arg(&request.task);

        if let Some(ref model) = request.model {
            cmd.arg("--model").arg(model);
        }

        if let Some(ref dir) = request.working_dir {
            cmd.current_dir(dir);
        }

        if let Some(max_turns) = request.max_turns {
            cmd.arg("--max-turns").arg(max_turns.to_string());
        }

        cmd.stdout(std::process::Stdio::piped());
        cmd.stderr(std::process::Stdio::piped());

        let child = cmd
            .spawn()
            .map_err(|e| format!("Failed to spawn agent: {}", e))?;

        let process = AgentProcess::new(id.clone(), child);

        self.agents.insert(id.clone(), state.clone());
        self.processes.insert(id.clone(), process);

        Ok(state)
    }

    /// Kill a running agent by ID.
    pub async fn kill_agent(&self, id: &str) -> Result<(), String> {
        // Kill the child process
        if let Some(mut process) = self.processes.get_mut(id) {
            process
                .kill()
                .map_err(|e| format!("Failed to kill agent: {}", e))?;
        } else {
            return Err(format!("Agent process not found: {}", id));
        }

        // Remove the process entry
        self.processes.remove(id);

        // Update agent status to Done
        if let Some(mut agent) = self.agents.get_mut(id) {
            agent.status = AgentStatus::Done {
                summary: "Killed by user".to_string(),
            };
        }

        Ok(())
    }

    /// List all agents.
    pub fn list_agents(&self) -> Vec<AgentState> {
        self.agents
            .iter()
            .map(|entry| entry.value().clone())
            .collect()
    }

    /// Get a reference to the agents DashMap.
    pub fn agents(&self) -> &Arc<DashMap<AgentId, AgentState>> {
        &self.agents
    }

    /// Get a reference to the processes DashMap.
    pub fn processes(&self) -> &Arc<DashMap<AgentId, AgentProcess>> {
        &self.processes
    }
}
