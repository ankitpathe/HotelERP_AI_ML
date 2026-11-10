const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });

  await page.goto('http://localhost:5173/dashboard', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  console.log('1. Pressing F2...');
  await page.keyboard.press('F2');
  await page.waitForTimeout(500);
  const isF2Visible = await page.locator('#modal-new-booking').isVisible();
  console.log('Is #modal-new-booking visible:', isF2Visible);

  console.log('2. Pressing Escape...');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  console.log('Is #modal-new-booking visible after Escape:', await page.locator('#modal-new-booking').isVisible());

  console.log('3. Pressing F4...');
  await page.keyboard.press('F4');
  await page.waitForTimeout(500);
  const isF4Visible = await page.locator('#modal-express-checkin').isVisible();
  console.log('Is #modal-express-checkin visible:', isF4Visible);

  console.log('4. Pressing Escape...');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  console.log('Is #modal-express-checkin visible after Escape:', await page.locator('#modal-express-checkin').isVisible());

  console.log('5. Pressing /...');
  await page.keyboard.press('/');
  await page.waitForTimeout(500);
  const isSearchFocused = await page.evaluate(() => document.activeElement?.id === 'dashboard-quick-search');
  console.log('Is #dashboard-quick-search focused:', isSearchFocused);

  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);

  // 6. Test Hero Ad CTA
  console.log('6. Clicking #hero-ad-cta...');
  await page.click('#hero-ad-cta');
  await page.waitForTimeout(500);
  console.log('Is #modal-promo-offer visible:', await page.locator('#modal-promo-offer').isVisible());

  console.log('7. Pressing Escape...');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  console.log('Is #modal-promo-offer visible after Escape:', await page.locator('#modal-promo-offer').isVisible());

  await browser.close();
})();
