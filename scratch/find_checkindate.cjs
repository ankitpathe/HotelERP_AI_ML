const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/NewReservationModule.jsx', 'utf8');

const regex = /checkInDate/gi;
let match;
while ((match = regex.exec(code)) !== null) {
  console.log('checkInDate at', match.index, ':', code.substring(match.index - 30, match.index + 80).replace(/\n/g, ' '));
}
