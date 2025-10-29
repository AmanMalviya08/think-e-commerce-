let ioInstance = null;
const initSocket = (server) => {
  const { Server } = require('socket.io');
  const io = new Server(server, {
    cors: { origin: '*' }
  });
  io.on('connection', (socket) => {
    console.log('Socket connected', socket.id);
    socket.on('subscribeProduct', (productId) => {
      socket.join(`product_${productId}`);
    });
    socket.on('unsubscribeProduct', (productId) => {
      socket.leave(`product_${productId}`);
    });
  });
  ioInstance = io;
  return io;
};
const getIO = () => {
  if (!ioInstance) throw new Error('Socket not initialized');
  return ioInstance;
};
module.exports = { initSocket, getIO };
