const { chromium } = require('playwright-core');

const CHROME_PATH = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

(async () => {
  const browser = await chromium.launch({
    executablePath: CHROME_PATH,
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();

  const results = [];
  const addResult = (test, pass, detail) => {
    results.push({ test, pass, detail });
    console.log(`${pass ? '✅ PASS' : '❌ FAIL'}: ${test} - ${detail}`);
  };

  try {
    // 1. Dashboard Check
    console.log('\n--- 1. Testing Dashboard Timing Displays ---');
    await page.goto('http://localhost:5173/', { waitUntil: 'networkidle' });

    const dashboardArrivalText = await page.locator('text=Vikramaditya Roy').first().isVisible();
    addResult('Dashboard Vikramaditya Roy arrival row visible', dashboardArrivalText, 'Guest visible on dashboard');

    const timingArrivalMatch = await page.locator('text=18 Sep 2026, 12:30 PM').first().isVisible();
    addResult('Dashboard Arrival shows precise 12:30 PM timing', timingArrivalMatch, 'Found "18 Sep 2026, 12:30 PM"');

    const bookedCreatedMatch = await page.locator('text=Booked: 17 Sep 2026, 04:15 PM').first().isVisible();
    addResult('Dashboard Arrival shows booking creation timestamp', bookedCreatedMatch, 'Found "Booked: 17 Sep 2026, 04:15 PM"');

    // 2. Front Desk Check
    console.log('\n--- 2. Testing Front-Desk Timing & Drawers ---');
    await page.goto('http://localhost:5173/front-desk', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Open an available room instant check-in drawer to check time pickers
    const availableRoomCard = page.locator('[data-nav-id="room-101"]');
    const availableCount = await availableRoomCard.count();
    addResult('Available Room Card found on Front Desk', availableCount > 0, `Found room-101`);

    if (availableCount > 0) {
      await page.evaluate(() => document.querySelector('[data-nav-id="room-101"]').click());
      await page.waitForTimeout(600);

      const hasTimeInputs = await page.locator('input[type="time"]').count();
      addResult('Instant Check-In Drawer has time inputs', hasTimeInputs >= 2, `Found ${hasTimeInputs} time pickers`);

      const hasBookingTimestampBadge = await page.locator('text=System Booking Received Timestamp').isVisible();
      addResult('Instant Check-In Drawer has System Booking Timestamp badge', hasBookingTimestampBadge, 'Timestamp badge rendered');

      // Close drawer with Esc
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);
    }

    // Check Occupied room folio drawer
    const occupiedRoomCard = page.locator('[data-nav-id="room-102"]');
    const occupiedCount = await occupiedRoomCard.count();
    addResult('Occupied Room Card found on Front Desk', occupiedCount > 0, `Found room-102`);

    if (occupiedCount > 0) {
      await page.evaluate(() => document.querySelector('[data-nav-id="room-102"]').click());
      await page.waitForTimeout(600);

      const checkInScheduleVisible = await page.locator('text=Check-In Schedule').isVisible();
      addResult('Room Folio Drawer displays Check-In Schedule', checkInScheduleVisible, 'Check-In Schedule header visible');

      const checkOutScheduleVisible = await page.locator('text=Check-Out Schedule').isVisible();
      addResult('Room Folio Drawer displays Check-Out Schedule', checkOutScheduleVisible, 'Check-Out Schedule header visible');

      // Close folio drawer
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);
    }

    // 3. Reservations & Tape Chart Check
    console.log('\n--- 3. Testing Reservations & Tape Chart Module ---');
    await page.goto('http://localhost:5173/reservations', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Check Vikramaditya Roy in tape chart
    const tapeVikramText = page.locator('text=Vikramaditya Roy').first();
    const tapeVikramCount = await tapeVikramText.count();
    addResult('Tape Chart has Vikramaditya Roy booking element', tapeVikramCount > 0, `Found ${tapeVikramCount} instances in Tape Chart`);

    if (tapeVikramCount > 0) {
      const tapeTimePill = page.locator('text=12:30 PM').first();
      const tapeTimePillCount = await tapeTimePill.count();
      addResult('Tape Chart displays 12:30 PM timing badge', tapeTimePillCount > 0, 'Timing badge rendered inside timeline card');

      // Click to open reservation folio modal
      await page.evaluate(() => {
        const el = document.querySelector('[data-nav-id^="booking-BK-1059"]');
        if (el) el.click();
      });
      await page.waitForTimeout(600);

      const folioModalCheckInTime = await page.locator('text=🕒 12:30 PM').count();
      addResult('Reservation Folio Modal displays Check-in time', folioModalCheckInTime >= 1, `Found ${folioModalCheckInTime} check-in time indicators`);

      const folioModalCreatedAt = await page.locator('text=17 Sep 2026, 04:15 PM').count();
      addResult('Reservation Folio Modal displays Booking Created timestamp', folioModalCreatedAt >= 1, 'Booking Received / Created: 17 Sep 2026, 04:15 PM rendered');

      // Close modal
      await page.keyboard.press('Escape');
      await page.waitForTimeout(500);
    }

    // Switch to List View in Bookings
    const listViewBtn = page.locator('button').filter({ hasText: 'List View' }).first();
    if (await listViewBtn.count() > 0) {
      await listViewBtn.click();
      await page.waitForTimeout(600);

      const listVikram = page.locator('tr').filter({ hasText: 'Vikramaditya Roy' }).first();
      const listVikramVisible = await listVikram.isVisible();
      addResult('Bookings List View displays Vikramaditya Roy', listVikramVisible, 'Vikramaditya Roy row visible in List View');

      const listVikramTiming = await listVikram.locator('text=(12:30 PM)').isVisible();
      addResult('Bookings List View displays (12:30 PM) in Stay Dates', listVikramTiming, 'Precise check-in time rendered in list');

      const listVikramBooked = await listVikram.locator('text=Booked: 17 Sep 2026, 04:15 PM').isVisible();
      addResult('Bookings List View displays booking timestamp', listVikramBooked, 'Booking timestamp rendered in list');
    }

  } catch (err) {
    console.error('Test execution error:', err);
    addResult('Script execution', false, err.message);
  } finally {
    await browser.close();
    const totalPassed = results.filter(r => r.pass).length;
    console.log(`\n========================================`);
    console.log(`SUMMARY: ${totalPassed}/${results.length} PASSED`);
    console.log(`========================================\n`);
    process.exit(totalPassed === results.length ? 0 : 1);
  }
})();
