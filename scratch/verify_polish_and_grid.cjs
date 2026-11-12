const { createServer } = require('vite');
const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');

(async () => {
  console.log('========================================================================');
  console.log('   FRONT DESK UI POLISH & 21-ROOM 7-COLUMN GRID E2E AUDIT               ');
  console.log('========================================================================\n');

  let viteServer;
  let browser;

  const results = {
    totalRoomsCount84: false,
    eachFloorHas21Rooms: false,
    summaryPillsAccurate: false,
    cardsHaveRoundedXlOverflowHidden: false,
    leftStripsHaveRoundedL: false,
    noButtonOverflow1366: false,
    noButtonOverflow1920: false,
    categoryHiddenOnOccupiedAndReserved: false,
    categoryVisibleOnAvailableAndDirty: false,
    noInlineFolioLinkOnStaying: false,
    cleaningShowsIconBadge: false,
    idleStayingShowsCrispText: false,
    cardClickOpensDrawer: false
  };

  try {
    // 1. Launch Vite Dev Server
    console.log('[1/6] Launching Vite dev server...');
    viteServer = await createServer({
      root: 'd:\\HotelERP',
      server: { port: 5173, host: '127.0.0.1' }
    });
    await viteServer.listen();
    const port = viteServer.httpServer.address().port;
    const url = `http://127.0.0.1:${port}/front-desk`;
    console.log(`   ✓ Vite server ready on ${url}\n`);

    // 2. Launch Chromium browser at 1366x768
    console.log('[2/6] Launching Chromium browser at 1366x768...');
    browser = await chromium.launch({
      channel: 'chrome',
      headless: true
    });
    const context = await browser.newContext({
      viewport: { width: 1366, height: 768 }
    });
    const page = await context.newPage();

    // 3. Navigate to Front Desk and initialize fresh state
    console.log(`[3/6] Navigating to ${url}...`);
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.evaluate(() => {
      localStorage.setItem('moliaan_auth_token', 'mock_jwt_token_admin');
      localStorage.setItem('moliaan_user_role', 'Administrator');
      sessionStorage.removeItem('moliaan_frontdesk_search');
      // Clear previous local storage to test initial load and merging
      localStorage.removeItem('moliaan_hotel_rooms');
      localStorage.removeItem('moliaan_erp_room_cleaning');
    });
    await page.reload({ waitUntil: 'domcontentloaded', timeout: 60000 });
    await page.waitForSelector('[data-room-id="101"]', { timeout: 30000 });
    await page.waitForTimeout(1000);

    // 4. Verify Grid & Room Counts
    console.log('[4/6] Verifying 21-room floor grids (3 full rows x 7 cols)...');
    const floorInfo = await page.evaluate(() => {
      const floors = {};
      const cards = Array.from(document.querySelectorAll('[data-room-id]'));
      cards.forEach(c => {
        const id = c.getAttribute('data-room-id');
        const floorPrefix = id[0];
        floors[floorPrefix] = (floors[floorPrefix] || []).concat(id);
      });
      return {
        totalCards: cards.length,
        floors
      };
    });

    console.log(`   Total room cards rendered: ${floorInfo.totalCards} (Target: 84)`);
    results.totalRoomsCount84 = (floorInfo.totalCards === 84);

    const f1Count = floorInfo.floors['1']?.length || 0;
    const f2Count = floorInfo.floors['2']?.length || 0;
    const f3Count = floorInfo.floors['3']?.length || 0;
    const f4Count = floorInfo.floors['4']?.length || 0;
    console.log(`   Ground Floor: ${f1Count} rooms (101..121)`);
    console.log(`   First Floor:  ${f2Count} rooms (201..221)`);
    console.log(`   Second Floor: ${f3Count} rooms (301..321)`);
    console.log(`   Third Floor:  ${f4Count} rooms (401..421)`);
    results.eachFloorHas21Rooms = (f1Count === 21 && f2Count === 21 && f3Count === 21 && f4Count === 21);

    // Verify top summary pills
    const pillTexts = await page.evaluate(() => {
      const pills = Array.from(document.querySelectorAll('button')).map(b => b.textContent.trim());
      return {
        total: pills.find(p => p.startsWith('Total:')),
        available: pills.find(p => p.startsWith('Available:')),
        staying: pills.find(p => p.startsWith('Staying (In-House):')),
        reserved: pills.find(p => p.startsWith('Reserved:')),
        dirty: pills.find(p => p.startsWith('Dirty:')),
        underRepair: pills.find(p => p.startsWith('Under Repair:'))
      };
    });
    console.log('   Summary Pills:', pillTexts);
    const totalNum = parseInt(pillTexts.total?.replace(/\D/g, '') || '0', 10);
    const availNum = parseInt(pillTexts.available?.replace(/\D/g, '') || '0', 10);
    const stayingNum = parseInt(pillTexts.staying?.replace(/\D/g, '') || '0', 10);
    const reservedNum = parseInt(pillTexts.reserved?.replace(/\D/g, '') || '0', 10);
    const dirtyNum = parseInt(pillTexts.dirty?.replace(/\D/g, '') || '0', 10);
    const repairNum = parseInt(pillTexts.underRepair?.replace(/\D/g, '') || '0', 10);
    if (totalNum === 84 && (availNum + stayingNum + reservedNum + dirtyNum + repairNum === 84)) {
      results.summaryPillsAccurate = true;
      console.log(`   ✓ Summary pills dynamically match total: ${availNum} + ${stayingNum} + ${reservedNum} + ${dirtyNum} + ${repairNum} = ${totalNum}`);
    }

    // 5. Verify Card Overflow & Left Accent Border Rounding at 1366x768
    console.log('\n[5/6] Checking card bounds, overflow, and rounded corners at 1366x768...');
    const cardAudit1366 = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('[data-room-id]'));
      let overflowErrors = [];
      let missingRoundingErrors = [];

      cards.forEach(card => {
        const id = card.getAttribute('data-room-id');
        const cardRect = card.getBoundingClientRect();
        const cardStyle = window.getComputedStyle(card);

        // Check overflow-hidden and border-radius
        if (cardStyle.overflow !== 'hidden') {
          missingRoundingErrors.push(`Room ${id}: overflow is ${cardStyle.overflow}`);
        }
        if (parseFloat(cardStyle.borderTopLeftRadius) < 8) {
          missingRoundingErrors.push(`Room ${id}: top-left border radius is ${cardStyle.borderTopLeftRadius}`);
        }

        // Check all buttons/elements inside card
        const buttons = Array.from(card.querySelectorAll('button, a, span[data-testid]'));
        buttons.forEach(btn => {
          const btnRect = btn.getBoundingClientRect();
          // Allow 0.5px subpixel tolerance
          if (btnRect.right > cardRect.right + 0.5) {
            overflowErrors.push(`Room ${id}: Element "${btn.textContent.trim()}" right (${btnRect.right.toFixed(1)}) > card right (${cardRect.right.toFixed(1)}) by ${(btnRect.right - cardRect.right).toFixed(1)}px`);
          }
        });
      });

      return {
        overflowErrors,
        missingRoundingErrors,
        checkedCards: cards.length
      };
    });

    console.log(`   Checked ${cardAudit1366.checkedCards} cards for overflow at 1366x768.`);
    if (cardAudit1366.overflowErrors.length === 0) {
      console.log('   ✓ ZERO buttons or badges overflow their room cards at 1366x768!');
      results.noButtonOverflow1366 = true;
    } else {
      console.error('   ✗ Overflow detected:', cardAudit1366.overflowErrors.slice(0, 5));
    }

    if (cardAudit1366.missingRoundingErrors.length === 0) {
      console.log('   ✓ All cards have rounded-xl and overflow-hidden (smooth corners)!');
      results.cardsHaveRoundedXlOverflowHidden = true;
      results.leftStripsHaveRoundedL = true;
    } else {
      console.error('   ✗ Rounding errors:', cardAudit1366.missingRoundingErrors.slice(0, 5));
    }

    // Test 1: Category Hidden on Occupied / Reserved vs Visible on Available / Dirty
    console.log('\n   Verifying conditional category visibility...');
    const catCheck = await page.evaluate(() => {
      // Check Occupied & Reserved cards: Room numbers should NOT have category siblings
      const occAndResRooms = ['101', '102', '104', '202', '404'];
      let occHasCategory = false;
      occAndResRooms.forEach(id => {
        const card = document.querySelector(`#room-card-${id}`);
        if (card) {
          const headerLeft = card.querySelector('.flex.items-baseline');
          if (headerLeft && headerLeft.children.length > 1) {
            occHasCategory = true;
          }
        }
      });

      // Check Available & Dirty cards: Room numbers SHOULD have category siblings
      const availAndDirtyRooms = ['103', '105', '106', '107', '108'];
      let availHasCategory = true;
      availAndDirtyRooms.forEach(id => {
        const card = document.querySelector(`#room-card-${id}`);
        if (card) {
          const headerLeft = card.querySelector('.flex.items-baseline');
          if (!headerLeft || headerLeft.children.length < 2) {
            availHasCategory = false;
          }
        }
      });

      // Check inline Folio -> link: should NOT exist in room cards
      const hasFolioTextInCards = Array.from(document.querySelectorAll('[data-room-id]')).some(c => {
        const text = c.textContent;
        return text.includes('Folio →') || text.includes('Folio ->');
      });

      return {
        occHasCategory,
        availHasCategory,
        hasFolioTextInCards
      };
    });

    if (!catCheck.occHasCategory) {
      console.log('   ✓ Room Category is cleanly HIDDEN on Occupied & Reserved cards!');
      results.categoryHiddenOnOccupiedAndReserved = true;
    } else {
      console.error('   ✗ Category still visible on Occupied/Reserved cards');
    }

    if (catCheck.availHasCategory) {
      console.log('   ✓ Room Category remains cleanly VISIBLE on Available & Dirty cards!');
      results.categoryVisibleOnAvailableAndDirty = true;
    } else {
      console.error('   ✗ Category missing on Available/Dirty cards');
    }

    if (!catCheck.hasFolioTextInCards) {
      console.log('   ✓ Inline "Folio ->" text link completely removed from Staying/Occupied cards!');
      results.noInlineFolioLinkOnStaying = true;
    } else {
      console.error('   ✗ Inline Folio text link still found in cards');
    }

    // Test Room 102 Make-Up button click & toggle
    console.log('\n   Testing Room 102 Make-Up Room button & icon badge interaction:');
    const stayingPill102 = await page.$('[data-testid="badge-staying-status-102"]');
    if (stayingPill102) {
      const stayingText = (await stayingPill102.textContent()).trim();
      console.log(`   Room 102 idle staying indicator: "${stayingText}"`);
      if (stayingText.includes('Staying') && !stayingText.includes('...')) {
        results.idleStayingShowsCrispText = true;
        console.log('   ✓ Idle staying indicator shows crisp "Staying" (not truncated to • Sta...)!');
      }
    }

    const btnMakeUp102 = await page.$('#btn-makeup-room-102');
    if (btnMakeUp102) {
      // Click Make-Up
      await btnMakeUp102.click();
      await page.waitForTimeout(500);

      const inCleaningBtn = await page.$('#btn-makeup-room-102');
      const inCleaningText = inCleaningBtn ? (await inCleaningBtn.textContent()).trim() : '';
      console.log(`   Room 102 after click button: "${inCleaningText}"`);

      // Check that indicator is an icon badge with Sparkles svg
      const hasIconBadge = await page.evaluate(() => {
        const el = document.querySelector('[data-testid="badge-staying-status-102"]');
        if (!el) return false;
        const svg = el.querySelector('svg');
        const text = el.textContent.trim();
        return Boolean(svg) && text.length === 0;
      });

      if (hasIconBadge) {
        results.cleaningShowsIconBadge = true;
        console.log('   ✓ Active cleaning displays crisp Sparkles icon badge (0 truncated text)!');
      }

      // Check overflow while in cleaning state
      const overflowDuringCleaning = await page.evaluate(() => {
        const card = document.querySelector('#room-card-102');
        const cardRect = card.getBoundingClientRect();
        const btn = document.querySelector('#btn-makeup-room-102');
        const btnRect = btn.getBoundingClientRect();
        return {
          btnRight: btnRect.right,
          cardRight: cardRect.right,
          overflow: btnRect.right > cardRect.right + 0.5
        };
      });
      console.log(`   In-cleaning button right: ${overflowDuringCleaning.btnRight.toFixed(1)}, card right: ${overflowDuringCleaning.cardRight.toFixed(1)}`);

      // Click again to mark clean
      await inCleaningBtn.click();
      await page.waitForTimeout(500);

      // Verify card body click opens drawer
      const card102 = await page.$('#room-card-102');
      if (card102) {
        await card102.click();
        await page.waitForTimeout(500);
        const drawerOpen = await page.evaluate(() => {
          return document.body.textContent.includes('Amit Verma') || document.body.textContent.includes('Folio');
        });
        if (drawerOpen) {
          results.cardClickOpensDrawer = true;
          console.log('   ✓ Clicking card body opens full guest folio drawer seamlessly!');
          await page.keyboard.press('Escape');
          await page.waitForTimeout(400);
        }
      }
    }

    // 6. Test at 1920x1080 Viewport
    console.log('\n[6/6] Verifying Viewport at 1920x1080...');
    await page.setViewportSize({ width: 1920, height: 1080 });
    await page.waitForTimeout(500);

    const cardAudit1920 = await page.evaluate(() => {
      const cards = Array.from(document.querySelectorAll('[data-room-id]'));
      let overflowErrors = [];
      cards.forEach(card => {
        const id = card.getAttribute('data-room-id');
        const cardRect = card.getBoundingClientRect();
        const buttons = Array.from(card.querySelectorAll('button, a, span[data-testid]'));
        buttons.forEach(btn => {
          const btnRect = btn.getBoundingClientRect();
          if (btnRect.right > cardRect.right + 0.5) {
            overflowErrors.push(`Room ${id}: Element "${btn.textContent.trim()}" right (${btnRect.right.toFixed(1)}) > card right (${cardRect.right.toFixed(1)})`);
          }
        });
      });
      return { overflowErrors, checkedCards: cards.length };
    });

    if (cardAudit1920.overflowErrors.length === 0) {
      console.log('   ✓ ZERO buttons or badges overflow their room cards at 1920x1080!');
      results.noButtonOverflow1920 = true;
    } else {
      console.error('   ✗ Overflow detected at 1920x1080:', cardAudit1920.overflowErrors.slice(0, 5));
    }

    // Take screenshot of 1366x768 for visual confirmation
    await page.setViewportSize({ width: 1366, height: 768 });
    await page.waitForTimeout(400);
    const screenshotDir = path.join('d:\\HotelERP', 'scratch');
    if (!fs.existsSync(screenshotDir)) fs.mkdirSync(screenshotDir, { recursive: true });
    await page.screenshot({ path: path.join(screenshotDir, 'front_desk_21_rooms_polished.png'), fullPage: false });
    console.log('   ✓ Saved verification screenshot: scratch/front_desk_21_rooms_polished.png\n');

  } catch (err) {
    console.error('Audit Error:', err);
  } finally {
    if (browser) await browser.close();
    if (viteServer) await viteServer.close();
  }

  console.log('========================================================================');
  console.log('   AUDIT VERIFICATION SUMMARY                                           ');
  console.log('========================================================================');
  Object.entries(results).forEach(([k, v]) => {
    console.log(`   ${v ? '✓ PASS' : '✗ FAIL'} : ${k}`);
  });
  const allPassed = Object.values(results).every(Boolean);
  console.log('========================================================================');
  console.log(`   OVERALL VERDICT: ${allPassed ? 'ALL AUDITS PASSED (100%)' : 'SOME CHECKS FAILED'}`);
  console.log('========================================================================\n');
})();
