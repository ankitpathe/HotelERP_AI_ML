const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });

  await page.goto('http://localhost:5173/dashboard', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  console.log('Pressing /...');
  await page.keyboard.press('/');
  await page.waitForTimeout(300);

  const activeHtml = await page.evaluate(() => document.activeElement?.outerHTML);
  console.log('Active element after / is:', activeHtml);

  await browser.close();
})();
