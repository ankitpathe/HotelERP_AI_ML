const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/StockInventoryModule.jsx', 'utf8');

// 1. LocalStorage keys
const lsKeys = new Set();
const lsRe = /localStorage\.(getItem|setItem)\(['"]([^'"]+)['"]/g;
let m;
while ((m = lsRe.exec(code)) !== null) lsKeys.add(m[2]);
console.log('LocalStorage keys:', [...lsKeys]);

// 2. Modals and Action buttons
const lines = code.split('\n');
console.log('Total Lines:', lines.length);

lines.forEach((l, idx) => {
  if (l.includes('modal') || l.includes('Modal') || l.includes('Stock In') || l.includes('Add Item') || l.includes('print') || l.includes('Print')) {
    if (idx < 300 || idx > lines.length - 200 || (idx > 500 && idx < 700)) {
      console.log(`${idx+1}: ${l.trim()}`);
    }
  }
});
