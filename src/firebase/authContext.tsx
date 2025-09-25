import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { auth, db } from './init';
import type { UserDoc } from '@/types/firestore';

interface AuthContextValue {
  user: User | null;
  userDoc: UserDoc | null;
  loading: boolean;
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  userDoc: null,
  loading: true,
});

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [userDoc, setUserDoc] = useState<UserDoc | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (!firebaseUser) {
        setUserDoc(null);
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      return undefined;
    }

    const userRef = doc(db, 'users', user.uid);
    const unsubscribe = onSnapshot(userRef, (snapshot) => {
      if (!snapshot.exists()) {
        setUserDoc(null);
        setLoading(false);
        return;
      }

      const data = snapshot.data() as Partial<UserDoc>;
      const normalized: UserDoc = {
        uid: snapshot.id,
        displayName: data.displayName ?? user.displayName ?? 'Onbekende gebruiker',
        email: data.email ?? user.email ?? '',
        phone: data.phone,
        avatarUrl: data.avatarUrl,
        profile: data.profile,
        roles: {
          headAdmin: data.roles?.headAdmin ?? false,
          teamAdmins: data.roles?.teamAdmins ?? [],
        },
      };

      setUserDoc(normalized);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  return <AuthContext.Provider value={{ user, userDoc, loading }}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
