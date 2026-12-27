import { chromium } from '../../../../node_modules/playwright/index.mjs';
const OUT = '/workspace/chats/c6112ecc003faa9e009a5694/screenshots';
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

  // Test hall
  await page.evaluate(() => { const G = window.__PONY_GAME__; G.performDoorTransfer(G.getSelected(), { target: 'castle_hall' }, true); });
  await page.waitForTimeout(400);

  for (const mode of ['day', 'night']) {
    await page.evaluate((m) => window.__PONY_GAME__.worldRenderer.setTimeMode(m), mode);
    await page.waitForTimeout(300);
    for (const z of [0.5, 1.0, 2.0]) {
      await page.evaluate((zoom) => {
        const G = window.__PONY_GAME__;
        G.viewport.setZoom(zoom, true);
        G.camera.snapTo(G.getSelected(), G.viewport);
      }, z);
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}/castle-hall-${mode}-z${z}.png` });
    }
  }

  // Test room (Malyy zal)
  await page.evaluate(() => { const G = window.__PONY_GAME__; G.performDoorTransfer(G.getSelected(), { target: 'castle_room' }, true); });
  await page.waitForTimeout(400);

  for (const mode of ['day', 'night']) {
    await page.evaluate((m) => window.__PONY_GAME__.worldRenderer.setTimeMode(m), mode);
    await page.waitForTimeout(300);
    for (const z of [0.5, 1.0, 2.0]) {
      await page.evaluate((zoom) => {
        const G = window.__PONY_GAME__;
        G.viewport.setZoom(zoom, true);
        G.camera.snapTo(G.getSelected(), G.viewport);
      }, z);
      await page.waitForTimeout(500);
      await page.screenshot({ path: `${OUT}/castle-room-${mode}-z${z}.png` });
    }
  }

  console.log(JSON.stringify(errors));
  await ctx.close();
  await browser.close();
})();