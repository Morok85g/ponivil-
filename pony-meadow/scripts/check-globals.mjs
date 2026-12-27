#!/usr/bin/env node
// Read-only audit: find top-level (module-scope) declarations in src/**/*.js.
// Build merges all modules into one IIFE, so duplicate top-level names break the bundle.
// Declarations inside functions/blocks/IIFE wrappers are ignored.

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SRC_DIR = path.resolve(__dirname, '..', 'src');
const SHORT_NAMES = new Set(['rnd', 'W', 'H', 'hash', 'hex', 'clamp', 'lerp', 'rand', 'noise', 'ctx', 'mul']);

function walk(dir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full));
    else if (entry.isFile() && entry.name.endsWith('.js')) out.push(full);
  }
  return out;
}

function lineAt(src, idx) {
  let line = 1;
  for (let i = 0; i < idx && i < src.length; i++) if (src[i] === '\n') line++;
  return line;
}

function skipWs(s, i) {
  while (i < s.length && /\s/.test(s[i])) i++;
  return i;
}
const skipWsCleaned = skipWs;

function readIdent(s, i) {
  if (i >= s.length || !/[A-Za-z_$]/.test(s[i])) return null;
  let j = i;
  while (j < s.length && /[A-Za-z0-9_$]/.test(s[j])) j++;
  return { name: s.slice(i, j), next: j };
}

function prevNonWs(s, i) {
  let j = i - 1;
  while (j >= 0 && /\s/.test(s[j])) j--;
  return j >= 0 ? s[j] : '';
}

function skipMatching(s, i) {
  const pairs = { '{': '}', '[': ']', '(': ')' };
  if (!pairs[s[i]]) return i;
  const stack = [s[i]];
  i++;
  while (i < s.length && stack.length) {
    const ch = s[i];
    if (ch === '{' || ch === '[' || ch === '(') stack.push(ch);
    else if (ch === '}' || ch === ']' || ch === ')') {
      const top = stack[stack.length - 1];
      if ((top === '{' && ch === '}') || (top === '[' && ch === ']') || (top === '(' && ch === ')')) stack.pop();
    }
    i++;
  }
  return i;
}

function skipToTopLevelCommaOrSemicolon(s, i) {
  let c = 0, p = 0, b = 0;
  while (i < s.length) {
    const ch = s[i];
    if (ch === '{') c++;
    else if (ch === '}') { if (c === 0) break; c--; }
    else if (ch === '(') p++;
    else if (ch === ')') { if (p === 0) break; p--; }
    else if (ch === '[') b++;
    else if (ch === ']') { if (b === 0) break; b--; }
    else if ((ch === ',' || ch === ';') && c === 0 && p === 0 && b === 0) return { pos: i, term: ch };
    i++;
  }
  return { pos: i, term: null };
}

function parsePattern(s, i, names) {
  i = skipWs(s, i);
  if (s[i] === '{') {
    i++; // {
    while (i < s.length) {
      i = skipWs(s, i);
      if (i >= s.length || s[i] === '}') { if (s[i] === '}') i++; break; }
      if (s[i] === ',') { i++; continue; }
      if (s[i] === '...') {
        i += 3; i = skipWs(s, i);
        const id = readIdent(s, i);
        if (id) { names.push(id.name); i = id.next; }
        i = skipWs(s, i);
        if (s[i] === '=') { i++; const r = skipToTopLevelCommaOrSemicolon(s, i); i = r.pos; }
        if (s[i] === ',') { i++; continue; }
        if (s[i] === '}') { i++; break; }
        continue;
      }
      // computed key
      if (s[i] === '[') {
        i = skipMatching(s, i);
        i = skipWs(s, i);
        if (s[i] === ':') { i++; i = parsePatternValue(s, i, names); }
      } else {
        // key (ident or string)
        if (s[i] === '"' || s[i] === "'") {
          // skip string key
          const q = s[i];
          i++;
          while (i < s.length && s[i] !== q) {
            if (s[i] === '\\') i += 2; else i++;
          }
          if (i < s.length) i++;
        } else {
          const id = readIdent(s, i);
          if (id) {
            i = id.next;
            i = skipWs(s, i);
            if (s[i] === ':') {
              i++;
              i = parsePatternValue(s, i, names);
            } else {
              names.push(id.name);
            }
          } else {
            i++;
            continue;
          }
        }
      }
      i = skipWs(s, i);
      if (s[i] === '=') { i++; const r = skipToTopLevelCommaOrSemicolon(s, i); i = r.pos; }
      i = skipWs(s, i);
      if (s[i] === ',') { i++; continue; }
      if (s[i] === '}') { i++; break; }
      break;
    }
  } else if (s[i] === '[') {
    i++; // [
    while (i < s.length) {
      i = skipWs(s, i);
      if (i >= s.length || s[i] === ']') { if (s[i] === ']') i++; break; }
      if (s[i] === ',') { i++; continue; }
      if (s[i] === '...') {
        i += 3; i = skipWs(s, i);
        const id = readIdent(s, i);
        if (id) { names.push(id.name); i = id.next; }
        i = skipWs(s, i);
        if (s[i] === '=') { i++; const r = skipToTopLevelCommaOrSemicolon(s, i); i = r.pos; }
        if (s[i] === ',') { i++; continue; }
        if (s[i] === ']') { i++; break; }
        continue;
      }
      if (s[i] === '{' || s[i] === '[') {
        i = parsePattern(s, i, names);
      } else {
        const id = readIdent(s, i);
        if (id) { names.push(id.name); i = id.next; }
        else { i++; continue; }
      }
      i = skipWs(s, i);
      if (s[i] === '=') { i++; const r = skipToTopLevelCommaOrSemicolon(s, i); i = r.pos; }
      i = skipWs(s, i);
      if (s[i] === ',') { i++; continue; }
      if (s[i] === ']') { i++; break; }
      break;
    }
  } else {
    const id = readIdent(s, i);
    if (id) { names.push(id.name); i = id.next; }
  }
  return i;
}

function parsePatternValue(s, i, names) {
  i = skipWs(s, i);
  if (s[i] === '{' || s[i] === '[') return parsePattern(s, i, names);
  const id = readIdent(s, i);
  if (id) { names.push(id.name); return id.next; }
  return i;
}

function parseConstList(cleaned, src, i, add) {
  while (true) {
    i = skipWs(cleaned, i);
    if (i >= cleaned.length) break;
    if (cleaned[i] === ';') { i++; break; }
    const bindingStart = i;
    let names = [];
    if (cleaned[i] === '{' || cleaned[i] === '[') {
      i = parsePattern(cleaned, i, names);
    } else {
      const id = readIdent(cleaned, i);
      if (!id) {
        const r = skipToTopLevelCommaOrSemicolon(cleaned, i);
        i = r.pos;
        if (r.term === ';') { i++; break; }
        if (r.term === ',') { i++; continue; }
        break;
      }
      names.push(id.name);
      i = id.next;
    }
    for (const nm of names) add(nm, lineAt(src, bindingStart));
    i = skipWs(cleaned, i);
    if (cleaned[i] === '=') {
      i++;
      const r = skipToTopLevelCommaOrSemicolon(cleaned, i);
      i = r.pos;
    }
    i = skipWs(cleaned, i);
    if (cleaned[i] === ',') { i++; continue; }
    if (cleaned[i] === ';') { i++; break; }
    break;
  }
  return i;
}

function clean(src) {
  let out = '';
  const n = src.length;
  let i = 0;
  while (i < n) {
    const ch = src[i];
    // line comment
    if (ch === '/' && src[i + 1] === '/') {
      while (i < n && src[i] !== '\n') { out += ' '; i++; }
      continue;
    }
    // block comment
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
    // string
    if (ch === '"' || ch === "'") {
      const q = ch;
      out += ' '; i++;
      while (i < n) {
        if (src[i] === '\\') { out += ' '; i++; if (i < n) { out += (src[i] === '\n' ? '\n' : ' '); i++; } continue; }
        if (src[i] === q) { out += ' '; i++; break; }
        out += (src[i] === '\n' ? '\n' : ' ');
        i++;
      }
      continue;
    }
    // template literal
    if (ch === '`') {
      out += ' '; i++; // opening backtick
      let braceDepth = 0;
      while (i < n) {
        const c = src[i];
        if (c === '\\') {
          out += ' '; i++;
          if (i < n) { out += (src[i] === '\n' ? '\n' : ' '); i++; }
          continue;
        }
        if (braceDepth === 0) {
          if (c === '`') { out += ' '; i++; break; }
          if (c === '$' && src[i + 1] === '{') {
            out += ' '; i++;
            out += ' '; i++;
            braceDepth = 1;
            continue;
          }
          out += (c === '\n' ? '\n' : ' ');
          i++;
          continue;
        }
        // inside ${} expression
        if (c === '/' && src[i + 1] === '/') {
          while (i < n && src[i] !== '\n') { out += ' '; i++; }
          continue;
        }
        if (c === '/' && src[i + 1] === '*') {
          out += ' '; i++;
          out += ' '; i++;
          while (i < n && !(src[i] === '*' && src[i + 1] === '/')) {
            out += (src[i] === '\n' ? '\n' : ' ');
            i++;
          }
          if (i < n) { out += ' '; i++; out += ' '; i++; }
          continue;
        }
        if (c === '"' || c === "'") {
          const q = c;
          out += ' '; i++;
          while (i < n) {
            if (src[i] === '\\') { out += ' '; i++; if (i < n) { out += (src[i] === '\n' ? '\n' : ' '); i++; } continue; }
            if (src[i] === q) { out += ' '; i++; break; }
            out += (src[i] === '\n' ? '\n' : ' ');
            i++;
          }
          continue;
        }
        if (c === '`') {
          // nested template
          out += ' '; i++;
          let nd = 0;
          while (i < n) {
            const c2 = src[i];
            if (c2 === '\\') { out += ' '; i++; if (i < n) { out += (src[i] === '\n' ? '\n' : ' '); i++; } continue; }
            if (nd === 0 && c2 === '`') { out += ' '; i++; break; }
            if (c2 === '$' && src[i + 1] === '{') {
              out += ' '; i++;
              out += ' '; i++;
              nd++;
              let nb = 1;
              while (i < n && nb > 0) {
                const c3 = src[i];
                if (c3 === '{') { nb++; out += ' '; i++; continue; }
                if (c3 === '}') { nb--; out += ' '; i++; continue; }
                out += (c3 === '\n' ? '\n' : ' ');
                i++;
              }
              if (nd > 0) nd--;
              continue;
            }
            out += (c2 === '\n' ? '\n' : ' ');
            i++;
          }
          continue;
        }
        if (c === '{') { braceDepth++; out += ' '; i++; continue; }
        if (c === '}') { braceDepth--; out += ' '; i++; continue; }
        out += (c === '\n' ? '\n' : ' ');
        i++;
      }
      continue;
    }
    // regex literal (heuristic)
    if (ch === '/' && isRegexStart(prevNonWs(src, i))) {
      out += ' '; i++;
      while (i < n) {
        if (src[i] === '\\') { out += ' '; i++; if (i < n) { out += (src[i] === '\n' ? '\n' : ' '); i++; } continue; }
        if (src[i] === '[') {
          out += ' '; i++;
          while (i < n && src[i] !== ']') {
            if (src[i] === '\\') { out += ' '; i++; if (i < n) { out += (src[i] === '\n' ? '\n' : ' '); i++; } continue; }
            out += (src[i] === '\n' ? '\n' : ' ');
            i++;
          }
          if (i < n) { out += ' '; i++; }
          continue;
        }
        if (src[i] === '/') { out += ' '; i++; break; }
        out += (src[i] === '\n' ? '\n' : ' ');
        i++;
      }
      while (i < n && /[a-zA-Z]/.test(src[i])) { out += ' '; i++; }
      continue;
    }
    out += ch;
    i++;
  }
  return out;
}

function isRegexStart(prev) {
  if (!prev) return true;
  if (/[A-Za-z0-9_$)\]]/.test(prev)) return false;
  return true;
}

function parseFile(src, file) {
  const cleaned = clean(src);
  const decls = [];
  const add = (name, line) => decls.push({ name, file, line });
  const n = cleaned.length;
  let i = 0;
  let curly = 0, paren = 0, bracket = 0;
  while (i < n) {
    while (i < n && /\s/.test(cleaned[i])) i++;
    if (i >= n) break;
    const ch = cleaned[i];
    if (ch === '{') { curly++; i++; continue; }
    if (ch === '}') { if (curly > 0) curly--; i++; continue; }
    if (ch === '(') { paren++; i++; continue; }
    if (ch === ')') { if (paren > 0) paren--; i++; continue; }
    if (ch === '[') { bracket++; i++; continue; }
    if (ch === ']') { if (bracket > 0) bracket--; i++; continue; }
    if (curly !== 0 || paren !== 0 || bracket !== 0) { i++; continue; }
    const w = readIdent(cleaned, i);
    if (!w) { i++; continue; }
    const prev = prevNonWs(cleaned, i);
    if (/[A-Za-z0-9_$]/.test(prev) || prev === '.') { i++; continue; }
    const word = w.name;
    // export
    if (word === 'export') {
      i = w.next;
      i = skipWs(cleaned, i);
      const w2 = readIdent(cleaned, i);
      if (!w2) {
        if (cleaned[i] === '{') { i = skipMatching(cleaned, i); continue; }
        if (cleaned[i] === '*') { const r = skipToTopLevelCommaOrSemicolon(cleaned, i); i = r.pos; if (r.term === ';') i++; continue; }
        const r = skipToTopLevelCommaOrSemicolon(cleaned, i); i = r.pos; if (r.term === ';') i++; continue;
      }
      const kw2 = w2.name;
      if (kw2 === 'default') {
        i = w2.next; i = skipWs(cleaned, i);
        const w3 = readIdent(cleaned, i);
        if (w3 && w3.name === 'async') {
          i = w3.next; i = skipWs(cleaned, i);
          const w4 = readIdent(cleaned, i);
          if (w4 && (w4.name === 'function' || w4.name === 'class')) {
            if (w4.name === 'function') {
              i = w4.next; i = skipWs(cleaned, i);
              if (cleaned[i] === '*') i++;
              i = skipWs(cleaned, i);
              const nid = readIdent(cleaned, i);
              if (nid) { add(nid.name, lineAt(src, i)); i = nid.next; }
              i = skipWs(cleaned, i);
              if (cleaned[i] === '(') i = skipMatching(cleaned, i);
              i = skipWs(cleaned, i);
              if (cleaned[i] === '{') i = skipMatching(cleaned, i);
              continue;
            }
            if (w4.name === 'class') {
              i = w4.next; i = skipWs(cleaned, i);
              const nid = readIdent(cleaned, i);
              if (nid && nid.name !== 'extends') { add(nid.name, lineAt(src, i)); i = nid.next; }
              i = skipWs(cleaned, i);
              while (i < n && cleaned[i] !== '{') i++;
              if (cleaned[i] === '{') i = skipMatching(cleaned, i);
              continue;
            }
          }
        }
        if (w3 && w3.name === 'function') {
          i = w3.next; i = skipWs(cleaned, i);
          if (cleaned[i] === '*') i++;
          i = skipWs(cleaned, i);
          const nid = readIdent(cleaned, i);
          if (nid) { add(nid.name, lineAt(src, i)); i = nid.next; }
          i = skipWs(cleaned, i);
          if (cleaned[i] === '(') i = skipMatching(cleaned, i);
          i = skipWs(cleaned, i);
          if (cleaned[i] === '{') i = skipMatching(cleaned, i);
          continue;
        }
        if (w3 && w3.name === 'class') {
          i = w3.next; i = skipWs(cleaned, i);
          const nid = readIdent(cleaned, i);
          if (nid && nid.name !== 'extends') { add(nid.name, lineAt(src, i)); i = nid.next; }
          i = skipWs(cleaned, i);
          while (i < n && cleaned[i] !== '{') i++;
          if (cleaned[i] === '{') i = skipMatching(cleaned, i);
          continue;
        }
        const r = skipToTopLevelCommaOrSemicolon(cleaned, i);
        i = r.pos; if (r.term === ';') i++;
        continue;
      }
      if (kw2 === 'async') {
        i = w2.next; i = skipWs(cleaned, i);
        const w3 = readIdent(cleaned, i);
        if (w3 && w3.name === 'function') {
          i = w3.next; i = skipWs(cleaned, i);
          if (cleaned[i] === '*') i++;
          i = skipWs(cleaned, i);
          const nid = readIdent(cleaned, i);
          if (nid) { add(nid.name, lineAt(src, i)); i = nid.next; }
          i = skipWs(cleaned, i);
          if (cleaned[i] === '(') i = skipMatching(cleaned, i);
          i = skipWs(cleaned, i);
          if (cleaned[i] === '{') i = skipMatching(cleaned, i);
          continue;
        }
        if (w3 && w3.name === 'class') {
          i = w3.next; i = skipWs(cleaned, i);
          const nid = readIdent(cleaned, i);
          if (nid && nid.name !== 'extends') { add(nid.name, lineAt(src, i)); i = nid.next; }
          i = skipWs(cleaned, i);
          while (i < n && cleaned[i] !== '{') i++;
          if (cleaned[i] === '{') i = skipMatching(cleaned, i);
          continue;
        }
        const r = skipToTopLevelCommaOrSemicolon(cleaned, i);
        i = r.pos; if (r.term === ';') i++; continue;
      }
      if (kw2 === 'const' || kw2 === 'let' || kw2 === 'var') {
        i = w2.next;
        i = parseConstList(cleaned, src, i, add);
        continue;
      }
      if (kw2 === 'function') {
        i = w2.next; i = skipWs(cleaned, i);
        if (cleaned[i] === '*') i++;
        i = skipWs(cleaned, i);
        const nid = readIdent(cleaned, i);
        if (nid) { add(nid.name, lineAt(src, i)); i = nid.next; }
        i = skipWs(cleaned, i);
        if (cleaned[i] === '(') i = skipMatching(cleaned, i);
        i = skipWs(cleaned, i);
        if (cleaned[i] === '{') i = skipMatching(cleaned, i);
        continue;
      }
      if (kw2 === 'class') {
        i = w2.next; i = skipWs(cleaned, i);
        const nid = readIdent(cleaned, i);
        if (nid && nid.name !== 'extends') { add(nid.name, lineAt(src, i)); i = nid.next; }
        i = skipWs(cleaned, i);
        while (i < n && cleaned[i] !== '{') i++;
        if (cleaned[i] === '{') i = skipMatching(cleaned, i);
        continue;
      }
      const r = skipToTopLevelCommaOrSemicolon(cleaned, i);
      i = r.pos; if (r.term === ';') i++; continue;
    }
    if (word === 'const' || word === 'let' || word === 'var') {
      i = w.next;
      i = parseConstList(cleaned, src, i, add);
      continue;
    }
    if (word === 'function') {
      i = w.next; i = skipWs(cleaned, i);
      if (cleaned[i] === '*') i++;
      i = skipWs(cleaned, i);
      const nid = readIdent(cleaned, i);
      if (nid) { add(nid.name, lineAt(src, i)); i = nid.next; }
      i = skipWs(cleaned, i);
      if (cleaned[i] === '(') i = skipMatching(cleaned, i);
      i = skipWs(cleaned, i);
      if (cleaned[i] === '{') i = skipMatching(cleaned, i);
      continue;
    }
    if (word === 'class') {
      i = w.next; i = skipWs(cleaned, i);
      const nid = readIdent(cleaned, i);
      if (nid && nid.name !== 'extends') { add(nid.name, lineAt(src, i)); i = nid.next; }
      i = skipWs(cleaned, i);
      while (i < n && cleaned[i] !== '{') i++;
      if (cleaned[i] === '{') i = skipMatching(cleaned, i);
      continue;
    }
    if (word === 'async') {
      i = w.next; i = skipWs(cleaned, i);
      const w2 = readIdent(cleaned, i);
      if (w2 && w2.name === 'function') {
        i = w2.next; i = skipWs(cleaned, i);
        if (cleaned[i] === '*') i++;
        i = skipWs(cleaned, i);
        const nid = readIdent(cleaned, i);
        if (nid) { add(nid.name, lineAt(src, i)); i = nid.next; }
        i = skipWs(cleaned, i);
        if (cleaned[i] === '(') i = skipMatching(cleaned, i);
        i = skipWs(cleaned, i);
        if (cleaned[i] === '{') i = skipMatching(cleaned, i);
        continue;
      }
      if (w2 && w2.name === 'class') {
        i = w2.next; i = skipWs(cleaned, i);
        const nid = readIdent(cleaned, i);
        if (nid && nid.name !== 'extends') { add(nid.name, lineAt(src, i)); i = nid.next; }
        i = skipWs(cleaned, i);
        while (i < n && cleaned[i] !== '{') i++;
        if (cleaned[i] === '{') i = skipMatching(cleaned, i);
        continue;
      }
      i = w.next;
      continue;
    }
    i++;
  }
  return decls;
}

const files = walk(SRC_DIR).sort();
const allDecls = [];
for (const f of files) {
  const src = fs.readFileSync(f, 'utf8');
  const rel = path.relative(path.resolve(__dirname, '..'), f);
  const decls = parseFile(src, rel);
  for (const d of decls) allDecls.push(d);
}

// aggregate
const byName = new Map();
for (const d of allDecls) {
  if (!byName.has(d.name)) byName.set(d.name, []);
  byName.get(d.name).push(d);
}

const duplicates = [...byName.entries()]
  .filter(([, arr]) => arr.length > 1)
  .sort((a, b) => a[0].localeCompare(b[0]));

const shortHits = [...byName.entries()]
  .filter(([name]) => SHORT_NAMES.has(name))
  .sort((a, b) => a[0].localeCompare(b[0]));

console.log(`check-globals: scanned ${files.length} files, found ${allDecls.length} top-level declarations.`);
console.log('');

if (duplicates.length) {
  console.log(`Duplicates (${duplicates.length} names declared more than once):`);
  for (const [name, arr] of duplicates) {
    console.log(`  ${name}`);
    for (const d of arr) console.log(`    ${d.file}:${d.line}`);
  }
  console.log('');
} else {
  console.log('Duplicates: none.');
  console.log('');
}

console.log(`Common short names (${shortHits.length}):`);
if (shortHits.length) {
  for (const [name, arr] of shortHits) {
    console.log(`  ${name}`);
    for (const d of arr) console.log(`    ${d.file}:${d.line}`);
  }
} else {
  console.log('  (none)');
}
console.log('');

if (duplicates.length > 0) {
  console.log('Result: FAIL (duplicates found)');
  process.exit(1);
} else {
  console.log('Result: OK (no duplicates)');
  process.exit(0);
}
