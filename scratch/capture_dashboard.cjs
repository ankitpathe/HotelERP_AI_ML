const { chromium } = require('playwright-core');
const path = require('path');
const fs = require('fs');

const viewports = [
  { name: '1366x768', width: 1366, height: 768 },
  { name: '1920x1080', width: 1920, height: 1080 },
  { name: '1280x720', width: 1280, height: 720 },
];

const mode = process.argv[2] || 'before'; // 'before' or 'after'
const artifactDir = 'C:\\Users\\Anil Jangir\\.gemini\\antigravity\\brain\\0e542903-da63-41b0-964b-583fc2978156';

(async () => {
  const browser = await chromium.launch({
    channel: 'chrome',
    headless: true
  });
  for (const vp of viewports) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1,
    });
    const page = await context.newPage();
    try {
      await page.goto('http://localhost:5173/dashboard', { waitUntil: 'networkidle', timeout: 15000 });
      await page.waitForTimeout(1000); // Wait for animations & icons

      const filename = `dashboard_${mode}_${vp.width}x${vp.height}.png`;
      const scratchPath = path.join(__dirname, filename);
      await page.screenshot({ path: scratchPath, fullPage: false });

      // Also copy to artifact dir if exists
      if (fs.existsSync(artifactDir)) {
        const dest = path.join(artifactDir, filename);
        fs.copyFileSync(scratchPath, dest);
      }
      console.log(`Saved screenshot for ${vp.name} (${mode}) to ${scratchPath}`);
    } catch (err) {
      console.error(`Failed to capture ${vp.name}:`, err.message);
    } finally {
      await context.close();
    }
  }
  await browser.close();
  console.log('Capture complete!');
})();
