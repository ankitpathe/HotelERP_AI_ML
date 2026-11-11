const { createServer } = require('vite');
const { chromium } = require('playwright-core');

(async () => {
  const viteServer = await createServer({
    root: 'd:\\HotelERP',
    server: { port: 5173, host: '127.0.0.1' }
  });
  await viteServer.listen();

  const browser = await chromium.launch({
    channel: 'chrome',
    headless: false
  });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });

  await page.addInitScript(() => {
    localStorage.setItem('moliaan_auth_token', 'mock_jwt_token_admin');
    localStorage.setItem('moliaan_user_role', 'Administrator');
  });

  await page.goto('http://localhost:5173/dashboard', { waitUntil: 'networkidle' });
  await page.waitForTimeout(500);

  // Measure pure in-browser execution latency of clicking the bell
  const inBrowserLatency = await page.evaluate(async () => {
    const btn = document.getElementById('btn-bell-notifications');
    const t0 = performance.now();
    btn.click();
    // Wait until element is in DOM
    while (!document.getElementById('popover-notifications')) {
      await new Promise(r => requestAnimationFrame(r));
    }
    const t1 = performance.now();
    return t1 - t0;
  });

  console.log(`[Pure In-Browser DOM Latency]: ${inBrowserLatency.toFixed(2)}ms`);

  await browser.close();
  await viteServer.close();
})();
