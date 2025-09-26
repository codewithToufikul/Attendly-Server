import { io } from 'socket.io-client';

let socketInstance = null;

export const getSocket = () => {
  if (socketInstance) return socketInstance;
  const url = import.meta.env.VITE_SOCKET_URL || 'http://localhost:3000';
  socketInstance = io(url, {
    withCredentials: true,
    transports: ['websocket'],
  });
  return socketInstance;
};

export const joinClassRoom = (classId) => {
  const s = getSocket();
  s.emit('join:class', String(classId));
};
