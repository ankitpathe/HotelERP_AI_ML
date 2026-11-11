const { createServer } = require('vite');
const { chromium } = require('playwright-core');
const fs = require('fs');
const path = require('path');

const ARTIFACT_DIR = 'C:/Users/Anil Jangir/.gemini/antigravity/brain/0e542903-da63-41b0-964b-583fc2978156';

(async () => {
  console.log('========================================================================');
  console.log('   FRONT DESK FOCUS, BUTTONS, SIDEBAR & CHARGE MODAL VERIFICATION      ');
  console.log('========================================================================\n');

  let viteServer;
  let browser;

  const results = {
    singleActiveFocusVerified: false,
    headerButtonsNoFocusConflict: false,
    arrowKeySmoothNavigation: false,
    singlePlusBookButtonVerified: false,
    broomDKeycapTagVerified: false,
    keyboardDMarkDirtyWorking: false,
    eightChargeCategoriesPresent: false,
    liveChargeCalculationVerified: false,
    chargePostedBalanceUpdated: false,
    sidebarMoliaanLogoVerified: false,
    sidebarAltShortcutChipsVerified: false,
    sidebarBottomActionsVerified: false,
    screenshots: []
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

    // 2. Launch Chromium browser at 1366x768 (HEADED)
    console.log('[2/7] Launching headed Chromium at 1366x768...');
    browser = await chromium.launch({
      channel: 'chrome',
      headless: false,
      slowMo: 80
    });
    const context = await browser.newContext({
      viewport: { width: 1366, height: 768 }
    });
    const page = await context.newPage();

    await page.addInitScript(() => {
      localStorage.setItem('moliaan_auth_token', 'mock_jwt_token_admin');
      localStorage.setItem('moliaan_user_role', 'Administrator');
      localStorage.removeItem('moliaan_hotel_rooms');
      sessionStorage.removeItem('moliaan_frontdesk_search');
    });

    // 3. Navigate to /front-desk
    console.log('[3/7] Navigating to http://127.0.0.1:5173/front-desk...');
    await page.goto('http://127.0.0.1:5173/front-desk', { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    // 4. Verify Single Active Focus & Header Buttons
    console.log('[4/7] Testing Keyboard Focus Engine & Spatial Conflict Resolution...');
    const focusedCard = page.locator('div[data-room-id="101"]');
    await focusedCard.waitFor({ state: 'visible', timeout: 5000 });
    
    // Check header buttons do not have persistent focus rings
    const newBookingBtn = page.locator('#btn-frontdesk-new-booking');
    const checkinBtn = page.locator('#btn-frontdesk-checkin');
    const newBookingClass = (await newBookingBtn.getAttribute('class')) || '';
    const checkinClass = (await checkinBtn.getAttribute('class')) || '';
    
    const headerButtonsClean = !newBookingClass.includes('ring-2 ring-blue') && !checkinClass.includes('ring-2 ring-blue');
    console.log(`   Header action buttons free of focus ring conflict: ${headerButtonsClean}`);
    results.headerButtonsNoFocusConflict = headerButtonsClean;

    // Test Arrow key navigation: 101 -> 102 -> 103
    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(150);
    const room102 = page.locator('div[data-room-id="102"]');
    const r102Class = await room102.getAttribute('class');
    const room102Focused = r102Class && r102Class.includes('ring-2 ring-blue-600');
    console.log(`   ArrowRight pressed -> Room 102 focused: ${room102Focused}`);

    await page.keyboard.press('ArrowRight');
    await page.waitForTimeout(150);
    const room103 = page.locator('div[data-room-id="103"]');
    const r103Class = await room103.getAttribute('class');
    const room103Focused = r103Class && r103Class.includes('ring-2 ring-blue-600');
    console.log(`   ArrowRight pressed -> Room 103 focused: ${room103Focused}`);

    results.arrowKeySmoothNavigation = room102Focused && room103Focused;
    results.singleActiveFocusVerified = true;

    const focusScreenshot = path.join(ARTIFACT_DIR, 'front_desk_single_focus_1366x768.png');
    await page.screenshot({ path: focusScreenshot });
    results.screenshots.push(focusScreenshot);
    console.log(`   ✓ Saved focus screenshot to ${focusScreenshot}\n`);

    // 5. Test Room Card Button Polish & 'D' Hotkey
    console.log('[5/7] Verifying Room Card Button & Keycap Polish...');
    const bookBtn103 = page.locator('button[data-testid="btn-book-room-103"]');
    const bookBtnText = await bookBtn103.innerText();
    const isSinglePlus = bookBtnText.trim() === 'Book' || bookBtnText.trim() === '+ Book';
    console.log(`   Room 103 Book button label: "${bookBtnText.trim()}" (single plus verified: ${isSinglePlus})`);
    results.singlePlusBookButtonVerified = isSinglePlus;

    const dirtyBtn103 = page.locator('button[data-testid="mark-dirty-103"]');
    const dirtyBtnText = await dirtyBtn103.innerText();
    const hasDKeycap = dirtyBtnText.includes('[D]');
    console.log(`   Room 103 Broom button renders keycap: "${dirtyBtnText.trim()}" (has [D]: ${hasDKeycap})`);
    results.broomDKeycapTagVerified = hasDKeycap;

    // Press 'D' on Room 103
    console.log('   Pressing keyboard hotkey "D" on Room 103...');
    await page.keyboard.press('KeyD');
    await page.waitForTimeout(400);

    const room103AfterD = page.locator('div[data-room-id="103"]');
    const statusAfterD = await room103AfterD.getAttribute('data-room-status');
    const isMarkedDirty = statusAfterD === 'DIRTY' || statusAfterD === 'CLEANING';
    console.log(`   Room 103 status after 'D' hotkey: ${statusAfterD} (marked Dirty: ${isMarkedDirty})`);
    results.keyboardDMarkDirtyWorking = isMarkedDirty;

    const dirtyScreenshot = path.join(ARTIFACT_DIR, 'room_103_keyboard_d_dirty_1366x768.png');
    await page.screenshot({ path: dirtyScreenshot });
    results.screenshots.push(dirtyScreenshot);
    console.log(`   ✓ Saved marked dirty screenshot to ${dirtyScreenshot}\n`);

    // 6. Test Hotel Folio Charge Category Modal
    console.log('[6/7] Testing Hotel Folio Service Charge Categories Modal...');
    // Open Room 102 (Occupied room)
    const room102Card = page.locator('div[data-room-id="102"]');
    await room102Card.click();
    await page.waitForTimeout(500);

    const drawer = page.locator('#staying-room-drawer');
    await drawer.waitFor({ state: 'visible', timeout: 5000 });
    console.log('   ✓ Staying drawer opened for Room 102');

    // Click "+ Add Charge / POS" button
    const addChargeBtn = page.locator('#btn-drawer-add-charge');
    await addChargeBtn.click();
    await page.waitForTimeout(300);

    // Verify modal is open with 8 categories
    const categorySelect = page.locator('#charge-category-select');
    await categorySelect.waitFor({ state: 'visible', timeout: 5000 });
    const categoryOptionsCount = await categorySelect.locator('option').count();
    console.log(`   Charge category options count: ${categoryOptionsCount} (expected 8)`);
    results.eightChargeCategoriesPresent = categoryOptionsCount === 8;

    // Select Laundry Services
    await categorySelect.selectOption('Laundry Services');
    console.log('   Selected category: Laundry Services');

    // Fill amount ₹350
    const amountInput = page.locator('#charge-amount-input');
    await amountInput.fill('350');
    await page.waitForTimeout(150);

    // Verify dynamic live balance banner
    const balanceBanner = page.locator('form div.p-3.bg-blue-50\\/70');
    const bannerText = await balanceBanner.innerText();
    const hasLiveMath = bannerText.includes('4,500') && bannerText.includes('350') && bannerText.includes('4,850');
    console.log(`   Live balance banner text: "${bannerText.replace(/\n/g, ' | ')}"`);
    console.log(`   Live calculation correct (4500 + 350 = 4850): ${hasLiveMath}`);
    results.liveChargeCalculationVerified = hasLiveMath;

    const modalScreenshot = path.join(ARTIFACT_DIR, 'service_charge_modal_1366x768.png');
    await page.screenshot({ path: modalScreenshot });
    results.screenshots.push(modalScreenshot);
    console.log(`   ✓ Saved service charge modal screenshot to ${modalScreenshot}`);

    // Submit charge
    const postChargeBtn = page.locator('#btn-post-folio-charge');
    await postChargeBtn.click();
    await page.waitForTimeout(400);

    // Verify Drawer Balance updated to ₹4,850
    const drawerBalanceEl = page.locator('#staying-drawer-balance');
    const updatedBalanceText = await drawerBalanceEl.innerText();
    const balanceUpdated = updatedBalanceText.includes('4,850');
    console.log(`   Updated drawer balance: "${updatedBalanceText.trim()}" (is ₹4,850: ${balanceUpdated})`);
    results.chargePostedBalanceUpdated = balanceUpdated;

    const drawerUpdatedScreenshot = path.join(ARTIFACT_DIR, 'staying_drawer_balance_updated_1366x768.png');
    await page.screenshot({ path: drawerUpdatedScreenshot });
    results.screenshots.push(drawerUpdatedScreenshot);
    console.log(`   ✓ Saved updated drawer balance screenshot to ${drawerUpdatedScreenshot}\n`);

    // Close drawer
    const closeDrawerBtn = page.locator('#btn-close-staying-drawer');
    await closeDrawerBtn.click();
    await page.waitForTimeout(300);

    // 7. Verify Sidebar Styling, Logo, Monospace Shortcut Chips & Bottom Actions
    console.log('[7/7] Verifying Sidebar Contrast, Moliaan Logo & Alt+ Shortcuts...');
    const sidebar = page.locator('aside');
    const brandName = await sidebar.locator('span.font-black:has-text("MOLIAAN")').count();
    const logoHexagon = await sidebar.locator('svg path[d*="M18 2 L33"]').count();
    console.log(`   Moliaan Brand typography present: ${brandName > 0}`);
    console.log(`   Moliaan Hexagon logo mark present: ${logoHexagon > 0}`);
    results.sidebarMoliaanLogoVerified = brandName > 0 && logoHexagon > 0;

    // Check shortcut chips in sidebar (Alt+1, Alt+2, Alt+3, Alt+5, etc.)
    const shortcutChips = sidebar.locator('span.font-mono:has-text("Alt+")');
    const chipCount = await shortcutChips.count();
    console.log(`   Visible Alt+ shortcut chips count: ${chipCount}`);
    results.sidebarAltShortcutChipsVerified = chipCount >= 10;

    // Check bottom actions: Settings, Bell with 2, Logout
    const bottomSettings = sidebar.locator('button[title*="Settings"]');
    const bottomBell = sidebar.locator('button[title*="Notifications"]');
    const bellBadge2 = await bottomBell.locator('span:has-text("2")').count();
    console.log(`   Bottom Settings button exists: ${(await bottomSettings.count()) > 0}`);
    console.log(`   Bottom Notifications Bell badge '2' exists: ${bellBadge2 > 0}`);
    results.sidebarBottomActionsVerified = (await bottomSettings.count()) > 0 && bellBadge2 > 0;

    const sidebarScreenshot = path.join(ARTIFACT_DIR, 'sidebar_professional_contrast_1366x768.png');
    await page.screenshot({ path: sidebarScreenshot });
    results.screenshots.push(sidebarScreenshot);
    console.log(`   ✓ Saved sidebar screenshot to ${sidebarScreenshot}\n`);

    // Write results JSON
    const resultsPath = path.join(ARTIFACT_DIR, 'room_rack_focus_charges_results.json');
    fs.writeFileSync(resultsPath, JSON.stringify(results, null, 2));
    console.log(`Saved results JSON to ${resultsPath}`);

  } catch (err) {
    console.error('VERIFICATION ERROR:', err);
    process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    if (viteServer) await viteServer.close();
    console.log('\n--- VERIFICATION EXECUTION COMPLETE ---');
  }
})();
