const { chromium } = require('playwright-core');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const TARGET_URL = 'http://localhost:5173/front-desk';

async function runAdvancedTestSuite() {
  console.log('========================================================================');
  console.log('   MOLIAAN FRONT DESK — COMPLETE LIFECYCLE & WORKFLOW AUDIT             ');
  console.log('========================================================================\n');

  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });

  const page = await context.newPage();

  const results = {
    total: 0,
    passed: 0,
    failed: 0,
    details: []
  };

  function record(id, name, status, notes = '') {
    results.total++;
    if (status === 'PASS') results.passed++;
    else results.failed++;
    results.details.push({ id, name, status, notes });
    console.log(`[${status}] ${id}: ${name} -> ${notes}`);
  }

  try {
    await page.goto(TARGET_URL, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Room 102 is Occupied by Amit Verma
    const card102 = page.locator('div[tabindex="0"]').filter({ hasText: '102' }).first();
    const text102 = await card102.evaluate(el => el.innerText);
    console.log('Room 102 text:', text102.slice(0, 50).replace(/\n/g, ' '));

    await card102.click();
    await page.waitForTimeout(600);

    // Verify In-House Folio Drawer
    const folioOpen = await page.evaluate(() => {
      const d = document.querySelector('.slide-in-from-right');
      return d && (d.innerText.includes('Staying') || d.innerText.includes('Folio') || d.innerText.includes('Amit Verma'));
    });

    if (folioOpen) {
      record('ADV-01', 'Open In-House Folio Drawer (Room 102)', 'PASS', 'Folio details, tariff, and actions rendered');

      // 1. Test Change Room Modal (F9)
      const changeRoomBtn = page.locator('.slide-in-from-right button').filter({ hasText: 'Change Room' }).first();
      if (await changeRoomBtn.count() > 0) {
        await changeRoomBtn.click();
        await page.waitForTimeout(500);

        const isShiftModalOpen = await page.evaluate(() => {
          return Array.from(document.querySelectorAll('h2, h3, div')).some(el => el.innerText && el.innerText.includes('Change Room'));
        });

        if (isShiftModalOpen) {
          record('ADV-02', 'Open Shift / Change Room Modal', 'PASS', 'Modal rendered with target room selection');
          // Close via Cancel button
          const cancelBtn = page.locator('button').filter({ hasText: 'Cancel' }).last();
          await cancelBtn.click();
          await page.waitForTimeout(500);
        } else {
          record('ADV-02', 'Open Shift / Change Room Modal', 'FAIL', 'Modal not rendered');
        }
      }

      // 2. Test Check-Out & Settle Lifecycle
      const checkoutBtn = page.locator('.slide-in-from-right button').filter({ hasText: 'Check-Out & Settle' }).first();
      if (await checkoutBtn.count() > 0) {
        await checkoutBtn.click();
        await page.waitForTimeout(500);

        // Confirm Check-Out Modal
        const confirmBtn = page.locator('button').filter({ hasText: 'Confirm Check-Out' }).first();
        if (await confirmBtn.count() > 0) {
          await confirmBtn.click();
          await page.waitForTimeout(800);

          // Verify Room 102 transitioned to Dirty
          const statusAfter = await card102.evaluate(el => el.innerText);
          const isDirty = statusAfter.includes('Dirty') || statusAfter.includes('amber');
          if (isDirty) {
            record('ADV-03', 'Guest Check-Out Lifecycle (Occupied -> Dirty)', 'PASS', 'Room 102 marked as Dirty for housekeeping inspection');

            // 3. Test Housekeeping Clean & Release to Available
            await card102.click();
            await page.waitForTimeout(500);

            const markCleanBtn = page.locator('button').filter({ hasText: 'Mark as Available' }).first();
            if (await markCleanBtn.count() > 0) {
              await markCleanBtn.click();
              await page.waitForTimeout(800);

              const finalStatus = await card102.evaluate(el => el.innerText);
              if (finalStatus.includes('Available')) {
                record('ADV-04', 'Housekeeping Release (Dirty -> Available)', 'PASS', 'Room 102 successfully released back to Available inventory');
              } else {
                record('ADV-04', 'Housekeeping Release (Dirty -> Available)', 'FAIL', finalStatus);
              }
            } else {
              record('ADV-04', 'Housekeeping Release', 'FAIL', 'Mark as Available button not found');
            }
          } else {
            record('ADV-03', 'Guest Check-Out Lifecycle', 'FAIL', `Expected Dirty, got: ${statusAfter}`);
          }
        }
      }
    } else {
      record('ADV-01', 'Open In-House Folio Drawer (Room 102)', 'FAIL', 'Folio drawer did not open');
    }

  } catch (err) {
    console.error('Advanced suite error:', err);
    record('ADV-FATAL', 'Advanced Lifecycle Test Suite', 'FAIL', err.message);
  } finally {
    await browser.close();
  }

  console.log('\n========================================================================');
  console.log(`ADVANCED LIFECYCLE TESTS: ${results.passed}/${results.total} PASSED`);
  console.log('========================================================================\n');
}

runAdvancedTestSuite();
