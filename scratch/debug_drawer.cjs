const { chromium } = require('playwright-core');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox']
  });
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', err => console.log('PAGE ERROR:', err.message));

  await page.goto('http://localhost:5173/front-desk');
  await page.waitForTimeout(1000);

  console.log('Clicking room 101...');
  await page.evaluate(() => {
    const el = document.querySelector('[data-nav-id="room-101"]');
    if (el) el.click();
    else console.log('room-101 element NOT found');
  });

  await page.waitForTimeout(1000);

  const drawerInfo = await page.evaluate(() => {
    const form = document.querySelector('#instant-checkin-form');
    const inputs = Array.from(document.querySelectorAll('input')).map(i => ({ type: i.type, value: i.value }));
    const headings = Array.from(document.querySelectorAll('h1, h2, h3, span, p')).filter(el => el.innerText && el.innerText.includes('Check-In')).map(el => el.innerText);
    return {
      hasForm: !!form,
      inputCount: inputs.length,
      timeInputs: inputs.filter(i => i.type === 'time'),
      headings: headings.slice(0, 5)
    };
  });

  console.log('Drawer Info:', JSON.stringify(drawerInfo, null, 2));

  await browser.close();
})();
