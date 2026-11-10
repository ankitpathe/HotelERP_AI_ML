const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/StockInventoryModule.jsx', 'utf8');
const lines = code.split('\n');

// Find useState for modals
lines.forEach((l, idx) => {
  if (l.includes('useState') && (l.includes('Modal') || l.includes('show') || l.includes('open') || l.includes('Filter'))) {
    console.log(`${idx+1}: ${l.trim()}`);
  }
});

// Find print functions
lines.forEach((l, idx) => {
  if (l.includes('Print') || l.includes('print')) {
    if (l.includes('const') || l.includes('function') || l.includes('handle')) {
      console.log(`Print: ${idx+1}: ${l.trim()}`);
    }
  }
});
