import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, sendPasswordResetEmail, type User } from 'firebase/auth';
import { auth } from '../config/firebase';
import { queryClient } from '../lib/queryClient';

type AuthValue = {
  user: User | null;
  login(email: string, password: string): Promise<void>;
  logout(): Promise<void>;
  resetPassword(email: string): Promise<void>;
};
const AuthContext = createContext<AuthValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => onAuthStateChanged(auth, (u) => { setUser(u); setReady(true); }), []);
  const value: AuthValue = {
    user,
    login: async (email, password) => { await signInWithEmailAndPassword(auth, email, password); },
    logout: async () => { queryClient.clear(); await signOut(auth); },
    resetPassword: (email) => sendPasswordResetEmail(auth, email),
  };
  return <AuthContext.Provider value={value}>{ready && children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const v = useContext(AuthContext);
  if (!v) throw new Error('useAuth outside AuthProvider');
  return v;
};
