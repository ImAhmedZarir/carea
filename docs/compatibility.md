# Upstream Compatibility Matrix

<!-- GENERATED FROM compat/matrix.json via `python scripts/render-compatibility.py`. DO NOT HAND-EDIT. -->

`carea` target release **`1.5.0`** supports handoff schema versions `1.0.0`, `1.1.0` (current: `1.1.0`).
All version bounds in `carea` (`carea doctor`, `scripts/verify-upstream.sh`, and `scripts/verify-upstream.ps1`) read [`compat/matrix.json`](../compat/matrix.json) as the single source of truth.

## Engine Version Matrix

| Engine | Package / Binary | Recommended | Minimum Compatible | Runtime Requirement | Maturity & Policy |
| --- | --- | --- | --- | --- | --- |
| **[REA](https://github.com/morluto/rea)** | `rea-agents` (`rea`) | `7.2.0` | `6.8.0` | `^22.23.4 || ^24.22.1 || >=26.12.1` | MIT |
| **[Craft Anything](https://github.com/storytold/craft-anything)** | `craft-anything-cli` (`craft-anything-cli`) | `0.7.0` | `0.6.0` | Prebuilt binary or Rust toolchain | MIT OR Apache-2.0 — **early-alpha** |
| **[API Anything](https://github.com/goodnight000/api-anything)** | `api-anything` (`api-anything`) | `0.12.0` | `0.12.0` | Node.js `>=22.13` (npm/npx) | MIT |

## Supported Version Ranges

### REA (`rea-agents`)

| Range | Status | Behavior Notes |
| --- | --- | --- |
| `>=7.2.0, <7.3.0` | `supported` | Recommended baseline, execution-verified 2026-12-26: 288 MCP tools / 231 CLI commands (rea doctor catalog), JS/Electron analysis end-to-end, hot-cold catalog profile, compact/off schema profiles. |
| `>=6.10.0, <7.2.0` | `supported` | Previous baseline (evidence_format: 2, uefi family, hot-cold catalog profile). |
| `>=6.8.0, <6.10.0` | `limited` | Older evidence shape and tool catalog; lacks uefi family and 6.10.0+ schema/setup features. |

### Craft Anything (`craft-anything-cli`)

| Range | Status | Behavior Notes |
| --- | --- | --- |
| `>=0.7.0, <0.8.0` | `supported` | Recommended baseline, execution-verified 2026-12-26: clean-room MCP profile lists 31 tools, core_session_show reports clean_room: true; early alpha. |
| `>=0.6.0, <0.7.0` | `supported` | Previous baseline; 322 CLI commands in 0.6.0, 303 engine tools / 320 total documented in 0.6.1 across 17 toolsets; early alpha. |

### API Anything (`api-anything`)

| Range | Status | Behavior Notes |
| --- | --- | --- |
| `>=0.12.0, <0.13.0` | `supported` | Recommended baseline, execution-verified 2026-12-26: CLI 0.12.0, MCP server lists 12 tools (list_sites, find_sites, find_context, list_operations, call_operation, call_batch, run_program, get_result, get_job, site_status, login, learn_site), bundled site catalog enumerated locally. |

## Observed Verification Evidence

Instead of generic "Tested with" claims, the table below records exactly what was verified vs left unverified on the build environment:

### REA

- **`7.2.0`** (`local-cli-execution`):
  - Verified: `npx -y rea-agents@7.2.0 --version` -> `7.2.0` on Node v24.22.1 (2026-12-26)
  - Verified: `rea doctor` catalog: 288 MCP tools, 231 CLI commands, 6 MCP prompts
  - Verified: `rea analyze-javascript-application examples/sample-target --detail summary` -> exit 0, sealed evidence bundle (ev_ IDs), consumed by `carea spec-draft`
  - Verified: Native binary analysis requires an external engine (Ghidra/Hopper/IDA/Kuna); doctor reports them as optional installs
  - Unverified on build host: Native binary decompile path (no Ghidra/Hopper/IDA/Kuna on verification host)
- **`6.10.1`** (`upstream-source-and-docs`):
  - Verified: 264 advertised tool schema files in scripts/verify/advertised-schemas/tools/
  - Verified: 19 TOOL_FAMILY_IDS in src/contracts/toolFamilyIds.ts
  - Verified: REA_MCP_TOOL_CATALOG_PROFILE=hot-cold (5 initial tools + discover_tools)
  - Verified: REA_MCP_INPUT_SCHEMA_PROFILE=compact and REA_MCP_OUTPUT_SCHEMA_PROFILE=off|compact (full rejected)
  - Verified: Node.js ^22.23.4 || ^24.22.1 || >=26.12.1 requirement in package.json
  - Unverified on build host: Local CLI execution (`rea --version`, `rea --help`, `rea doctor`) not run on build host because Node.js >=22 is absent.
- **`6.8.0`** (`live-mcp-server`):
  - Verified: Live `rea_rea` MCP `binary_session` tool responded in session.
  - Unverified on build host: Local CLI execution (`rea --version`) failed because host only had Deno node_compat and unbuilt plugin tree.

### Craft Anything

- **`0.7.0`** (`local-cli-and-live-mcp`):
  - Verified: `craft-anything-cli --version` -> `0.7.0`; `doctor` -> healthy: true, MCP self-test passed (31 tools) (2026-12-26)
  - Verified: `craft-anything-cli mcp --clean-room` handshake OK; `core_session_show` -> clean_room: true, analysis_mode: clean-room
  - Verified: Web UI study needs the browser toolset enabled plus a Chromium engine (doctor reports engine:chromium when absent)
  - Unverified on build host: Deep --all-tools catalog count on 0.7.0 (not enumerated; clean-room count verified)
- **`0.6.0`** (`local-cli-and-live-mcp`):
  - Verified: `craft-anything-cli.exe --version` -> `craft-anything-cli 0.6.0`
  - Verified: `craft-anything-cli.exe doctor` -> `healthy: true`, `MCP server answered (protocol 2025-06-18, 30 tools listed)`
  - Verified: `craft-anything-cli.exe capabilities --json` -> `analysis_mode: clean-room`, `tools: 322`, 17 toolsets
  - Verified: Live `craft-anything:core_session_show` MCP call -> `clean_room: true`, `server.version: 0.6.0`
- **`0.6.1`** (`upstream-release-docs`):
  - Verified: GitHub release `v0.6.1` (`2026-11-12`)
  - Verified: `docs/tools.md`: 303 engine tools in 17 toolsets; `README.md`: 320 tools total; early alpha notice
  - Unverified on build host: Local `0.6.1` binary not installed on build host (host binary is `0.6.0`).

### API Anything

- **`0.12.0`** (`local-cli-and-live-mcp`):
  - Verified: `npx -y api-anything@0.12.0 --version` -> `0.12.0` on Node v24.22.1 (2026-12-26)
  - Verified: `api-anything --help` lists learn/call/resolve/capture/heal/verify/mcp/serve command surface
  - Verified: `api-anything sites` enumerated the bundled site catalog (hacker-news, youtube, arxiv, ...) with per-site operation counts
  - Verified: `api-anything mcp` stdio handshake OK; serverInfo api-anything 0.12.0; tools/list -> 12 tools
  - Verified: `api-anything mcp --print-config` prints client MCP registration snippets
  - Unverified on build host: Live `call hacker-news frontPage` data fetch: TLS handshake failed through the verification host's egress proxy (tier-1 error with retry guidance); catalog/resolve/MCP paths verified, live site data unverified on this host

## Running Local Compatibility Checks

Run the upstream verification script for your OS to compare locally installed `rea`, `craft-anything-cli`, and `api-anything` binaries against `compat/matrix.json`:

```bash
# Linux / macOS / Git Bash
bash scripts/verify-upstream.sh
```

```powershell
# Windows PowerShell
pwsh -File scripts/verify-upstream.ps1
```

Or run `carea doctor` (which checks binaries, versions, and MCP config profiles directly against `compat/matrix.json`).

*Matrix updated: `2026-12-26`. Claim-by-claim evidence lives in [`docs/upstream-facts.md`](upstream-facts.md).*
