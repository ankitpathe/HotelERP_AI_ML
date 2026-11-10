const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/PurchaseSuppliersModule.jsx', 'utf8');
const lines = code.split('\n');

// Find tab buttons
console.log('--- TAB BUTTONS ---');
lines.forEach((l, idx) => {
  if (l.includes('setActiveTab') || l.includes('activeTab ===')) {
    if (idx > 360 && idx < 600) {
      console.log(`${idx+1}: ${l.trim()}`);
    }
  }
});

// Find New Bill modal triggers & inputs
console.log('--- NEW BILL MODAL ---');
lines.forEach((l, idx) => {
  if (l.includes('showNewBillModal') || l.includes('setShowNewBillModal')) {
    console.log(`${idx+1}: ${l.trim()}`);
  }
});

// Find Print functions
console.log('--- PRINT ---');
lines.forEach((l, idx) => {
  if (/print/i.test(l)) {
    console.log(`${idx+1}: ${l.trim()}`);
  }
});
