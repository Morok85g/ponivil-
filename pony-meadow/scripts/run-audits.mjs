#!/usr/bin/env node
// Run all audit scripts in scripts/ and print a short summary. Read-only.

import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SCRIPTS = [
  'check-globals.mjs',
  'check-emoji.mjs',
  'find-geometry-literals.mjs',
  'check-todos.mjs',
  'find-dead-exports.mjs',
];

function lastLine(text) {
  const lines = String(text || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  return lines.length ? lines[lines.length - 1] : '(no output)';
}

const rows = [];
let launchError = false;
let findings = 0;
let clean = 0;

for (const name of SCRIPTS) {
  const full = path.join(__dirname, name);
  const res = spawnSync(process.execPath, [full], { encoding: 'utf8' });
  if (res.error) {
    launchError = true;
    rows.push({ name, exit: 'ERR', summary: res.error.message });
    continue;
  }
  const exit = res.status === null ? (res.signal || 'SIG') : res.status;
  const summary = lastLine((res.stdout || '') + '\n' + (res.stderr || ''));
  if (exit === 0) clean++;
  else if (exit === 1) findings++;
  rows.push({ name, exit: String(exit), summary });
}

// print table
const w = (s, n) => String(s).padEnd(n);
console.log('run-audits: summary');
console.log(w('script', 28) + w('exit', 6) + 'summary');
console.log('-'.repeat(28 + 6 + 60));
for (const r of rows) {
  console.log(w(r.name, 28) + w(r.exit, 6) + r.summary);
}
console.log('');
console.log(`audits with findings: ${findings}`);
console.log(`clean audits: ${clean}`);
if (launchError) {
  console.log('launch errors: YES');
  process.exit(1);
}
process.exit(0);
