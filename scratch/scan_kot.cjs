const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/KitchenKOTModule.jsx', 'utf8');

// LocalStorage keys
const lsKeys = new Set();
const lsRe = /localStorage\.(getItem|setItem)\(['"]([^'"]+)['"]/g;
let m;
while ((m = lsRe.exec(code)) !== null) lsKeys.add(m[2]);
console.log('LocalStorage keys:', [...lsKeys]);

// Key feature checks
const checks = {
  keydownListener: /addEventListener\(['"]keydown/.test(code),
  setInterval: /setInterval/.test(code),
  clearInterval: /clearInterval/.test(code),
  bumpHandler: /bump|Bump|BUMP/.test(code),
  filterButtons: /Dine.In|Takeaway|Pending|Preparing|Ready/.test(code),
  timerDisplay: /MM:SS|elapsed|prep.?time|cooking.?time/i.test(code),
  windowPrint: /window\.print/.test(code),
  iframePrint: /iframe.*print|print.*iframe/i.test(code),
  escapeKey: /Escape/.test(code),
  searchInput: /search|Search/.test(code),
  delayAlert: /delay|Delay|urgent|Urgent|overdue|warning/i.test(code),
};

for (const [k, v] of Object.entries(checks)) {
  console.log(`${v ? '✓' : '✗'} ${k}`);
}

// Find the main KOT storage key used
const kotKeys = [...code.matchAll(/moliaan_kot[^\s'"]+/g)].map(m => m[0]);
const uniqueKotKeys = [...new Set(kotKeys)];
console.log('\nKOT storage keys found:', uniqueKotKeys);
