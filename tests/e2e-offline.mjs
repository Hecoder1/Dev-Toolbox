import { preview } from 'vite';
import { chromium } from 'playwright-core';

async function run() {
  const server = await preview({ preview: { host: '127.0.0.1', port: 0 } });
  const BASE_URL = `http://127.0.0.1:${server.httpServer.address().port}${server.config.base.slice(0, -1)}`;
  let browser;

  const consoleErrors = [];
  const pageErrors = [];

  try {
    browser = await chromium.launch(process.env.CHROME_PATH
      ? { executablePath: process.env.CHROME_PATH }
      : { channel: 'chrome' });
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 },
      timezoneId: 'Asia/Shanghai',
    });
    const page = await context.newPage();
    page.setDefaultTimeout(10000);

    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message);
    });

    // 1. Load production app and wait for Service Worker activation
    await page.goto(`${BASE_URL}/`, { waitUntil: 'networkidle' });
    await page.waitForSelector('text=Everything You Need, Right in Your Browser.');

    await page.waitForFunction(() => navigator.serviceWorker?.controller?.state === 'activated');
    console.log('[PASS] Production app loaded & Service Worker activated');

    // 2. Test Ctrl+K command palette
    await page.keyboard.press('Control+k');
    await page.waitForSelector('input[placeholder*="搜索工具"]');
    await page.keyboard.press('Escape');
    console.log('[PASS] Ctrl+K command palette open & close');

    // 3. Test theme toggle (Dark -> Light -> Dark)
    const initialDark = await page.evaluate(() =>
      document.documentElement.classList.contains('dark'),
    );
    if (!initialDark) throw new Error('Default theme should be dark');
    await page.click('button[aria-label="切换浅色主题"]');
    const isLightNow = await page.evaluate(() =>
      !document.documentElement.classList.contains('dark'),
    );
    if (!isLightNow) throw new Error('Theme did not switch to light');
    await page.click('button[aria-label="切换深色主题"]');
    console.log('[PASS] Dark / Light theme toggle');

    // 4. Visit all 6 tools + Settings while online
    const pages = [
      { id: 'json-formatter', text: 'JSON 有效' },
      { id: 'json-diff', text: '+2 新增' },
      { id: 'timestamp', text: '实时当前时间' },
      { id: 'jwt-decoder', text: '标准 Claims 识别' },
      { id: 'regex-tester', text: '共 2 处匹配' },
      { id: 'url-encoder', text: '4 个查询参数' },
      { id: 'settings', text: 'SW 离线缓存已激活' },
    ];

    for (const target of pages) {
      await page.goto(`${BASE_URL}/#/${target.id}`);
      await page.waitForSelector(`text=${target.text}`);
    }
    console.log('[PASS] All 6 tools + Settings verified online');

    await page.goto(`${BASE_URL}/#/timestamp`);
    const tsInput = page.getByPlaceholder('输入 Unix 时间戳', { exact: false });
    await tsInput.fill('1700000000123');
    const toggle = page.getByTitle('在秒与毫秒之间切换当前数值');
    await toggle.click();
    if (await tsInput.inputValue() !== '1700000000.123') throw new Error('Lost milliseconds');
    await toggle.click();
    if (await tsInput.inputValue() !== '1700000000123') throw new Error('Round trip failed');
    await page.getByText('按 UTC', { exact: true }).click();
    await page.getByText('填入当前时间').click();
    const utcInput = await page.getByPlaceholder('2026-12-27T14:30:00', { exact: false }).inputValue();
    const utcMs = Date.parse(utcInput + 'Z');
    if (!Number.isFinite(utcMs) || Math.abs(utcMs - Date.now()) > 5000) throw new Error('Wrong UTC time');
    console.log('[PASS] Timestamp precision and UTC mode');

    await page.goto(`${BASE_URL}/#/regex-tester`);
    await page.waitForSelector('text=共 2 处匹配');
    // Simulate a stuck worker without running an unbounded regular expression.
    await page.evaluate(() => {
      const send = Worker.prototype.postMessage;
      Worker.prototype.postMessage = function (...args) {
        if (args[0]?.text === 'private-test-value') return;
        return send.apply(this, args);
      };
    });
    await page.locator('#regex-test-text').fill('private-test-value');
    await page.waitForSelector('text=正则匹配超时');
    await page.locator('#regex-test-text').fill('one@example.com');
    await page.waitForSelector('text=共 1 处匹配');
    console.log('[PASS] Regex timeout and recovery');

    // 5. Verify LocalStorage privacy boundary (only dev-toolbox:prefs:v1)
    const storageKeys = await page.evaluate(() => Object.keys(window.localStorage));
    if (storageKeys.length !== 1 || storageKeys[0] !== 'dev-toolbox:prefs:v1') {
      throw new Error(`Unexpected localStorage keys: ${JSON.stringify(storageKeys)}`);
    }
    const prefs = await page.evaluate(() => JSON.parse(localStorage.getItem('dev-toolbox:prefs:v1')));
    if (Object.keys(prefs).sort().join() !== 'favorites,recentTools,theme'
        || JSON.stringify(prefs).includes('private-test-value')) throw new Error('Unexpected preferences');
    console.log('[PASS] LocalStorage privacy boundary verified:', storageKeys);

    // 6. Responsive checks (Tablet 768px & Mobile 390px)
    for (const vp of [
      { name: 'Tablet', width: 768, height: 1024 },
      { name: 'Mobile', width: 390, height: 844 },
    ]) {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`${BASE_URL}/#/`);
      await page.waitForSelector('text=Everything You Need, Right in Your Browser.');
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth + 2,
      );
      if (overflow) throw new Error(`${vp.name} viewport has horizontal overflow`);
    }
    await page.setViewportSize({ width: 1440, height: 900 });
    console.log('[PASS] Desktop, Tablet, Mobile responsive layout verified');

    // 7. TRUE OFFLINE TEST: cut network completely, reload page, run tools!
    await context.setOffline(true);
    // Hash navigation alone never fetches a new document. Force a reload while offline.
    const response = await page.reload({ waitUntil: 'domcontentloaded' });
    if (!response?.fromServiceWorker()) throw new Error('Offline document was not served by SW');
    for (const target of pages) {
      await page.goto(`${BASE_URL}/#/${target.id}`);
      await page.waitForSelector(`text=${target.text}`);
    }

    const offlineBadge = await page.locator('text=Offline Mode').isVisible();
    if (!offlineBadge) throw new Error('Offline Mode indicator not visible when offline');
    console.log('[PASS] Real Offline Mode (setOffline=true) reload & tool execution verified!');

    if (consoleErrors.length > 0 || pageErrors.length > 0) {
      throw new Error(
        `Runtime errors detected: console=${JSON.stringify(consoleErrors)}, page=${JSON.stringify(pageErrors)}`,
      );
    }
    console.log('[PASS] Zero console errors and zero uncaught page errors');
  } finally {
    await browser?.close();
    await server.close();
  }
}

run().catch((err) => {
  console.error('[FAIL]', err);
  process.exit(1);
});
