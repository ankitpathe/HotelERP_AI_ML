const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/RoomCleaningModule.jsx', 'utf8');

// 1. LocalStorage keys
const lsKeys = new Set();
const lsRe = /localStorage\.(getItem|setItem)\(['"]([^'"]+)['"]/g;
let m;
while ((m = lsRe.exec(code)) !== null) lsKeys.add(m[2]);
console.log('LocalStorage keys:', [...lsKeys]);

// 2. Modals and tabs
const lines = code.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('useState') && (l.includes('Modal') || l.includes('Filter') || l.includes('tab') || l.includes('Tab') || l.includes('show') || l.includes('open') || l.includes('selected'))) {
    console.log(`${idx+1}: ${l.trim()}`);
  }
});

// 3. Print functions
lines.forEach((l, idx) => {
  if (/print/i.test(l)) {
    console.log(`Print: ${idx+1}: ${l.trim()}`);
  }
});
