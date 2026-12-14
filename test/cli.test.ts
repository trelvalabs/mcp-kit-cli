import { describe, expect, it } from 'vitest';
import { generateCliApiKey, validateManifestObject } from '../src/index.js';

describe('@heyitzrizki/mcp-kit CLI', () => {
  it('scores a fully bounded, monetized manifest at 100 / 100', () => {
    const report = validateManifestObject({
      serverName: 'demo-mcp',
      version: '0.1.0',
      tools: [
        {
          name: 'analyze_text',
          description: 'Analyzes text length and top keywords cleanly.',
          creditsCost: 1,
          inputSchema: {
            type: 'object',
            properties: {
              text: { type: 'string', maxLength: 5000, description: 'Text input' },
              limit: { type: 'integer', minimum: 1, maximum: 20, description: 'Max keywords' },
            },
            required: ['text'],
          },
        },
      ],
    });
    expect(report.valid).toBe(true);
    expect(report.score).toBe(100);
    expect(report.warnings).toHaveLength(0);
  });

  it('flags unbounded strings, arrays, numbers, and missing creditsCost as warnings', () => {
    const report = validateManifestObject({
      serverName: 'demo-mcp',
      version: '0.1.0',
      tools: [
        {
          name: 'risky_tool',
          description: 'A tool missing bounds and cost.',
          inputSchema: {
            type: 'object',
            properties: {
              query: { type: 'string' },
              items: { type: 'array', description: 'List of IDs' },
              limit: { type: 'integer', description: 'Max rows' },
            },
          },
        },
      ],
    });
    expect(report.valid).toBe(true);
    expect(report.score).toBeLessThan(100);
    expect(report.warnings.length).toBe(5);
  });

  it('rejects malformed manifests with valid: false and score 0', () => {
    const report = validateManifestObject({ serverName: '', tools: [] });
    expect(report.valid).toBe(false);
    expect(report.score).toBe(0);
    expect(report.errors.length).toBeGreaterThan(0);
  });

  it('generates API keys with SHA-256 hash', () => {
    const out = generateCliApiKey('mcp_test_');
    expect(out.rawKey.startsWith('mcp_test_')).toBe(true);
    expect(out.keyHash).toHaveLength(64);
  });
});
