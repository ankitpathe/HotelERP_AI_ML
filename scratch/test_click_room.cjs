const { chromium } = require('playwright-core');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox']
  });
  const page = await browser.newPage();
  await page.goto('http://localhost:5173/front-desk');
  await page.waitForTimeout(1000);

  // Click Room 101 (Available)
  await page.locator('[data-nav-id="room-101"]').click();
  await page.waitForTimeout(1000);

  const timeInputs = await page.locator('input[type="time"]').count();
  const timestampText = await page.locator('text=System Booking Received Timestamp').count();
  console.log('Room 101 Click - Time inputs:', timeInputs, 'Timestamp badge:', timestampText);

  // Close with Esc
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);

  // Click Room 102 (Occupied)
  await page.locator('[data-nav-id="room-102"]').click();
  await page.waitForTimeout(1000);

  const checkInSchedule = await page.locator('text=Check-In Schedule').count();
  const checkOutSchedule = await page.locator('text=Check-Out Schedule').count();
  console.log('Room 102 Click - Check-In Schedule:', checkInSchedule, 'Check-Out Schedule:', checkOutSchedule);

  await browser.close();
})();
