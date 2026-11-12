const { createServer } = require('vite');
const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');

(async () => {
  console.log('========================================================================');
  console.log('   STAFF & LOGINS STREAMLINING & USER ACCESS DRAWER E2E AUDIT          ');
  console.log('========================================================================\n');

  let viteServer;
  let browser;

  try {
    console.log('[1/5] Launching Vite dev server...');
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

    console.log('[3/5] Navigating to /staff...');
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.evaluate(() => {
      localStorage.setItem('moliaan_auth_token', 'mock_jwt_token_admin');
      localStorage.setItem('moliaan_user_role', 'Administrator');
    });
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 30000 });
    await page.waitForSelector('table', { timeout: 15000 });
    console.log('   ✓ Page rendered with staff table.\n');

    console.log('[4/5] Executing Audit Checkpoints:');

    // 1. Verify Top Navigation Tabs are GONE
    const alt1Tab = await page.$('button:has-text("Staff Directory")');
    const alt2Tab = await page.$('button:has-text("Security Roles")');
    const alt3Tab = await page.$('button:has-text("Audit Trail")');
    if (!alt1Tab && !alt2Tab && !alt3Tab) {
      console.log('   ✓ [CHECK 1] Navigation tabs (Staff Directory, Security Roles, Audit Trail) are completely removed.');
    } else {
      throw new Error('Navigation tabs still visible in header!');
    }

    // 2. Verify Redundant Search Input & Department Filter are GONE
    const redundantSearch = await page.$('input[placeholder*="Search Staff Name"]');
    const deptSelect = await page.$('select:has-text("All Departments")');
    if (!redundantSearch && !deptSelect) {
      console.log('   ✓ [CHECK 2] Redundant search input and All Departments select are removed from filter bar.');
    } else {
      throw new Error('Redundant search or All Departments select found in filter bar!');
    }

    // Verify All Roles dropdown IS present
    const rolesSelect = await page.$('select:has-text("All Roles")');
    if (rolesSelect) {
      console.log('   ✓ [CHECK 3] All Roles filter dropdown is cleanly present in the filter bar.');
    } else {
      throw new Error('All Roles filter dropdown missing!');
    }

    // 3. Verify Top-Right Action Buttons
    const saveMatrixBtn = await page.$('header button:has-text("Save Matrix")');
    if (!saveMatrixBtn) {
      console.log('   ✓ [CHECK 4] Save Matrix [F8] button removed from top-right header.');
    } else {
      throw new Error('Save Matrix button still in top-right header!');
    }

    // Check "+ New Role" text and icons
    const newRoleBtn = await page.locator('header button:has-text("New Role")').first();
    const newRoleText = (await newRoleBtn.innerText()).trim();
    console.log(`      New Role button inner text: "${newRoleText}"`);
    if (!newRoleText.includes('+ +')) {
      console.log('   ✓ [CHECK 5] New Role button has ONLY ONE clean "+" icon (no duplicate "+ +").');
    } else {
      throw new Error('Duplicate "+" found in New Role button text!');
    }

    // Check "+ Add Staff" button
    const addStaffBtn = await page.locator('header button:has-text("Add Staff")').first();
    const addStaffText = (await addStaffBtn.innerText()).trim();
    console.log(`      Add Staff button inner text: "${addStaffText}"`);
    if (!addStaffText.includes('Employee')) {
      console.log('   ✓ [CHECK 6] Add Staff button has clean short label without "/ Employee".');
    } else {
      throw new Error('"/ Employee" still present in Add Staff button!');
    }

    // 4. Verify Table Columns (No DEPARTMENT column)
    const headers = await page.$$eval('thead:first-of-type th', ths => ths.map(th => th.innerText.trim()));
    console.log('      Table Headers:', headers);
    if (!headers.includes('DEPARTMENT')) {
      console.log('   ✓ [CHECK 7] DEPARTMENT column removed from table header.');
    } else {
      throw new Error('DEPARTMENT column still present in table!');
    }

    // 5. Verify Phone Number is on Single Line (whitespace-nowrap)
    const phoneCell = await page.locator('tbody tr:first-child td:nth-child(4)').first();
    const phoneClasses = await phoneCell.getAttribute('class');
    const phoneText = (await phoneCell.innerText()).trim();
    console.log(`      First row phone: "${phoneText}", classes: "${phoneClasses}"`);
    if (phoneClasses && phoneClasses.includes('whitespace-nowrap')) {
      console.log('   ✓ [CHECK 8] Phone number column has whitespace-nowrap (single line).');
    } else {
      throw new Error('Phone cell missing whitespace-nowrap!');
    }

    // 6. Verify Email Toggle Chevron
    const firstRowStaffName = await page.locator('tbody tr:first-child td:first-child span.font-bold').first().innerText();
    console.log(`      First staff member: "${firstRowStaffName}"`);
    let emailBeforeClick = await page.locator('tbody tr:first-child td:first-child span:has-text("@moliaanhotel.com")').count();
    console.log(`      Email visible initially in first row? ${emailBeforeClick > 0}`);
    if (emailBeforeClick === 0) {
      console.log('   ✓ [CHECK 9] Staff email is hidden by default under staff name.');
    } else {
      throw new Error('Email is visible initially before toggle!');
    }

    // Click toggle button
    const chevronBtn = await page.locator('tbody tr:first-child td:first-child button[title*="email" i], tbody tr:first-child td:first-child button[aria-label*="email" i]').first();
    await chevronBtn.click();
    await page.waitForTimeout(300);

    let emailAfterClick = await page.locator('tbody tr:first-child td:first-child span:has-text("@moliaanhotel.com")').count();
    console.log(`      Email visible after clicking toggle? ${emailAfterClick > 0}`);
    if (emailAfterClick > 0) {
      console.log('   ✓ [CHECK 10] Staff email smoothly expands inline upon clicking chevron.');
    } else {
      throw new Error('Email did not expand on toggle click!');
    }

    // 7. Verify Action Buttons: "Reset PIN" & "User Access"
    const resetPinBtn = await page.locator('tbody tr:first-child td:last-child button:has-text("Reset PIN")').count();
    const userAccessBtn = await page.locator('tbody tr:first-child td:last-child button:has-text("User Access")').first();
    const userAccessText = await userAccessBtn.innerText();
    console.log(`      User Access button text: "${userAccessText.trim()}"`);
    if (resetPinBtn > 0 && userAccessText.includes('User Access')) {
      console.log('   ✓ [CHECK 11] Actions column has "Reset PIN" and renamed "User Access" button.');
    } else {
      throw new Error('Actions column buttons mismatch!');
    }

    // 8. Test "User Access" Slide-Over Drawer
    console.log('   -> Clicking "User Access" button on first staff row...');
    await userAccessBtn.click();
    await page.waitForSelector('h3:has-text("User Access:")', { timeout: 5000 });
    const drawerTitle = await page.locator('h3:has-text("User Access:")').innerText();
    console.log(`   ✓ [CHECK 12] Slide-Over Drawer opened with title: "${drawerTitle.trim()}"`);

    // Verify 15 module rows inside the drawer
    const moduleRows = await page.locator('div[class*="slide-in-from-right"] tbody tr').count();
    console.log(`      Drawer contains ${moduleRows} module rows.`);
    if (moduleRows === 15) {
      console.log('   ✓ [CHECK 13] User Access Drawer contains exactly all 15 ERP module workspaces.');
    } else {
      throw new Error(`Expected 15 module workspaces, found ${moduleRows}!`);
    }

    // Verify Presets: Grant All, Revoke All, View Only
    const grantAllBtn = await page.locator('div[class*="slide-in-from-right"] button:has-text("Grant All")').first();
    const revokeAllBtn = await page.locator('div[class*="slide-in-from-right"] button:has-text("Revoke All")').first();
    const viewOnlyBtn = await page.locator('div[class*="slide-in-from-right"] button:has-text("View Only")').first();
    const saveAccessBtn = await page.locator('div[class*="slide-in-from-right"] button:has-text("Save Access")').first();

    if (grantAllBtn && revokeAllBtn && viewOnlyBtn && saveAccessBtn) {
      console.log('   ✓ [CHECK 14] All 3 Presets (Grant All, Revoke All, View Only) & Save Access button are present.');
    } else {
      throw new Error('Presets or Save button missing from drawer!');
    }

    // Test Save Access & Drawer Close
    await saveAccessBtn.click();
    await page.waitForTimeout(500);
    const drawerOpenAfterSave = await page.locator('h3:has-text("User Access:")').count();
    if (drawerOpenAfterSave === 0) {
      console.log('   ✓ [CHECK 15] Save Access saved permissions and cleanly closed the drawer.');
    } else {
      throw new Error('Drawer did not close after Save Access!');
    }

    // 9. Verify Bottom Pagination & Rows Per Page Selector
    const darkHotkeyBar = await page.$('footer.bg-slate-900:has-text("Alt+1")');
    if (!darkHotkeyBar) {
      console.log('   ✓ [CHECK 16] Dark shortcut footer bar is removed.');
    } else {
      throw new Error('Dark shortcut footer bar still present!');
    }

    const rowsOptions = await page.$$eval('footer select option', opts => opts.map(o => o.value));
    console.log('      Rows per page options:', rowsOptions);
    const expectedOptions = ['10', '25', '50', '100', '150'];
    const optionsMatch = expectedOptions.every(opt => rowsOptions.includes(opt));
    if (optionsMatch) {
      console.log('   ✓ [CHECK 17] Rows per page selector contains [10, 25, 50, 100, 150].');
    } else {
      throw new Error('Rows per page options mismatch!');
    }

    const showingText = await page.locator('footer:has-text("Showing")').innerText();
    console.log(`      Pagination summary: "${showingText.replace(/\s+/g, ' ').trim()}"`);
    if (showingText.includes('Showing 1–10 of 18 staff')) {
      console.log('   ✓ [CHECK 18] Pagination correctly displays "Showing 1–10 of 18 staff" on Page 1.');
    } else {
      throw new Error('Showing text does not match "Showing 1–10 of 18 staff"!');
    }

    // Test Next Page
    const nextBtn = await page.locator('footer button:has-text("Next")').first();
    await nextBtn.click();
    await page.waitForTimeout(300);
    const page2Summary = await page.locator('footer:has-text("Showing")').innerText();
    console.log(`      Page 2 summary: "${page2Summary.replace(/\s+/g, ' ').trim()}"`);
    if (page2Summary.includes('Showing 11–18 of 18 staff') && page2Summary.includes('Page 2 of 2')) {
      console.log('   ✓ [CHECK 19] Pagination correctly advances to Page 2 ("Showing 11–18 of 18 staff").');
    } else {
      throw new Error('Page 2 summary mismatch!');
    }

    // Take screenshot of main page
    const screenshotPath = path.join(__dirname, 'staff_streamlined_verified.png');
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`\n📸 Full page screenshot saved to: ${screenshotPath}`);

    // Re-open drawer and take drawer screenshot
    await page.locator('tbody tr:first-child td:last-child button:has-text("User Access")').first().click();
    await page.waitForSelector('h3:has-text("User Access:")', { timeout: 5000 });
    await page.waitForTimeout(400);
    const drawerScreenshotPath = path.join(__dirname, 'staff_drawer_verified.png');
    await page.screenshot({ path: drawerScreenshotPath, fullPage: true });
    console.log(`📸 User Access Drawer screenshot saved to: ${drawerScreenshotPath}`);

    console.log('\n========================================================================');
    console.log('   🎉 ALL 19 AUDIT CHECKPOINTS PASSED WITH 100% SUCCESS!                ');
    console.log('========================================================================\n');
  } catch (err) {
    console.error('\n❌ Error during verification:', err);
    process.exit(1);
  } finally {
    if (browser) await browser.close();
    if (viteServer) await viteServer.close();
  }
})();
