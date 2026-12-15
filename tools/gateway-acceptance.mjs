import assert from 'node:assert/strict';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { chromium } from 'playwright';

const base = process.env.BASE_URL || 'http://127.0.0.1:4195/smartlibverse/';
let server;
let browser;
try {
  if (!process.env.BASE_URL) {
    server = spawn(process.execPath, ['tools/serve-test.mjs'], {
      env: { ...process.env, PORT: '4195' },
      stdio: ['ignore', 'pipe', 'inherit']
    });
    await once(server.stdout, 'data');
  }
  browser = await chromium.launch();
  for (const [width, height] of [[390, 844], [844, 390], [820, 980], [1366, 768]]) {
    const page = await browser.newPage({ viewport: { width, height } });
    const images = [];
    const errors = [];
    page.on('response', response => {
      if (response.url().includes('/assets/gateway-uhd/')) images.push(response.status());
    });
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(new URL('title/', base).href);
    const art = await page.locator('h1 img').evaluate(async image => {
      await image.decode();
      const box = image.getBoundingClientRect();
      return { ratio: box.width / box.height, width: box.width, fit: getComputedStyle(image).objectFit };
    });
    assert(art.width <= width && Math.abs(art.ratio - 3840 / 2161) < 0.015);
    assert.equal(art.fit, 'contain');
    const start = page.getByRole('button', { name: 'MULA PENGEMBARAAN', exact: true });
    const box = await start.boundingBox();
    assert(box && box.y >= 0 && box.y + box.height <= height + 1);
    await start.focus();
    await page.keyboard.press('Enter');
    await page.getByRole('heading', { name: /Pilih Avatar/ }).waitFor();
    await page.locator('[data-avatar="perempuan"]').click();
    await page.getByRole('heading', { name: /LIBRA AI/ }).waitFor();
    await page.getByRole('button', { name: 'Teruskan menjelajah' }).click();
    await page.locator('#world').waitFor();
    assert.equal(page.url(), base);
    await page.reload();
    await page.waitForFunction(() => !!window.SMARTLIBverseQA);
    assert.equal(await page.locator('#overlay.open').count(), 0);
    assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem('smartlibverse_demo_v1')).profile.avatar), 'perempuan');
    assert.deepEqual(images, [200]);
    assert.deepEqual(errors, []);
    console.log('Gateway title, avatar, LIBRA and Plaza passed at', width, height);
    await page.close();
  }
} finally {
  try { await browser?.close(); } finally { server?.kill(); }
}
