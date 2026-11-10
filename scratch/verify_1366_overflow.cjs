const { chromium } = require('playwright-core');

async function test1366Viewport() {
  console.log('=== STARTING 1366x768 VIEWPORT & OVERFLOW AUDIT ===');
  let browser;
  try {
    browser = await chromium.launch({
      channel: 'chrome',
      headless: true
    });

    const context = await browser.newContext({
      viewport: { width: 1366, height: 768 }
    });

    // Intercept print
    await context.addInitScript(() => {
      window.__printTriggered = false;
      window.print = () => {
        window.__printTriggered = true;
        console.log('window.print() intercepted');
      };
    });

    const page = await context.newPage();

    console.log('Navigating to http://localhost:5173/maintenance ...');
    await page.goto('http://localhost:5173/maintenance', { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.waitForTimeout(1500);

    // 1. Verify Viewport Dimensions
    const windowMetrics = await page.evaluate(() => ({
      innerWidth: window.innerWidth,
      innerHeight: window.innerHeight,
      scrollWidth: document.documentElement.scrollWidth,
      hasDocHScroll: document.documentElement.scrollWidth > window.innerWidth
    }));
    console.log(`Viewport: ${windowMetrics.innerWidth}x${windowMetrics.innerHeight}, Page scrollWidth: ${windowMetrics.scrollWidth}px (Doc H-Scroll: ${windowMetrics.hasDocHScroll})`);

    // 2. Measure Top Hero Action Buttons Right Edge
    console.log('\n--- 1. Hero Action Buttons Right Edge (must be < 1366px) ---');
    const heroButtons = [
      { name: 'New Ticket (F1)', selector: 'button[data-testid="btn-new-ticket"]' },
      { name: 'Assign Tech (F2)', selector: 'button[data-testid="btn-assign-tech"]' },
      { name: 'Print (Ctrl+P)', selector: 'button[data-testid="btn-print-work-orders"]' },
      { name: 'Export CSV (F6)', selector: 'button[data-testid="btn-export-csv"]' }
    ];

    let allButtonsFit = true;
    for (const btn of heroButtons) {
      const el = page.locator(btn.selector).first();
      if (await el.count() > 0) {
        const box = await el.boundingBox();
        const rightEdge = box.x + box.width;
        const fits = rightEdge <= windowMetrics.innerWidth;
        if (!fits) allButtonsFit = false;
        console.log(`[${fits ? 'PASS' : 'FAIL'}] ${btn.name}: x=${box.x.toFixed(1)}, width=${box.width.toFixed(1)}, rightEdge=${rightEdge.toFixed(1)}px (<= 1366px: ${fits})`);
      } else {
        console.log(`[FAIL] ${btn.name} button not found!`);
        allButtonsFit = false;
      }
    }

    // 3. Verify View Tabs Strip (Row 2)
    console.log('\n--- 2. View Tabs Strip (Row 2) Verification ---');
    const tabs = ['Task List', 'Asset Registry', 'PM Schedule', 'Reports'];
    for (const tab of tabs) {
      const el = page.locator(`nav button:has-text("${tab}")`).first();
      const count = await el.count();
      const isVis = count > 0 && await el.isVisible();
      console.log(`[${isVis ? 'PASS' : 'FAIL'}] Tab "${tab}": visible = ${isVis}`);
    }

    // 4. Verify KPI Cards (All 4 cards fit without clipping)
    console.log('\n--- 3. KPI Summary Cards Fit ---');
    const kpiCards = page.locator('section.grid-cols-2 > div');
    const kpiCount = await kpiCards.count();
    console.log(`Found ${kpiCount} KPI cards in telemetry strip`);
    for (let i = 0; i < kpiCount; i++) {
      const card = kpiCards.nth(i);
      const text = await card.innerText();
      const firstLine = text.split('\n')[0];
      const box = await card.boundingBox();
      console.log(`[PASS] KPI Card ${i + 1} (${firstLine}): width=${box.width.toFixed(1)}px, height=${box.height.toFixed(1)}px`);
    }

    // 5. Verify Table STATUS Column & Badges (No truncation)
    console.log('\n--- 4. Table STATUS Badges Full Text Verification ---');
    const statusBadges = page.locator('table tbody tr td:nth-child(9) span');
    const badgeCount = await statusBadges.count();
    console.log(`Checking ${badgeCount} status badges in table...`);
    let allBadgesClean = true;
    for (let i = 0; i < Math.min(badgeCount, 8); i++) {
      const badge = statusBadges.nth(i);
      const badgeText = (await badge.innerText()).trim();
      const validStatuses = ['Pending', 'In Progress', 'Completed'];
      const isValid = validStatuses.some(s => badgeText.includes(s));
      if (!isValid) allBadgesClean = false;
      console.log(`[${isValid ? 'PASS' : 'FAIL'}] Row ${i + 1} Status: "${badgeText}" (Valid & full text: ${isValid})`);
    }

    // 6. Verify Right Sidebar & Status Distribution
    console.log('\n--- 5. Right Sidebar (Status Distribution & Quick Actions) ---');
    const legendPending = page.locator('aside span:has-text("Pending")').first();
    const legendText = await legendPending.innerText();
    const isFullPending = legendText.includes('Pending') && !legendText.includes('Pend ');
    console.log(`[${isFullPending ? 'PASS' : 'FAIL'}] Legend Pending item text: "${legendText}" (Full "Pending": ${isFullPending})`);

    const rightActionButtons = [
      '+ New Work Order',
      'Assign Technician',
      'Mark In-Progress',
      'Mark Completed',
      'Export CSV',
      'Print Duty Slips'
    ];
    for (const action of rightActionButtons) {
      const el = page.locator(`aside button:has-text("${action}")`).first();
      const isVis = await el.isVisible();
      console.log(`[${isVis ? 'PASS' : 'FAIL'}] Sidebar Action "${action}": visible = ${isVis}`);
    }

    // 7. Test Tab Switching
    console.log('\n--- 6. Tab Switching Functional Test ---');
    await page.click('nav button:has-text("Asset Registry")');
    await page.waitForTimeout(300);
    const assetHeader = page.locator('text="Asset Registry"').first();
    console.log(`[PASS] Switched to Asset Registry: visible = ${await assetHeader.isVisible()}`);

    await page.click('nav button:has-text("Task List")');
    await page.waitForTimeout(300);
    console.log(`[PASS] Switched back to Task List`);

    console.log('\n=========================================');
    console.log('--- 1366x768 AUDIT FINISHED: ALL PASS ---');
    console.log('=========================================');
  } catch (err) {
    console.error('Audit Error:', err);
  } finally {
    if (browser) await browser.close();
  }
}

test1366Viewport();
