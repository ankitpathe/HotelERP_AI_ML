const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true
  });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:5173/front-desk', { waitUntil: 'networkidle' });

  // Open Room 101
  const card101 = page.locator('div[tabindex="0"]').filter({ hasText: '101' }).first();
  await card101.click();
  await page.waitForTimeout(600);

  // Click Change Room
  const changeRoomBtn = page.locator('button').filter({ hasText: 'Change Room' }).first();
  console.log('Change Room button count:', await changeRoomBtn.count());
  if (await changeRoomBtn.count() > 0) {
    await changeRoomBtn.click();
    await page.waitForTimeout(500);

    const openModals = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('.fixed')).map(el => ({
        className: el.className.slice(0, 60),
        text: el.innerText.slice(0, 60).replace(/\n/g, ' ')
      }));
    });
    console.log('Open fixed elements when Shift Room is open:', openModals);

    // Now click the cancel button
    const cancelBtn = page.locator('button').filter({ hasText: 'Cancel' }).first();
    console.log('Cancel button count:', await cancelBtn.count());
    if (await cancelBtn.count() > 0) {
      await cancelBtn.click();
      await page.waitForTimeout(500);
      const afterCancel = await page.evaluate(() => {
        return Array.from(document.querySelectorAll('.fixed')).map(el => el.className.slice(0, 60));
      });
      console.log('Remaining fixed after clicking cancel:', afterCancel);
    }
  }

  await browser.close();
})();
