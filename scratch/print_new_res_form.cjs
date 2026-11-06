const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/NewReservationModule.jsx', 'utf8');

const idx = code.indexOf('checkInDate:');
if (idx !== -1) {
  console.log(code.substring(idx - 150, idx + 800));
}
