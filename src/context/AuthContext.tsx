'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import api from '@/lib/api';
import { IUser } from '@/types';

interface AuthContextType {
  user: IUser | null;
  token: string | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<IUser>;
  googleLogin: (payload: { name: string; email: string; photoURL?: string }) => Promise<IUser>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<IUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = async () => {
    try {
      const savedToken = localStorage.getItem('gb_token');
      if (!savedToken) {
        setUser(null);
        setToken(null);
        return;
      }
      setToken(savedToken);
      const res = await api.get('/users/me');
      setUser(res.data.data);
    } catch {
      localStorage.removeItem('gb_token');
      setUser(null);
      setToken(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void refreshUser();
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  const login = async (email: string, password: string) => {
    const res = await api.post('/auth/login', { email, password });
    const { token: newToken, user: loggedUser } = res.data.data;
    localStorage.setItem('gb_token', newToken);
    setToken(newToken);
    setUser(loggedUser);
    return loggedUser;
  };

  const googleLogin = async (payload: { name: string; email: string; photoURL?: string }) => {
    const res = await api.post('/auth/google', payload);
    const { token: newToken, user: loggedUser } = res.data.data;
    localStorage.setItem('gb_token', newToken);
    setToken(newToken);
    setUser(loggedUser);
    return loggedUser;
  };

  const logout = () => {
    localStorage.removeItem('gb_token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, googleLogin, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
