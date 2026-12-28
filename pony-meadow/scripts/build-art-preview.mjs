#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { minifyJs, minifyCss } from './minify-bundle.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const SRC_HTML = path.join(ROOT, 'art-preview.html');
const OUT_HTML = path.join(ROOT, 'art-preview-offline.html');
const MINIFY = process.env.MINIFY !== '0';

// 1. Extract the ES-module source from art-preview.html.
const sourceHtml = fs.readFileSync(SRC_HTML, 'utf8');
const scriptMatch = sourceHtml.match(/<script\s+type=["']module["']\s*>([\s\S]*?)<\/script>/i);
if (!scriptMatch) throw new Error('No <script type="module"> found in art-preview.html');
const moduleCode = scriptMatch[1].trim();

// Keep style and body markup (without scripts) for the offline page.
const styleMatch = sourceHtml.match(/<style[^>]*>([\s\S]*?)<\/style>/i);
const rawCss = styleMatch ? styleMatch[1].trim() : '';
const bodyMatch = sourceHtml.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
const bodyInner = bodyMatch
  ? bodyMatch[1].replace(/<script[\s\S]*?<\/script>/gi, '').trim()
  : '<div id="toolbar"></div><div id="root"></div>';

// 2. Write a temporary entry module at project root so relative imports resolve.
const entryPath = path.join(ROOT, '.art-preview-entry.js');
fs.writeFileSync(entryPath, moduleCode + '\n', 'utf8');

const visited = new Set();
const ordered = [];
const IMPORT_RE = /^import\s+[\s\S]*?from\s+['"](.+?)['"];\s*$/gm;

function visit(filePath) {
  const resolved = path.resolve(filePath);
  if (visited.has(resolved)) return;
  visited.add(resolved);
  const code = fs.readFileSync(resolved, 'utf8');
  let match;
  IMPORT_RE.lastIndex = 0;
  while ((match = IMPORT_RE.exec(code)) !== null) {
    const dep = path.resolve(path.dirname(resolved), match[1].split('?')[0]);
    visit(dep);
  }
  ordered.push({ file: path.relative(ROOT, resolved), code });
}

try {
  visit(entryPath);

  const rawBundledJs = ordered
    .map(({ file, code }) => {
      const cleaned = code
        .replace(/^import\s+[\s\S]*?from\s+['"].+?['"];\s*$/gm, '')
        .replace(/^export\s+(default\s+)?(?=(class|function|const|let|var)\s)/gm, '');
      return `// ===== ${file} =====\n${cleaned.trim()}\n`;
    })
    .join('\n');

  const bundledJs = MINIFY ? minifyJs(rawBundledJs) : rawBundledJs;
  const css = MINIFY && rawCss ? minifyCss(rawCss) : rawCss;

  const html = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Art Preview — Понивилль</title>
  <style>
${css}
  </style>
</head>
<body>
${bodyInner}
  <script>
(() => {
'use strict';

${bundledJs}
})();
  </script>
</body>
</html>
`;

  fs.writeFileSync(OUT_HTML, html, 'utf8');
  const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
  console.log(`Built ${OUT_HTML} (${kb} KB, ${ordered.length} modules)`);
} finally {
  try { fs.unlinkSync(entryPath); } catch {}
}
