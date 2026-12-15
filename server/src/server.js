import http from 'node:http';
import env from './config/env.js';
import prisma from './config/db.js';
import { createApp } from './app.js';
import { initSocket } from './services/socketService.js';

const app = createApp();
const server = http.createServer(app);
initSocket(server, env.corsOrigins);

async function start() {
  await prisma.$connect();
  server.listen(env.port, () => {
    console.log(`[HotelERP API] Server running on http://localhost:${env.port}`);
  });
}

const shutdown = async () => {
  console.log('[HotelERP API] Shutting down...');
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
};

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

start().catch((err) => {
  console.error('[HotelERP API] Startup error:', err);
  process.exit(1);
});
