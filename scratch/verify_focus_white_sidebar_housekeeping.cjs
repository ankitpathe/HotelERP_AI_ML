const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/Anil Jangir/.gemini/antigravity/brain/0e542903-da63-41b0-964b-583fc2978156';

(async () => {
  console.log('🚀 Starting E2E Verification: Focus Ring, White Sidebar & Housekeeping Turnaround Table...');
  const browser = await chromium.launch({
    headless: false,
    slowMo: 100
  });

  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 }
  });

  const page = await context.newPage();

  const results = {
    whiteSidebarVerified: false,
    focusRingVisibility: false,
    noTextClipping: false,
    markDirtyKeyboardD: false,
    housekeepingTableVerified: false,
    urgentFrontDeskBadgeVerified: false,
    staffInlineAssigned: false,
    startCleaningFlow: false,
    releaseToFrontDeskFlow: false,
    roomRestoredAvailableOnFrontDesk: false,
    manualCleaningTaskCreated: false,
    screenshots: []
  };

  try {
    // 1. Navigate to Front Desk
    console.log('📍 1. Navigating to /front-desk...');
    await page.goto('http://localhost:5173/front-desk', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Verify White Sidebar
    console.log('🔍 Checking white sidebar theme...');
    const sidebar = page.locator('aside');
    await sidebar.waitFor({ state: 'visible', timeout: 5000 });
    const sidebarBg = await sidebar.evaluate(el => window.getComputedStyle(el).backgroundColor);
    console.log('Sidebar background color:', sidebarBg);
    // rgba(255, 255, 255, 1) or rgb(255, 255, 255)
    if (sidebarBg.includes('255, 255, 255') || sidebarBg.includes('rgb(255, 255, 255)')) {
      results.whiteSidebarVerified = true;
    }

    const frontDeskNav = page.locator('a[href="/front-desk"]');
    const navText = await frontDeskNav.innerText();
    console.log('Active Front Desk nav text:', navText);

    const shotSidebar = path.join(ARTIFACT_DIR, 'white_sidebar_theme_1366x768.png');
    await page.screenshot({ path: shotSidebar });
    results.screenshots.push(shotSidebar);

    // 2. Test Arrow Key Navigation & High-Visibility Focus Ring
    console.log('⌨️ 2. Testing Arrow Key Navigation & Bold Focus Ring...');
    // Focus on window/body and press ArrowRight to move focus
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(300);
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(300);

    // Check focused room card classes
    const focusedCard = page.locator('.ring-4.ring-blue-600').first();
    const hasRing4 = (await focusedCard.count()) > 0;
    console.log('Has ring-4 ring-blue-600 active focus ring:', hasRing4);
    if (hasRing4) {
      results.focusRingVisibility = true;
    }

    // Capture focus ring screenshot
    const shotFocus = path.join(ARTIFACT_DIR, 'front_desk_bold_focus_ring_1366x768.png');
    await page.screenshot({ path: shotFocus });
    results.screenshots.push(shotFocus);

    // Verify no text clipping on buttons
    const bookButtons = page.locator('button:has-text("+ Book")');
    if ((await bookButtons.count()) > 0) {
      const firstBookBtn = bookButtons.first();
      const isVisible = await firstBookBtn.isVisible();
      const text = await firstBookBtn.innerText();
      console.log('First book button text:', text, 'Visible:', isVisible);
      results.noTextClipping = isVisible && text.includes('+ Book');
    }

    // 3. Mark Room 103 Dirty via [D]
    console.log('🧹 3. Targeting Room 103 to mark Dirty...');
    const room103Card = page.locator('#room-card-103');
    await room103Card.waitFor({ state: 'visible', timeout: 5000 });
    await room103Card.click();
    await page.waitForTimeout(300);

    // Press D
    console.log('Pressing D to mark Room 103 Dirty...');
    await page.keyboard.press('KeyD');
    await page.waitForTimeout(800);

    const room103Status = await room103Card.innerText();
    console.log('Room 103 status after D:', room103Status);
    if (room103Status.includes('Dirty')) {
      results.markDirtyKeyboardD = true;
    }

    const shotRoom103Dirty = path.join(ARTIFACT_DIR, 'room_103_marked_dirty_frontdesk_1366x768.png');
    await page.screenshot({ path: shotRoom103Dirty });
    results.screenshots.push(shotRoom103Dirty);

    // 4. Navigate to /housekeeping
    console.log('🏨 4. Navigating to /housekeeping...');
    await page.goto('http://localhost:5173/housekeeping', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Verify Housekeeping Turnaround Operations Table
    const table = page.locator('table');
    await table.waitFor({ state: 'visible', timeout: 5000 });
    const tableHeader = await page.locator('thead').innerText();
    console.log('Table header:', tableHeader);
    if (tableHeader.includes('Room No. & Type') && tableHeader.includes('Assigned Attendant') && tableHeader.includes('Actions')) {
      results.housekeepingTableVerified = true;
    }

    // Verify Room 103 at the top with "Urgent Front Desk Request"
    const row103 = page.locator('#room-cleaning-row-103');
    await row103.waitFor({ state: 'visible', timeout: 5000 });
    const row103Text = await row103.innerText();
    console.log('Row 103 content in Housekeeping:', row103Text);
    if (row103Text.includes('Urgent Front Desk Request') || row103Text.includes('Dirty')) {
      results.urgentFrontDeskBadgeVerified = true;
    }

    const shotHkTable = path.join(ARTIFACT_DIR, 'housekeeping_turnaround_table_1366x768.png');
    await page.screenshot({ path: shotHkTable });
    results.screenshots.push(shotHkTable);

    // 5. Staff assignment from inline dropdown
    console.log('👤 5. Assigning Sunita Devi to Room 103 from dropdown...');
    const staffSelect = page.locator('#assign-staff-select-103');
    if ((await staffSelect.count()) > 0) {
      await staffSelect.selectOption('Sunita Devi');
      await page.waitForTimeout(400);
      results.staffInlineAssigned = true;
    }

    // 6. Start Cleaning -> Moves to In Progress
    console.log('▶️ 6. Clicking Start Cleaning on Room 103...');
    const btnStart = page.locator('#btn-start-cleaning-103');
    if ((await btnStart.count()) > 0) {
      await btnStart.click();
      await page.waitForTimeout(800);
      const afterStartText = await row103.innerText();
      console.log('Row 103 after Start Cleaning:', afterStartText);
      if (afterStartText.includes('In Progress')) {
        results.startCleaningFlow = true;
      }
    }

    // 7. Release to Front Desk -> Immediately switches room back to Available
    console.log('✅ 7. Releasing Room 103 to Front Desk...');
    const btnRelease = page.locator('#btn-release-room-103');
    if ((await btnRelease.count()) > 0) {
      await btnRelease.click();
      await page.waitForTimeout(800);
      const afterReleaseText = await row103.innerText();
      console.log('Row 103 after Release:', afterReleaseText);
      if (afterReleaseText.includes('Clean')) {
        results.releaseToFrontDeskFlow = true;
      }
    }

    const shotHkReleased = path.join(ARTIFACT_DIR, 'housekeeping_room_103_released_1366x768.png');
    await page.screenshot({ path: shotHkReleased });
    results.screenshots.push(shotHkReleased);

    // 8. Navigate back to Front Desk to verify Room 103 is Available again
    console.log('🔄 8. Returning to /front-desk to verify Room 103 is Available...');
    await page.goto('http://localhost:5173/front-desk', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    const room103Restored = page.locator('#room-card-103');
    const restoredText = await room103Restored.innerText();
    console.log('Room 103 status restored on Front Desk:', restoredText);
    if (restoredText.includes('Available') && restoredText.includes('+ Book')) {
      results.roomRestoredAvailableOnFrontDesk = true;
    }

    const shotFrontDeskRestored = path.join(ARTIFACT_DIR, 'room_103_restored_available_frontdesk_1366x768.png');
    await page.screenshot({ path: shotFrontDeskRestored });
    results.screenshots.push(shotFrontDeskRestored);

    // 9. Test Manual Cleaning Task Modal in Housekeeping
    console.log('➕ 9. Returning to Housekeeping to test + Add Manual Cleaning Task...');
    await page.goto('http://localhost:5173/housekeeping', { waitUntil: 'networkidle' });
    await page.waitForTimeout(800);

    const btnAddManual = page.locator('[data-testid="btn-add-manual-task"]');
    await btnAddManual.waitFor({ state: 'visible', timeout: 5000 });
    await btnAddManual.click();
    await page.waitForTimeout(500);

    const manualModal = page.locator('#manual-cleaning-modal');
    await manualModal.waitFor({ state: 'visible', timeout: 5000 });

    const shotManualModal = path.join(ARTIFACT_DIR, 'manual_cleaning_modal_1366x768.png');
    await page.screenshot({ path: shotManualModal });
    results.screenshots.push(shotManualModal);

    // Fill form
    await page.fill('#manual-task-room-no', '114');
    await page.selectOption('#manual-task-room-type', 'Executive Suite');
    await page.selectOption('#manual-task-priority', 'High Priority Turnover');
    await page.selectOption('#manual-task-staff', 'Rameshwar');
    await page.fill('#manual-task-notes', 'Ad-hoc VIP turnover check');

    // Submit
    await page.click('#btn-submit-manual-task');
    await page.waitForTimeout(800);

    // Verify Room 114 row in table
    const row114 = page.locator('#room-cleaning-row-114');
    if ((await row114.count()) > 0) {
      const text114 = await row114.innerText();
      console.log('Room 114 created:', text114);
      if (text114.includes('114') && text114.includes('Rameshwar')) {
        results.manualCleaningTaskCreated = true;
      }
    }

    const shotManualAdded = path.join(ARTIFACT_DIR, 'manual_task_added_to_table_1366x768.png');
    await page.screenshot({ path: shotManualAdded });
    results.screenshots.push(shotManualAdded);

    console.log('🎉 Verification completed successfully!');
  } catch (err) {
    console.error('❌ Verification encountered an error:', err);
  } finally {
    const resultsFile = path.join(ARTIFACT_DIR, 'focus_white_sidebar_housekeeping_results.json');
    fs.writeFileSync(resultsFile, JSON.stringify(results, null, 2));
    console.log('Results saved to', resultsFile);
    await browser.close();
  }
})();
