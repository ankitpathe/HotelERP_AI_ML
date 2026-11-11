const { createServer } = require('vite');
const { chromium } = require('playwright-core');

(async () => {
  const server = await createServer({
    root: 'd:\\HotelERP',
    server: { port: 5173, host: '127.0.0.1' }
  });
  await server.listen();

  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage();

  page.on('console', m => console.log('[BROWSER LOG]:', m.type(), m.text()));
  page.on('pageerror', e => console.error('[PAGE ERROR]:', e));

  await page.goto('http://localhost:5173/dashboard');
  await page.waitForTimeout(1000);

  console.log('1. Clicking #btn-arrivals-checkin...');
  await page.click('#btn-arrivals-checkin');
  await page.waitForTimeout(500);

  console.log('2. Clicking + Instant Walk-In Check-In tab...');
  await page.click('button:has-text("+ Instant Walk-In Check-In")');
  await page.waitForTimeout(500);

  console.log('3. Filling #walkin-guest-name...');
  await page.fill('#walkin-guest-name', 'Mr. Ashish Singhal');

  console.log('4. Clicking #btn-confirm-walkin...');
  await page.click('#btn-confirm-walkin');
  await page.waitForTimeout(1500);

  const isVisible = await page.evaluate(() => !!document.querySelector('#modal-express-checkin'));
  console.log('5. Modal still visible?', isVisible);

  await browser.close();
  await server.close();
})();
