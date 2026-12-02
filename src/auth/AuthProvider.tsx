import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { onAuthStateChanged, signInWithEmailAndPassword, signOut, sendPasswordResetEmail, type User } from 'firebase/auth';
import { auth, E2E } from '../config/firebase';
import { queryClient } from '../lib/queryClient';

type AuthValue = {
  user: User | null;
  login(email: string, password: string): Promise<void>;
  logout(): Promise<void>;
  resetPassword(email: string): Promise<void>;
};
const AuthContext = createContext<AuthValue | null>(null);
// Playwright's signed-in owner; the API maps `Bearer e2e` to the allowlisted e-mail.
const E2E_USER = { uid: 'e2e', email: 'e2e@localhost' } as User;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(E2E ? E2E_USER : null);
  const [ready, setReady] = useState(E2E);
  useEffect(() => (auth ? onAuthStateChanged(auth, (u) => { setUser(u); setReady(true); }) : undefined), []);
  const value: AuthValue = {
    user,
    login: async (email, password) => { await signInWithEmailAndPassword(auth!, email, password); },
    logout: async () => { queryClient.clear(); if (auth) await signOut(auth); },
    resetPassword: (email) => sendPasswordResetEmail(auth!, email),
  };
  return <AuthContext.Provider value={value}>{ready && children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const v = useContext(AuthContext);
  if (!v) throw new Error('useAuth outside AuthProvider');
  return v;
};
