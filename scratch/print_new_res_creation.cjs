const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/NewReservationModule.jsx', 'utf8');

console.log('=== STATE INITIALIZATION ===');
console.log(code.substring(17600, 19200));

console.log('=== BOOKING CREATION ===');
console.log(code.substring(39500, 41200));
