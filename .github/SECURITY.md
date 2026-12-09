# Security Policy

KOG scans local repositories (filesystem + `.git` history) to compute deterministic Risk Signals, serves a loopback-only web UI (`127.0.0.1`), and exposes an MCP server over `stdio`. Because scanned repositories may contain proprietary code or secrets, security is a first-class concern.

## Reporting a vulnerability

**Do not open a public issue for a security problem.**

Use GitHub's private vulnerability reporting on this repository (*Security* → *Report a vulnerability*). Please include reproduction steps and impact. You will receive an acknowledgement within 72 hours.

## What counts as a vulnerability

- **Network exposure**: KOG must bind strictly to loopback (`127.0.0.1`) and never expose the local UI or `/api/*` endpoints to external interfaces.
- **Path traversal**: Reading files or diffs outside the scanned repository root via `/api/diff` or MCP tool arguments.
- **Unexpected disk writes**: Writing files into the scanned repository.
- **Denial of service on crafted inputs**: A repository file, `.kog.toml`, or git state that crashes the scanner or causes unbounded resource use.

## What is not a vulnerability

- **Scanning sensitive directories**: KOG reads the directory you point it to and displays unified diffs in your local browser or over MCP `stdio` to the agent you connected.
- Vulnerabilities in upstream Rust or JavaScript dependencies—please report those to their respective maintainers.

## Design-level mitigations

See [`docs/design/v2-design.md`](../docs/design/v2-design.md). KOG runs 100% locally with zero LLMs, zero telemetry, zero external network calls, and zero writes into the scanned repository.
