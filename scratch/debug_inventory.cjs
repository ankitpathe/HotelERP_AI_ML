const { chromium } = require('playwright-core');

async function debugInventory() {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' });
  const page = await browser.newPage();
  await page.goto('http://localhost:5173/inventory', { waitUntil: 'networkidle' });
  console.log('Final URL:', page.url());
  console.log('Title:', await page.title());
  
  const text = await page.evaluate(() => document.body.innerText);
  console.log('Text snippet:\n', text.substring(0, 1000));

  const ls = await page.evaluate(() => {
    const res = {};
    for (const k of Object.keys(localStorage)) {
      res[k] = localStorage.getItem(k);
    }
    return res;
  });
  console.log('LocalStorage keys:', Object.keys(ls));

  await browser.close();
}

debugInventory().catch(console.error);
