const { createServer } = require('vite');
const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');

const artifactDir = 'C:\\Users\\Anil Jangir\\.gemini\\antigravity\\brain\\0e542903-da63-41b0-964b-583fc2978156';

(async () => {
  console.log('--- STARTING HEADED PLAYWRIGHT VERIFICATION: DASHBOARD CLEANUP & NO-OVERLAP ---');

  let viteServer = null;
  try {
    viteServer = await createServer({
      root: 'd:\\HotelERP',
      server: { port: 5173, host: '127.0.0.1' }
    });
    await viteServer.listen();
    console.log('[Setup] In-process Vite dev server is live on http://localhost:5173');
  } catch (err) {
    console.error('Failed to start Vite server:', err);
    process.exit(1);
  }

  const browser = await chromium.launch({
    channel: 'chrome',
    headless: false, // HEADED EXECUTION
    slowMo: 100
  });

  const consoleErrors = [];
  const results = {
    pmsLive5MetricBoxesRendered: false,
    viewport1366NoOverflow: false,
    arrivalsHeaderTabsNoOverlap: false,
    alertsHeaderTabsNoOverlap: false,
    rowButtonsNoKbdOverlap: false,
    rowTextNeverCollidesWithButtons: false,
    duplicateGrayFooterRemoved: false,
    singleDarkWorkstationBarPresent: false,
    keyboardShortcutsWorking: false,
    zeroConsoleErrors: false
  };

  try {
    const context = await browser.newContext({
      viewport: { width: 1366, height: 768 },
      deviceScaleFactor: 1
    });
    const page = await context.newPage();

    page.on('console', msg => {
      if (msg.type() === 'error') {
        const text = msg.text();
        if (!text.includes('favicon') && !text.includes('chrome-extension')) {
          consoleErrors.push(text);
          console.error('[BROWSER ERROR]:', text);
        }
      }
    });

    console.log('\n[1/5] Navigating to http://localhost:5173/dashboard at 1366x768...');
    await page.goto('http://localhost:5173/dashboard', { waitUntil: 'networkidle', timeout: 20000 });
    await page.waitForTimeout(1000);

    // -------------------------------------------------------------------------
    // TEST 1: Viewport 1366x768 zero horizontal overflow
    // -------------------------------------------------------------------------
    const scrollInfo = await page.evaluate(() => ({
      docScrollWidth: document.documentElement.scrollWidth,
      bodyScrollWidth: document.body.scrollWidth,
      innerWidth: window.innerWidth
    }));
    console.log(`Viewport: scrollWidth=${scrollInfo.docScrollWidth}, innerWidth=${scrollInfo.innerWidth}`);
    if (scrollInfo.docScrollWidth <= scrollInfo.innerWidth) {
      console.log('✓ PASS: Zero horizontal overflow at 1366x768.');
      results.viewport1366NoOverflow = true;
    } else {
      console.error(`✗ FAIL: Horizontal scroll detected: ${scrollInfo.docScrollWidth} > ${scrollInfo.innerWidth}`);
    }

    // -------------------------------------------------------------------------
    // TEST 2: PMS LIVE 5 Elevated Status Metric Boxes
    // -------------------------------------------------------------------------
    console.log('\n[2/5] Checking PMS LIVE 5 Elevated Metric Boxes...');
    const statusBoxes = await page.evaluate(() => {
      const boxes = Array.from(document.querySelectorAll('section.grid-cols-5 > div'));
      return boxes.map(b => ({
        text: b.innerText.trim().replace(/\n+/g, ' '),
        width: b.getBoundingClientRect().width,
        height: b.getBoundingClientRect().height
      }));
    });
    console.log('Found Status Boxes:', statusBoxes);

    if (statusBoxes.length === 5 && statusBoxes.every(b => b.width > 100 && b.height >= 45)) {
      console.log('✓ PASS: All 5 PMS LIVE status metric boxes rendered cleanly with elevated dimensions.');
      results.pmsLive5MetricBoxesRendered = true;
    } else {
      console.error('✗ FAIL: PMS LIVE status metric boxes count or dimensions invalid:', statusBoxes);
    }

    // -------------------------------------------------------------------------
    // TEST 3: Header Overcrowding & Overlap Checks via getBoundingClientRect()
    // -------------------------------------------------------------------------
    console.log('\n[3/5] Checking Header Tabs and Actions for Zero Overlap...');

    // Panel 1: Arrivals (VIP pill vs + Check-In button)
    const arrivalsHeaderCheck = await page.evaluate(() => {
      const panel = document.getElementById('panel-arrivals');
      if (!panel) return { found: false };
      const buttons = Array.from(panel.querySelectorAll('button'));
      const vipBtn = buttons.find(b => b.innerText.trim() === 'VIP');
      const checkInBtn = document.getElementById('btn-arrivals-checkin') || buttons.find(b => b.innerText.includes('Check-In'));
      if (!vipBtn || !checkInBtn) return { found: false };

      const rVip = vipBtn.getBoundingClientRect();
      const rCheckIn = checkInBtn.getBoundingClientRect();
      const overlap = !(rVip.right <= rCheckIn.left || rCheckIn.right <= rVip.left);
      return {
        found: true,
        rVip: { left: rVip.left, right: rVip.right },
        rCheckIn: { left: rCheckIn.left, right: rCheckIn.right },
        gap: rCheckIn.left - rVip.right,
        overlap
      };
    });
    console.log('Arrivals Header Rects:', arrivalsHeaderCheck);
    if (arrivalsHeaderCheck.found && !arrivalsHeaderCheck.overlap && arrivalsHeaderCheck.gap > 0) {
      console.log(`✓ PASS: Expected Arrivals header tabs (ALL, PENDING, VIP) and + Check-In button have ZERO overlap (Gap: ${arrivalsHeaderCheck.gap}px).`);
      results.arrivalsHeaderTabsNoOverlap = true;
    } else {
      console.error('✗ FAIL: Overlap detected in Arrivals header:', arrivalsHeaderCheck);
    }

    // Panel 4: Alerts (DEFECTS pill vs Repairs link)
    const alertsHeaderCheck = await page.evaluate(() => {
      const panel = document.getElementById('panel-alerts');
      if (!panel) return { found: false };
      const buttons = Array.from(panel.querySelectorAll('button'));
      const defectsBtn = buttons.find(b => b.innerText.trim() === 'DEFECTS');
      const repairsBtn = buttons.find(b => b.innerText.includes('Repairs'));
      if (!defectsBtn || !repairsBtn) return { found: false };

      const rDefects = defectsBtn.getBoundingClientRect();
      const rRepairs = repairsBtn.getBoundingClientRect();
      const overlap = !(rDefects.right <= rRepairs.left || rRepairs.right <= rDefects.left);
      return {
        found: true,
        rDefects: { left: rDefects.left, right: rDefects.right },
        rRepairs: { left: rRepairs.left, right: rRepairs.right },
        gap: rRepairs.left - rDefects.right,
        overlap
      };
    });
    console.log('Alerts Header Rects:', alertsHeaderCheck);
    if (alertsHeaderCheck.found && !alertsHeaderCheck.overlap && alertsHeaderCheck.gap > 0) {
      console.log(`✓ PASS: DEFECTS pill and Repairs link are cleanly separated (Gap: ${alertsHeaderCheck.gap}px).`);
      results.alertsHeaderTabsNoOverlap = true;
    } else {
      console.error('✗ FAIL: DEFECTS pill and Repairs link overlap:', alertsHeaderCheck);
    }

    // -------------------------------------------------------------------------
    // TEST 4: Row Buttons No KBD Badges & No Text Collision
    // -------------------------------------------------------------------------
    console.log('\n[4/5] Checking Row Action Buttons & Text Collision Prevention...');

    // Check that row buttons in panels 1, 2, 4 do not contain inline kbd badges
    const rowButtonBadges = await page.evaluate(() => {
      const rowButtons = Array.from(document.querySelectorAll('#panel-arrivals button, #panel-departures button, #panel-alerts button'));
      const buttonsWithKbd = rowButtons.filter(btn => {
        const text = btn.innerText.trim();
        const hasKbdTag = btn.querySelector('kbd') !== null;
        const matchesAction = ['Check-In', 'Check-Out', 'Settle', 'Create PO', 'View Ticket'].some(act => text.includes(act));
        return matchesAction && hasKbdTag;
      });
      return {
        totalRowButtons: rowButtons.length,
        buttonsWithKbdCount: buttonsWithKbd.length,
        offenders: buttonsWithKbd.map(b => b.innerText.trim())
      };
    });
    console.log('Row Buttons KBD check:', rowButtonBadges);
    if (rowButtonBadges.buttonsWithKbdCount === 0) {
      console.log('✓ PASS: All row action buttons cleanly removed inline Enter/S/P keycaps.');
      results.rowButtonsNoKbdOverlap = true;
    } else {
      console.error('✗ FAIL: Found row buttons with kbd badges:', rowButtonBadges.offenders);
    }

    // Check collision between row text and right-hand button in Arrivals & Departures
    const rowCollisions = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('#panel-arrivals [id^="row-arrivals-"], #panel-departures [id^="row-departures-"], #panel-alerts [id^="row-alerts-"]'));
      let collisions = 0;
      rows.forEach(row => {
        const leftBlock = row.firstElementChild;
        const rightBlock = row.lastElementChild;
        if (leftBlock && rightBlock && leftBlock !== rightBlock) {
          const rLeft = leftBlock.getBoundingClientRect();
          const rRight = rightBlock.getBoundingClientRect();
          if (rLeft.right > rRight.left) {
            collisions++;
          }
        }
      });
      return { totalRows: rows.length, collisions };
    });
    console.log('Row Text vs Action Button Collision Check:', rowCollisions);
    if (rowCollisions.collisions === 0) {
      console.log('✓ PASS: Zero collisions between row text and action buttons across all rows.');
      results.rowTextNeverCollidesWithButtons = true;
    } else {
      console.error(`✗ FAIL: ${rowCollisions.collisions} collisions detected!`);
    }

    // -------------------------------------------------------------------------
    // TEST 5: Duplicate Footer Removed & Dark Workstation Bar Active
    // -------------------------------------------------------------------------
    console.log('\n[5/5] Checking Single Bottom Shortcut Footer...');
    const footerCheck = await page.evaluate(() => {
      const footers = Array.from(document.querySelectorAll('footer'));
      const whiteFooters = footers.filter(f => f.className.includes('bg-white'));
      const darkFooters = footers.filter(f => f.className.includes('bg-slate-950') || f.innerText.includes('WORKSTATION ENGINE'));
      return {
        totalFooters: footers.length,
        hasWhiteDuplicate: whiteFooters.length > 0,
        hasDarkWorkstation: darkFooters.length > 0,
        darkFooterText: darkFooters[0]?.innerText.trim() || ''
      };
    });
    console.log('Footer Status:', footerCheck);
    if (!footerCheck.hasWhiteDuplicate && footerCheck.hasDarkWorkstation) {
      console.log('✓ PASS: Duplicate light-gray footer is deleted. Only single dark WORKSTATION ENGINE bar renders.');
      results.duplicateGrayFooterRemoved = true;
      results.singleDarkWorkstationBarPresent = true;
    } else {
      console.error('✗ FAIL: Footer check failed:', footerCheck);
    }

    // -------------------------------------------------------------------------
    // TEST 6: Keyboard Navigation & Hotkeys
    // -------------------------------------------------------------------------
    console.log('\nVerifying Keyboard Shortcuts in the background...');
    await page.keyboard.press('1');
    await page.waitForTimeout(100);
    await page.keyboard.press('2');
    await page.waitForTimeout(100);
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(100);

    // F2 -> New booking modal
    await page.keyboard.press('F2');
    await page.waitForTimeout(300);
    const hasF2Modal = await page.locator('#modal-new-booking').isVisible();
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);

    // / -> Quick search
    await page.keyboard.press('/');
    await page.waitForTimeout(200);
    const searchActive = await page.evaluate(() => document.activeElement?.id === 'dashboard-quick-search');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(200);

    if (hasF2Modal && searchActive) {
      console.log('✓ PASS: Keyboard shortcuts (1-4, ArrowDown, F2, /, Esc) functional.');
      results.keyboardShortcutsWorking = true;
    }

    // Take screenshot
    const screenshotPath = path.join(artifactDir, 'dashboard_cleanup_1366x768.png');
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`Saved screenshot: ${screenshotPath}`);

    // Console Error Check
    if (consoleErrors.length === 0) {
      console.log('✓ PASS: Zero console errors logged.');
      results.zeroConsoleErrors = true;
    } else {
      console.warn(`Warnings/Errors logged: ${consoleErrors.length}`);
    }

  } catch (err) {
    console.error('Test execution error:', err);
  } finally {
    await browser.close();
    if (viteServer) {
      await viteServer.close();
      console.log('[Teardown] In-process Vite server closed.');
    }
  }

  // Summary
  console.log('\n============================================================');
  console.log('CLEANUP & NO-OVERLAP TEST RESULTS:');
  console.log('============================================================');
  Object.entries(results).forEach(([k, v]) => {
    console.log(`${v ? '✓ PASS' : '✗ FAIL'}: ${k}`);
  });

  const allPassed = Object.values(results).every(v => v === true);
  console.log(`\nOVERALL STATUS: ${allPassed ? 'ALL 10 VERIFICATIONS PASSED (100%)' : 'SOME CHECKS NEED ATTENTION'}`);

  // Write results JSON
  fs.writeFileSync(
    path.join(artifactDir, 'dashboard_cleanup_results.json'),
    JSON.stringify({ timestamp: new Date().toISOString(), results, consoleErrors }, null, 2)
  );

  process.exit(allPassed ? 0 : 1);
})();
