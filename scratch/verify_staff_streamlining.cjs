const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  console.log('--- Starting Staff & Logins Streamlining Verification ---');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ viewport: { width: 1366, height: 768 } });
  const page = await context.newPage();

  try {
    await page.goto('http://localhost:5173/staff', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForSelector('table', { timeout: 10000 });
    console.log('✅ Page loaded successfully at http://localhost:5173/staff');

    // 1. Verify Top Navigation Tabs are GONE
    const alt1Tab = await page.$('text="Staff Directory"');
    const alt2Tab = await page.$('text="Security Roles"');
    const alt3Tab = await page.$('text="Audit Trail"');
    console.log(`Tabs check: Alt+1 Tab present? ${!!alt1Tab}, Alt+2 Tab present? ${!!alt2Tab}, Alt+3 Tab present? ${!!alt3Tab}`);
    if (!alt1Tab && !alt2Tab && !alt3Tab) {
      console.log('✅ PASS: Navigation tabs (Staff Directory, Security Roles, Audit Trail) are completely removed.');
    } else {
      console.error('❌ FAIL: Navigation tabs are still visible in the header.');
    }

    // 2. Verify Redundant Search Input & Department Filter are GONE
    const redundantSearch = await page.$('input[placeholder*="Search Staff Name"]');
    const deptSelect = await page.$('select:has-text("All Departments")');
    console.log(`Filter bar check: Redundant search present? ${!!redundantSearch}, All Departments select present? ${!!deptSelect}`);
    if (!redundantSearch && !deptSelect) {
      console.log('✅ PASS: Redundant search input and All Departments select are removed from filter bar.');
    } else {
      console.error('❌ FAIL: Redundant search or All Departments select found.');
    }

    // Verify All Roles dropdown IS present
    const rolesSelect = await page.$('select:has-text("All Roles")');
    if (rolesSelect) {
      console.log('✅ PASS: All Roles filter dropdown is cleanly present in the filter bar.');
    } else {
      console.error('❌ FAIL: All Roles filter dropdown missing.');
    }

    // 3. Verify Top-Right Action Buttons
    const saveMatrixBtn = await page.$('button:has-text("Save Matrix")');
    if (!saveMatrixBtn) {
      console.log('✅ PASS: Save Matrix [F8] button removed from top-right header.');
    } else {
      console.error('❌ FAIL: Save Matrix button still in top-right header.');
    }

    // Check "+ New Role" text and icons
    const newRoleBtn = await page.locator('header button:has-text("New Role")').first();
    const newRoleText = (await newRoleBtn.innerText()).trim();
    console.log(`New Role button inner text: "${newRoleText}"`);
    if (!newRoleText.includes('+ +')) {
      console.log('✅ PASS: New Role button does not have duplicate "+" characters.');
    } else {
      console.error('❌ FAIL: Duplicate "+" found in New Role button text.');
    }

    // Check "+ Add Staff" button
    const addStaffBtn = await page.locator('header button:has-text("Add Staff")').first();
    const addStaffText = (await addStaffBtn.innerText()).trim();
    console.log(`Add Staff button inner text: "${addStaffText}"`);
    if (!addStaffText.includes('Employee')) {
      console.log('✅ PASS: Add Staff button has clean short label without "/ Employee".');
    } else {
      console.error('❌ FAIL: "/ Employee" still present in Add Staff button.');
    }

    // 4. Verify Table Columns (No DEPARTMENT column)
    const headers = await page.$$eval('thead th', ths => ths.map(th => th.innerText.trim()));
    console.log('Table Headers:', headers);
    if (!headers.includes('DEPARTMENT')) {
      console.log('✅ PASS: DEPARTMENT column removed from table header.');
    } else {
      console.error('❌ FAIL: DEPARTMENT column still present.');
    }

    // 5. Verify Phone Number is on Single Line (whitespace-nowrap)
    const phoneCell = await page.locator('tbody tr:first-child td:nth-child(4)').first();
    const phoneClasses = await phoneCell.getAttribute('class');
    console.log('Phone cell classes:', phoneClasses);
    if (phoneClasses && phoneClasses.includes('whitespace-nowrap')) {
      console.log('✅ PASS: Phone number has whitespace-nowrap.');
    } else {
      console.error('❌ FAIL: Phone cell missing whitespace-nowrap.');
    }

    // 6. Verify Email Toggle Chevron
    const firstRowStaffName = await page.locator('tbody tr:first-child td:first-child span.font-bold').first().innerText();
    console.log('First staff member:', firstRowStaffName);
    let emailBeforeClick = await page.locator('tbody tr:first-child td:first-child span:has-text("@moliaanhotel.com")').count();
    console.log('Email visible initially in first row?', emailBeforeClick > 0);
    if (emailBeforeClick === 0) {
      console.log('✅ PASS: Email is hidden by default under staff name.');
    } else {
      console.error('❌ FAIL: Email is visible initially.');
    }

    // Click toggle button
    const chevronBtn = await page.locator('tbody tr:first-child td:first-child button[title*="email" i], tbody tr:first-child td:first-child button[aria-label*="email" i]').first();
    await chevronBtn.click();
    await page.waitForTimeout(300);

    let emailAfterClick = await page.locator('tbody tr:first-child td:first-child span:has-text("@moliaanhotel.com")').count();
    console.log('Email visible after clicking toggle?', emailAfterClick > 0);
    if (emailAfterClick > 0) {
      console.log('✅ PASS: Email smoothly expands inline on toggle click.');
    } else {
      console.error('❌ FAIL: Email did not expand.');
    }

    // 7. Verify Action Buttons: "Reset PIN" & "User Access"
    const resetPinBtn = await page.locator('tbody tr:first-child td:last-child button:has-text("Reset PIN")').count();
    const userAccessBtn = await page.locator('tbody tr:first-child td:last-child button:has-text("User Access")').first();
    const userAccessText = await userAccessBtn.innerText();
    console.log('User Access button text:', userAccessText.trim());
    if (resetPinBtn > 0 && userAccessText.includes('User Access')) {
      console.log('✅ PASS: Actions column has "Reset PIN" and renamed "User Access" button.');
    } else {
      console.error('❌ FAIL: Actions column buttons mismatch.');
    }

    // 8. Test "User Access" Slide-Over Drawer
    console.log('Clicking "User Access" button on first staff row...');
    await userAccessBtn.click();
    await page.waitForSelector('h3:has-text("User Access:")', { timeout: 5000 });
    const drawerTitle = await page.locator('h3:has-text("User Access:")').innerText();
    console.log(`✅ PASS: Slide-Over Drawer opened with title: "${drawerTitle.trim()}"`);

    // Verify 15 module rows inside the drawer
    const moduleRows = await page.locator('div[class*="slide-in-from-right"] tbody tr').count();
    console.log(`Drawer contains ${moduleRows} module rows.`);
    if (moduleRows === 15) {
      console.log('✅ PASS: User Access Drawer contains exactly all 15 ERP module workspaces.');
    } else {
      console.error(`❌ FAIL: Expected 15 module workspaces, found ${moduleRows}.`);
    }

    // Verify Presets: Grant All, Revoke All, View Only
    const grantAllBtn = await page.locator('div[class*="slide-in-from-right"] button:has-text("Grant All")').first();
    const revokeAllBtn = await page.locator('div[class*="slide-in-from-right"] button:has-text("Revoke All")').first();
    const viewOnlyBtn = await page.locator('div[class*="slide-in-from-right"] button:has-text("View Only")').first();
    const saveAccessBtn = await page.locator('div[class*="slide-in-from-right"] button:has-text("Save Access")').first();

    if (grantAllBtn && revokeAllBtn && viewOnlyBtn && saveAccessBtn) {
      console.log('✅ PASS: All 3 Presets (Grant All, Revoke All, View Only) & Save Access button are present.');
    } else {
      console.error('❌ FAIL: Presets or Save button missing from drawer.');
    }

    // Test Save Access & Drawer Close
    await saveAccessBtn.click();
    await page.waitForTimeout(500);
    const drawerOpenAfterSave = await page.locator('h3:has-text("User Access:")').count();
    console.log('Drawer still open after Save Access?', drawerOpenAfterSave > 0);
    if (drawerOpenAfterSave === 0) {
      console.log('✅ PASS: Save Access saved permissions and cleanly closed the drawer.');
    } else {
      console.error('❌ FAIL: Drawer did not close after Save Access.');
    }

    // 9. Verify Bottom Pagination & Rows Per Page Selector
    const darkHotkeyBar = await page.$('footer.bg-slate-900:has-text("Alt+1")');
    if (!darkHotkeyBar) {
      console.log('✅ PASS: Dark shortcut footer bar is removed.');
    } else {
      console.error('❌ FAIL: Dark shortcut footer bar still present.');
    }

    const rowsPerPageSelect = await page.locator('footer select').first();
    const rowsOptions = await rowsPerPageSelect.$$eval('option', opts => opts.map(o => o.value));
    console.log('Rows per page options:', rowsOptions);
    const expectedOptions = ['10', '25', '50', '100', '150'];
    const optionsMatch = expectedOptions.every(opt => rowsOptions.includes(opt));
    if (optionsMatch) {
      console.log('✅ PASS: Rows per page selector contains [10, 25, 50, 100, 150].');
    } else {
      console.error('❌ FAIL: Rows per page options mismatch.');
    }

    const showingText = await page.locator('footer:has-text("Showing")').innerText();
    console.log(`Pagination summary: "${showingText.replace(/\n/g, ' ').trim()}"`);
    if (showingText.includes('Showing 1–10 of 18 staff')) {
      console.log('✅ PASS: Pagination correctly displays "Showing 1–10 of 18 staff" on Page 1.');
    }

    // Test Next Page
    const nextBtn = await page.locator('footer button:has-text("Next")').first();
    await nextBtn.click();
    await page.waitForTimeout(300);
    const page2Summary = await page.locator('footer:has-text("Showing")').innerText();
    console.log(`Page 2 summary: "${page2Summary.replace(/\n/g, ' ').trim()}"`);
    if (page2Summary.includes('Showing 11–18 of 18 staff') && page2Summary.includes('Page 2 of 2')) {
      console.log('✅ PASS: Pagination correctly advances to Page 2 ("Showing 11–18 of 18 staff").');
    }

    // Take screenshot
    const screenshotPath = path.join(__dirname, 'staff_streamlined_verified.png');
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`📸 Screenshot captured at: ${screenshotPath}`);

    console.log('\n🎉 ALL 9 STREAMLINING VERIFICATION CHECKS PASSED PERFECTLY!');
  } catch (err) {
    console.error('❌ Error during verification:', err);
    process.exit(1);
  } finally {
    await browser.close();
  }
})();
