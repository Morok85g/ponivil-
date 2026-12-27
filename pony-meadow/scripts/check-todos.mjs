#!/usr/bin/env node
// Read-only audit: TODO/FIXME/HACK/XXX/WIP, console.* calls, and likely commented-out code in src/**/*.js.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.resolve(__dirname, '..', 'src');

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.isFile() && entry.name.endsWith('.js')) out.push(full);
  }
  return out;
}

const files = walk(SRC_DIR).sort();
const todos = [];      // {file,line,kind,ctx}
const consoles = [];   // {file,line,kind,ctx}
const commented = [];  // {file,line,ctx}

const TODO_RE = /\b(TODO|FIXME|HACK|XXX|WIP)\b/gi;
const CONSOLE_RE = /console\.(log|debug|warn|error)\b/g;

const CODE_HINTS = [';', '=>', 'function', 'const ', 'let ', 'var ', 'if(', 'return', '()', '{', '}', 'for(', 'while('];

function isLikelyCode(text) {
  const t = text.toLowerCase();
  let score = 0;
  for (const h of CODE_HINTS) if (t.includes(h.toLowerCase())) score++;
  // need at least 2 hints to avoid plain prose
  return score >= 2;
}

for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  const rel = path.relative(path.resolve(__dirname, '..'), f);
  const lines = src.split('\n');

  // 1. TODO markers and console.* (line-based, scan original lines)
  for (let li = 0; li < lines.length; li++) {
    const line = lines[li];
    let m;
    TODO_RE.lastIndex = 0;
    while ((m = TODO_RE.exec(line)) !== null) {
      todos.push({ file: rel, line: li + 1, kind: m[0].toUpperCase(), ctx: line.trim().slice(0, 100) });
    }
    CONSOLE_RE.lastIndex = 0;
    while ((m = CONSOLE_RE.exec(line)) !== null) {
      const kind = m[0]; // console.xxx
      consoles.push({ file: rel, line: li + 1, kind, ctx: line.trim().slice(0, 100) });
    }
  }

  // 2. Commented-out code: scan // lines and /* */ blocks
  // // lines
  for (let li = 0; li < lines.length; li++) {
    const trimmed = lines[li].trim();
    if (!trimmed.startsWith('//')) continue;
    const text = trimmed.replace(/^\/\/\s*/, '');
    if (text.length < 6) continue;
    if (isLikelyCode(text)) {
      commented.push({ file: rel, line: li + 1, ctx: trimmed.slice(0, 100) });
    }
  }
  // /* */ blocks
  const blockRe = /\/\*[\s\S]*?\*\//g;
  let bm;
  while ((bm = blockRe.exec(src)) !== null) {
    const block = bm[0];
    if (block.trim().startsWith('/**')) continue; // JSDoc, not code
    const startIdx = bm.index;
    // line number of block start
    const before = src.slice(0, startIdx);
    const startLine = before.split('\n').length;
    const inner = block.replace(/^\/\*/, '').replace(/\*\/$/, '').trim();
    // check each line of block
    const innerLines = inner.split('\n');
    for (let k = 0; k < innerLines.length; k++) {
      const t = innerLines[k].trim();
      if (t.length < 6) continue;
      if (isLikelyCode(t)) {
        commented.push({ file: rel, line: startLine + k, ctx: t.slice(0, 100) });
        break; // one entry per block
      }
    }
  }
}

function section(title, items, key) {
  console.log(`=== ${title} (${items.length}) ===`);
  if (!items.length) {
    console.log('  (none)');
    console.log('');
    return;
  }
  // group by file for top-5
  const byFile = new Map();
  for (const it of items) byFile.set(it.file, (byFile.get(it.file) || 0) + 1);
  const top = [...byFile.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);
  console.log('  Top files:');
  for (const [f, c] of top) console.log(`    ${c.toString().padStart(4)}  ${f}`);
  console.log('  Items:');
  for (const it of items) {
    const label = key ? `${it[key]} ` : '';
    console.log(`    ${it.file}:${it.line}: ${label}${it.ctx}`);
  }
  console.log('');
}

console.log(`check-todos: scanned ${files.length} files.`);
console.log('');

// Split consoles into error vs others
const consoleErrors = consoles.filter((c) => c.kind === 'console.error');
const consoleOthers = consoles.filter((c) => c.kind !== 'console.error');

section('TODO/FIXME/HACK/XXX/WIP', todos, 'kind');
section('console.log / console.debug / console.warn', consoleOthers, 'kind');
section('console.error (shown separately)', consoleErrors, 'kind');
section('Likely commented-out code', commented, null);

console.log('Summary:');
console.log(`  TODO/FIXME/HACK/XXX/WIP : ${todos.length}`);
console.log(`  console.log/debug/warn  : ${consoleOthers.length}`);
console.log(`  console.error           : ${consoleErrors.length}`);
console.log(`  commented-out code      : ${commented.length}`);
console.log('');
console.log('Exit code: 0 (audit only)');
process.exit(0);
