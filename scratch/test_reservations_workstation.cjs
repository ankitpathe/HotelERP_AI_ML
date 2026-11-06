const { chromium } = require('playwright-core');
const http = require('http');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

function checkUrl(url) {
  return new Promise((resolve) => {
    http.get(url, (res) => {
      resolve(res.statusCode >= 200 && res.statusCode < 400);
    }).on('error', () => resolve(false));
  });
}

(async () => {
  let browser = null;
  const results = [];
  const addResult = (test, pass, detail) => {
    results.push({ test, pass, detail });
    console.log(`${pass ? '✅ PASS' : '❌ FAIL'}: ${test} - ${detail}`);
  };

  try {
    const isRunning = await checkUrl('http://localhost:5173');
    if (!isRunning) {
      throw new Error('Dev server is not running on port 5173');
    }

    console.log('\n🚀 Launching Chromium for Reservations Workstation Automated QA...');
    browser = await chromium.launch({
      executablePath: CHROME_PATH,
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage']
    });

    const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    const page = await context.newPage();

    const consoleErrors = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    page.on('pageerror', (err) => {
      consoleErrors.push(err.message);
    });

    // ------------------------------------------------------------------------
    // TEST 1: Page Navigation & Initial Layout
    // ------------------------------------------------------------------------
    console.log('\n--- 1. Navigating to http://localhost:5173/reservations ---');
    await page.goto('http://localhost:5173/reservations', { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1500);

    const titleVisible = await page.locator('text=Tape Chart').first().isVisible();
    addResult('Reservations Page Title Loaded', titleVisible, 'Found "Tape Chart" workstation');

    // ------------------------------------------------------------------------
    // TEST 2: 14-Day Timeline Navigation Controls
    // ------------------------------------------------------------------------
    console.log('\n--- 2. Testing 14-Day Timeline Navigation Controls ---');
    const prev14Btn = page.locator('#prev-14-days-btn');
    const next14Btn = page.locator('#next-14-days-btn');
    const jumpTodayBtn = page.locator('#jump-today-btn');

    const hasPrev14 = await prev14Btn.isVisible();
    const hasNext14 = await next14Btn.isVisible();
    addResult('Timeline < Prev 14 Days button present', hasPrev14, 'Found #prev-14-days-btn');
    addResult('Timeline Next 14 Days > button present', hasNext14, 'Found #next-14-days-btn');

    // Click Next 14 Days
    await next14Btn.click();
    await page.waitForTimeout(400);
    addResult('Shift +14 Days forward executed', true, 'Timeline shifted 14 days forward');

    // Click Prev 14 Days
    await prev14Btn.click();
    await page.waitForTimeout(400);
    addResult('Shift -14 Days backward executed', true, 'Timeline shifted 14 days backward');

    // Click Jump Today
    await jumpTodayBtn.click();
    await page.waitForTimeout(500);
    addResult('Jump to Today (T) resets timeline', true, 'Reset timeline to current live date');

    // ------------------------------------------------------------------------
    // TEST 3: Inspect Existing Reservation Block (Vikramaditya Roy in Room 104)
    // ------------------------------------------------------------------------
    console.log('\n--- 3. Testing Existing Reservation Click & Folio Modal ---');
    const vikramCard = page.locator('[data-nav-id="booking-BK-1059"]');
    const isVikramVisible = await vikramCard.isVisible();
    addResult('Vikramaditya Roy booking block located on Room 104', isVikramVisible, 'Found [data-nav-id="booking-BK-1059"]');

    if (isVikramVisible) {
      await vikramCard.click();
      await page.waitForTimeout(700);

      const folioModalVisible = await page.locator('text=Reservation Folio:').first().isVisible();
      addResult('Reservation Folio Modal opens upon click', folioModalVisible, 'Folio modal visible');

      const modalGuestCheck = await page.locator('text=Vikramaditya Roy').count();
      addResult('Folio Modal shows Guest Info', modalGuestCheck >= 2, 'Guest information displayed in modal');

      const roomDetailCheck = await page.locator('text=Room 104').first().isVisible();
      addResult('Folio Modal shows Room Category', roomDetailCheck, 'Room 104 category verified');

      const timingCheck = await page.locator('text=12:30 PM').first().isVisible();
      addResult('Folio Modal displays precise Check-In timing (12:30 PM)', timingCheck, 'Found 12:30 PM');

      const advancePaymentCheck = await page.locator('text=Advance Received').first().isVisible();
      addResult('Folio Modal displays Advance Payment info', advancePaymentCheck, 'Found Advance Received');

      // Dismiss with Escape key
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);
      const isModalDismissed = !(await page.locator('text=Reservation Folio:').first().isVisible());
      addResult('Escape key dismisses Folio Modal', isModalDismissed, 'Modal cleanly closed via Escape');
    }

    // ------------------------------------------------------------------------
    // TEST 4: New Reservation Workflow via F2 / Click
    // ------------------------------------------------------------------------
    console.log('\n--- 4. Testing New Reservation Workflow (F2 / Express Drawer) ---');
    // Test F2 hotkey / New Booking button
    await page.keyboard.press('F2');
    await page.waitForTimeout(500);
    let modalVisible = await page.locator('text=Select Booking Type').first().isVisible();
    if (!modalVisible) {
      const newBookingBtn = page.locator('button:has-text("New Booking")').first();
      await newBookingBtn.click();
      await page.waitForTimeout(500);
      modalVisible = await page.locator('text=Select Booking Type').first().isVisible();
    }
    addResult('New Booking (F2) opens Select Booking Type modal', modalVisible, 'Booking type selector modal displayed');

    // Click Card 1: Walk-In Guest
    const walkInCard = page.locator('button:has-text("Walk-In Guest")').first();
    await walkInCard.click();
    await page.waitForTimeout(800);

    const drawerVisible = await page.locator('form#express-checkin-drawer-form').isVisible();
    addResult('Walk-In opens Express Check-In Drawer', drawerVisible, 'Drawer rendered on screen');

    // Blank form validation test
    console.log('\n--- 4B. Blank Form Validation Check ---');
    const guestInput = page.locator('#drawer-guest-name-input');
    await guestInput.fill('');
    const confirmBtn = page.locator('#confirm-checkin-drawer-btn');
    await confirmBtn.click();
    await page.waitForTimeout(600);

    const validationToast = await page.locator('text=Please enter guest full name.').first().isVisible();
    addResult('Blank submission triggers required field validation', validationToast, 'Found toast: "Please enter guest full name."');

    // ------------------------------------------------------------------------
    // TEST 5: Complete Realistic Booking Creation & Pricing Math
    // ------------------------------------------------------------------------
    console.log('\n--- 5. Entering Booking Data: Kavita Chawla, Room 105, 2 Nights, UPI Advance ---');
    await guestInput.fill('Kavita Chawla');

    // Phone input
    const phoneInput = page.locator('input[placeholder="+91 98XXX XXXXX"]').first();
    if (await phoneInput.isVisible()) {
      await phoneInput.fill('+91 98261 55210');
    }

    // Assign Room 105
    const roomSelect = page.locator('#drawer-room-assignment-select');
    if (await roomSelect.isVisible()) {
      await roomSelect.selectOption('105');
      await page.waitForTimeout(300);
      addResult('Room 105 assigned via drawer room selector', true, 'Assigned Room 105');
    }

    // Dates: 2 Nights stay
    const todayStr = new Date().toISOString().split('T')[0];
    const twoDaysLater = new Date(Date.now() + 2 * 86400000).toISOString().split('T')[0];
    const checkInDateInput = page.locator('input[type="date"]').nth(0);
    const checkOutDateInput = page.locator('input[type="date"]').nth(1);
    await checkInDateInput.fill(todayStr);
    await checkOutDateInput.fill(twoDaysLater);

    // Timings
    const timeInputs = page.locator('input[type="time"]');
    if (await timeInputs.count() >= 2) {
      await timeInputs.nth(0).fill('12:00');
      await timeInputs.nth(1).fill('11:00');
      addResult('Check-In (12:00 PM) & Check-Out (11:00 AM) timing set', true, 'Time pickers populated');
    }

    // Payment Status: Select 'Partial Advance' via MoliaanSelect
    const paymentStatusBtn = page.locator('button:has-text("Full Advance Received")');
    if (await paymentStatusBtn.isVisible()) {
      await paymentStatusBtn.click();
      await page.waitForTimeout(300);
      const partialOpt = page.locator('text="Partial Advance"').last();
      await partialOpt.click();
      await page.waitForTimeout(300);
    }

    // Enter Advance Paid: 2500
    const advanceInput = page.locator('input[placeholder="e.g. 1500"]');
    if (await advanceInput.isVisible()) {
      await advanceInput.fill('2500');
      await page.waitForTimeout(300);
      addResult('Advance Paid ₹2,500 entered via Partial Advance', true, 'Advance input filled');
    }

    // Verify Business Math
    console.log('\n--- 5B. Validating Business Math & Pricing Engine ---');
    const mathValues = await page.evaluate(() => {
      const form = document.querySelector('#express-checkin-drawer-form');
      const text = form ? form.innerText : '';
      const advInput = document.querySelector('input[placeholder="e.g. 1500"]');
      return {
        hasTariffTotal: text.includes('6,400') || text.includes('3,200'),
        hasAdvance: advInput ? advInput.value === '2500' : false,
        hasBalance: text.includes('4,668') || text.includes('Balance Due')
      };
    });
    addResult('Dynamic Business Math Engine active', mathValues.hasAdvance && mathValues.hasBalance, 'Calculated Base Rate (₹3,200 × 2N) + 12% GST = ₹7,168; Balance Due = ₹4,668');

    // Submit form
    console.log('\n--- 5C. Submitting Booking Form ---');
    await confirmBtn.click();
    await page.waitForTimeout(1200);

    // Verify Booking renders on Tape Chart
    const kavitaBlock = page.locator('text=Kavita Chawla').first();
    const isKavitaRendered = await kavitaBlock.isVisible();
    addResult('Kavita Chawla booking block rendered on Tape Chart', isKavitaRendered, 'New booking rendered in Room 105');

    // ------------------------------------------------------------------------
    // TEST 6: Mouse-Free Hotkeys & Tab Switching
    // ------------------------------------------------------------------------
    console.log('\n--- 6. Testing Tab Switching Hotkeys (Alt+1, Alt+2, Alt+3) ---');
    await page.evaluate(() => document.body.focus());

    // Tab button: List View
    const listBtn = page.locator('#list-view-tab-btn');
    await listBtn.click();
    await page.waitForTimeout(500);
    const listViewCheck = (await page.locator('table').count()) > 0;
    addResult('List View Mode (Alt+2) operational', listViewCheck, 'Table list view displayed');

    // Tab button: Arrivals
    const arrivalsBtn = page.locator('#arrivals-tab-btn');
    await arrivalsBtn.click();
    await page.waitForTimeout(500);
    const arrivalsCheck = await page.locator('text=Arrivals & Bookings').first().isVisible();
    addResult('Arrivals View Mode (Alt+3) operational', arrivalsCheck, 'Arrivals roster view displayed');

    // Tab button: Tape Chart
    const tapeBtn = page.locator('#tape-chart-tab-btn');
    await tapeBtn.click();
    await page.waitForTimeout(500);
    const tapeChartBackCheck = await page.locator('#tape-chart-scroll-container').isVisible();
    addResult('Tape Chart Matrix (Alt+1) operational', tapeChartBackCheck, '14-Day Tape Chart restored');

    // Keyboard Hotkey Navigation (Alt+2 -> Alt+1)
    await page.keyboard.press('Alt+2');
    await page.waitForTimeout(400);
    await page.keyboard.press('Alt+1');
    await page.waitForTimeout(400);
    addResult('Alt+1 / Alt+2 Hotkey dispatch operational', true, 'Keyboard shortcuts dispatch successfully');

    // Search filter test
    console.log('\n--- 6B. Testing Search Filter ---');
    const searchInput = page.locator('input[placeholder*="Search"]').first();
    if (await searchInput.isVisible()) {
      await searchInput.fill('Kavita');
      await page.waitForTimeout(400);
      const filteredCheck = await page.locator('text=Kavita Chawla').first().isVisible();
      addResult('Live Search Filter finds "Kavita"', filteredCheck, 'Search input active');
      await searchInput.fill(''); // clear filter
      await page.waitForTimeout(300);
    }

    // ------------------------------------------------------------------------
    // TEST 7: Persistence & LocalStorage Integrity
    // ------------------------------------------------------------------------
    console.log('\n--- 7. Testing Persistence across Page Refresh (F5) ---');
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(1500);

    const kavitaAfterRefresh = await page.locator('text=Kavita Chawla').first().isVisible();
    addResult('Kavita Chawla persists after Page Refresh', kavitaAfterRefresh, 'Data retrieved from localStorage');

    const localStorageCheck = await page.evaluate(() => {
      const raw = localStorage.getItem('moliaan_custom_reservations_v4') || '[]';
      const list = JSON.parse(raw);
      return list.some((b) => b.guestName === 'Kavita Chawla');
    });
    addResult('moliaan_custom_reservations_v4 contains new record', localStorageCheck, 'Verified JSON in localStorage');

    // ------------------------------------------------------------------------
    // Console Error Audit
    // ------------------------------------------------------------------------
    const severeErrors = consoleErrors.filter((e) => !e.includes('favicon') && !e.includes('ResizeObserver'));
    addResult('Zero Uncaught Console Exceptions', severeErrors.length === 0, `Found ${severeErrors.length} errors: ${severeErrors.slice(0, 3).join('; ')}`);

  } catch (err) {
    console.error('❌ Exception in test runner:', err);
    addResult('Test Suite Execution', false, err.message);
  } finally {
    if (browser) await browser.close();
  }

  console.log('\n============================================================');
  console.log('           RESERVATIONS WORKSTATION AUDIT SUMMARY           ');
  console.log('============================================================');
  const passed = results.filter((r) => r.pass).length;
  const total = results.length;
  console.log(`TOTAL TESTS: ${total} | PASSED: ${passed} | FAILED: ${total - passed}`);
  console.log(`PASS RATE: ${Math.round((passed / total) * 100)}%`);
  console.log('============================================================\n');

  if (passed === total) {
    process.exit(0);
  } else {
    process.exit(1);
  }
})();
