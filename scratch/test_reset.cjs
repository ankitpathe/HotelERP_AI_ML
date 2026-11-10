const { chromium } = require('playwright-core');

async function testResetClick() {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });
  await page.goto('http://localhost:5173/payments', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  const btn = page.locator('button[data-testid="btn-reset-denominations"]').first();
  await btn.click();
  await page.waitForTimeout(500);

  const shortageBadge = page.locator('text="Cash Shortage: -₹19,850"').first();
  console.log('Shortage badge visible:', await shortageBadge.isVisible());

  await browser.close();
}

testResetClick();
