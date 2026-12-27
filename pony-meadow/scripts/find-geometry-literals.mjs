#!/usr/bin/env node
// Read-only audit: find magic geometry literals in src/**/*.js that duplicate constants.
// Nothing is changed; report only.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.resolve(__dirname, '..', 'src');

// number -> constant name(s). Curated from src/config/constants.js and src/config/castle.js
// plus HouseFloor local geometry (VX/SPAN).
const GEOMETRY = new Map([
  [1280, 'INTERIOR_WIDTH/DESIGN_WIDTH/ZONE_WIDTH'],
  [720, 'DESIGN_HEIGHT'],
  [20480, 'WORLD_WIDTH'],
  [76, 'WORLD_LEFT/RIGHT_MARGIN'],
  [556, 'ZOOM_ANCHOR_Y'],
  [552, 'INTERIOR_Z_MIN'],
  [692, 'INTERIOR_Z_MAX'],
  [335, 'INTERIOR_MAX_ALT'],
  [-352, 'INTERIOR_CEIL_Y'],
  [538, 'INTERIOR_FLOOR_Y'],
  [528, 'GROUND_Z_MIN'],
  [930, 'GROUND_Z_MAX'],
  [612, 'GROUND_Y'],
  [86, 'INTERIOR_MARGIN'],
  [590, 'CASTLE_FLOOR_Y'],
  [-300, 'CASTLE_CEIL_Y'],
  [640, 'VX (HouseFloor)'],
  [470, 'SPAN (HouseFloor)'],
]);

const CONST_NAMES = [
  'INTERIOR_WIDTH', 'DESIGN_WIDTH', 'ZONE_WIDTH', 'DESIGN_HEIGHT', 'WORLD_WIDTH',
  'WORLD_LEFT_MARGIN', 'WORLD_RIGHT_MARGIN', 'ZOOM_ANCHOR_Y', 'INTERIOR_Z_MIN',
  'INTERIOR_Z_MAX', 'INTERIOR_MAX_ALT', 'INTERIOR_CEIL_Y', 'INTERIOR_FLOOR_Y',
  'GROUND_Z_MIN', 'GROUND_Z_MAX', 'GROUND_Y', 'INTERIOR_MARGIN', 'CASTLE_FLOOR_Y',
  'CASTLE_CEIL_Y', 'CASTLE_TOWER', 'VX', 'SPAN',
];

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
const hits = [];
const perFile = new Map();

for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  const cleaned = stripComments(src);
  const rel = path.relative(path.resolve(__dirname, '..'), f);
  const isConfig = rel.startsWith('src/config/');
  const origLines = src.split('\n');
  const cleanLines = cleaned.split('\n');
  let fileCount = 0;
  for (let li = 0; li < cleanLines.length; li++) {
    const cline = cleanLines[li];
    // skip lines that already reference a known constant name
    if (CONST_NAMES.some((cn) => cline.includes(cn))) continue;
    const numRe = /-?\d+(?:\.\d+)?/g;
    let m;
    while ((m = numRe.exec(cline)) !== null) {
      const num = Number(m[0]);
      if (!GEOMETRY.has(num)) continue;
      const name = GEOMETRY.get(num);
      const ctx = (origLines[li] || '').trim().slice(0, 100);
      hits.push({ rel, line: li + 1, num: m[0], name, ctx, isConfig });
      fileCount++;
    }
  }
  if (fileCount > 0) perFile.set(rel, fileCount);
}

console.log(`find-geometry-literals: scanned ${files.length} files.`);
console.log(`Found ${hits.length} magic geometry literal(s).`);
console.log('');

// top 10 files
const top = [...perFile.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
console.log('Top files by count:');
for (const [f, c] of top) console.log(`  ${c.toString().padStart(4)}  ${f}${f.startsWith('src/config/') ? '  (config, possibly normal)' : ''}`);
console.log('');

if (hits.length) {
  console.log('Occurrences:');
  for (const h of hits) {
    const tag = h.isConfig ? '  [config, possibly normal]' : '';
    console.log(`  ${h.rel}:${h.line}: ${h.num} (${h.name})  ${h.ctx}${tag}`);
  }
} else {
  console.log('No occurrences.');
}
console.log('');
console.log('Exit code: 0 (audit only)');
process.exit(0);
