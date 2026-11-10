const { chromium } = require('playwright-core');
const fs = require('fs');

async function testMath() {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' }).catch(() => chromium.launch({ headless: true }));
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();

  await page.goto('http://localhost:5173/restaurant-pos', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // Click Table T2 or any available table
  const tBtn = await page.locator('text=Table T2').first();
  if (await tBtn.count() > 0) await tBtn.click();

  // Add Paneer Butter Masala
  const item = await page.locator('text=Paneer Butter Masala').first();
  if (await item.count() > 0) await item.click();

  await page.waitForTimeout(500);

  // Extract all lines in the cart summary
  const breakdownData = await page.evaluate(() => {
    const cartEl = document.querySelector('div.bg-slate-50.p-2\\.5, div.bg-slate-50, aside, div[data-cart-summary]');
    const rows = Array.from(document.querySelectorAll('div.space-y-1\\.5 > div, div.space-y-2 > div'));
    const rowTexts = rows.map(r => r.innerText.replace(/\n/g, ' '));

    // Specifically find elements containing numbers
    return {
      allRowTexts: rowTexts,
      bodyTextSnippet: document.body.innerText.split('\n').filter(l => l.includes('₹') || l.includes('GST') || l.includes('Total'))
    };
  });

  console.log('Breakdown data:', JSON.stringify(breakdownData, null, 2));

  await browser.close();
}

testMath().catch(console.error);
