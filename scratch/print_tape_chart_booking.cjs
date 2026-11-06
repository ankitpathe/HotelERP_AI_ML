const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/ReservationCalendarModule.jsx', 'utf8');

const idx = code.indexOf('booking.guestName');
if (idx !== -1) {
  console.log(code.substring(idx - 100, idx + 800));
}
