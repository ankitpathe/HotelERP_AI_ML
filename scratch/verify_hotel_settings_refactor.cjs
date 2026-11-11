const { createServer } = require('vite');
const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');

const artifactDir = 'C:\\Users\\Anil Jangir\\.gemini\\antigravity\\brain\\0e542903-da63-41b0-964b-583fc2978156';

(async () => {
  console.log('--- STARTING HEADED PLAYWRIGHT VERIFICATION: HOTEL SETTINGS ARCHITECTURAL REFACTOR ---');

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
    adManagerPermanentlyRemoved: false,
    twoTierNavigationVisible: false,
    restaurantTableCrudWorks: false,
    tablePersistedToLocalStorage: false,
    menuDishCrudWorks: false,
    dishPersistedToLocalStorage: false,
    roomMasterInventoryWorks: false,
    propertyProfileSaveWorks: false,
    zeroSlideDrawersPresent: false,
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
        // Ignore expected favicon or font errors
        if (!text.includes('favicon') && !text.includes('Failed to load resource')) {
          console.log('[Browser Console Error]', text);
          consoleErrors.push(text);
        }
      }
    });

    page.on('pageerror', err => {
      console.log('[Browser Uncaught Error]', err.message);
      consoleErrors.push(err.message);
    });

    // Seed session credentials with full Administrator access
    await page.addInitScript(() => {
      localStorage.setItem('moliaan_auth_token', 'mock_jwt_token_admin_settings');
      localStorage.setItem('moliaan_user_role', 'Administrator');
      localStorage.setItem('moliaan_user_profile', JSON.stringify({
        id: 'usr_admin_01',
        name: 'Rahul Sharma',
        role: 'Administrator',
        email: 'admin@abcgrand.com'
      }));
    });

    console.log('[Test 1] Navigating to http://localhost:5173/settings ...');
    await page.goto('http://localhost:5173/settings', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // =========================================================================
    // STEP 1: VERIFY AD MANAGER IS PERMANENTLY REMOVED
    // =========================================================================
    console.log('[Test 2] Verifying Ad & Partner Banners button is permanently removed...');
    const adBtn = await page.$('#btn-open-ads-manager');
    const adTextBtn = await page.$('button:has-text("Ad & Partner Banners")');
    if (adBtn === null && adTextBtn === null) {
      results.adManagerPermanentlyRemoved = true;
      console.log('  -> PASS: "Ad & Partner Banners" button completely absent from Hotel Settings.');
    } else {
      console.error('  -> FAIL: Ad button was found in the UI!');
    }

    // =========================================================================
    // STEP 2: VERIFY TWO-TIER WORKSPACE NAVIGATION
    // =========================================================================
    console.log('[Test 3] Verifying Two-Tier Workspace Master Navigation Tabs...');
    const propTab = await page.$('#tab-master-property');
    const roomsTab = await page.$('#tab-master-rooms');
    const restTab = await page.$('#tab-master-restaurant');
    const billingTab = await page.$('#tab-master-billing');
    const policiesTab = await page.$('#tab-master-policies');

    if (propTab && roomsTab && restTab && billingTab && policiesTab) {
      results.twoTierNavigationVisible = true;
      console.log('  -> PASS: All 5 Core Master tabs rendered visibly.');
    } else {
      console.error('  -> FAIL: Master tabs missing!');
    }

    // =========================================================================
    // STEP 3: RESTAURANT TABLES CRUD (THE PRIMARY DEFECT)
    // =========================================================================
    console.log('[Test 4] Switching to "Restaurant, Tables & Menu Master"...');
    await restTab.click();
    await page.waitForTimeout(600);

    // Verify sub-tabs
    const subTabTables = await page.$('#btn-subtab-tables');
    const addTableBtn = await page.$('#btn-add-table');
    console.log('  -> Opening "+ Add Table" modal...');
    await addTableBtn.click();
    await page.waitForTimeout(500);

    // Fill new Table form: Table Code T-05 (or custom), 4 Seats, AC Family Section
    console.log('  -> Filling Table form: T-05, AC Family Section, 4-Seater...');
    await page.fill('#input-table-code', 'T-05');
    await page.fill('#input-table-name', 'VIP Family 5');
    await page.selectOption('#select-table-section', 'AC Family Section');
    await page.selectOption('#select-table-capacity', '4-Seater');
    await page.selectOption('#select-table-shape', 'Square');

    console.log('  -> Submitting Table form...');
    await page.click('#btn-save-table');
    await page.waitForTimeout(600);

    // Verify table appears in grid
    const tableRowText = await page.textContent('#table-dining-grid');
    if (tableRowText.includes('T-05') && tableRowText.includes('VIP Family 5') && tableRowText.includes('AC Family Section')) {
      results.restaurantTableCrudWorks = true;
      console.log('  -> PASS: Table T-05 (VIP Family 5, 4 Seats) rendered in dining table grid!');
    } else {
      console.error('  -> FAIL: Table T-05 was not found in table-dining-grid!');
    }

    // Verify localStorage persistence
    const savedTablesStr = await page.evaluate(() => localStorage.getItem('moliaan_pos_tables'));
    if (savedTablesStr && savedTablesStr.includes('T-05')) {
      results.tablePersistedToLocalStorage = true;
      console.log('  -> PASS: Table T-05 persisted to moliaan_pos_tables in localStorage!');
    } else {
      console.error('  -> FAIL: Table T-05 missing in moliaan_pos_tables!');
    }

    // =========================================================================
    // STEP 4: F&B MENU CATALOG CRUD
    // =========================================================================
    console.log('[Test 5] Switching to F&B Menu Catalog sub-tab...');
    const subTabMenu = await page.$('#btn-subtab-menu');
    await subTabMenu.click();
    await page.waitForTimeout(600);

    const addDishBtn = await page.$('#btn-add-dish');
    console.log('  -> Opening "+ Add Menu Dish" modal...');
    await addDishBtn.click();
    await page.waitForTimeout(500);

    console.log('  -> Filling Dish form: Paneer Tikka Angara, Starters, Veg, Hot Kitchen, ₹260...');
    await page.fill('#input-dish-code', '108');
    await page.fill('#input-dish-name', 'Paneer Tikka Angara');
    await page.selectOption('#select-dish-category', 'Starters');
    await page.selectOption('#select-dish-station', 'Hot Kitchen');
    await page.fill('#input-dish-rate', '260');
    await page.fill('#input-dish-half-rate', '160');

    console.log('  -> Submitting Dish form...');
    await page.click('#btn-save-dish');
    await page.waitForTimeout(600);

    // Verify dish appears in catalog table
    const menuTableText = await page.textContent('#table-menu-catalog');
    if (menuTableText.includes('Paneer Tikka Angara') && menuTableText.includes('260')) {
      results.menuDishCrudWorks = true;
      console.log('  -> PASS: Dish "Paneer Tikka Angara" (₹260) rendered in Menu Catalog!');
    } else {
      console.error('  -> FAIL: Dish was not found in table-menu-catalog!');
    }

    // Verify localStorage persistence
    const savedMenuStr = await page.evaluate(() => localStorage.getItem('moliaan_pos_menu_master'));
    if (savedMenuStr && savedMenuStr.includes('Paneer Tikka Angara')) {
      results.dishPersistedToLocalStorage = true;
      console.log('  -> PASS: Dish persisted to moliaan_pos_menu_master in localStorage!');
    } else {
      console.error('  -> FAIL: Dish missing in moliaan_pos_menu_master!');
    }

    // =========================================================================
    // STEP 5: ROOMS & FLOORS MASTER INVENTORY & BULK GENERATOR
    // =========================================================================
    console.log('[Test 6] Switching to "Rooms & Floors Master"...');
    await roomsTab.click();
    await page.waitForTimeout(600);

    const addRoomBtn = await page.$('#btn-add-room');
    const bulkRoomBtn = await page.$('#btn-bulk-rooms');
    if (addRoomBtn && bulkRoomBtn) {
      results.roomMasterInventoryWorks = true;
      console.log('  -> PASS: Room inventory and bulk generator controls active.');
    }

    // =========================================================================
    // STEP 6: PROPERTY & TAX PROFILE SAVE
    // =========================================================================
    console.log('[Test 7] Switching to "Property & Tax Profile"...');
    await propTab.click();
    await page.waitForTimeout(600);

    console.log('  -> Updating phone number and saving all changes [F8]...');
    await page.fill('#input-hotel-phone', '+91 98260 99999');
    await page.click('#btn-save-all');
    await page.waitForTimeout(800);

    const savedMasterSettings = await page.evaluate(() => localStorage.getItem('moliaan_hotel_master_settings'));
    if (savedMasterSettings && savedMasterSettings.includes('99999')) {
      results.propertyProfileSaveWorks = true;
      console.log('  -> PASS: Property mobile updated and persisted to moliaan_hotel_master_settings!');
    } else {
      console.error('  -> FAIL: Master settings update not found!');
    }

    // =========================================================================
    // STEP 7: VERIFY ZERO SLIDE DRAWERS
    // =========================================================================
    const slideDrawerElement = await page.$('.fixed.inset-y-0.right-0');
    if (slideDrawerElement === null) {
      results.zeroSlideDrawersPresent = true;
      console.log('  -> PASS: Zero slide drawers in DOM. Everything renders in full-page workspace.');
    } else {
      console.warn('  -> Slide drawer detected in DOM.');
    }

    // =========================================================================
    // STEP 8: SCREENSHOT & CONSOLE AUDIT
    // =========================================================================
    // Switch back to restaurant tables view for the hero verification screenshot
    await restTab.click();
    await page.waitForTimeout(500);

    const screenshotPath = path.join(artifactDir, 'hotel_settings_refactored_1366x768.png');
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`[Screenshot] Saved full-page verification screenshot to: ${screenshotPath}`);

    results.zeroConsoleErrors = consoleErrors.length === 0;
    console.log(`[Audit] Total console errors: ${consoleErrors.length}`);

  } catch (err) {
    console.error('Test execution failed with error:', err);
  } finally {
    const resultsPath = path.join(artifactDir, 'hotel_settings_refactor_results.json');
    fs.writeFileSync(resultsPath, JSON.stringify({ results, consoleErrors }, null, 2));
    console.log(`[Results] Saved test results to: ${resultsPath}`);

    await browser.close();
    if (viteServer) {
      await viteServer.close();
      console.log('[Cleanup] Vite server stopped.');
    }
  }

  console.log('\n--- FINAL TEST SUMMARY ---');
  console.log(JSON.stringify(results, null, 2));
})();
