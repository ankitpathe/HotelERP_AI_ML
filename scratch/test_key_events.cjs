const { chromium } = require('playwright-core');

(async () => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  const page = await browser.newPage({ viewport: { width: 1366, height: 768 } });

  page.on('console', msg => console.log('BROWSER LOG:', msg.text()));

  await page.goto('http://localhost:5173/dashboard', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  console.log('Sending click on body...');
  await page.click('body');

  console.log('Pressing F2...');
  await page.keyboard.press('F2');
  await page.waitForTimeout(500);

  const activeElHtml = await page.evaluate(() => document.activeElement?.outerHTML);
  console.log('Active element after F2:', activeElHtml);

  const modalHtml = await page.evaluate(() => {
    const el = document.getElementById('modal-new-booking');
    return el ? { id: el.id, className: el.className, offsetParent: el.offsetParent != null } : null;
  });
  console.log('modal-new-booking in DOM:', modalHtml);

  // Check any modal on screen
  const allModals = await page.evaluate(() => {
    return Array.from(document.querySelectorAll('.fixed.inset-0')).map(m => ({
      id: m.id,
      className: m.className,
      text: m.innerText?.slice(0, 100)
    }));
  });
  console.log('All fixed.inset-0 elements:', allModals);

  await browser.close();
})();
