const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/ReservationCalendarModule.jsx', 'utf8');

const regex = /b\.guestName|bk\.guestName|item\.guestName/g;
let match;
while ((match = regex.exec(code)) !== null) {
  console.log('Match at', match.index, ':', code.substring(match.index - 40, match.index + 120).replace(/\n/g, ' '));
}
