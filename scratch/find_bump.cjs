const fs = require('fs');
const code = fs.readFileSync('src/Components/User/Modules/KitchenKOTModule.jsx', 'utf8');
const lines = code.split('\n');

// Find bump/status transition handlers
lines.forEach((l, i) => {
  if (/bump|Bump|status.*ticket|ticket.*status|handleTicket|setTicket|markAs|markReady|handleStage|stage.*change|transition/i.test(l)) {
    console.log(`${i+1}: ${l.trim()}`);
  }
});
