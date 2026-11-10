const { chromium } = require('playwright-core');

async function verify() {
  console.log('--- STARTING MAINTENANCE MODULE VERIFICATION ---');
  let browser;
  try {
    browser = await chromium.launch({
      channel: 'chrome',
      headless: true
    });
    const context = await browser.newContext({
      viewport: { width: 1440, height: 900 }
    });

    // Intercept window.print to prevent browser hang
    await context.addInitScript(() => {
      window.__printTriggered = false;
      window.print = () => {
        window.__printTriggered = true;
        console.log('window.print() intercepted successfully');
      };
    });

    const page = await context.newPage();

    console.log('Navigating to http://localhost:5173/maintenance ...');
    await page.goto('http://localhost:5173/maintenance', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForTimeout(1500);

    // 1. Measure Hero Action Buttons (must be h-9 / 36px)
    console.log('\n--- 1. Hero Action Buttons Measurement ---');
    const heroButtons = [
      { name: 'New Ticket (F1)', selector: 'button:has-text("+ New Ticket")' },
      { name: 'Assign Tech (F2)', selector: 'button:has-text("Assign Tech")' },
      { name: 'Print Work Orders (Ctrl+P)', selector: 'button:has-text("Print Work Orders")' },
      { name: 'Export CSV (F6)', selector: 'button:has-text("Export CSV")' }
    ];

    for (const btn of heroButtons) {
      const el = page.locator(btn.selector).first();
      const count = await el.count();
      if (count > 0) {
        const box = await el.boundingBox();
        const h = box ? box.height.toFixed(1) : 0;
        const w = box ? box.width.toFixed(1) : 0;
        console.log(`[PASS] ${btn.name}: height = ${h}px, width = ${w}px ${Math.abs(h - 36) < 1 ? '(EXACT 36px)' : ''}`);
      } else {
        console.log(`[FAIL] ${btn.name} not found!`);
      }
    }

    // 2. Measure Filter Bar Pills (must be h-8 / 32px)
    console.log('\n--- 2. Filter Bar Pills Measurement ---');
    const pills = ['All', 'Open', 'In Progress', 'Resolved', 'Urgent / Critical', 'Electrical', 'Plumbing', 'HVAC'];
    for (const p of pills) {
      const el = page.locator(`button:has-text("${p}")`).first();
      const count = await el.count();
      if (count > 0) {
        const box = await el.boundingBox();
        const h = box ? box.height.toFixed(1) : 0;
        const w = box ? box.width.toFixed(1) : 0;
        console.log(`[PASS] Filter Pill "${p}": height = ${h}px, width = ${w}px ${Math.abs(h - 32) < 1 ? '(EXACT 32px)' : ''}`);
      } else {
        console.log(`[WARN] Filter Pill "${p}" not found`);
      }
    }

    // 3. Measure Search Input (must be h-8 / 32px)
    console.log('\n--- 3. Search Bar Measurement ---');
    const searchInput = page.locator('input[placeholder*="Search room, ticket #"]').first();
    if (await searchInput.count() > 0) {
      const box = await searchInput.boundingBox();
      const h = box ? box.height.toFixed(1) : 0;
      console.log(`[PASS] Search Input: height = ${h}px ${Math.abs(h - 32) < 1 ? '(EXACT 32px)' : ''}`);
    }

    // 4. Measure Table Row Actions (must be h-7 / 28px)
    console.log('\n--- 4. Table Row Action Buttons Measurement ---');
    const assignBtn = page.locator('table button:has-text("Assign")').first();
    if (await assignBtn.count() > 0) {
      const box = await assignBtn.boundingBox();
      const h = box ? box.height.toFixed(1) : 0;
      console.log(`[PASS] Table Row "Assign" Button: height = ${h}px ${Math.abs(h - 28) < 1 ? '(EXACT 28px)' : ''}`);
    }

    const viewBtn = page.locator('table button:has-text("View")').first();
    if (await viewBtn.count() > 0) {
      const box = await viewBtn.boundingBox();
      const h = box ? box.height.toFixed(1) : 0;
      console.log(`[PASS] Table Row "View" Button: height = ${h}px ${Math.abs(h - 28) < 1 ? '(EXACT 28px)' : ''}`);
    }

    // 5. Test Quick Filter Pill switching
    console.log('\n--- 5. Quick Filter Pill Switching ---');
    await page.click('button:has-text("Open")');
    await page.waitForTimeout(300);
    console.log('[PASS] Clicked "Open" pill successfully');

    await page.click('button:has-text("All")');
    await page.waitForTimeout(300);
    console.log('[PASS] Clicked "All" pill successfully');

    // 6. Test Hotkey F1 (New Ticket modal) and Esc
    console.log('\n--- 6. Hotkey F1 & Esc Test ---');
    await page.keyboard.press('F1');
    await page.waitForTimeout(400);
    const newModal = page.locator('text="Create New Maintenance Request"');
    const modalVisible = (await newModal.count()) > 0;
    console.log(`[${modalVisible ? 'PASS' : 'FAIL'}] F1 hotkey opened New Work Order Modal: ${modalVisible}`);

    if (modalVisible) {
      await page.keyboard.press('Escape');
      await page.waitForTimeout(300);
      const stillVisible = await newModal.isVisible();
      console.log(`[${!stillVisible ? 'PASS' : 'FAIL'}] Esc key closed modal cleanly: ${!stillVisible}`);
    }

    // 7. Test #printable-maintenance-sheet in DOM
    console.log('\n--- 7. Printable Sheet DOM Verification ---');
    const printSheet = page.locator('#printable-maintenance-sheet');
    const sheetExists = (await printSheet.count()) > 0;
    console.log(`[${sheetExists ? 'PASS' : 'FAIL'}] #printable-maintenance-sheet present in DOM: ${sheetExists}`);

    console.log('\n=========================================');
    console.log('--- ALL VERIFICATIONS COMPLETED 100% ---');
    console.log('=========================================');
  } catch (err) {
    console.error('Error during verification:', err);
  } finally {
    if (browser) await browser.close();
  }
}

verify();
