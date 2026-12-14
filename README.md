# `@heyitzrizki/mcp-kit`

[![CI](https://github.com/heyitzrizki/mcp-kit-cli/actions/workflows/ci.yml/badge.svg)](https://github.com/heyitzrizki/mcp-kit-cli/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![Node.js >= 20](https://img.shields.io/badge/Node.js-%3E%3D20-059669.svg)](https://nodejs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-1652F0.svg)](https://www.typescriptlang.org/)

> **Audit your Model Context Protocol (MCP) tool schemas for production readiness, DoS input bounds, and monetization hygiene in seconds.**

Most MCP servers start as local prototypes without input limits (`maxLength`, `maxItems`, `minimum`/`maximum`), clear LLM parameter descriptions, or per-call credit pricing metadata. `mcp-kit` catches those risks before you expose your server to public AI agents.

---

## Why Use `mcp-kit`?

1. **Prevent Prompt/Payload DoS:** Catches unbounded `string`, `array`, and numeric inputs that allow runaway tokens or memory exhaustion.
2. **Improve Agent Tool Selection:** Verifies every tool and input property has clear, LLM-friendly descriptions.
3. **CI/CD PR Gate Ready:** Outputs human-readable scores (`0–100`) or machine-readable `--json` for automated pull-request checks.
4. **Zero-Store Key Generation:** Generates cryptographically random API keys paired with `SHA-256` hashes so raw keys never touch your database.

---

## Quickstart

```bash
# Run directly via npx (once published to npm)
npx @heyitzrizki/mcp-kit validate ./examples/sample-manifest.json

# Or clone and run locally
git clone https://github.com/heyitzrizki/mcp-kit-cli.git
cd mcp-kit-cli
npm install
npm run build

# Score a production-ready manifest (100 / 100)
npm run cli -- validate ./examples/sample-manifest.json

# Audit an unbounded manifest (flags 5 warnings)
npm run cli -- validate ./examples/risky-manifest.json

# Generate a high-entropy API key + SHA-256 hash
npm run cli -- keygen --prefix mcp_live_
```

---

## Drop Into GitHub Actions (5 Lines)

Block pull requests that introduce malformed MCP tool schemas:

```yaml
- name: Audit MCP Tool Schemas
  run: npx @heyitzrizki/mcp-kit validate ./mcp-manifest.json --json
```

---

## Example Output

```text
MCP Production Readiness Report
--------------------------------
Server   : demo-unbounded-mcp (v0.1.0)
Tools    : 1
Status   : PASS
Score    : 79 / 100

Warnings (5):
  - Tool "risky_tool" has no creditsCost defined (defaults to free).
  - Tool "risky_tool" input "query" lacks a description for LLM clarity.
  - Tool "risky_tool" string input "query" lacks maxLength bound (DoS risk).
  - Tool "risky_tool" array input "items" lacks maxItems bound (DoS risk).
  - Tool "risky_tool" numeric input "limit" lacks minimum/maximum bounds.

Tip: Ready to add SHA-256 auth, atomic credit metering & Creem/Polar billing?
     https://heyitzrizki.github.io/
```

---

## Open-Core CLI vs. MCP Monetize Kit (Commercial)

| Capability | `@heyitzrizki/mcp-kit` (MIT Free) | [MCP Monetize Kit](https://heyitzrizki.github.io/) (Commercial) |
| :--- | :---: | :---: |
| MCP Schema Readiness & DoS Linter (`validate`) | ✅ | ✅ |
| Crypto API Key + SHA-256 Generator (`keygen`) | ✅ | ✅ |
| Streamable HTTP Multi-Tenant MCP Server | — | ✅ |
| Atomic Credit Metering + Auto-Refund on Error | — | ✅ |
| Sliding-Window Rate Limiter & Audit Logs | — | ✅ |
| Creem.io & Polar.sh Billing Webhooks (Idempotent) | — | ✅ |
| White-Label Customer Portal UI (`/portal`) | — | ✅ |

👉 **Ready to turn your MCP server into a paid B2B product in 5 minutes?** Explore **[MCP Monetize Kit](https://heyitzrizki.github.io/)**.

---

## License

MIT License — see [LICENSE](./LICENSE).
