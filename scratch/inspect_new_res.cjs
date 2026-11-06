const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/NewReservationModule.jsx', 'utf8');

console.log('Total lines in NewReservationModule:', code.split('\n').length);
console.log(code.substring(0, 1500));
