use super::types::AgentStatus;

/// Result of parsing a single NDJSON line from Claude's stream-json output.
#[derive(Debug)]
pub enum ParsedEvent {
    /// Agent should transition to Working status (message_start received).
    Working,
    /// Agent is using a specific tool (content_block_start with tool_use).
    ToolUse { tool_name: String },
    /// Not a status-changing event; ignore.
    Ignored,
}

/// Parses a single NDJSON line from the Claude stream-json output
/// and returns a ParsedEvent indicating what status change (if any) should occur.
pub fn parse_line(line: &str) -> ParsedEvent {
    let line = line.trim();
    if line.is_empty() {
        return ParsedEvent::Ignored;
    }

    let value: serde_json::Value = match serde_json::from_str(line) {
        Ok(v) => v,
        Err(_) => return ParsedEvent::Ignored,
    };

    let event_type = match value.get("type").and_then(|t| t.as_str()) {
        Some(t) => t,
        None => return ParsedEvent::Ignored,
    };

    match event_type {
        "message_start" => ParsedEvent::Working,
        "content_block_start" => {
            // Check if this is a tool_use block
            if let Some(content_block) = value.get("content_block") {
                if content_block.get("type").and_then(|t| t.as_str()) == Some("tool_use") {
                    let tool_name = content_block
                        .get("name")
                        .and_then(|n| n.as_str())
                        .unwrap_or("unknown")
                        .to_string();
                    return ParsedEvent::ToolUse { tool_name };
                }
            }
            ParsedEvent::Ignored
        }
        _ => ParsedEvent::Ignored,
    }
}

/// Maps a ParsedEvent to an AgentStatus update, if applicable.
pub fn event_to_status(event: &ParsedEvent) -> Option<AgentStatus> {
    match event {
        ParsedEvent::Working => Some(AgentStatus::Working { tool: None }),
        ParsedEvent::ToolUse { tool_name } => Some(AgentStatus::Working {
            tool: Some(tool_name.clone()),
        }),
        ParsedEvent::Ignored => None,
    }
}
