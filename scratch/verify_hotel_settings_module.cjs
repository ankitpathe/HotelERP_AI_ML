const { chromium } = require('playwright-core');
const fs = require('fs');

async function runVerification() {
  console.log('🚀 Starting Hotel Master Settings (/settings) Full Verification...');
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: false,
    slowMo: 100
  });

  const context = await browser.newContext({
    viewport: { width: 1366, height: 768 }
  });

  const page = await context.newPage();

  const consoleErrors = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
      console.error('❌ Console Error:', msg.text());
    }
  });
  page.on('pageerror', err => {
    consoleErrors.push(err.message);
    console.error('❌ Page Error:', err.message);
  });

  try {
    console.log('➡️ Navigating to http://localhost:5173/settings at 1366x768...');
    await page.goto('http://localhost:5173/settings', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // -------------------------------------------------------------
    // PHASE 1: UI & BUTTON STANDARDIZATION & ZERO CLIPPING (1366x768)
    // -------------------------------------------------------------
    console.log('\n--- PHASE 1: UI & ALIGNMENT VERIFICATION ---');

    // 1. Check Horizontal Overflow on page
    const scrollWidth = await page.evaluate(() => document.documentElement.scrollWidth);
    console.log(`Page scrollWidth: ${scrollWidth}px (Target <= 1366px)`);
    if (scrollWidth > 1366) {
      throw new Error(`TEST FAILED: Page horizontally overflows at 1366x768! scrollWidth=${scrollWidth}`);
    }

    // 2. Standardized Hero Bar Heights (h-9 / 36px)
    const searchInput = page.locator('header input[type="text"]');
    const backupBtn = page.locator('header button:has-text("Backup System")');
    const saveBtn = page.locator('header button:has-text("Save All Changes")');

    await searchInput.waitFor({ state: 'visible' });
    await backupBtn.waitFor({ state: 'visible' });
    await saveBtn.waitFor({ state: 'visible' });

    const searchBox = await searchInput.boundingBox();
    const backupBox = await backupBtn.boundingBox();
    const saveBox = await saveBtn.boundingBox();

    console.log(`Search Input Height: ${Math.round(searchBox.height)}px`);
    console.log(`Backup Button Height: ${Math.round(backupBox.height)}px`);
    console.log(`Save Button Height: ${Math.round(saveBox.height)}px`);

    if (Math.round(searchBox.height) !== 36) {
      throw new Error(`TEST FAILED: Search input height is not 36px! Got ${searchBox.height}`);
    }
    if (Math.round(backupBox.height) !== 36) {
      throw new Error(`TEST FAILED: Backup button height is not 36px! Got ${backupBox.height}`);
    }
    if (Math.round(saveBox.height) !== 36) {
      throw new Error(`TEST FAILED: Save All Changes button height is not 36px! Got ${saveBox.height}`);
    }

    // Save All Changes button right edge check
    const saveRight = saveBox.x + saveBox.width;
    console.log(`Save Button right edge: ${saveRight}px (Target <= 1366)`);
    if (saveRight > 1366) {
      throw new Error(`TEST FAILED: Save All Changes button clipped on right edge! right=${saveRight}`);
    }

    // 3. Card Title Truncation Check for the 3 bottom cards
    console.log('\nChecking bottom card titles for truncation/ellipsis:');
    const cards = page.locator('[data-card-id]');
    const cardCount = await cards.count();
    console.log(`Total Module Cards Rendered: ${cardCount} (Expected 12)`);
    if (cardCount !== 12) {
      throw new Error(`TEST FAILED: Expected 12 cards, got ${cardCount}`);
    }

    // Card 9: SMS & WhatsApp Gateway
    const card9Title = await page.locator('[data-card-id="9"] span.truncate').first();
    const card9Text = (await card9Title.innerText()).trim();
    console.log(`Card 9 Title: "${card9Text}"`);
    if (card9Text !== 'SMS & WhatsApp Gateway') {
      throw new Error(`TEST FAILED: Card 9 title expected "SMS & WhatsApp Gateway", got "${card9Text}"`);
    }

    // Card 10: Printers & POS Hardware
    const card10Title = await page.locator('[data-card-id="10"] span.truncate').first();
    const card10Text = (await card10Title.innerText()).trim();
    console.log(`Card 10 Title: "${card10Text}"`);
    if (card10Text !== 'Printers & POS Hardware') {
      throw new Error(`TEST FAILED: Card 10 title expected "Printers & POS Hardware", got "${card10Text}"`);
    }

    // Card 11: Channel Manager & OTAs
    const card11Title = await page.locator('[data-card-id="11"] span.truncate').first();
    const card11Text = (await card11Title.innerText()).trim();
    console.log(`Card 11 Title: "${card11Text}"`);
    if (card11Text !== 'Channel Manager & OTAs') {
      throw new Error(`TEST FAILED: Card 11 title expected "Channel Manager & OTAs", got "${card11Text}"`);
    }

    // Check that none of the 3 titles are clipped or truncated
    const truncationCheck = await page.evaluate(() => {
      const results = [];
      const ids = [9, 10, 11];
      for (const id of ids) {
        const titleEl = document.querySelector(`[data-card-id="${id}"] span.truncate`);
        if (titleEl) {
          const isOverflowing = titleEl.scrollWidth > titleEl.clientWidth;
          const text = titleEl.innerText;
          results.push({ id, text, isOverflowing, scrollWidth: titleEl.scrollWidth, clientWidth: titleEl.clientWidth });
        }
      }
      return results;
    });

    console.log('Truncation analysis:', JSON.stringify(truncationCheck, null, 2));
    for (const r of truncationCheck) {
      if (r.isOverflowing) {
        throw new Error(`TEST FAILED: Card ${r.id} "${r.text}" is truncated! scrollWidth=${r.scrollWidth} > clientWidth=${r.clientWidth}`);
      }
    }

    // 4. Bottom Shortcut Bar Single Line Verification
    console.log('\nChecking bottom shortcut telemetry bar:');
    const footer = page.locator('footer');
    await footer.waitFor({ state: 'visible' });

    const footerBox = await footer.boundingBox();
    console.log(`Footer Height: ${Math.round(footerBox.height)}px (Expected 28px)`);
    if (Math.round(footerBox.height) !== 28) {
      throw new Error(`TEST FAILED: Footer height is not 28px (h-7)! Got ${footerBox.height}`);
    }

    const footerWrapping = await page.evaluate(() => {
      const f = document.querySelector('footer');
      const innerDiv = f ? f.firstElementChild : null;
      return {
        footerScrollHeight: f ? f.scrollHeight : 0,
        footerClientHeight: f ? f.clientHeight : 0,
        innerScrollHeight: innerDiv ? innerDiv.scrollHeight : 0,
        innerClientHeight: innerDiv ? innerDiv.clientHeight : 0,
        text: f ? f.innerText : ''
      };
    });

    console.log('Footer metrics:', footerWrapping);
    if (footerWrapping.footerScrollHeight > footerWrapping.footerClientHeight + 2) {
      throw new Error(`TEST FAILED: Footer is wrapping onto multiple lines! scrollHeight=${footerWrapping.footerScrollHeight} > clientHeight=${footerWrapping.footerClientHeight}`);
    }
    if (!footerWrapping.text.includes('48 Sub-Settings Verified')) {
      throw new Error('TEST FAILED: Footer missing "48 Sub-Settings Verified" badge!');
    }

    // -------------------------------------------------------------
    // PHASE 2: FULL FUNCTIONAL CRUD, OMNIBAR SEARCH & DRAWER WORKFLOW
    // -------------------------------------------------------------
    console.log('\n--- PHASE 2: FUNCTIONAL WORKFLOW & CRUD VERIFICATION ---');

    // 1. Omnibar Search for "GST" (F3)
    console.log('Testing Omnibar search for "GST"...');
    await searchInput.fill('GST');
    await page.waitForTimeout(300);

    // Filtered count should only show cards matching GST (e.g. Card 0 and Card 2)
    const visibleCardsCount = await page.locator('[data-card-id]').count();
    console.log(`Visible cards after searching "GST": ${visibleCardsCount}`);
    if (visibleCardsCount > 3) {
      throw new Error(`TEST FAILED: Omnibar search didn't filter cards properly, found ${visibleCardsCount}`);
    }

    // Press Enter to auto-open drawer for top match (Card 0 -> gstTax)
    console.log('Pressing Enter in search bar to open top match drawer...');
    await searchInput.press('Enter');
    await page.waitForTimeout(500);

    const drawer = page.locator('div[role="dialog"], .animate-in.slide-in-from-right');
    await drawer.waitFor({ state: 'visible', timeout: 5000 });
    console.log('✔ Drawer opened successfully on Enter!');

    // Check active tab is GST & Tax Details
    const activeSubtab = page.locator('button[data-subtab-btn="gstTax"]');
    const isSubtabActive = await activeSubtab.evaluate(el => el.classList.contains('bg-slate-900'));
    console.log(`GST & Tax Details subtab active: ${isSubtabActive}`);
    if (!isSubtabActive) {
      throw new Error('TEST FAILED: Drawer did not focus on GST & Tax Details subtab!');
    }

    // 2. Edit GSTIN field
    const testGSTIN = '23AABCT0000A1Z9';
    console.log(`Editing GSTIN to "${testGSTIN}"...`);
    const gstinInput = page.locator('input[value*="23A"]');
    await gstinInput.fill(testGSTIN);
    await page.waitForTimeout(200);

    // Save All Changes via Save Changes (F8) button
    console.log('Clicking Save Changes (F8) button in drawer...');
    const drawerSaveBtn = page.locator('button:has-text("Save Changes (F8)")');
    await drawerSaveBtn.click();
    await page.waitForTimeout(500);

    // Verify localStorage has updated GSTIN
    const storedGstin = await page.evaluate(() => {
      const s = localStorage.getItem('moliaan_hotel_master_settings');
      if (!s) return null;
      const parsed = JSON.parse(s);
      return parsed?.hotelProperty?.gstin;
    });
    console.log(`Stored GSTIN in localStorage: "${storedGstin}"`);
    if (storedGstin !== testGSTIN) {
      throw new Error(`TEST FAILED: Expected localStorage GSTIN "${testGSTIN}", got "${storedGstin}"`);
    }

    // 3. Test Drawer Hotkey Sub-Tab Switching (1, 2, 3, 4)
    console.log('\nTesting sub-tab hotkeys (1, 2, 3, 4)...');
    // Open drawer again via card 0
    await page.locator('[data-card-id="0"]').click();
    await page.waitForTimeout(300);

    // Click drawer header to ensure focus is not in an input
    await page.locator('.animate-in.slide-in-from-right h3').click();
    await page.waitForTimeout(200);

    // Press '1' to switch to Property Info
    await page.keyboard.press('1');
    await page.waitForTimeout(300);
    const tab1Active = await page.locator('button[data-subtab-btn="hotelInfo"]').evaluate(el => el.classList.contains('bg-slate-900'));
    console.log(`Sub-tab 1 (Property Info) active: ${tab1Active}`);
    if (!tab1Active) throw new Error('TEST FAILED: Pressing "1" did not switch to Property Info subtab');

    // Press '3' to switch to Timings & Check-In
    await page.keyboard.press('3');
    await page.waitForTimeout(300);
    const tab3Active = await page.locator('button[data-subtab-btn="businessHours"]').evaluate(el => el.classList.contains('bg-slate-900'));
    console.log(`Sub-tab 3 (Timings & Check-In) active: ${tab3Active}`);
    if (!tab3Active) throw new Error('TEST FAILED: Pressing "3" did not switch to Timings & Check-In subtab');

    // Press Esc to close drawer
    console.log('Pressing Escape to close drawer...');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);

    const isDrawerClosed = await page.locator('.animate-in.slide-in-from-right').count() === 0;
    console.log(`Drawer closed: ${isDrawerClosed}`);
    if (!isDrawerClosed) throw new Error('TEST FAILED: Escape key did not close drawer!');

    // 4. Test Persistence Across Page Reload (F5)
    console.log('\nTesting persistence across page reload (F5)...');
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // Directly click the "GST & Tax Details" tab link on card 0
    console.log('Clicking "GST & Tax Details" link directly on card 0...');
    await page.locator('[data-card-id="0"] [data-tab-link="gstTax"]').click();
    await page.waitForTimeout(500);

    const reloadedGstin = await page.locator('input[value*="23A"]').inputValue();
    console.log(`Reloaded GSTIN value: "${reloadedGstin}"`);
    if (reloadedGstin !== testGSTIN) {
      throw new Error(`TEST FAILED: GSTIN value not preserved after reload! Expected "${testGSTIN}", got "${reloadedGstin}"`);
    }

    // Close drawer
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    // 5. Test Backup System Export (F4)
    console.log('\nTesting Backup System Export (F4)...');
    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.locator('header button:has-text("Backup System")').click()
    ]);

    const downloadName = download.suggestedFilename();
    console.log(`Downloaded backup filename: "${downloadName}"`);
    if (!downloadName.startsWith('Moliaan_Hotel_Master_Settings_Backup_')) {
      throw new Error(`TEST FAILED: Unexpected backup file name: ${downloadName}`);
    }

    // Read and verify backup JSON contents
    const downloadPath = await download.path();
    const backupContent = JSON.parse(fs.readFileSync(downloadPath, 'utf8'));
    console.log(`Backup JSON System: "${backupContent.system}", Version: "${backupContent.version}"`);
    if (backupContent.system !== 'HotelERP Master Settings Snapshot') {
      throw new Error('TEST FAILED: Backup snapshot payload invalid!');
    }
    if (backupContent.configuration?.hotelProperty?.gstin !== testGSTIN) {
      throw new Error(`TEST FAILED: Backup snapshot missing edited GSTIN! Got ${backupContent.configuration?.hotelProperty?.gstin}`);
    }

    // 6. Test Card 10 (Printers & POS Hardware) & Subtab Navigation
    console.log('\nTesting Card 10 (Printers & POS Hardware)...');
    await page.locator('[data-card-id="10"]').click();
    await page.waitForTimeout(500);

    const drawerTitle = await page.locator('.animate-in.slide-in-from-right h3').innerText();
    console.log(`Opened Drawer Title: "${drawerTitle}"`);
    if (drawerTitle !== 'Printers & POS Hardware') {
      throw new Error(`TEST FAILED: Expected drawer title "Printers & POS Hardware", got "${drawerTitle}"`);
    }

    // Switch to Connection LAN/USB subtab (tab 2)
    await page.locator('button[data-subtab-btn="connectionInterface"]').click();
    await page.waitForTimeout(300);

    // Edit Printer Static IP
    const testIP = '192.168.1.250';
    const ipInput = page.locator('input[value*="192.168.1."]');
    await ipInput.fill(testIP);
    await page.waitForTimeout(200);

    // Save with F8 hotkey
    console.log('Pressing F8 hotkey to save...');
    await page.keyboard.press('F8');
    await page.waitForTimeout(500);

    const storedIP = await page.evaluate(() => {
      const s = localStorage.getItem('moliaan_hotel_master_settings');
      if (!s) return null;
      return JSON.parse(s)?.hardwarePrinters?.printerIpAddress;
    });
    console.log(`Stored IP in localStorage: "${storedIP}"`);
    if (storedIP !== testIP) {
      throw new Error(`TEST FAILED: Expected IP "${testIP}", got "${storedIP}"`);
    }

    // Close drawer
    await page.keyboard.press('Escape');
    await page.waitForTimeout(300);

    // Check Console Errors
    console.log('\nChecking Console Errors...');
    console.log(`Total Console Errors: ${consoleErrors.length}`);
    if (consoleErrors.length > 0) {
      throw new Error(`TEST FAILED: Found ${consoleErrors.length} console error(s)! First: ${consoleErrors[0]}`);
    }

    console.log('\n🎉 ALL 11 CHECKS PASSED PERFECTLY! 100% SUCCESSFUL E2E VERIFICATION!');
  } catch (err) {
    console.error('\n❌ VERIFICATION FAILED:', err);
    await page.screenshot({ path: 'scratch/settings_failure.png', fullPage: true });
    process.exit(1);
  } finally {
    await browser.close();
  }
}

runVerification();
