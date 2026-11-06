const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/ReservationCalendarModule.jsx', 'utf8');

console.log(code.substring(158300, 160500));
