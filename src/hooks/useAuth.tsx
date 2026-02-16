import { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { auth, isAuthenticated, clearTokens, getAccessToken } from '../lib/api';

interface User {
  id: string;
  email: string;
  fullName?: string;
  avatarUrl?: string;
  [key: string]: any;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string, metadata?: any) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  
  const refreshUser = async () => {
    if (!isAuthenticated()) {
      setUser(null);
      setLoading(false);
      return;
    }
    
    const { data, error } = await auth.getUser();
    if (error) {
      clearTokens();
      setUser(null);
    } else {
      setUser(data);
    }
    setLoading(false);
  };
  
  useEffect(() => {
    refreshUser();
  }, []);
  
  const signIn = async (email: string, password: string) => {
    const { data, error } = await auth.signIn(email, password);
    if (!error && data) {
      setUser(data.user);
    }
    return { error };
  };
  
  const signUp = async (email: string, password: string, metadata?: any) => {
    const { data, error } = await auth.signUp(email, password, metadata);
    if (!error && data) {
      setUser(data.user);
    }
    return { error };
  };
  
  const signOut = async () => {
    await auth.signOut();
    setUser(null);
  };
  
  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

export default useAuth;
