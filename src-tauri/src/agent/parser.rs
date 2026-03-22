/// Parses a single NDJSON line from the Claude stream-json output.
///
/// Returns `None` if the line cannot be parsed or is not a recognized event.
pub fn parse_line(_line: &str) -> Option<serde_json::Value> {
    None
}
