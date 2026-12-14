#!/usr/bin/env node
import { createHash, randomBytes } from 'node:crypto';
import { readFileSync, realpathSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { z } from 'zod';

const ToolManifestItemSchema = z.object({
  name: z
    .string()
    .min(1)
    .regex(/^[a-z0-9_]+$/i, 'Tool name should use alphanumeric/underscore characters'),
  description: z.string().min(10, 'Tool description must be at least 10 characters'),
  creditsCost: z.number().int().min(0).optional(),
  inputSchema: z.object({
    type: z.literal('object'),
    properties: z.record(z.string(), z.unknown()).optional(),
    required: z.array(z.string()).optional(),
  }),
});

const ManifestSchema = z.object({
  serverName: z.string().min(1),
  version: z.string().min(1),
  tools: z.array(ToolManifestItemSchema).min(1),
});

export interface ValidationReport {
  valid: boolean;
  serverName?: string;
  version?: string;
  score: number;
  errors: string[];
  warnings: string[];
  toolCount: number;
}

/**
 * Validates an MCP tool manifest for production readiness, DoS bounds, and monetization hygiene.
 */
export function validateManifestObject(raw: unknown): ValidationReport {
  const parsed = ManifestSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      valid: false,
      score: 0,
      errors: parsed.error.issues.map((i) => `${i.path.join('.') || 'root'}: ${i.message}`),
      warnings: [],
      toolCount: 0,
    };
  }

  const warnings: string[] = [];
  let score = 100;

  for (const tool of parsed.data.tools) {
    if (tool.creditsCost === undefined) {
      warnings.push(`Tool "${tool.name}" has no creditsCost defined (defaults to free).`);
      score -= 5;
    }
    const props = tool.inputSchema.properties ?? {};
    for (const [propName, propDef] of Object.entries(props)) {
      if (typeof propDef === 'object' && propDef !== null) {
        const def = propDef as Record<string, unknown>;
        if (!def.description) {
          warnings.push(`Tool "${tool.name}" input "${propName}" lacks a description for LLM clarity.`);
          score -= 3;
        }
        if (def.type === 'string' && def.maxLength === undefined) {
          warnings.push(`Tool "${tool.name}" string input "${propName}" lacks maxLength bound (DoS risk).`);
          score -= 5;
        }
        if (def.type === 'array' && def.maxItems === undefined) {
          warnings.push(`Tool "${tool.name}" array input "${propName}" lacks maxItems bound (DoS risk).`);
          score -= 5;
        }
        if (
          (def.type === 'number' || def.type === 'integer') &&
          def.minimum === undefined &&
          def.maximum === undefined
        ) {
          warnings.push(
            `Tool "${tool.name}" numeric input "${propName}" lacks minimum/maximum bounds.`,
          );
          score -= 3;
        }
      }
    }
  }

  return {
    valid: true,
    serverName: parsed.data.serverName,
    version: parsed.data.version,
    score: Math.max(0, score),
    errors: [],
    warnings,
    toolCount: parsed.data.tools.length,
  };
}

export function generateCliApiKey(prefix = 'mcp_live_'): { rawKey: string; keyHash: string } {
  const rawKey = `${prefix}${randomBytes(24).toString('base64url')}`;
  const keyHash = createHash('sha256').update(rawKey, 'utf8').digest('hex');
  return { rawKey, keyHash };
}

function formatPrettyReport(report: ValidationReport): string {
  const lines: string[] = [
    'MCP Production Readiness Report',
    '--------------------------------',
  ];
  if (report.serverName) {
    lines.push(`Server   : ${report.serverName} (v${report.version ?? '?'})`);
  }
  lines.push(`Tools    : ${report.toolCount}`);
  lines.push(`Status   : ${report.valid ? 'PASS' : 'FAIL'}`);
  lines.push(`Score    : ${report.score} / 100`);

  if (report.errors.length > 0) {
    lines.push('', `Errors (${report.errors.length}):`);
    for (const err of report.errors) lines.push(`  - ${err}`);
  }
  if (report.warnings.length > 0) {
    lines.push('', `Warnings (${report.warnings.length}):`);
    for (const warn of report.warnings) lines.push(`  - ${warn}`);
  }

  lines.push(
    '',
    'Tip: Ready to add SHA-256 auth, atomic credit metering & Creem/Polar billing?',
    '     https://heyitzrizki.github.io/',
  );
  return lines.join('\n');
}

function printHelp(): void {
  console.log(`mcp-kit (Open-Core MIT CLI)

Commands:
  validate <manifest.json> [--json]   Check MCP tool schemas for production readiness
  keygen [--prefix <p>]               Generate a secure API key and its SHA-256 hash
`);
}

function main(): void {
  const args = process.argv.slice(2);
  const cmd = args[0];

  if (!cmd || cmd === '--help' || cmd === '-h') {
    printHelp();
    process.exit(0);
  }

  if (cmd === 'keygen') {
    const prefixIdx = args.indexOf('--prefix');
    let prefix = 'mcp_live_';
    if (prefixIdx !== -1) {
      const next = args[prefixIdx + 1];
      if (!next || next.startsWith('-')) {
        console.error('Error: --prefix requires a non-flag value.');
        process.exit(1);
      }
      prefix = next;
    }
    const result = generateCliApiKey(prefix);
    console.log(JSON.stringify(result, null, 2));
    process.exit(0);
  }

  if (cmd === 'validate') {
    const asJson = args.includes('--json');
    const targetFile = args.slice(1).find((a) => !a.startsWith('-'));
    if (!targetFile) {
      console.error('Error: missing <manifest.json> path.');
      process.exit(1);
    }
    let raw: unknown;
    try {
      raw = JSON.parse(readFileSync(targetFile, 'utf8'));
    } catch (error) {
      console.error(
        `Error reading or parsing "${targetFile}": ${error instanceof Error ? error.message : String(error)}`,
      );
      process.exit(1);
    }
    const report = validateManifestObject(raw);
    console.log(asJson ? JSON.stringify(report, null, 2) : formatPrettyReport(report));
    process.exit(report.valid ? 0 : 1);
  }

  console.error(`Unknown command: ${cmd}`);
  printHelp();
  process.exit(1);
}

function isDirectExecution(): boolean {
  const entry = process.argv[1];
  if (!entry) return false;
  try {
    return import.meta.url === pathToFileURL(realpathSync(entry)).href;
  } catch {
    return false;
  }
}

if (isDirectExecution()) {
  main();
}
