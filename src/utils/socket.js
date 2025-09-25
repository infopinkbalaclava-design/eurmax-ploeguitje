import { io } from 'socket.io-client';
import { API_BASE } from './apiClient';

let socket;
export function getSocket() {
  if (!socket) {
    socket = io(API_BASE, { transports: ['websocket'] });
  }
  return socket;
}

export function onChatMessage(cb) {
  const s = getSocket();
  s.on('chat:message', cb);
  return () => s.off('chat:message', cb);
}

export function onNotify(cb) {
  const s = getSocket();
  s.on('notify', cb);
  return () => s.off('notify', cb);
}
