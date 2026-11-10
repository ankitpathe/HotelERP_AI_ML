const { chromium } = require('playwright-core');

async function verifyHeights() {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true
  });

  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto('http://localhost:5173/housekeeping', { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(1000);

  const heroButtons = await page.evaluate(() => {
    const ids = [
      'btn-assign-staff',
      'btn-dispatch-all',
      'btn-report-defect',
      'btn-print-duty-roster',
      'btn-export-csv'
    ];
    return ids.map(id => {
      const el = document.querySelector(`[data-testid="${id}"]`);
      if (!el) return { id, exists: false };
      const rect = el.getBoundingClientRect();
      const style = window.getComputedStyle(el);
      return {
        id,
        exists: true,
        height: Math.round(rect.height),
        whiteSpace: style.whiteSpace,
        text: el.innerText.replace(/\s+/g, ' ').trim()
      };
    });
  });

  const filterPills = await page.evaluate(() => {
    const floorPills = [...document.querySelectorAll('[data-testid^="floor-tab-"]')].map(el => {
      const rect = el.getBoundingClientRect();
      return {
        id: el.getAttribute('data-testid'),
        height: Math.round(rect.height),
        text: el.innerText.replace(/\s+/g, ' ').trim()
      };
    });

    const statusPills = [...document.querySelectorAll('[data-testid^="status-filter-"]')].map(el => {
      const rect = el.getBoundingClientRect();
      return {
        id: el.getAttribute('data-testid'),
        height: Math.round(rect.height),
        text: el.innerText.replace(/\s+/g, ' ').trim()
      };
    });

    const searchInput = document.querySelector('input[placeholder*="Search room"]');
    const searchHeight = searchInput ? Math.round(searchInput.getBoundingClientRect().height) : null;

    return { floorPills, statusPills, searchHeight };
  });

  console.log('\n--- HERO ACTION BUTTONS (Expected 36px) ---');
  console.log(JSON.stringify(heroButtons, null, 2));

  console.log('\n--- FILTER PILLS (Expected 32px) ---');
  console.log(JSON.stringify(filterPills, null, 2));

  const allHero36 = heroButtons.every(b => b.exists && b.height === 36);
  const allFloor32 = filterPills.floorPills.every(p => p.height === 32);
  const allStatus32 = filterPills.statusPills.every(p => p.height === 32);
  const search32 = filterPills.searchHeight === 32;

  console.log('\n=== VERIFICATION SUMMARY ===');
  console.log(`All Hero Buttons = 36px: ${allHero36}`);
  console.log(`All Floor Pills = 32px: ${allFloor32}`);
  console.log(`All Status Pills = 32px: ${allStatus32}`);
  console.log(`Search Input = 32px: ${search32}`);

  await browser.close();

  if (allHero36 && allFloor32 && allStatus32 && search32) {
    console.log('RESULT: 100% PERFECT ALIGNMENT PASSED');
    process.exit(0);
  } else {
    console.log('RESULT: MISMATCH DETECTED');
    process.exit(1);
  }
}

verifyHeights();
