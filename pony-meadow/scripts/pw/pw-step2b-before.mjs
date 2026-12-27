import { chromium } from '../../../../node_modules/playwright/index.mjs';
const OUT = '/workspace/chats/c6112ecc003faa9e009a5694/screenshots';
const STAND = 'http://127.0.0.1:3000/index.html';
const OFFLINE = 'file:///workspace/chats/c6112ecc003faa9e009a5694/repo/pony-meadow/pony-meadow-offline.html';

const enter = async (page, loc) => {
  await page.evaluate((l) => { const G = window.__PONY_GAME__; G.performDoorTransfer(G.getSelected(), { target: l }, true); }, loc);
  await page.waitForTimeout(250);
};
const time = async (page, mode) => {
  await page.evaluate((m) => window.__PONY_GAME__.worldRenderer.setTimeMode(m), mode);
  await page.waitForTimeout(300);
};
const loc = (page) => page.evaluate(() => window.__PONY_GAME__.getActiveLocation());
const fps = (page) => page.evaluate(() => new Promise((res) => {
  let n = 0; const t0 = performance.now();
  const f = () => { n++; if (performance.now() - t0 < 2500) requestAnimationFrame(f); else res(Math.round(n / ((performance.now() - t0) / 1000))); };
  requestAnimationFrame(f);
}));
const shot = async (page, name) => { await page.screenshot({ path: `${OUT}/${name}.png` }); };
const windowCloseUp = async (page, wx, name) => {
  const clip = await page.evaluate((x) => {
    const G = window.__PONY_GAME__; const v = G.viewport;
    v.setZoom(1.85, true);
    const mid = (v.worldVisLeft + v.worldVisRight) / 2;
    G.camera.x = x - mid;
    G.camera.y = 274 - (360 - v.worldOffsetY) / v.worldScale;
    return new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => {
      const cx = (x - G.camera.x) * v.worldScale + v.worldOffsetX;
      const cy = (274 - G.camera.y) * v.worldScale + v.worldOffsetY;
      res({ x: Math.max(0, cx - 165), y: Math.max(0, cy - 280), width: 330, height: 560 });
    })));
  }, wx);
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${OUT}/${name}.png`, clip });
  await page.evaluate(() => { const G = window.__PONY_GAME__; G.viewport.setZoom(1, true); G.camera.snapTo(G.getSelected(), G.viewport); });
  await page.waitForTimeout(120);
};
const wallCloseUp = async (page, name) => {
  const clip = await page.evaluate(() => {
    const G = window.__PONY_GAME__; const v = G.viewport;
    v.setZoom(1.85, true);
    const mid = (v.worldVisLeft + v.worldVisRight) / 2;
    G.camera.x = 640 - mid;
    G.camera.y = 230 - (360 - v.worldOffsetY) / v.worldScale;
    return new Promise((res) => requestAnimationFrame(() => requestAnimationFrame(() => {
      const cx = (640 - G.camera.x) * v.worldScale + v.worldOffsetX;
      const cy = (230 - G.camera.y) * v.worldScale + v.worldOffsetY;
      res({ x: Math.max(0, cx - 260), y: Math.max(0, cy - 220), width: 520, height: 440 });
    })));
  });
  await page.waitForTimeout(150);
  await page.screenshot({ path: `${OUT}/${name}.png`, clip });
  await page.evaluate(() => { const G = window.__PONY_GAME__; G.viewport.setZoom(1, true); G.camera.snapTo(G.getSelected(), G.viewport); });
  await page.waitForTimeout(120);
};

async function run(browser, url, tag, vp) {
  const ctx = await browser.newContext({ viewport: vp, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('console: ' + m.text()); });
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForFunction(() => window.__PONY_GAME__ && window.__PONY_GAME__.engine);
  await page.waitForTimeout(700);
  const res = { tag, errors };

  await enter(page, 'castle_hall');
  res.hall = await loc(page);
  await time(page, 'day');
  await shot(page, `${tag}-hall-day`);
  res.fpsHallDay = await fps(page);
  if (vp.width >= 1000) await wallCloseUp(page, `${tag}-wall-hall-day`);
  if (vp.width >= 1000) await windowCloseUp(page, 420, `${tag}-window-hall-day`);
  await time(page, 'night');
  await shot(page, `${tag}-hall-night`);
  res.fpsHallNight = await fps(page);
  if (vp.width >= 1000) await wallCloseUp(page, `${tag}-wall-hall-night`);
  if (vp.width >= 1000) await windowCloseUp(page, 420, `${tag}-window-hall-night`);
  await time(page, 'morning');
  await shot(page, `${tag}-hall-morning`);
  await time(page, 'sunset');
  await shot(page, `${tag}-hall-sunset`);
  await time(page, 'day');

  await enter(page, 'castle_room');
  res.room = await loc(page);
  await time(page, 'day');
  await shot(page, `${tag}-room-day`);
  res.fpsRoomDay = await fps(page);
  if (vp.width >= 1000) await wallCloseUp(page, `${tag}-wall-room-day`);
  if (vp.width >= 1000) await windowCloseUp(page, 455, `${tag}-window-room-day`);
  await time(page, 'night');
  await shot(page, `${tag}-room-night`);
  if (vp.width >= 1000) await wallCloseUp(page, `${tag}-wall-room-night`);
  if (vp.width >= 1000) await windowCloseUp(page, 455, `${tag}-window-room-night`);
  await time(page, 'day');

  await enter(page, 'castle_hall');
  res.hallBack = await loc(page);
  await enter(page, 'outdoor');
  res.outdoor = await loc(page);
  await ctx.close();
  return res;
}

(async () => {
  const browser = await chromium.launch();
  const out = [];
  try {
    out.push(await run(browser, STAND, 'step2b-before-stand-desktop', { width: 1280, height: 720 }));
    out.push(await run(browser, STAND, 'step2b-before-stand-mobile', { width: 390, height: 780 }));
    out.push(await run(browser, OFFLINE, 'step2b-before-offline-desktop', { width: 1280, height: 720 }));
    console.log(JSON.stringify(out, null, 1));
  } catch (e) {
    console.error('FAIL', e);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();