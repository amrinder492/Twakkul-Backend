import { Server, Socket } from 'socket.io';
import ChatMessage from './models/messageModel.js';

export const setupSocket = (io: Server) => {
  io.on('connection', (socket: Socket) => {
    console.log('Socket connected:', socket.id);

    // Join a room
    socket.on('joinRoom', (roomId: string) => {
      socket.join(roomId);
      console.log(`${socket.id} joined room ${roomId}`);
    });

    // Handle message sending
    socket.on('chat:message', async (data: { roomId: string, sender: string, message: string }) => {
      try {

        const saved = await ChatMessage.create(data);

        console.log(data)
        // Emit to all clients in that room
        io.to(data.roomId).emit('chat:message', saved);
      } catch (error) {
        console.error(error);
        socket.emit('chat:error', 'Something went wrong.');
      }
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
};
