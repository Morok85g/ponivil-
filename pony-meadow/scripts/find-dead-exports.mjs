#!/usr/bin/env node
// Read-only audit: find exports in src/**/*.js that are not used elsewhere.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.resolve(__dirname, '..', 'src');
const ROOT = path.resolve(__dirname, '..');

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

// 1. Collect exports
const exportsList = []; // { file, rel, line, name, kind }
const reexports = [];   // { file, rel, line, text }

const EXPORT_DECL = /^export\s+(default\s+)?(function|const|let|var|class)\s+([A-Za-z_$][\w$]*)/gm;
const EXPORT_BRACES = /^export\s*\{([^}]*)\}/gm;
const EXPORT_STAR = /^export\s+\*\s*(?:as\s+(\w+)\s+)?from\s+['"][^'"]+['"]/gm;
const EXPORT_DEFAULT_ANON = /^export\s+default\b/gm;

for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  const rel = path.relative(ROOT, f);
  const lines = src.split('\n');

  // declarations
  let m;
  EXPORT_DECL.lastIndex = 0;
  while ((m = EXPORT_DECL.exec(src)) !== null) {
    const name = m[3];
    const line = src.slice(0, m.index).split('\n').length;
    const kind = (m[1] ? 'default ' : '') + m[2];
    exportsList.push({ file: rel, line, name, kind });
  }

  // export { a, b as c }
  EXPORT_BRACES.lastIndex = 0;
  while ((m = EXPORT_BRACES.exec(src)) !== null) {
    const inner = m[1];
    const line = src.slice(0, m.index).split('\n').length;
    for (const part of inner.split(',')) {
      const t = part.trim();
      if (!t) continue;
      const asMatch = t.match(/^(\w+)\s+as\s+(\w+)$/);
      const name = asMatch ? asMatch[2] : t;
      if (/^[\w$]+$/.test(name)) {
        exportsList.push({ file: rel, line, name, kind: 'named' });
      }
    }
  }

  // export * / export * as ns
  EXPORT_STAR.lastIndex = 0;
  while ((m = EXPORT_STAR.exec(src)) !== null) {
    const line = src.slice(0, m.index).split('\n').length;
    reexports.push({ file: rel, line, text: m[0].trim() });
  }

  // export default <expr> (anonymous) — record as <default>
  EXPORT_DEFAULT_ANON.lastIndex = 0;
  while ((m = EXPORT_DEFAULT_ANON.exec(src)) !== null) {
    // ensure not already counted by EXPORT_DECL (which consumed 'export default function ...')
    const after = src.slice(m.index, m.index + 40);
    if (/^export\s+default\s+(function|class|const|let|var)\s+\w/.test(after)) continue;
    const line = src.slice(0, m.index).split('\n').length;
    exportsList.push({ file: rel, line, name: '<default>', kind: 'default' });
  }
}

// dedupe exact duplicates (same file+line+name)
const seen = new Set();
const uniq = [];
for (const e of exportsList) {
  const key = e.file + ':' + e.line + ':' + e.name;
  if (seen.has(key)) continue;
  seen.add(key);
  uniq.push(e);
}

// 2. For each export, check usage in other files
function stripComments(s) {
  return s.replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
          .replace(/\/\/.*$/gm, (m) => ' '.repeat(m.length));
}

const fileContents = new Map();
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  fileContents.set(path.relative(ROOT, f), { src, code: stripComments(src) });
}

const results = [];
for (const e of uniq) {
  const ownRel = e.file;
  const own = fileContents.get(ownRel);
  const name = e.name;
  if (name === '<default>') {
    results.push({ ...e, status: 'skip', reason: 'default export (no name)' });
    continue;
  }
  const idRe = new RegExp('\\b' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b', 'g');

  let usedInCode = false;
  let usedInString = false;
  const usedFiles = [];
  for (const [rel, { code, src }] of fileContents) {
    if (rel === ownRel) continue;
    // code usage (non-comment)
    if (idRe.test(code)) {
      // ensure it's not only inside a string literal — simple: count occurrences in code
      usedInCode = true;
      usedFiles.push(rel);
      idRe.lastIndex = 0;
    }
    idRe.lastIndex = 0;
    // string usage
    const strRe = new RegExp('["\'`][^"\'`]*\\b' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\b[^"\'`]*["\'`]', 'g');
    if (strRe.test(src)) usedInString = true;
    strRe.lastIndex = 0;
  }
  idRe.lastIndex = 0;

  // usage in own file besides declaration line
  const ownLines = own.code.split('\n');
  let ownUsage = 0;
  for (let li = 0; li < ownLines.length; li++) {
    if (li + 1 === e.line) continue;
    if (idRe.test(ownLines[li])) ownUsage++;
    idRe.lastIndex = 0;
  }

  let status, reason;
  if (usedInCode) { status = 'used'; reason = 'found in ' + usedFiles.length + ' other file(s)'; }
  else if (usedInString) { status = 'possible-dynamic'; reason = 'only string mention(s) in other file(s)'; }
  else if (ownUsage > 0) { status = 'only-in-own-file'; reason = 'used only inside declaring file'; }
  else { status = 'unused'; reason = 'no usage found anywhere'; }

  results.push({ ...e, status, reason });
}

// 3. Output
const unused = results.filter((r) => r.status === 'unused');
const possible = results.filter((r) => r.status === 'possible-dynamic');
const ownOnly = results.filter((r) => r.status === 'only-in-own-file');
const used = results.filter((r) => r.status === 'used');

console.log(`find-dead-exports: scanned ${files.length} files.`);
console.log(`Total exports: ${uniq.length}  (used: ${used.length}, unused: ${unused.length}, possible-dynamic: ${possible.length}, only-in-own-file: ${ownOnly.length})`);
console.log('');

if (reexports.length) {
  console.log(`Re-exports (export * / export * as): ${reexports.length}`);
  for (const r of reexports) console.log(`  ${r.file}:${r.line}: ${r.text}`);
  console.log('');
}

function show(title, items) {
  console.log(`=== ${title} (${items.length}) ===`);
  if (!items.length) { console.log('  (none)'); console.log(''); return; }
  for (const it of items) {
    console.log(`  ${it.file}:${it.line}: ${it.name}  [${it.status}]  ${it.reason}`);
  }
  console.log('');
}

show('Unused exports (candidates for removal)', unused);
show('Possible-dynamic exports (string/namespace usage)', possible);
show('Exports used only in own file (candidates to drop export)', ownOnly);

console.log('Summary:');
console.log(`  total exports   : ${uniq.length}`);
console.log(`  used            : ${used.length}`);
console.log(`  unused          : ${unused.length}`);
console.log(`  possible-dynamic: ${possible.length}`);
console.log(`  only-in-own-file: ${ownOnly.length}`);
console.log('');
console.log('Limitations: usage is detected by identifier occurrence in other files (no AST);');
console.log('string/namespace/dynamic access may be missed or misclassified; verify before removing.');
console.log('Exit code: 0 (audit only)');
process.exit(0);
