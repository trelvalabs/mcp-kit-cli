# `@heyitzrizki/mcp-kit` (Open-Core MIT CLI)

> **Audit your Model Context Protocol (MCP) tool schemas for production readiness, DoS input bounds, and monetization hygiene in seconds.**

Most MCP servers start as local scripts without input bounds (`maxLength`, `maxItems`, `minimum`/`maximum`), clear LLM descriptions, or per-call credit pricing metadata. `mcp-kit` catches those issues before you expose your server to public AI agents.

---

## Quickstart

```bash
# Run directly with npx (once published to npm)
npx @heyitzrizki/mcp-kit validate ./examples/sample-manifest.json

# Or run from source
npm install
npm run build
npm run cli -- validate ./examples/risky-manifest.json
```

### Commands

1. **`validate <manifest.json> [--json]`**
   Checks your MCP tool manifest (`serverName`, `version`, `tools[]`) and scores production readiness out of `100`:
   - **Schema structure & naming:** Valid tool names (`[a-z0-9_]`) and clear descriptions (`>=10` chars) for reliable LLM tool selection.
   - **DoS & resource-exhaustion guards:** Flags unbounded `string` inputs missing `maxLength`, unbounded `array` inputs missing `maxItems`, and unbounded `number`/`integer` inputs missing `minimum` or `maximum`.
   - **LLM clarity:** Flags tool input properties missing `description`.
   - **Monetization hygiene:** Checks whether `creditsCost` is defined per tool.

   Pass `--json` for CI/CD pipeline consumption.

2. **`keygen [--prefix <p>]`**
   Generates a high-entropy API key (`24` random bytes, `base64url`) along with its `SHA-256` hex digest so you never store raw secrets in your database.

---

## Example Output

```text
MCP Production Readiness Report
--------------------------------
Server   : demo-mcp (v0.1.0)
Tools    : 1
Status   : PASS
Score    : 79 / 100

Warnings (4):
  - Tool "risky_tool" has no creditsCost defined (defaults to free).
  - Tool "risky_tool" input "query" lacks a description for LLM clarity.
  - Tool "risky_tool" string input "query" lacks maxLength bound (DoS risk).
  - Tool "risky_tool" array input "items" lacks maxItems bound (DoS risk).

Tip: Ready to add SHA-256 auth, atomic credit metering & Creem/Polar billing?
     https://heyitzrizki.github.io/
```

---

## Ready to Monetize Your MCP Server?

If you want to turn your validated MCP server into a paid B2B product without spending 2–3 months building auth, sliding-window rate limits, atomic SQLite credit metering, audit logs, and Creem.io / Polar.sh billing webhooks from scratch:

👉 **Check out [MCP Monetize Kit](https://heyitzrizki.github.io/)** — production-ready TypeScript monorepo kit (Indie / Team / Agency White-Label).

---

## License

MIT License — see [LICENSE](./LICENSE).
