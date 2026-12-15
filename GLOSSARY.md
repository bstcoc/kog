# KOG

KOG is a local codebase risk and health scanner that combines repository-wide health metrics with the active git diff to guide human review and AI agent workflows.

## Language

### Scanning & Metrics

**Risk Signal**:
An individual, deterministic measurement computed for a file — such as git churn, size and indentation depth, diff magnitude, test pairing, or sensitive-path match.
_Avoid_: Heuristic, indicator, metric flag

**Risk Score**:
A normalised composite value derived transparently from a file's Risk Signals, accompanied by the available reasons that contributed to it.
_Avoid_: Danger level, priority score, grade

**Risk Tier**:
The human-readable severity bucket assigned to a Risk Score (`high`, `medium`, `low`) to triage review order.
_Avoid_: Severity, criticality, urgency

**Hotspot**:
A file exhibiting high risk or recurring friction, indicating a likely source of defects. Each surface selects Hotspots differently:
- **Codebase X-Ray** Hotspots list: files with a Risk Score `>= 30`, or with git churn `>= 2` and LOC `>= 120`, sorted by Risk Score and capped at 30.
- **Home**: the top 4 files of the risk-ranked snapshot.
- **MCP `kog_xray`**: the full snapshot ranked by Risk Score by default (optionally filtered by directory or filtered/reordered by Risk Signal: `churn`, `size`, `indent`, `sensitive`, `untested`), truncated to `limit`.

_Avoid_: Problem file, red zone, debt file

**Sensitive Zone**:
A path pattern matching high-stakes areas of a codebase (such as authentication, database migrations, schemas, payments, CI workflows, or package manifests).
_Avoid_: Critical path, protected folder, danger path

**Test Pairing**:
The presence or absence of a corresponding test file for a source file, and whether a change modified source code without updating its paired test.
_Avoid_: Test coverage, test link

### Views & Review Workflow

**Codebase X-Ray**:
The repository-wide health view that maps every scanned directory and file by size, git churn, and Risk Score so Hotspots stand out immediately. Scanned files are the non-ignored text files under the root (tracked and eligible untracked files; `.gitignore`, `.kog.toml` `scan.ignore`, and detected binary files are excluded), plus files deleted in the active Diff Scope.
_Avoid_: Repo map, overview, full graph

**District**:
A directory grouping in Codebase X-Ray (up to two path segments, e.g. `crates/kog-core`) rendered as a city block in 3D Code City and used to filter files across X-Ray views.
_Avoid_: Folder cluster, neighborhood, zone

**Review Radar**:
The diff-focused view that ranks files changed in the active Diff Scope by Risk Score so a reviewer inspects the riskiest changes first.
_Avoid_: Diff view, PR viewer, change list

**Diff Scope**:
The git comparison target currently being inspected — either the local working tree (`working`: staged, unstaged, and untracked changes against `HEAD`) or the current branch against its merge base with the default branch (`branch`). The requested scope (`auto`, `working`, `branch`) can differ from the resolved scope: `auto` picks `working` when the tree is dirty, otherwise `branch`, and resolves to `none` when neither applies (for example on the default branch with a clean tree); a requested `branch` also resolves to `none` when no merge base is found.
_Avoid_: Git range, diff mode, changeset

**Review State**:
Whether a file has been marked as reviewed by the user. Review State is keyed by repository-relative path only, so it persists across Diff Scope switches and rescans for the lifetime of the `kog` server process, and is lost when the server restarts.
_Avoid_: Checked, approved, seen

**Review Note**:
A comment attached by a human reviewer to a file (or line) in Review Radar, intended to be read and acted upon by an AI agent.
_Avoid_: Feedback, annotation, inline comment
