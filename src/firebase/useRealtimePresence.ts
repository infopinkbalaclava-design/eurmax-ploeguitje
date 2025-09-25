import { useState, useEffect } from 'react';
import { rtdb } from './init';
import { ref, onValue, off, set, onDisconnect } from 'firebase/database';
import { useAuth } from './useAuth';

export const useRealtimePresence = () => {
  const { user } = useAuth();
  const [isOnline, setIsOnline] = useState<boolean | null>(null);

  useEffect(() => {
    if (!user) return;

    const userStatusRef = ref(rtdb, `presence/${user.uid}`);
    const isOfflineForDatabase = { online: false, lastSeen: Date.now() };
    const isOnlineForDatabase = { online: true, lastSeen: Date.now() };

    const connectedRef = ref(rtdb, '.info/connected');
    const unsubscribe = onValue(connectedRef, (snap) => {
      if (snap.val() === true) {
        onDisconnect(userStatusRef).set(isOfflineForDatabase).then(() => {
          set(userStatusRef, isOnlineForDatabase);
          setIsOnline(true);
        });
      }
    });

    return () => {
      off(connectedRef);
      if (user) set(userStatusRef, isOfflineForDatabase);
    };
  }, [user]);

  return isOnline;
};
