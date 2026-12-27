#!/usr/bin/env node
// Read-only audit: find Unicode emoji symbols in src/**/*.js.
// Project rule: no system/Unicode emoji in UI or speech bubbles; canvas/vector only.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.resolve(__dirname, '..', 'src');

const EMOJI_RE = /[\p{Extended_Pictographic}\uFE0F\u200D\u20E3]/gu;

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.isFile() && entry.name.endsWith('.js')) out.push(full);
  }
  return out;
}

function stripComments(src) {
  let out = '';
  let i = 0;
  const n = src.length;
  while (i < n) {
    const ch = src[i];
    if (ch === '"' || ch === "'" || ch === '`') {
      const q = ch;
      out += ch; i++;
      while (i < n) {
        out += src[i];
        if (src[i] === '\\') { i++; if (i < n) { out += src[i]; i++; } continue; }
        if (src[i] === q) { i++; break; }
        i++;
      }
      continue;
    }
    if (ch === '/' && src[i + 1] === '/') {
      while (i < n && src[i] !== '\n') { out += ' '; i++; }
      continue;
    }
    if (ch === '/' && src[i + 1] === '*') {
      out += ' '; i++;
      out += ' '; i++;
      while (i < n && !(src[i] === '*' && src[i + 1] === '/')) {
        out += src[i] === '\n' ? '\n' : ' ';
        i++;
      }
      if (i < n) { out += ' '; i++; out += ' '; i++; }
      continue;
    }
    out += ch; i++;
  }
  return out;
}

const files = walk(SRC_DIR).sort();
let total = 0;
const hits = [];

for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  const cleaned = stripComments(src);
  const rel = path.relative(path.resolve(__dirname, '..'), f);
  const origLines = src.split('\n');
  const cleanLines = cleaned.split('\n');
  for (let li = 0; li < cleanLines.length; li++) {
    const line = cleanLines[li];
    let m;
    EMOJI_RE.lastIndex = 0;
    while ((m = EMOJI_RE.exec(line)) !== null) {
      const ch = m[0];
      const cp = ch.codePointAt(0);
      const esc = 'U+' + cp.toString(16).toUpperCase().padStart(4, '0');
      const ctx = (origLines[li] || '').trim().slice(0, 120);
      hits.push(`${rel}:${li + 1}: ${esc}  ${ctx}`);
      total++;
    }
  }
}

console.log(`check-emoji: scanned ${files.length} files.`);
if (hits.length) {
  console.log(`Found ${total} emoji occurrence(s):`);
  for (const h of hits) console.log('  ' + h);
  console.log('');
  console.log('Result: FAIL (emoji found)');
  process.exit(1);
} else {
  console.log('Found 0 emoji occurrence(s).');
  console.log('');
  console.log('Result: OK (no emoji)');
  process.exit(0);
}
