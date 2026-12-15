import { Server } from 'socket.io';

let ioInstance = null;

export function initSocket(httpServer, corsOrigins = ['http://localhost:5173']) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: corsOrigins,
      credentials: true,
    },
  });

  ioInstance.on('connection', (socket) => {
    socket.on('join:property', (propertyId) => {
      if (typeof propertyId === 'string' && propertyId.trim()) {
        socket.join(`property:${propertyId.trim()}`);
      }
    });

    socket.on('leave:property', (propertyId) => {
      if (typeof propertyId === 'string' && propertyId.trim()) {
        socket.leave(`property:${propertyId.trim()}`);
      }
    });
  });

  return ioInstance;
}

export function emitPropertyEvent(propertyId, event, payload) {
  if (!ioInstance || !propertyId) return;
  ioInstance.to(`property:${propertyId}`).emit(event, payload);
}

export function getIO() {
  return ioInstance;
}
