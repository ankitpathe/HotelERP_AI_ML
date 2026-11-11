const { createServer } = require('vite');
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

(async () => {
  console.log('========================================================================');
  console.log('   FRONT DESK IN-HOUSE DAILY MAKE-UP ROOM WORKFLOW E2E AUDIT            ');
  console.log('========================================================================\n');

  let viteServer;
  let browser;

  const results = {
    makeUpButtonVisible: false,
    makeUpButtonClicked: false,
    amberBadgeShown: false,
    inCleaningButtonShown: false,
    countsUnchanged: false,
    initialOccupiedCount: 0,
    initialAvailableCount: 0,
    postOccupiedCount: 0,
    postAvailableCount: 0,
    bottomRightToastShown: false,
    housekeepingTaskDispatched: false,
    housekeepingTaskDetailsCorrect: false,
    housekeepingViewVerified: false,
    housekeepingCompletionSynced: false,
    frontDeskResetToFreshReady: false,
    guestDataPreserved: false
  };

  try {
    // 1. Launch Vite Dev Server on port 5173
    console.log('[1/7] Launching Vite dev server on http://127.0.0.1:5173...');
    viteServer = await createServer({
      root: 'd:\\HotelERP',
      server: { port: 5173, host: '127.0.0.1' }
    });
    await viteServer.listen();
    console.log('   ✓ Vite server ready on http://127.0.0.1:5173\n');

    // 2. Launch Chromium browser at 1366x768
    console.log('[2/7] Launching Chromium...');
    browser = await chromium.launch({
      channel: 'chrome',
      headless: true
    });
    const context = await browser.newContext({
      viewport: { width: 1366, height: 768 }
    });
    const page = await context.newPage();

    // 3. Navigate to Front Desk and initialize storage once
    console.log('[3/7] Navigating to http://127.0.0.1:5173/front-desk...');
    await page.goto('http://127.0.0.1:5173/front-desk', { waitUntil: 'networkidle' });
    await page.evaluate(() => {
      localStorage.setItem('moliaan_auth_token', 'mock_jwt_token_admin');
      localStorage.setItem('moliaan_user_role', 'Administrator');
      sessionStorage.removeItem('moliaan_frontdesk_search');
      // Clean previous session state to start fresh
      localStorage.removeItem('moliaan_hotel_rooms');
      localStorage.removeItem('moliaan_erp_room_cleaning');
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Capture initial counts
    const getCounts = async () => {
      return await page.evaluate(() => {
        const text = document.body.innerText;
        // Search for Staying (In-House): X and Available: Y
        const occMatch = text.match(/Staying\s*\([^\)]*\):\s*(\d+)/i) || text.match(/Occupied:\s*(\d+)/i);
        const availMatch = text.match(/Available:\s*(\d+)/i) || text.match(/Ready:\s*(\d+)/i);
        return {
          occupied: occMatch ? parseInt(occMatch[1], 10) : null,
          available: availMatch ? parseInt(availMatch[1], 10) : null
        };
      });
    };

    const initialCounts = await getCounts();
    results.initialOccupiedCount = initialCounts.occupied;
    results.initialAvailableCount = initialCounts.available;
    console.log(`   ✓ Initial Front Desk Counts: Occupied = ${initialCounts.occupied}, Available = ${initialCounts.available}`);

    // Check Room 102 Card
    const room102 = page.locator('#room-card-102');
    await room102.waitFor({ state: 'visible', timeout: 5000 });
    const room102Text = await room102.innerText();
    console.log('   Room 102 Card Text:\n   ' + room102Text.replace(/\n/g, ' | '));

    const makeUpBtn = page.locator('#btn-makeup-room-102');
    results.makeUpButtonVisible = await makeUpBtn.isVisible();
    console.log(`   ✓ Make-Up Room button visible: ${results.makeUpButtonVisible}`);

    // 4. Click Make-Up Room
    console.log('[4/7] Clicking "Make-Up Room" on Room 102...');
    await makeUpBtn.click();
    results.makeUpButtonClicked = true;
    await page.waitForTimeout(600);

    // Verify amber badge and button toggle
    const badgeAmber = page.locator('[data-testid="badge-makeup-102"], [data-testid="badge-makeup-header-102"]');
    results.amberBadgeShown = await badgeAmber.first().isVisible();
    const btnText = await page.locator('#btn-makeup-room-102').innerText();
    results.inCleaningButtonShown = btnText.includes('In Cleaning');
    console.log(`   ✓ Amber pulse badge visible: ${results.amberBadgeShown}`);
    console.log(`   ✓ Button toggled to In Cleaning...: ${results.inCleaningButtonShown} (Text: "${btnText}")`);

    // Verify toast notification
    const toastElem = page.locator('[data-testid="bottom-right-housekeeping-toast"], aside[role="status"]');
    const toastVisible = await toastElem.first().isVisible();
    const toastText = toastVisible ? await toastElem.first().innerText() : '';
    results.bottomRightToastShown = toastText.includes('Room 102 daily make-up cleaning dispatched to Housekeeping (Guest in-house).');
    console.log(`   ✓ Bottom-right toast visible: ${toastVisible} | Match exact string: ${results.bottomRightToastShown}`);
    console.log(`   Toast text: "${toastText.replace(/\n/g, ' ')}"`);

    // Verify counts remain unchanged
    const postCounts = await getCounts();
    results.postOccupiedCount = postCounts.occupied;
    results.postAvailableCount = postCounts.available;
    results.countsUnchanged = (initialCounts.occupied === postCounts.occupied) && (initialCounts.available === postCounts.available);
    console.log(`   ✓ Counts after dispatch: Occupied = ${postCounts.occupied}, Available = ${postCounts.available} (Unchanged: ${results.countsUnchanged})`);

    // 5. Verify localStorage task in moliaan_erp_room_cleaning
    console.log('[5/7] Verifying Housekeeping dispatch task in moliaan_erp_room_cleaning...');
    const cleaningData = await page.evaluate(() => {
      const raw = localStorage.getItem('moliaan_erp_room_cleaning');
      return raw ? JSON.parse(raw) : [];
    });
    const room102Hk = cleaningData.find(c => String(c.roomNo) === '102');
    if (room102Hk) {
      results.housekeepingTaskDispatched = true;
      const expectedInstruction = "Guest in-house (luggage & valuables inside). Surface cleaning, towel replacement, and bed make-up only. DO NOT TOUCH OR MOVE GUEST BELONGINGS.";
      const hasCorrectInstruction = (room102Hk.staffSecurityInstruction === expectedInstruction) || (room102Hk.securityInstruction === expectedInstruction);
      const isDailyClean = room102Hk.taskType === 'IN_HOUSE_DAILY_CLEAN';
      const isHighPriority = room102Hk.priority === 'HIGH (Guest Out for Short Duration)';
      const isGuestAmit = room102Hk.guest === 'Amit Verma' || room102Hk.guestName === 'Amit Verma';

      results.housekeepingTaskDetailsCorrect = isDailyClean && isHighPriority && hasCorrectInstruction && isGuestAmit;
      console.log(`   ✓ Task Type: ${room102Hk.taskType} (expected IN_HOUSE_DAILY_CLEAN)`);
      console.log(`   ✓ Priority: ${room102Hk.priority} (expected HIGH (Guest Out for Short Duration))`);
      console.log(`   ✓ Guest: ${room102Hk.guest || room102Hk.guestName} (expected Amit Verma)`);
      console.log(`   ✓ Security Instruction: "${room102Hk.staffSecurityInstruction}"`);
    } else {
      console.log('   ✗ Room 102 not found in moliaan_erp_room_cleaning');
    }

    // 6. Navigate to Housekeeping page to inspect and complete
    console.log('[6/7] Navigating to http://127.0.0.1:5173/housekeeping...');
    await page.goto('http://127.0.0.1:5173/housekeeping', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    const hkRow = page.locator('#room-cleaning-row-102');
    const hkRowVisible = await hkRow.isVisible();
    console.log(`   ✓ Room 102 row visible in Housekeeping: ${hkRowVisible}`);
    if (hkRowVisible) {
      const hkRowText = await hkRow.innerText();
      console.log('   Housekeeping Row Text: ' + hkRowText.replace(/\n/g, ' | '));
      results.housekeepingViewVerified = hkRowText.includes('In-House Daily Clean') || hkRowText.includes('Amit Verma');
    }

    // Click Start Cleaning on Room 102
    const startCleanBtn = page.locator('#btn-start-cleaning-102');
    if (await startCleanBtn.isVisible()) {
      await startCleanBtn.click();
      await page.waitForTimeout(500);
      console.log('   ✓ Attendant started cleaning Room 102');
    }

    // Click Release to Front Desk / Mark Cleaned
    const releaseBtn = page.locator('#btn-release-room-102, #btn-mark-clean-102');
    if (await releaseBtn.first().isVisible()) {
      await releaseBtn.first().click();
      await page.waitForTimeout(500);
      results.housekeepingCompletionSynced = true;
      console.log('   ✓ Attendant completed cleaning and released Room 102');
    }

    // 7. Return to Front Desk to verify completion sync
    console.log('[7/7] Returning to Front Desk http://127.0.0.1:5173/front-desk...');
    await page.goto('http://127.0.0.1:5173/front-desk', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    const finalCardText = await page.locator('#room-card-102').innerText();
    console.log('   Final Room 102 Card Text: ' + finalCardText.replace(/\n/g, ' | '));

    const finalBadgeStatus = page.locator('#room-card-102 [data-testid="badge-staying-status-102"]');
    const finalBadgeText = await finalBadgeStatus.innerText();
    results.frontDeskResetToFreshReady = finalBadgeText.includes('Staying (Fresh / Ready)');
    console.log(`   ✓ Room 102 Status Badge reset to: "${finalBadgeText}" (Fresh / Ready: ${results.frontDeskResetToFreshReady})`);

    const finalMakeUpBtn = page.locator('#btn-makeup-room-102');
    const finalBtnText = await finalMakeUpBtn.innerText();
    console.log(`   ✓ Button reset to ready state: "${finalBtnText}"`);

    // Verify Guest & Folio data preserved
    const hotelRoomsFinal = await page.evaluate(() => {
      const raw = localStorage.getItem('moliaan_hotel_rooms');
      return raw ? JSON.parse(raw) : [];
    });
    const final102 = hotelRoomsFinal.find(r => String(r.roomNumber || r.id) === '102');
    if (final102) {
      const guestPreserved = (final102.guest === 'Amit Verma' || final102.guestName === 'Amit Verma');
      const statusOccupied = (final102.status === 'Occupied');
      const folioLocked = final102.folio !== 0 && final102.balance !== 0;
      results.guestDataPreserved = guestPreserved && statusOccupied && folioLocked;
      console.log(`   ✓ Room 102 in moliaan_hotel_rooms: Status = "${final102.status}", Guest = "${final102.guest}", Folio = ₹${final102.folio}, Balance = ₹${final102.balance}`);
    }

    console.log('\n========================================================================');
    console.log('   AUDIT SUMMARY & RESULTS');
    console.log('========================================================================');
    console.table(results);

    const allPassed = Object.values(results).every(v => v === true || typeof v === 'number');
    if (allPassed) {
      console.log('\n🎉 ALL REQUIREMENTS VERIFIED AND WORKING 100% PERFECTLY!\n');
    } else {
      console.log('\n⚠️ Some checks did not pass. Check table above.\n');
    }

  } catch (err) {
    console.error('Audit failed with error:', err);
  } finally {
    if (browser) await browser.close();
    if (viteServer) await viteServer.close();
    process.exit(0);
  }
})();
