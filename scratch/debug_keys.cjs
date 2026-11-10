const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();

  page.on('console', msg => console.log('PAGE LOG:', msg.text()));

  await page.goto('http://localhost:5173/dashboard', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  // 1. Test F2
  console.log('Testing F2 on body...');
  await page.keyboard.press('F2');
  await page.waitForTimeout(500);
  let f2Modal = await page.locator('text=New Reservation Entry (F2)').isVisible();
  console.log('After F2, New Reservation Entry visible:', f2Modal);

  console.log('Pressing Escape to close F2 modal...');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  f2Modal = await page.locator('text=New Reservation Entry (F2)').isVisible();
  console.log('After Escape, New Reservation Entry visible:', f2Modal);

  // 2. Test F4
  console.log('Testing F4 on body...');
  await page.keyboard.press('F4');
  await page.waitForTimeout(500);
  let f4Modal = await page.locator('text=Express Check-In Drawer (F4)').isVisible();
  console.log('After F4, Express Check-In Drawer visible:', f4Modal);

  console.log('Pressing Escape to close F4 modal...');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  f4Modal = await page.locator('text=Express Check-In Drawer (F4)').isVisible();
  console.log('After Escape, Express Check-In Drawer visible:', f4Modal);

  // 3. Test Promo modal
  console.log('Testing CTA click for promo modal...');
  const ctaBtn = page.locator('aside button:has-text("→")').first();
  await ctaBtn.click();
  await page.waitForTimeout(500);
  let promo = await page.locator('text=OFFICIAL PARTNER OFFER').isVisible();
  console.log('After CTA click, promo visible:', promo);

  console.log('Pressing Escape to close promo...');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  promo = await page.locator('text=OFFICIAL PARTNER OFFER').isVisible();
  console.log('After Escape, promo visible:', promo);

  // 4. Test '/' search
  console.log('Testing / hotkey for search...');
  await page.keyboard.press('/');
  await page.waitForTimeout(300);
  const isSearchFocused = await page.evaluate(() => document.activeElement?.id === 'dashboard-quick-search');
  console.log('Is dashboard-quick-search focused after /:', isSearchFocused);

  await browser.close();
})();
