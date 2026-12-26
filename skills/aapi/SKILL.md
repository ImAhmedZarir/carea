---
name: aapi
description: >
  Run API-layer extraction with API Anything (goodnight000/api-anything): turn any
  website into callable operations an agent can invoke, learn a site's own frontend
  requests, extract its real API contracts, and heal operations when the site changes.
  Triggered by /aapi, by carea Stage 2 API extraction, or when a target's data/API layer
  (not its UI, not its binary) is what must be reverse engineered.
argument-hint: "<target_url_or_site> [operation/goal]"
metadata:
  version: "1.5.0-carea"
---

# API Anything (`/aapi`) — Website-to-API Extraction Engine

Coordinate **API Anything (`api-anything@0.12.0`, MIT, by goodnight000)** — carea's
third upstream engine, covering the **API/data layer** between REA's internal
analysis (`/rea`) and Craft Anything's observable UI study (`/ca`). It learns the
requests a website's own frontend makes, saves each as a parameterized operation,
and lets an agent call it for JSON — usually without opening a browser — and
**heals itself when the site changes**.

## 0. Install & Full-Power MCP Profiles

- **Install:** Node.js `>=22.13` required. `npm install -g api-anything@0.12.0`
  or zero-install `npx -y api-anything@0.12.0 <command>`.
- **MCP Profiles (`carea mcp-profile <preset>`):**
  - **Default (`aapi`):** `npx -y api-anything@0.12.0 mcp` *(12 tools, read operations)*
  - **Writes (`aapi-writes`):** `npx -y api-anything@0.12.0 mcp --allow-writes`
    *(adds write operations; use when the target workflow must POST/mutate)*
  - **Combined (`carea-master`):** REA master + Craft Anything deep + API Anything
    in one three-server profile.
- **Verify:** `api-anything --version` -> `0.12.0`; `carea doctor` reports the
  `api_anything` engine status, pin, and latest-upstream check.

> **Stage Scope Note (`/carea` vs `/aapi`):** Under `/carea <target>`, `/aapi` runs as
> the API-extraction part of Stage 2: extract and document the target's operations
> and contracts for the Stage 3 breakdown. Standalone `/aapi` runs the full
> learn -> call -> verify -> heal loop below.

---

## 1. Verified MCP Tool Catalog (`api-anything 0.12.0`, 12 tools)

Use ONLY exact API Anything tool names below (never mix REA/CA tool names when
driving the `api-anything` MCP server). Verified live via stdio `tools/list`
on 2026-12-26:

- **Discovery:** `list_sites` (bundled + learned site catalog), `find_sites`
  (search sites by words/domain), `find_context` (resolve a URL/domain/words to
  the matching site + operations), `list_operations` (operations for a site,
  with argument schemas)
- **Execution:** `call_operation` (run one operation, JSON result),
  `call_batch` (many calls, bounded concurrency), `run_program` (saved
  multi-step programs), `get_result` (page/filter a stored result),
  `get_job` (async job status)
- **Lifecycle:** `site_status` (health/heal state of a site's operations),
  `learn_site` (teach it a new site from example URLs), `login`
  (import a browser session for signed-in operations)

## 2. CLI Power Commands

```bash
# Resolve any URL to the operation that answers it, then call it
api-anything resolve <url>
api-anything call <url> --fields name,rating,reviews
api-anything call <site> <op> [k=v ...] [--allow-writes]

# Teach it a new site: same page, different argument values -> blank detection
api-anything learn <url-template> --args k=v --args2 k=v --args3 k=v
api-anything capture <url> [--steps ...]
api-anything add <site> <op> --trigger <url-template> --example k=v [--write]

# Inspect, verify, heal
api-anything sites
api-anything ops <site> [<op> --schema | --openapi]
api-anything interface mcp|openapi <url>
api-anything verify [site ...] [--strict]
api-anything heal <site> <op>
api-anything check <site> <op> [k=v ...] --expect result|empty|input
api-anything export <site>
api-anything client <site> --lang ts

# Serve / share
api-anything mcp [--allow-writes] [--sites a,b] [--print-config]
api-anything serve [--host 127.0.0.1] [--port 8787] [--allow-writes]
api-anything search <words|domain> | pull <site> | publish <site>
```

Data lives in `~/.api-anything` (`API_ANYTHING_HOME` overrides).

## 3. API Extraction Workflow

Follow [`references/api-extraction-playbook.md`](references/api-extraction-playbook.md):

1. **Resolve first:** `find_context` / `api-anything resolve <url>` — if a bundled
   or learned operation already answers the target, call it; do not re-learn.
2. **Learn when missing:** `learn_site` / `api-anything learn` with 2-3 example
   argument sets so the varying request parts become parameters.
3. **Extract the contract:** `list_operations` + `ops <site> <op> --schema|--openapi`
   and `interface openapi <url>` — record endpoint, method, parameters, response
   shape, auth/session needs, and tier (plain HTTP vs browser) for the breakdown.
4. **Verify:** `call_operation` with real arguments; `verify --strict` and
   `check --expect` before claiming an operation works.
5. **Heal on drift:** when a call fails after a site change, `site_status` ->
   `heal <site> <op>` -> re-verify; record what changed in the evidence notes.
6. **Hand off:** export (`export <site>`, OpenAPI interface, TS client) and cite
   operation names + observed responses alongside REA `ev_...` IDs and CA
   captures in the Stage 3 `full-breakdown.md` / `architecture.md`.

### Done Condition (Standalone `/aapi`)

- Target site resolved or learned; operations listed with schemas
- At least one real `call_operation` returns `ok` JSON (or the exact failure
  class/reason is recorded honestly)
- `verify` passes for the extracted operations, or failures are documented
- API contract (endpoints, params, response shapes, auth) written into the
  breakdown/architecture docs

## 4. Reference Playbooks

- Full extraction loop, healing, and handoff format:
  [`references/api-extraction-playbook.md`](references/api-extraction-playbook.md)
