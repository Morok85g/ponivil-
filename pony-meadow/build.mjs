#!/usr/bin/env node
/**
 * Скрипт сборки одного автономного офлайн-файла `pony-meadow-offline.html`
 * без внешних зависимостей и без npm-пакетов.
 *
 * Зачем нужен: Android Chrome блокирует загрузку ES-модулей (`<script type="module">`)
 * при открытии локального `index.html` по протоколу `file://`.
 * Этот файл объединяет все JS-модули и CSS в один компактный HTML, который
 * работает на 100% офлайн прямо из папки «Загрузки» на планшете и легко пакуется в APK!
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { minifyJs, minifyCss } from './scripts/minify-bundle.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ENTRY = path.join(__dirname, 'src', 'main.js');
const CSS_PATH = path.join(__dirname, 'styles', 'main.css');
const FAVICON_PATH = path.join(__dirname, 'favicon.svg');
const OUT_PATH = path.join(__dirname, 'pony-meadow-offline.html');

const MINIFY = process.env.MINIFY !== '0';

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

  ordered.push({ file: path.relative(__dirname, resolved), code });
}

visit(ENTRY);

const rawBundledJs = ordered
  .map(({ file, code }) => {
    const cleaned = code
      .replace(/^import\s+[\s\S]*?from\s+['"].+?['"];\s*$/gm, '')
      .replace(/^export\s+(default\s+)?(?=(class|function|const|let|var)\s)/gm, '');
    return `// ===== ${file} =====\n${cleaned.trim()}\n`;
  })
  .join('\n');

const bundledJs = MINIFY ? minifyJs(rawBundledJs) : rawBundledJs;

const rawCss = fs.readFileSync(CSS_PATH, 'utf8').trim();
const css = MINIFY ? minifyCss(rawCss) : rawCss;
const faviconHref = `data:image/svg+xml,${encodeURIComponent(fs.readFileSync(FAVICON_PATH, 'utf8').trim())}`;

const html = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <meta name="mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="theme-color" content="#7edcf2" />
  <title>Понивилль — Полянка Дружбы</title>
  <link rel="icon" type="image/svg+xml" href="${faviconHref}" />
  <style>
${css}
  </style>
</head>
<body>
  <canvas id="game-canvas" aria-label="Полянка Понивилля"></canvas>
  <script>
(() => {
'use strict';

${bundledJs}
})();
  </script>
</body>
</html>
`;

fs.writeFileSync(OUT_PATH, html, 'utf8');
const kb = (Buffer.byteLength(html, 'utf8') / 1024).toFixed(1);
console.log(`Built ${OUT_PATH} (${kb} KB, ${ordered.length} modules)`);
