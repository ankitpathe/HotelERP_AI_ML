const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/ReservationCalendarModule.jsx', 'utf8');

const idx = code.indexOf('detailsModalOpen');
if (idx !== -1) {
  console.log('detailsModalOpen snippet:');
  console.log(code.substring(idx - 100, idx + 1500));
}

const idx2 = code.indexOf('showFolioDrawer');
if (idx2 !== -1) {
  console.log('showFolioDrawer snippet:');
  console.log(code.substring(idx2 - 100, idx2 + 1500));
}
