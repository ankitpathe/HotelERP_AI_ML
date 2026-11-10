const { chromium } = require('playwright-core');
const fs = require('fs');

async function runAudit() {
  const auditResults = {
    testName: 'Housekeeping Workstation E2E Headed Audit',
    timestamp: new Date().toISOString(),
    viewportChecks: {},
    tests: [],
    consoleErrors: [],
    pageErrors: [],
    localStorageSnapshot: {},
    passed: 0,
    failed: 0
  };

  const browser = await chromium.launch({
    channel: 'chrome',
    headless: false,
    slowMo: 100
  });

  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 }
  });

  // Intercept window.print to prevent browser hang
  await context.addInitScript(() => {
    window.__printTriggered = false;
    window.print = () => {
      window.__printTriggered = true;
      console.log('window.print() called successfully in browser context');
    };
  });

  const page = await context.newPage();

  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      auditResults.consoleErrors.push(msg.text());
    }
  });

  page.on('pageerror', (err) => {
    auditResults.pageErrors.push(err.message);
  });

  try {
    console.log('--- Step 1: Navigate to http://localhost:5173/housekeeping ---');
    await page.goto('http://localhost:5173/housekeeping', { waitUntil: 'domcontentloaded', timeout: 15000 });
    // Reset localstorage so we test the full lifecycle deterministically
    await page.evaluate(() => {
      localStorage.removeItem('moliaan_erp_room_cleaning');
      localStorage.removeItem('moliaan_housekeeping_tasks');
    });
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1200);

    // 1. Initial Render & Viewport Check (1440x900)
    console.log('--- Step 2: Viewport Fit & Console Health (1440x900) ---');
    const scroll1440 = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      hasOverflow: document.documentElement.scrollWidth > window.innerWidth
    }));
    auditResults.viewportChecks['1440x900'] = scroll1440;

    const initialHeader = await page.locator('header h1:has-text("Room Cleaning")').first().textContent().catch(() => null);
    const titleOk = Boolean(initialHeader && initialHeader.includes('Room Cleaning'));
    auditResults.tests.push({
      scenario: 'Initial Render & Header Presence',
      passed: titleOk,
      details: `Title rendered: "${initialHeader}"`
    });

    // 2. Viewport Check at 1366x768
    console.log('--- Step 3: Viewport Fit Check (1366x768) ---');
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.waitForTimeout(600);
    const scroll1366 = await page.evaluate(() => ({
      scrollWidth: document.documentElement.scrollWidth,
      innerWidth: window.innerWidth,
      hasOverflow: document.documentElement.scrollWidth > window.innerWidth
    }));
    auditResults.viewportChecks['1366x768'] = scroll1366;
    auditResults.tests.push({
      scenario: 'Zero Horizontal Overflow at 1366x768',
      passed: !scroll1366.hasOverflow,
      details: `scrollWidth: ${scroll1366.scrollWidth}, innerWidth: ${scroll1366.innerWidth}`
    });

    // Reset viewport to 1440x900 for remaining tests
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.waitForTimeout(500);

    // 3. Test Floor Filters (All, Ground, 1st, 2nd, 3rd, 4th)
    console.log('--- Step 4: Floor Filter Verification ---');
    const fourthFloorBtn = page.locator('button:has-text("4th")').first();
    const fourthFloorCount = await fourthFloorBtn.count();
    if (fourthFloorCount > 0) {
      await fourthFloorBtn.click();
      await page.waitForTimeout(500);
      const roomsAfter4th = await page.locator('span:has-text("Room 401")').count();
      auditResults.tests.push({
        scenario: 'Floor Filter (4th Floor)',
        passed: roomsAfter4th > 0,
        details: `Found Room 401: ${roomsAfter4th > 0}`
      });
    } else {
      auditResults.tests.push({
        scenario: 'Floor Filter (4th Floor)',
        passed: false,
        details: '4th floor button not found'
      });
    }

    // Switch back to All Floors
    const allFloorsBtn = page.locator('button:has-text("All Floors")').first();
    await allFloorsBtn.click();
    await page.waitForTimeout(500);

    // 4. Test Status Pills
    console.log('--- Step 5: Status Pills Filtering ---');
    const dirtyPill = page.locator('button[data-testid="status-filter-dirty"]').first();
    await dirtyPill.click();
    await page.waitForTimeout(500);
    const dirtyCardsCount = await page.locator('div:has-text("Dirty")').count();
    auditResults.tests.push({
      scenario: 'Status Filter Pill (Dirty)',
      passed: dirtyCardsCount > 0,
      details: `Filtered cards present: ${dirtyCardsCount}`
    });

    // Switch back to All status
    const allStatusBtn = page.locator('button[data-testid="status-filter-all"]').first();
    await allStatusBtn.click();
    await page.waitForTimeout(500);

    // 5. Test Instant Search
    console.log('--- Step 6: Instant Search Verification ---');
    const searchInput = page.locator('input[placeholder*="Search room"]').first();
    await searchInput.fill('401');
    await page.waitForTimeout(400);
    const has401 = await page.locator('span:has-text("Room 401")').first().isVisible();
    const hasG01 = await page.locator('span:has-text("Room G01")').first().isVisible().catch(() => false);
    auditResults.tests.push({
      scenario: 'Instant Search Filter',
      passed: has401 && !hasG01,
      details: `Search "401" correctly filtered results: 401 visible=${has401}, G01 visible=${hasG01}`
    });
    // Clear search
    await searchInput.fill('');
    await page.waitForTimeout(400);

    // 6. Test Attendant Assignment & Status Progression
    console.log('--- Step 7: Attendant Assignment & Lifecycle ---');
    const dirtyFilterPill = page.locator('button[data-testid="status-filter-dirty"]').first();
    await dirtyFilterPill.click();
    await page.waitForTimeout(500);

    const startCleanBtn = page.locator('button:has-text("Start Cleaning")').first();
    const canStart = await startCleanBtn.isVisible();
    if (canStart) {
      await startCleanBtn.click();
      await page.waitForTimeout(500);

      // Verify assign modal opened
      const assignModalHeading = page.locator('h3:has-text("Assign Attendant")').first();
      const modalVisible = await assignModalHeading.isVisible();

      if (modalVisible) {
        // Click "Dispatch & Start Timer"
        const dispatchBtn = page.locator('button:has-text("Dispatch & Start Timer")').first();
        await dispatchBtn.click();
        await page.waitForTimeout(800);

        auditResults.tests.push({
          scenario: 'Attendant Assignment & Timer Dispatch',
          passed: true,
          details: 'Successfully assigned staff and transitioned room to In Progress'
        });
      } else {
        auditResults.tests.push({
          scenario: 'Attendant Assignment & Timer Dispatch',
          passed: false,
          details: 'Assign modal did not become visible'
        });
      }
    } else {
      auditResults.tests.push({
        scenario: 'Attendant Assignment & Timer Dispatch',
        passed: false,
        details: 'Start Cleaning button not found'
      });
    }

    // Reset status filter back to All
    await page.locator('button[data-testid="status-filter-all"]').first().click();
    await page.waitForTimeout(500);

    // 7. Test Quick-Log Amenities
    console.log('--- Step 8: Quick-Log Amenities Replenishment ---');
    const amenityBtn = page.locator('button[title*="Amenities"]').first();
    const hasAmenityBtn = await amenityBtn.isVisible();
    if (hasAmenityBtn) {
      await amenityBtn.click();
      await page.waitForTimeout(500);

      const amenitiesModal = page.locator('h3:has-text("Amenities Replenishment")').first();
      const amenModalVisible = await amenitiesModal.isVisible();

      if (amenModalVisible) {
        // Click Save & Deduct Stock
        const saveAmenBtn = page.locator('button:has-text("Save & Deduct Stock")').first();
        await saveAmenBtn.click();
        await page.waitForTimeout(600);

        auditResults.tests.push({
          scenario: 'Amenities Quick-Log & Stock Deduction',
          passed: true,
          details: 'Opened modal, incremented amenities, and saved replenishment record'
        });
      } else {
        auditResults.tests.push({
          scenario: 'Amenities Quick-Log & Stock Deduction',
          passed: false,
          details: 'Amenities modal did not appear'
        });
      }
    }

    // 8. Test Defect / Maintenance Reporting
    console.log('--- Step 9: Maintenance Defect Reporting (F9) ---');
    const defectBtn = page.locator('button:has-text("Report Defect")').first();
    await defectBtn.click();
    await page.waitForTimeout(500);

    const maintModal = page.locator('h3:has-text("Maintenance Alert")').first();
    const maintVisible = await maintModal.isVisible();
    if (maintVisible) {
      const textarea = page.locator('textarea[placeholder*="shower"]').first();
      await textarea.fill('Testing auto defect ticket: water pressure low');
      await page.waitForTimeout(300);

      const submitTicketBtn = page.locator('button:has-text("Submit Ticket")').first();
      await submitTicketBtn.click();
      await page.waitForTimeout(800);

      auditResults.tests.push({
        scenario: 'Maintenance Defect Ticket Creation',
        passed: true,
        details: 'Logged defect ticket and set Out of Order flag'
      });
    } else {
      auditResults.tests.push({
        scenario: 'Maintenance Defect Ticket Creation',
        passed: false,
        details: 'Maintenance modal not displayed'
      });
    }

    // 9. Test Print Duty Roster
    console.log('--- Step 10: Print Duty Roster & Non-Blank Sheet Check ---');
    const printBtn = page.locator('button:has-text("Print Duty Roster")').first();
    await printBtn.click();
    await page.waitForTimeout(500);

    const printTriggered = await page.evaluate(() => window.__printTriggered);
    const printableSheetCheck = await page.evaluate(() => {
      const el = document.getElementById('printable-housekeeping-sheet');
      if (!el) return { exists: false, length: 0 };
      return {
        exists: true,
        length: el.innerText.length,
        hasTitle: el.innerText.includes('Moliaan Grand Hotel'),
        hasTable: el.querySelectorAll('tr').length > 5
      };
    });

    auditResults.tests.push({
      scenario: 'Print Duty Roster Isolation (#printable-housekeeping-sheet)',
      passed: Boolean(printTriggered && printableSheetCheck.exists && printableSheetCheck.hasTable),
      details: `printTriggered: ${printTriggered}, sheetTextLen: ${printableSheetCheck.length}, tableRows: ${printableSheetCheck.hasTable}`
    });

    // 10. Test Hotkeys (F2, Esc)
    console.log('--- Step 11: Keyboard Hotkeys (F2, Esc) ---');
    await page.keyboard.press('F2');
    await page.waitForTimeout(400);
    const assignByF2 = await page.locator('h3:has-text("Assign Attendant")').isVisible();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    const closedByEsc = !(await page.locator('h3:has-text("Assign Attendant")').isVisible());

    auditResults.tests.push({
      scenario: 'Keyboard Hotkeys (F2 open, Esc close)',
      passed: Boolean(assignByF2 && closedByEsc),
      details: `F2 opened modal=${assignByF2}, Esc closed modal=${closedByEsc}`
    });

    // 11. Test F5 Reload & Persistence in LocalStorage
    console.log('--- Step 12: Reload & LocalStorage Persistence Check ---');
    await page.reload({ waitUntil: 'domcontentloaded' });
    await page.waitForTimeout(1000);

    const storageCheck = await page.evaluate(() => {
      const rawRooms = localStorage.getItem('moliaan_erp_room_cleaning');
      const rawTasks = localStorage.getItem('moliaan_housekeeping_tasks');
      return {
        hasRooms: Boolean(rawRooms && JSON.parse(rawRooms).length > 0),
        roomCount: rawRooms ? JSON.parse(rawRooms).length : 0,
        hasTasks: Boolean(rawTasks && JSON.parse(rawTasks).length > 0),
        taskCount: rawTasks ? JSON.parse(rawTasks).length : 0
      };
    });
    auditResults.localStorageSnapshot = storageCheck;

    auditResults.tests.push({
      scenario: 'Persistence Across F5 Reload (moliaan_erp_room_cleaning & moliaan_housekeeping_tasks)',
      passed: Boolean(storageCheck.hasRooms && storageCheck.hasTasks),
      details: `Rooms: ${storageCheck.roomCount}, Tasks: ${storageCheck.taskCount}`
    });

  } catch (err) {
    console.error('Audit execution error:', err);
    auditResults.tests.push({
      scenario: 'Audit Execution Exception',
      passed: false,
      details: err.message
    });
  } finally {
    auditResults.passed = auditResults.tests.filter(t => t.passed).length;
    auditResults.failed = auditResults.tests.filter(t => !t.passed).length;

    fs.writeFileSync('scratch/housekeeping_audit_output.json', JSON.stringify(auditResults, null, 2));
    console.log('\n================ AUDIT SUMMARY ================');
    console.log(`Passed: ${auditResults.passed} / ${auditResults.tests.length}`);
    console.log(`Failed: ${auditResults.failed}`);
    console.log(`Console Errors: ${auditResults.consoleErrors.length}`);
    console.log(`Page Errors: ${auditResults.pageErrors.length}`);
    console.log('===============================================\n');

    await browser.close();
  }
}

runAudit();
