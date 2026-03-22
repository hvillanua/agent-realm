use std::sync::Arc;
use std::time::Duration;

use dashmap::DashMap;
use tauri::{AppHandle, Emitter};
use tokio::io::{AsyncBufReadExt, BufReader};
use tokio::process::Command;
use uuid::Uuid;

use super::parser::{event_to_status, parse_line};
use super::process::AgentProcess;
use super::types::{AgentId, AgentState, AgentStatus, AgentStatusEvent, SpawnRequest};

/// Default silence timeout in seconds before an agent is considered blocked.
const SILENCE_TIMEOUT_SECS: u64 = 30;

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

        // Take stdout from the child process for the reader task
        if let Some(mut process_ref) = self.processes.get_mut(&id) {
            if let Some(stdout) = process_ref.child.stdout.take() {
                let agents = Arc::clone(&self.agents);
                let processes = Arc::clone(&self.processes);
                let app_handle = self.app_handle.clone();
                let agent_id = id.clone();

                tokio::spawn(async move {
                    read_agent_stdout(agent_id, stdout, agents, processes, app_handle).await;
                });
            }
        }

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
            emit_status_event(&self.app_handle, &agent);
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

/// Emit an agent:status event to the frontend.
fn emit_status_event(app_handle: &AppHandle, agent: &AgentState) {
    let event = AgentStatusEvent {
        id: agent.id.clone(),
        status: agent.status.clone(),
        task: agent.task.clone(),
        name: agent.name.clone(),
        started_at: agent.started_at.clone(),
    };
    let _ = app_handle.emit("agent:status", event);
}

/// Background task that reads stdout from an agent process, parses NDJSON lines,
/// updates agent status, and emits events to the frontend.
async fn read_agent_stdout(
    agent_id: AgentId,
    stdout: tokio::process::ChildStdout,
    agents: Arc<DashMap<AgentId, AgentState>>,
    processes: Arc<DashMap<AgentId, AgentProcess>>,
    app_handle: AppHandle,
) {
    let reader = BufReader::new(stdout);
    let mut lines = reader.lines();
    let timeout_duration = Duration::from_secs(SILENCE_TIMEOUT_SECS);

    loop {
        let line_result = tokio::time::timeout(timeout_duration, lines.next_line()).await;

        match line_result {
            // Timeout — no output for SILENCE_TIMEOUT_SECS
            Err(_) => {
                if let Some(mut agent) = agents.get_mut(&agent_id) {
                    // Only transition to Blocked if currently Working
                    if matches!(agent.status, AgentStatus::Working { .. }) {
                        agent.status = AgentStatus::Blocked {
                            reason: format!("No output for {}s", SILENCE_TIMEOUT_SECS),
                        };
                        emit_status_event(&app_handle, &agent);
                    }
                }
            }
            // Got a line result (could be Ok(Some(line)), Ok(None) for EOF, or Err)
            Ok(Ok(Some(line))) => {
                let event = parse_line(&line);
                if let Some(new_status) = event_to_status(&event) {
                    if let Some(mut agent) = agents.get_mut(&agent_id) {
                        agent.status = new_status;
                        emit_status_event(&app_handle, &agent);
                    }
                }
            }
            // EOF — process stdout closed
            Ok(Ok(None)) => {
                // Check exit code
                let exit_code = if let Some(mut process) = processes.get_mut(&agent_id) {
                    process.child.try_wait().ok().flatten().map(|s| s.code())
                } else {
                    None
                };

                // Clean up process entry
                processes.remove(&agent_id);

                if let Some(mut agent) = agents.get_mut(&agent_id) {
                    match exit_code {
                        Some(Some(0)) => {
                            agent.status = AgentStatus::Done {
                                summary: "Completed successfully".to_string(),
                            };
                        }
                        Some(Some(code)) => {
                            agent.status = AgentStatus::Error {
                                message: format!("Exited with code {}", code),
                            };
                        }
                        _ => {
                            agent.status = AgentStatus::Done {
                                summary: "Process ended".to_string(),
                            };
                        }
                    }
                    emit_status_event(&app_handle, &agent);
                }
                break;
            }
            // IO error reading stdout
            Ok(Err(e)) => {
                processes.remove(&agent_id);
                if let Some(mut agent) = agents.get_mut(&agent_id) {
                    agent.status = AgentStatus::Error {
                        message: format!("IO error: {}", e),
                    };
                    emit_status_event(&app_handle, &agent);
                }
                break;
            }
        }
    }
}
