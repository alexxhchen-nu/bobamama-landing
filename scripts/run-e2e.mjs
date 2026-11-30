#!/usr/bin/env node
/**
 * Bobamama E2E Test Runner
 *
 * Pure Node 22 ESM CLI runner with zero external dependencies.
 * Discovers `tests/e2e/tier{1,2,3,4,5}-*.test.mjs` deterministically and runs
 * them with `node --test`.
 *
 * Usage:
 *   node scripts/run-e2e.mjs                 # runs all tiers (1-5)
 *   node scripts/run-e2e.mjs --tier=1        # runs Tier 1 only
 *   node scripts/run-e2e.mjs --tier=2        # runs Tier 2 only
 *   node scripts/run-e2e.mjs --tier=3        # runs Tier 3 only
 *   node scripts/run-e2e.mjs --tier=4        # runs Tier 4 only
 *   node scripts/run-e2e.mjs --tier=5        # runs Tier 5 only
 *   node scripts/run-e2e.mjs --tier=all      # runs all tiers (1-5)
 *   node scripts/run-e2e.mjs --help | -h     # prints usage and exits 0
 */

import { readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, '..');
const E2E_DIR = path.join(REPO_ROOT, 'tests', 'e2e');

const VALID_TIERS = new Set(['1', '2', '3', '4', '5', 'all']);

function printHelp() {
  process.stdout.write(`Bobamama E2E Test Runner (Node 22 native node:test)

Usage:
  node scripts/run-e2e.mjs [--tier=1|2|3|4|5|all] [--help|-h]

Options:
  --tier=<value>   Select tier to execute: 1, 2, 3, 4, 5, or all (default: all)
  -h, --help       Show this help message and exit 0

Tiers:
  1  Isolated feature happy-path tests (all 24 features: A-01..A-13, LD-01..LD-11)
  2  Boundary, corner, and negative-input contract tests
  3  Cross-feature pairwise integration & 56-ID referential integrity
  4  Real-world end-to-end application workflows (>=6 scenarios)
  5  Adversarial security, fuzzing, and coverage hardening regressions
`);
}

function parseArgs(argv) {
  let tier = 'all';
  let sawTier = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      return { help: true, tier };
    }
    if (arg.startsWith('--tier=')) {
      if (sawTier) {
        return { error: `Duplicate --tier flag: ${arg}` };
      }
      const value = arg.slice('--tier='.length).trim();
      if (!VALID_TIERS.has(value)) {
        return {
          error: `Invalid --tier value "${value}". Expected one of: 1, 2, 3, 4, 5, all.`,
        };
      }
      tier = value;
      sawTier = true;
      continue;
    }
    if (arg === '--tier') {
      if (sawTier) {
        return { error: 'Duplicate --tier flag.' };
      }
      const next = argv[i + 1];
      if (next === undefined || next.startsWith('-')) {
        return { error: 'Missing value for --tier. Expected one of: 1, 2, 3, 4, 5, all.' };
      }
      const value = next.trim();
      if (!VALID_TIERS.has(value)) {
        return {
          error: `Invalid --tier value "${value}". Expected one of: 1, 2, 3, 4, 5, all.`,
        };
      }
      tier = value;
      sawTier = true;
      i += 1;
      continue;
    }
    return { error: `Unknown argument: ${arg}. Run with --help for usage.` };
  }

  return { help: false, tier };
}

function discoverTestFiles(tier) {
  let entries;
  try {
    entries = readdirSync(E2E_DIR, { withFileTypes: true });
  } catch (err) {
    process.stderr.write(`Error: Unable to read E2E test directory ${E2E_DIR}: ${err.message}\n`);
    process.exit(2);
  }

  const pattern =
    tier === 'all'
      ? /^tier[1-5]-.*\.test\.mjs$/
      : new RegExp(`^tier${tier}-.*\\.test\\.mjs$`);

  return entries
    .filter((entry) => entry.isFile() && pattern.test(entry.name))
    .map((entry) => path.join(E2E_DIR, entry.name))
    .sort((a, b) => a.localeCompare(b));
}

function main() {
  const parsed = parseArgs(process.argv.slice(2));
  if (parsed.error) {
    process.stderr.write(`Error: ${parsed.error}\n`);
    process.exit(2);
  }
  if (parsed.help) {
    printHelp();
    process.exit(0);
  }

  const testFiles = discoverTestFiles(parsed.tier);
  if (testFiles.length === 0) {
    process.stderr.write(
      `Error: No E2E test files matched --tier=${parsed.tier} in ${E2E_DIR}.\n`
    );
    process.exit(1);
  }

  const relFiles = testFiles.map((f) => path.relative(REPO_ROOT, f));
  process.stdout.write(
    `[run-e2e] Running tier=${parsed.tier} (${relFiles.length} file${relFiles.length === 1 ? '' : 's'}): ${relFiles.join(', ')}\n`
  );

  const result = spawnSync(process.execPath, ['--test', ...testFiles], {
    cwd: REPO_ROOT,
    stdio: 'inherit',
    env: process.env,
  });

  if (result.error) {
    process.stderr.write(`Error spawning node --test: ${result.error.message}\n`);
    process.exit(1);
  }

  process.exit(typeof result.status === 'number' ? result.status : 1);
}

main();
