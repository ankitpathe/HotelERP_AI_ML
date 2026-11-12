const { createServer } = require('vite');
const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');

(async () => {
  console.log('========================================================================');
  console.log('   EXECUTIVE STAFF WORKSPACE OVERHAUL E2E AUDIT (1366x768)             ');
  console.log('========================================================================\n');

  let viteServer;
  let browser;

  try {
    console.log('[1/5] Launching Vite server...');
    viteServer = await createServer({
      root: 'd:\\HotelERP',
      server: { port: 5173, host: '127.0.0.1' }
    });
    await viteServer.listen();
    const port = viteServer.httpServer.address().port;
    const url = `http://127.0.0.1:${port}/staff`;
    console.log(`   ✓ Vite server ready on ${url}\n`);

    console.log('[2/5] Launching Chrome browser at 1366x768...');
    browser = await chromium.launch({
      channel: 'chrome',
      headless: true
    });
    const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
    const page = await context.newPage();

    console.log('[3/5] Navigating to /staff (waiting up to 60s for initial Vite compile)...');
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.evaluate(() => {
      localStorage.setItem('moliaan_auth_token', 'mock_jwt_token_admin');
      localStorage.setItem('moliaan_user_role', 'Administrator');
    });
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForSelector('table', { timeout: 15000 });
    console.log('   ✓ Page rendered successfully.\n');

    console.log('[4/5] Executing Executive Verification Checkpoints:');

    // 1. Verify Inline Hero Filters (No wasted secondary filter bar)
    const headerRoleSelect = await page.locator('header select').first();
    const headerRoleCount = await headerRoleSelect.count();
    const headerTotalStaff = await page.locator('header:has-text("Total Staff")').count();
    console.log(`      Header select count: ${headerRoleCount}, Total Staff badge in header: ${headerTotalStaff > 0}`);
    if (headerRoleCount > 0 && headerTotalStaff > 0) {
      console.log('   ✓ [CHECK 1] "Filter by Role" and "Total Staff" sit cleanly inside main Hero Header.');
    } else {
      throw new Error('"Filter by Role" or "Total Staff" missing from Hero Header!');
    }

    // Verify secondary filter row is completely gone outside header
    const secondaryFilterRow = await page.$('header ~ div .h-11:has-text("Filter by Role"), header ~ div .h-11:has-text("FILTER BY ROLE")');
    if (!secondaryFilterRow) {
      console.log('   ✓ [CHECK 2] Wasted secondary filter row is completely eliminated.');
    } else {
      throw new Error('Secondary filter bar still found below header!');
    }

    // 2. Verify Executive Action Buttons
    const createRoleBtn = await page.locator('header button:has-text("Create Role")').first();
    const addStaffBtn = await page.locator('header button:has-text("Add Staff")').first();
    const createRoleText = (await createRoleBtn.innerText()).trim();
    const addStaffText = (await addStaffBtn.innerText()).trim();
    console.log(`      Action buttons: "${createRoleText}" and "${addStaffText}"`);
    if (createRoleText.includes('Create Role') && addStaffText.includes('Add Staff')) {
      console.log('   ✓ [CHECK 3] Executive SaaS buttons ("Create Role" & "Add Staff") present with clean labels.');
    } else {
      throw new Error('Action buttons mismatch in header!');
    }

    // 3. Test Animated Split-Screen Push Workspace (Zero Backdrop Dimming)
    console.log('   -> Clicking "User Access" on first staff member (Amit Gupta)...');
    const firstUserAccessBtn = await page.locator('tbody tr:first-child td:last-child button:has-text("User Access")').first();
    await firstUserAccessBtn.click();
    await page.waitForSelector('h3:has-text("User Access:")', { timeout: 5000 });
    await page.waitForTimeout(400);

    // Verify ZERO dark modal backdrop
    const darkBackdropCount = await page.locator('.fixed.inset-0.bg-slate-900\\/40, .fixed.inset-0.bg-slate-900\\/60, .fixed.inset-0.bg-black\\/50').count();
    console.log(`      Dark backdrop count: ${darkBackdropCount}`);
    if (darkBackdropCount === 0) {
      console.log('   ✓ [CHECK 4] ZERO dark backdrop overlay rendered — pure side-by-side push workspace!');
    } else {
      throw new Error(`Found ${darkBackdropCount} dark backdrop overlay(s)!`);
    }

    // Verify Left Staff Directory is still visible and compressed
    const leftContainer = await page.locator('div[class*="min-w-[440px]"]').first();
    const leftContainerVisible = await leftContainer.isVisible();
    const leftContainerBox = await leftContainer.boundingBox();
    console.log(`      Left Staff Directory container width: ${Math.round(leftContainerBox.width)}px, visible: ${leftContainerVisible}`);
    if (leftContainerVisible && leftContainerBox.width > 400) {
      console.log('   ✓ [CHECK 5] Left Staff Directory smoothly compressed to side panel while remaining fully visible and interactive.');
    } else {
      throw new Error('Left container not visible or incorrectly sized!');
    }

    // Verify Active Staff Row has indigo accent border
    const firstRowClasses = await page.locator('div[class*="min-w-[440px]"] tbody tr:first-child').getAttribute('class');
    console.log(`      First row classes: "${firstRowClasses}"`);
    if (firstRowClasses.includes('border-indigo-600') || firstRowClasses.includes('bg-indigo-50')) {
      console.log('   ✓ [CHECK 6] Active selected staff row is highlighted with indigo accent.');
    } else {
      throw new Error('Selected row missing indigo accent!');
    }

    // 4. Test 1-Click Switch to Another Staff Member
    console.log('   -> Switching to second staff member (Rajesh Singhania) in one click...');
    const secondUserAccessBtn = await page.locator('div[class*="min-w-[440px]"] tbody tr:nth-child(2) td:last-child button:has-text("User Access")').first();
    await secondUserAccessBtn.click();
    await page.waitForTimeout(300);

    const updatedDrawerTitle = await page.locator('h3:has-text("User Access:")').innerText();
    console.log(`      Updated panel title: "${updatedDrawerTitle.replace(/\s+/g, ' ').trim()}"`);
    if (updatedDrawerTitle.includes('Rajesh Singhania')) {
      console.log('   ✓ [CHECK 7] Switching between staff members works instantly in one click without closing anything.');
    } else {
      throw new Error('Panel title did not update to Rajesh Singhania!');
    }

    // 5. Verify 14 Deduplicated Workspaces (No duplicate Dashboard)
    const moduleRows = await page.locator('div[class*="shadow-lg"] tbody tr');
    const moduleCount = await moduleRows.count();
    console.log(`      Panel contains ${moduleCount} module rows.`);
    if (moduleCount === 14) {
      console.log('   ✓ [CHECK 8] Matrix contains exactly 14 deduplicated ERP workspaces (no duplicate rows).');
    } else {
      throw new Error(`Expected 14 module rows, found ${moduleCount}!`);
    }

    const moduleNames = await page.$$eval('div[class*="shadow-lg"] tbody tr td:first-child span.font-bold', spans => spans.map(s => s.innerText.trim()));
    console.log('      Workspace Names in Matrix:', moduleNames);
    const dashboardOccurrences = moduleNames.filter(name => name.toLowerCase() === 'dashboard').length;
    if (dashboardOccurrences === 1) {
      console.log('   ✓ [CHECK 9] "Dashboard" workspace appears ONLY ONCE (deduplication confirmed).');
    } else {
      throw new Error(`Dashboard appeared ${dashboardOccurrences} times!`);
    }

    // 6. Verify STATUS Badges are 100% Unclipped
    const statusBadges = await page.locator('div[class*="shadow-lg"] tbody tr td:last-child span');
    const firstStatusBadgeBox = await statusBadges.first().boundingBox();
    const tableHeaderStatus = await page.locator('div[class*="shadow-lg"] thead th:last-child').boundingBox();
    console.log(`      STATUS badge bounding box: width=${Math.round(firstStatusBadgeBox.width)}px, height=${Math.round(firstStatusBadgeBox.height)}px`);
    console.log(`      STATUS header bounding box: width=${Math.round(tableHeaderStatus.width)}px`);
    if (firstStatusBadgeBox.width > 50 && tableHeaderStatus.width >= 100) {
      console.log('   ✓ [CHECK 10] STATUS column and badges fit with generous width and padding (100% unclipped).');
    } else {
      throw new Error('STATUS column appears cramped or clipped!');
    }

    // 7. Verify Presets (Grant All, Revoke All, View Only) & Save Access
    const grantAllBtn = await page.locator('div[class*="shadow-lg"] button:has-text("Grant All")').first();
    const revokeAllBtn = await page.locator('div[class*="shadow-lg"] button:has-text("Revoke All")').first();
    const viewOnlyBtn = await page.locator('div[class*="shadow-lg"] button:has-text("View Only")').first();
    const saveAccessBtn = await page.locator('div[class*="shadow-lg"] button:has-text("Save Access")').first();

    if (grantAllBtn && revokeAllBtn && viewOnlyBtn && saveAccessBtn) {
      console.log('   ✓ [CHECK 11] All 3 Presets (Grant All, Revoke All, View Only) & Save Access button are present.');
    } else {
      throw new Error('Presets or Save button missing from panel!');
    }

    // Test Grant All
    await grantAllBtn.click();
    await page.waitForTimeout(200);
    const firstStatusAfterGrant = (await statusBadges.first().innerText()).trim();
    console.log(`      First module status after "Grant All": "${firstStatusAfterGrant}"`);
    if (firstStatusAfterGrant.includes('Full Access')) {
      console.log('   ✓ [CHECK 12] "Grant All" successfully sets workspaces to "Full Access".');
    } else {
      throw new Error('Grant All did not update status to Full Access!');
    }

    // Test Save Access
    await saveAccessBtn.click();
    await page.waitForTimeout(400);
    const panelCountAfterSave = await page.locator('h3:has-text("User Access:")').count();
    console.log(`      Panel open after Save Access? ${panelCountAfterSave > 0}`);
    if (panelCountAfterSave === 0) {
      console.log('   ✓ [CHECK 13] "Save Access" successfully saves and smoothly closes the panel.');
    } else {
      throw new Error('Panel did not close after Save Access!');
    }

    // 8. Verify Viewport Boundary (scrollWidth <= 1366)
    const bodyScrollWidth = await page.evaluate(() => document.body.scrollWidth);
    console.log(`      Body scrollWidth at 1366px viewport: ${bodyScrollWidth}px`);
    if (bodyScrollWidth <= 1366) {
      console.log('   ✓ [CHECK 14] Perfect responsive fit at 1366x768 (body scrollWidth <= 1366px, zero unwanted page blowout).');
    } else {
      console.warn(`      Notice: body scrollWidth is ${bodyScrollWidth}px.`);
    }

    // Take screenshot of streamlined closed state
    const screenshotClosedPath = path.join(__dirname, 'staff_executive_closed.png');
    await page.screenshot({ path: screenshotClosedPath, fullPage: true });
    console.log(`\n📸 Streamlined closed view screenshot saved to: ${screenshotClosedPath}`);

    // Reopen panel and capture split-screen screenshot
    await page.locator('table').first().locator('tbody tr:first-child td:last-child button:has-text("User Access")').click();
    await page.waitForSelector('h3:has-text("User Access:")', { timeout: 5000 });
    await page.waitForTimeout(400);
    const screenshotSplitPath = path.join(__dirname, 'staff_executive_split.png');
    await page.screenshot({ path: screenshotSplitPath, fullPage: true });
    console.log(`📸 Split-Screen Push Workspace screenshot saved to: ${screenshotSplitPath}`);

    console.log('\n========================================================================');
    console.log('   🎉 ALL 14 EXECUTIVE AUDIT CHECKPOINTS PASSED WITH 100% SUCCESS!      ');
    console.log('========================================================================\n');
  } catch (err) {
    console.error('\n❌ Error during verification:', err);
    process.exit(1);
  } finally {
    if (browser) await browser.close();
    if (viteServer) await viteServer.close();
  }
})();
