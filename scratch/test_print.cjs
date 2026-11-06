const { chromium } = require('playwright-core');

async function test() {
  const browser = await chromium.launch({ headless: true, channel: 'chrome' }).catch(() => chromium.launch({ headless: true }));
  const page = await browser.newPage();
  
  await page.goto('http://localhost:5173/reservations', { waitUntil: 'networkidle' });
  console.log('Page loaded:', await page.title());

  // Click on a reservation to open modal
  const bookingEl = await page.locator('[data-booking-id]').first();
  if (await bookingEl.count() > 0) {
    await bookingEl.click();
    console.log('Clicked booking element');
  } else {
    // try clicking any reservation block
    const resBlock = await page.locator('text=Rajesh Malhotra').first();
    if (await resBlock.count() > 0) {
      await resBlock.click();
      console.log('Clicked Rajesh Malhotra');
    }
  }

  await page.waitForTimeout(1000);
  
  // Take screenshot of open modal
  await page.screenshot({ path: 'scratch/modal_open.png' });
  console.log('Saved scratch/modal_open.png');

  await browser.close();
}

test().catch(console.error);
