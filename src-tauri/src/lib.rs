mod agent;

use std::sync::Arc;

use agent::manager::AgentManager;
use tauri::Manager;
use agent::types::{AgentState, SpawnRequest};
use tokio::sync::Mutex;

type SharedAgentManager = Arc<Mutex<AgentManager>>;

#[tauri::command]
async fn spawn_agent(
    manager: tauri::State<'_, SharedAgentManager>,
    request: SpawnRequest,
) -> Result<AgentState, String> {
    let mgr = manager.lock().await;
    mgr.spawn_agent(request).await
}

#[tauri::command]
async fn kill_agent(
    manager: tauri::State<'_, SharedAgentManager>,
    id: String,
) -> Result<(), String> {
    let mgr = manager.lock().await;
    mgr.kill_agent(&id).await
}

#[tauri::command]
async fn list_agents(
    manager: tauri::State<'_, SharedAgentManager>,
) -> Result<Vec<AgentState>, String> {
    let mgr = manager.lock().await;
    Ok(mgr.list_agents())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            let manager = AgentManager::new(app.handle().clone());
            app.manage(Arc::new(Mutex::new(manager)));
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            spawn_agent,
            kill_agent,
            list_agents
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
