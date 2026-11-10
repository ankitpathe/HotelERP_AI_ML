const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/PurchaseSuppliersModule.jsx', 'utf8');

// 1. LocalStorage keys
const lsKeys = new Set();
const lsRe = /localStorage\.(getItem|setItem)\(['"]([^'"]+)['"]/g;
let m;
while ((m = lsRe.exec(code)) !== null) lsKeys.add(m[2]);
console.log('LocalStorage keys:', [...lsKeys]);

// 2. Modals & tabs
const lines = code.split('\n');
lines.forEach((l, idx) => {
  if (l.includes('useState') && (l.includes('Modal') || l.includes('Tab') || l.includes('tab') || l.includes('show') || l.includes('open'))) {
    console.log(`${idx+1}: ${l.trim()}`);
  }
});
