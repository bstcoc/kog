use crate::mcp_tools::{call_tool, tool_definitions};
use anyhow::Result;
use kog_core::ReviewStore;
use serde_json::{json, Value};
use std::io::{self, BufRead, Write};
use std::path::Path;

const PROTOCOL_VERSION: &str = "2024-11-05";

pub fn serve(root: &Path) -> Result<()> {
    let store = ReviewStore::new();
    let stdin = io::stdin();
    let stdout = io::stdout();
    let mut out = stdout.lock();

    for line in stdin.lock().lines() {
        let raw = line?;
        let trimmed = raw.trim();
        if trimmed.is_empty() {
            continue;
        }
        if let Some(reply) = handle_jsonrpc_line(root, &store, trimmed) {
            writeln!(out, "{reply}")?;
            out.flush()?;
        }
    }
    Ok(())
}

pub fn handle_jsonrpc_line(root: &Path, store: &ReviewStore, line: &str) -> Option<String> {
    let parsed: Value = match serde_json::from_str(line) {
        Ok(v) => v,
        Err(err) => {
            return Some(error_reply(
                Value::Null,
                -32700,
                &format!("parse error: {err}"),
            ));
        }
    };

    let id = parsed.get("id").cloned();
    let method = parsed.get("method").and_then(Value::as_str).unwrap_or("");
    let params = parsed.get("params").cloned().unwrap_or(Value::Null);

    let id = id?;

    let response = match method {
        "initialize" => ok_reply(
            id,
            json!({
                "protocolVersion": PROTOCOL_VERSION,
                "capabilities": { "tools": {} },
                "serverInfo": {
                    "name": "kog",
                    "version": env!("CARGO_PKG_VERSION")
                }
            }),
        ),
        "ping" => ok_reply(id, json!({})),
        "tools/list" => ok_reply(id, json!({ "tools": tool_definitions() })),
        "tools/call" => handle_tool_call(root, store, id, &params),
        _ => error_reply(id, -32601, &format!("method not found: {method}")),
    };
    Some(response)
}

fn handle_tool_call(root: &Path, store: &ReviewStore, id: Value, params: &Value) -> String {
    let Some(name) = params.get("name").and_then(Value::as_str) else {
        return error_reply(id, -32602, "missing tool name");
    };
    let args = params
        .get("arguments")
        .cloned()
        .unwrap_or_else(|| json!({}));

    match call_tool(root, store, name, &args) {
        Ok(payload) => {
            let text = serde_json::to_string_pretty(&payload).unwrap_or_else(|_| "{}".into());
            ok_reply(
                id,
                json!({
                    "content": [{ "type": "text", "text": text }],
                    "structuredContent": payload
                }),
            )
        }
        Err(message) => ok_reply(
            id,
            json!({
                "isError": true,
                "content": [{ "type": "text", "text": message }]
            }),
        ),
    }
}

fn ok_reply(id: Value, result: Value) -> String {
    json!({
        "jsonrpc": "2.0",
        "id": id,
        "result": result
    })
    .to_string()
}

fn error_reply(id: Value, code: i32, message: &str) -> String {
    json!({
        "jsonrpc": "2.0",
        "id": id,
        "error": { "code": code, "message": message }
    })
    .to_string()
}
