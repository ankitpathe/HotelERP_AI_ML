const { createServer } = require('vite');
const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');

const artifactDir = 'C:\\Users\\Anil Jangir\\.gemini\\antigravity\\brain\\0e542903-da63-41b0-964b-583fc2978156';

(async () => {
  console.log('--- STARTING HEADED PLAYWRIGHT VERIFICATION: EXECUTIVE MOCKUP UI ---');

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
    darkNavySidebarRendered: false,
    topHeaderMockupMatching: false,
    top4HeroKpiCardsRendered: false,
    secondary4MetricCardsRendered: false,
    roomActivityTableRendered: false,
    upcomingReservationsRendered: false,
    partnerAdAndLivePulseRendered: false,
    recentReservationsTableRendered: false,
    alertsAndNotificationsRendered: false,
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
    await page.goto('http://localhost:5173/dashboard', { waitUntil: 'networkidle', timeout: 25000 });
    await page.waitForTimeout(1500);

    // 1. Check Sidebar
    console.log('\n[2/5] Validating Dark Navy Sidebar & Active Module Pill...');
    const sidebarInfo = await page.evaluate(() => {
      const aside = document.querySelector('aside');
      const activeBtn = aside ? aside.querySelector('button.bg-blue-600') : null;
      const brand = aside ? aside.innerText.toUpperCase().includes('MOLIAAN') && aside.innerText.toUpperCase().includes('HOTEL ERP') : false;
      const userCard = aside ? aside.innerText.includes('Rahul Sharma') && aside.innerText.includes('General Manager') : false;
      return {
        found: !!aside,
        brand,
        userCard,
        activeText: activeBtn ? activeBtn.innerText.trim() : ''
      };
    });
    console.log('Sidebar Info:', sidebarInfo);
    if (sidebarInfo.found && sidebarInfo.brand && sidebarInfo.userCard && sidebarInfo.activeText.includes('Dashboard')) {
      console.log('✓ PASS: Dark Navy Sidebar with brand and active Dashboard pill rendered.');
      results.darkNavySidebarRendered = true;
    }

    // 2. Check Top Header
    console.log('\n[3/5] Validating Top Header...');
    const headerInfo = await page.evaluate(() => {
      const header = document.querySelector('header');
      if (!header) return { found: false };
      const text = header.innerText;
      return {
        found: true,
        hasSearch: text.includes('Search: guest, invoice, room, food, routes...'),
        hasShiftCash: text.includes('Shift Cash:'),
        hasDateOrTime: text.includes('Nov') || text.includes('PM') || text.includes('AM')
      };
    });
    console.log('Header Info:', headerInfo);
    if (headerInfo.found && headerInfo.hasSearch && headerInfo.hasShiftCash) {
      console.log('✓ PASS: Top Header matching mockup controls rendered.');
      results.topHeaderMockupMatching = true;
    }

    // 3. Check Dashboard Cards & Tables
    console.log('\n[4/5] Validating Dashboard Hero Cards, Metric Cards, and Sections...');
    const dashboardCards = await page.evaluate(() => {
      const bodyText = document.body.innerText;
      return {
        hasRoomOccupancy: bodyText.includes('Room Occupancy') && bodyText.includes('13% Active'),
        hasRevenue: bodyText.includes("Today's Revenue") && bodyText.includes('+12% vs yday'),
        hasRestaurantSales: bodyText.includes('Restaurant Pos Sales') && bodyText.includes('+8%'),
        hasTotalCollections: bodyText.includes('Total Collections') && bodyText.includes('Shift Received'),
        hasTodaysBookings: bodyText.includes("Today's Bookings") && bodyText.includes('+20%'),
        hasInHouseGuests: bodyText.includes('In-House Guests') && bodyText.includes('Stay Over'),
        hasPendingTasks: bodyText.includes('Pending Tasks') && bodyText.includes('View All →'),
        hasMaintenance: bodyText.includes('Maintenance') && bodyText.includes('Action Required'),
        hasRoomActivity: bodyText.includes('Room Activity & Arrivals') && bodyText.includes('Vikramaditya Roy'),
        hasUpcoming: bodyText.includes('Upcoming Reservations') && bodyText.includes('Rajesh Agarwal'),
        hasPartnerAd: bodyText.includes('300TC Egyptian Hotel Linen Supply') || bodyText.includes('Partner Offer • Live'),
        hasLivePulse: bodyText.includes('Hotel Live Pulse') && bodyText.includes('AUTO-SYNC'),
        hasRecentReservations: bodyText.includes('Recent Reservations') && bodyText.includes('Harish Choudhury'),
        hasAlerts: bodyText.includes('Alerts & Notifications') && bodyText.includes('Luxury Toiletries Kit')
      };
    });
    console.log('Dashboard Content Verification:', dashboardCards);

    if (dashboardCards.hasRoomOccupancy && dashboardCards.hasRevenue && dashboardCards.hasRestaurantSales && dashboardCards.hasTotalCollections) {
      results.top4HeroKpiCardsRendered = true;
      console.log('✓ PASS: 4 Hero KPI Cards rendered.');
    }
    if (dashboardCards.hasTodaysBookings && dashboardCards.hasInHouseGuests && dashboardCards.hasPendingTasks && dashboardCards.hasMaintenance) {
      results.secondary4MetricCardsRendered = true;
      console.log('✓ PASS: 4 Secondary Metric Cards rendered.');
    }
    if (dashboardCards.hasRoomActivity) {
      results.roomActivityTableRendered = true;
      console.log('✓ PASS: Room Activity & Arrivals Table rendered.');
    }
    if (dashboardCards.hasUpcoming) {
      results.upcomingReservationsRendered = true;
      console.log('✓ PASS: Upcoming Reservations Section rendered.');
    }
    if (dashboardCards.hasPartnerAd && dashboardCards.hasLivePulse) {
      results.partnerAdAndLivePulseRendered = true;
      console.log('✓ PASS: Partner Offer Ad Card & Hotel Live Pulse rendered.');
    }
    if (dashboardCards.hasRecentReservations) {
      results.recentReservationsTableRendered = true;
      console.log('✓ PASS: Recent Reservations Table rendered.');
    }
    if (dashboardCards.hasAlerts) {
      results.alertsAndNotificationsRendered = true;
      console.log('✓ PASS: Alerts & Notifications Section rendered.');
    }

    // 4. Capture High-Resolution Screenshot
    console.log('\n[5/5] Capturing High-Resolution Screenshot...');
    const screenshotPath = path.join(artifactDir, 'dashboard_executive_mockup_1366x768.png');
    await page.screenshot({ path: screenshotPath, fullPage: true });
    console.log(`Saved screenshot: ${screenshotPath}`);

    if (consoleErrors.length === 0) {
      results.zeroConsoleErrors = true;
      console.log('✓ PASS: Zero console errors logged.');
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
  console.log('EXECUTIVE MOCKUP UI TEST RESULTS:');
  console.log('============================================================');
  Object.entries(results).forEach(([k, v]) => {
    console.log(`${v ? '✓ PASS' : '✗ FAIL'}: ${k}`);
  });

  const allPassed = Object.values(results).every(v => v === true);
  console.log(`\nOVERALL STATUS: ${allPassed ? 'ALL 10 VERIFICATIONS PASSED (100%)' : 'SOME CHECKS FAILED'}`);

  // Write results JSON
  fs.writeFileSync(
    path.join(artifactDir, 'dashboard_executive_mockup_results.json'),
    JSON.stringify({ timestamp: new Date().toISOString(), results, consoleErrors }, null, 2)
  );

  process.exit(allPassed ? 0 : 1);
})();
