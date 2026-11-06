const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/RoomRackModule.jsx', 'utf8');

const idx = code.indexOf("viewMode === 'LIST'");
if (idx !== -1) {
  console.log(code.substring(idx - 50, idx + 2000));
}
