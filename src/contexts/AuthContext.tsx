/**
 * AuthContext for self-hosted backend
 * Replaces Supabase auth with JWT-based authentication
 */
import React, { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { auth, isAuthenticated, clearTokens, getAccessToken } from '../lib/api';

interface User {
  id: string;
  email: string;
  fullName?: string;
  avatarUrl?: string;
  metadata?: Record<string, any>;
  [key: string]: any;
}

interface Session {
  access_token: string;
  user: User;
}

interface AuthContextType {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ data: any; error: any }>;
  signUp: (email: string, password: string, options?: { data?: any }) => Promise<{ data: any; error: any }>;
  signOut: () => Promise<void>;
  updateProfile: (data: Partial<User>) => Promise<{ error: any }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      if (!isAuthenticated()) {
        setUser(null);
        setSession(null);
        setLoading(false);
        return;
      }

      const { data, error } = await auth.getUser();
      if (error) {
        clearTokens();
        setUser(null);
        setSession(null);
      } else if (data) {
        setUser(data);
        setSession({ access_token: getAccessToken() || '', user: data });
      }
    } catch (err) {
      console.error('Auth check failed:', err);
      clearTokens();
      setUser(null);
      setSession(null);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    const { data, error } = await auth.signIn(email, password);
    if (!error && data) {
      setUser(data.user);
      setSession({ access_token: data.access_token, user: data.user });
    }
    return { data, error };
  };

  const signUp = async (email: string, password: string, options?: { data?: any }) => {
    const { data, error } = await auth.signUp(email, password, options?.data);
    if (!error && data) {
      setUser(data.user);
      setSession({ access_token: data.access_token, user: data.user });
    }
    return { data, error };
  };

  const signOut = async () => {
    await auth.signOut();
    setUser(null);
    setSession(null);
  };

  const updateProfile = async (profileData: Partial<User>) => {
    const { data, error } = await auth.updateUser(profileData);
    if (!error && data) {
      setUser(prev => prev ? { ...prev, ...data } : data);
    }
    return { error };
  };

  return (
    <AuthContext.Provider value={{
      user,
      session,
      loading,
      signIn,
      signUp,
      signOut,
      updateProfile,
    }}>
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

// For compatibility with existing code
export const useSession = useAuth;

export default AuthContext;
