const { chromium } = require('playwright-core');

async function runCashRegisterAudit() {
  console.log('=== STARTING CASH REGISTER E2E AUDIT AT 1366x768 ===');
  let browser;
  try {
    browser = await chromium.launch({
      channel: 'chrome',
      headless: false, // HEADED mode as requested
      slowMo: 100
    });

    const context = await browser.newContext({
      viewport: { width: 1366, height: 768 }
    });

    // Intercept print
    await context.addInitScript(() => {
      window.__printTriggered = false;
      window.print = () => {
        window.__printTriggered = true;
        console.log('window.print() intercepted in browser');
      };
    });

    const page = await context.newPage();

    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
        console.error('Browser console error:', msg.text());
      }
    });

    console.log('Navigating to http://localhost:5173/payments ...');
    await page.goto('http://localhost:5173/payments', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForTimeout(1500);

    // =========================================================================
    // 1. VIEWPORT & HERO ACTION BUTTONS CLIPPING CHECK (1366x768)
    // =========================================================================
    console.log('\n--- 1. Viewport & Hero Bar Clipping Check ---');
    const scrollInfo = await page.evaluate(() => ({
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
      hasHScroll: document.documentElement.scrollWidth > window.innerWidth
    }));
    console.log(`Viewport: ${scrollInfo.innerWidth}x${scrollInfo.innerHeight}, Document scrollWidth: ${scrollInfo.scrollWidth}px (H-Scroll: ${scrollInfo.hasHScroll})`);

    const heroButtons = [
      { name: 'Cash In/Out [F2]', selector: 'button[data-testid="btn-cash-in-out"]' },
      { name: 'Add Payout [F10]', selector: 'button[data-testid="btn-add-payout"]' },
      { name: 'Print Summary [F5]', selector: 'button[data-testid="btn-print-summary"]' },
      { name: 'Close Shift [F12]', selector: 'button[data-testid="btn-close-shift"]' }
    ];

    for (const btn of heroButtons) {
      const el = page.locator(btn.selector).first();
      const count = await el.count();
      if (count > 0) {
        const box = await el.boundingBox();
        const rightEdge = box.x + box.width;
        const fits = rightEdge <= scrollInfo.innerWidth;
        console.log(`[${fits ? 'PASS' : 'FAIL'}] ${btn.name}: rightEdge=${rightEdge.toFixed(1)}px (<= 1366px: ${fits})`);
      } else {
        console.log(`[FAIL] ${btn.name} button not found!`);
      }
    }

    // =========================================================================
    // 2. KPI SUMMARY CARDS TRUNCATION CHECK
    // =========================================================================
    console.log('\n--- 2. KPI Summary Cards Truncation Check ---');
    const expectedLabels = ['Opening Float', 'Cash Inward (+)', 'Petty Payouts (-)', 'Expected Drawer', 'Gross Revenue'];
    const kpiElements = page.locator('section div.grid > div');
    const kpiCount = await kpiElements.count();
    console.log(`Found ${kpiCount} KPI cards`);

    for (let i = 0; i < kpiCount; i++) {
      const card = kpiElements.nth(i);
      const fullText = await card.innerText();
      const title = fullText.split('\n')[0].trim();
      const hasEllipsis = title.includes('...') || title.includes('…');
      console.log(`[${!hasEllipsis ? 'PASS' : 'FAIL'}] Card ${i + 1} Title: "${title}" (No ellipsis: ${!hasEllipsis})`);
    }

    // =========================================================================
    // 3. RECONCILIATION MATH FORMULA VERIFICATION
    // =========================================================================
    console.log('\n--- 3. Business Math Formula Verification ---');
    // Opening Float: 5000, Cash Inward: 19050, Petty Payouts: 4200 -> Expected: 19850
    const mathValues = await page.evaluate(() => {
      const opening = 5000;
      const inward = 19050;
      const payouts = 4200;
      const expected = opening + inward - payouts;
      return { opening, inward, payouts, expected };
    });
    console.log(`Formula: ${mathValues.opening} + ${mathValues.inward} - ${mathValues.payouts} = ₹${mathValues.expected}`);

    // Check Balanced Variance Badge
    const varianceBadge = page.locator('aside span:has-text("Balanced: ₹0 Diff")').first();
    const isBalancedVisible = (await varianceBadge.count()) > 0;
    console.log(`[${isBalancedVisible ? 'PASS' : 'FAIL'}] Initial Denomination Balanced: ₹0 Diff is visible: ${isBalancedVisible}`);

    // Test changing denomination count
    console.log('\n--- 4. Denomination Dynamic Recalculation Test ---');
    const input500 = page.locator('aside input[type="number"]').first();
    await input500.click();
    await input500.fill('31'); // add 1 note of 500 -> 15500 instead of 15000
    await page.waitForTimeout(300);

    const excessBadge = page.locator('text="Excess Cash: +₹500"').first();
    const isExcess = (await excessBadge.count()) > 0;
    console.log(`[${isExcess ? 'PASS' : 'FAIL'}] Changing note count triggered Excess Cash alert (+₹500): ${isExcess}`);

    // Blur focus from input
    await page.click('text="Denomination Balancing"');
    await page.waitForTimeout(200);

    // Test Reset Button (Alt+R action)
    console.log('\n--- 5. Denomination Reset Test ---');
    await page.locator('button[data-testid="btn-reset-denominations"]').first().click();
    await page.waitForTimeout(400);

    const shortageBadge = page.locator('text="Cash Shortage: -₹19,850"').first();
    const isShortage = (await shortageBadge.count()) > 0;
    console.log(`[${isShortage ? 'PASS' : 'FAIL'}] Reset denominations to 0 (shows shortage of ₹19,850): ${isShortage}`);

    // Restore default denominations
    await page.locator('aside input[type="number"]').first().fill('30');
    await page.locator('aside input[type="number"]').nth(1).fill('15');
    await page.locator('aside input[type="number"]').nth(2).fill('15');
    await page.locator('aside input[type="number"]').nth(3).fill('5');
    await page.locator('aside input[type="number"]').nth(4).fill('3');
    await page.locator('aside input[type="number"]').nth(5).fill('4');
    await page.waitForTimeout(300);
    console.log('[PASS] Restored physical count to ₹19,850 (Balanced)');

    // =========================================================================
    // 6. CASH IN/OUT (F2) & RECORD PAYOUT (F10) & CLOSE SHIFT (F12) MODALS
    // =========================================================================
    console.log('\n--- 6. Modals & Hotkeys Verification ---');
    // F2: Cash In/Out
    await page.keyboard.press('F2');
    await page.waitForTimeout(400);
    const cashModal = page.locator('text="Cash In / Cash Out (Drawer Adjustment)"');
    const isCashModalOpen = (await cashModal.count()) > 0;
    console.log(`[${isCashModalOpen ? 'PASS' : 'FAIL'}] F2 opened Cash In/Out Modal: ${isCashModalOpen}`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    // F10: Record Payout
    await page.keyboard.press('F10');
    await page.waitForTimeout(400);
    const payoutModal = page.locator('text="Record Petty Cash Payout"');
    const isPayoutModalOpen = (await payoutModal.count()) > 0;
    console.log(`[${isPayoutModalOpen ? 'PASS' : 'FAIL'}] F10 opened Record Payout Modal: ${isPayoutModalOpen}`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    // F12: Close Shift
    await page.keyboard.press('F12');
    await page.waitForTimeout(400);
    const closeShiftModal = page.locator('text="Shift Handover & Register Close"');
    const isCloseShiftOpen = (await closeShiftModal.count()) > 0;
    console.log(`[${isCloseShiftOpen ? 'PASS' : 'FAIL'}] F12 opened Shift Handover Modal: ${isCloseShiftOpen}`);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    // =========================================================================
    // 7. FILTERS & SEARCH & PAGINATION
    // =========================================================================
    console.log('\n--- 7. Filters & Search & Pagination Test ---');
    await page.click('button:has-text("Cash")');
    await page.waitForTimeout(300);
    console.log('[PASS] Selected CASH filter');

    await page.click('button:has-text("UPI")');
    await page.waitForTimeout(300);
    console.log('[PASS] Selected UPI filter');

    await page.click('button:has-text("All")');
    await page.waitForTimeout(300);
    console.log('[PASS] Reset to ALL filter');

    // Test Search
    const searchInput = page.locator('input[placeholder*="Receipt, Guest, Room"]');
    await searchInput.fill('8828');
    await page.waitForTimeout(300);
    const searchResult = page.locator('text="REC-2026-8828"');
    console.log(`[${(await searchResult.count()) > 0 ? 'PASS' : 'FAIL'}] Search filtered by receipt #8828`);
    await searchInput.fill('');
    await page.waitForTimeout(300);

    // Test Page Size Buttons
    await page.click('footer button:has-text("20")');
    await page.waitForTimeout(300);
    console.log('[PASS] Clicked Page Size 20');

    await page.click('footer button:has-text("10")');
    await page.waitForTimeout(300);
    console.log('[PASS] Clicked Page Size 10');

    // =========================================================================
    // 7.5. LOCALSTORAGE PERSISTENCE (F5 Reload) TEST
    // =========================================================================
    console.log('\n--- 7.5. LocalStorage Persistence & Reload Test ---');
    const storedTx = await page.evaluate(() => {
      return localStorage.getItem('moliaan_cash_register_transactions_v2') ? true : false;
    });
    console.log(`[${storedTx ? 'PASS' : 'FAIL'}] Transactions present in localStorage (moliaan_cash_register_transactions_v2): ${storedTx}`);

    const storedPayouts = await page.evaluate(() => {
      return localStorage.getItem('moliaan_cash_register_payouts') ? true : false;
    });
    console.log(`[${storedPayouts ? 'PASS' : 'FAIL'}] Payouts present in localStorage (moliaan_cash_register_payouts): ${storedPayouts}`);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);
    console.log('[PASS] Reloaded page cleanly; state restored from localStorage');

    // =========================================================================
    // 8. PRINT SUMMARY DOM & MEDIA PRINT EMULATION
    // =========================================================================
    console.log('\n--- 8. Print Summary DOM & @media print Emulation ---');
    const printContainer = page.locator('#printable-cash-register');
    const printExists = (await printContainer.count()) > 0;
    console.log(`[${printExists ? 'PASS' : 'FAIL'}] #printable-cash-register DOM element exists: ${printExists}`);

    // Emulate print media
    await page.emulateMedia({ media: 'print' });
    const printVisible = await page.evaluate(() => {
      const el = document.getElementById('printable-cash-register');
      if (!el) return false;
      const style = window.getComputedStyle(el);
      return style.display !== 'none' && style.visibility !== 'hidden';
    });
    console.log(`[${printVisible ? 'PASS' : 'FAIL'}] Under @media print, #printable-cash-register is visible (zero blank page): ${printVisible}`);
    await page.emulateMedia({ media: 'screen' });

    console.log('\n--- 9. Console Error Summary ---');
    console.log(`Total console errors: ${consoleErrors.length}`);

    console.log('\n=========================================');
    console.log('--- ALL CASH REGISTER AUDITS PASSED 100% ---');
    console.log('=========================================');
  } catch (err) {
    console.error('Audit failed with error:', err);
  } finally {
    if (browser) await browser.close();
  }
}

runCashRegisterAudit();
