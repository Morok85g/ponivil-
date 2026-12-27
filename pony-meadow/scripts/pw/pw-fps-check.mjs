import { chromium } from '../../../../node_modules/playwright/index.mjs';
const OFFLINE = 'file:///workspace/chats/c6112ecc003faa9e009a5694/repo/pony-meadow/pony-meadow-offline.html';

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(OFFLINE, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__PONY_GAME__ && window.__PONY_GAME__.engine);
  await page.waitForTimeout(700);
  await page.evaluate(() => { const G = window.__PONY_GAME__; G.performDoorTransfer(G.getSelected(), { target: 'castle_hall' }, true); });
  await page.waitForTimeout(400);
  await page.evaluate((m) => window.__PONY_GAME__.worldRenderer.setTimeMode('night'), 'night');
  await page.waitForTimeout(300);
  // Measure FPS over 2 seconds
  const fps = await page.evaluate(() => new Promise((resolve) => {
    let frames = 0;
    const start = performance.now();
    function tick() { frames++; if (performance.now() - start < 2000) requestAnimationFrame(tick); else resolve(Math.round(frames / 2)); }
    requestAnimationFrame(tick);
  }));
  console.log('FPS:', fps);
  console.log('Errors:', JSON.stringify(errors));
  await ctx.close();
  await browser.close();
})();