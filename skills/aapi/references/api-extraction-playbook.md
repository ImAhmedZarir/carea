# API Extraction Playbook (`/aapi` — API Anything 0.12.0)

How carea drives **API Anything** (`goodnight000/api-anything`, MIT) to extract a
target's real API layer: the requests its own frontend makes, turned into
parameterized, callable, self-healing operations.

## 1. Where `/aapi` Sits in the Full Stack

| Layer | Engine | Skill | Answers |
| --- | --- | --- | --- |
| Internal code / binary | REA (`rea-agents@7.2.0`) | `/rea` | How is it built inside? |
| **API / data** | **API Anything (`api-anything@0.12.0`)** | **`/aapi`** | **What does it actually call, with what contract?** |
| Observable UI | Craft Anything (`craft-anything-cli 0.7.0`) | `/ca` | What does the user see and touch? |

Under `/carea <target>`, Stage 2 runs `/aapi` (API extraction) alongside `/ca`
(UI study) for web targets; Stage 3 cites all three evidence streams.

## 2. Resolve Before You Learn

1. `find_context` (MCP) or `api-anything resolve <url>` (CLI) with the target URL,
   domain, or descriptive words.
2. `list_sites` / `find_sites` to check the bundled catalog (hundreds of sites
   ship with operations out of the box) and previously learned sites.
3. If candidates come back, pick by description, then
   `list_operations <site>` for argument schemas before calling.

## 3. Learn a New Site

When no operation covers the target:

```bash
api-anything learn 'https://example.com/search?q={q}' --args q=cats --args2 q=dogs
# or capture a browsing session and promote requests to operations:
api-anything capture <url>
api-anything add <site> <op> --trigger <url-template> --example k=v
```

- Give **2-3 example argument sets**: what changes between requests becomes the
  parameter blank; what stays fixed is the operation.
- Prefer the single data-bearing request over page HTML — tier-1 (plain HTTP,
  no browser) operations are faster and stabler than browser-tier ones.
- Signed-in surfaces: `login <site>` imports a browser session; record in the
  contract that the operation needs auth, never record the credentials.

## 4. Extract and Record the Contract

For every extracted operation, record in the breakdown/architecture docs:

- Site + operation name, endpoint template, method, tier
- Parameters (name, type, required, example) from `ops <site> <op> --schema`
- Response shape: top-level fields and types from a real `call_operation`
- Auth/session requirement, rate behaviour observed, error classes seen
- `interface openapi <url>` export when a machine-readable contract is needed;
  `client <site> --lang ts` when a typed client is the deliverable

## 5. Verify and Heal

- `api-anything verify [site] --strict` re-checks operations against the live site.
- `check <site> <op> --expect result|empty|input` asserts call outcomes in scripts.
- On failure after a site change: `site_status` -> `heal <site> <op>` ->
  re-call and diff the response shape; note the drift in the evidence log.
- `heals [site]` lists heal history; `revert <site> <op>` rolls an operation back.

## 6. Batch, Programs, Serving

- `call_batch` / `api-anything batch` for many calls (concurrency 1-4).
- `run_program` for saved multi-step flows; `get_result` pages/filters stored
  results (`--fields`, `--where`, `--format csv|tsv|jsonl`).
- `api-anything serve` exposes operations over local HTTP; `mcp` exposes the
  12-tool MCP surface (`carea mcp-profile aapi`, or `aapi-writes` for write ops).

## 7. Evidence Handoff Format

Cite API-layer findings next to REA/CA evidence in Stage 3 docs:

```markdown
- [AA OP] `hacker-news frontPage` -> 30 stories {title,url,points,comments} (tier 1, verified 2026-12-26)
- [AA CONTRACT] GET https://example.com/aapi/search?q={q} -> {results:[{id,title}]} (auth: none)
- [AA UNKNOWN] write operations untested (needs --allow-writes + session)
```

Mark anything not actually called as unknown — never present a learned or
bundled operation as verified until a real call returned `ok`.
