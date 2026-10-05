'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { DEMO_PROFILE, DEMO_USER_ID } from '@/lib/wardrobe/sampleData';
import { trackEvent } from '@/lib/analytics/events';

function generateUserId(): string {
  return `usr_${Math.random().toString(36).substring(2, 10)}`;
}

export interface AuthUser {
  id: string;
  email: string;
  user_metadata?: {
    full_name?: string;
    avatar_url?: string;
  };
}

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isDemoUser: boolean;
  login: (email: string, password: string) => Promise<{ error?: string }>;
  signup: (email: string, password: string, fullName: string) => Promise<{ error?: string }>;
  logout: () => Promise<void>;
  loginAsDemo: () => Promise<void>;
  forgotPassword: (email: string) => Promise<{ error?: string; success?: boolean }>;
  resetPassword: (newPassword: string) => Promise<{ error?: string; success?: boolean }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'vastyle_auth_user';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const router = useRouter();

  useEffect(() => {
    async function initAuth() {
      try {
        const supabase = createClient();
        if (supabase) {
          const { data } = await supabase.auth.getSession();
          if (data.session?.user) {
            setUser({
              id: data.session.user.id,
              email: data.session.user.email || '',
              user_metadata: data.session.user.user_metadata,
            });
            setIsLoading(false);
            return;
          }
        }

        // Check local storage for demo or active session
        if (typeof window !== 'undefined') {
          const stored = localStorage.getItem(AUTH_STORAGE_KEY);
          if (stored) {
            setUser(JSON.parse(stored));
          }
        }
      } catch {
        // Fallback gracefully
      } finally {
        setIsLoading(false);
      }
    }

    initAuth();
  }, []);

  const login = async (email: string, password: string): Promise<{ error?: string }> => {
    setIsLoading(true);

    // If matches demo credentials, immediately login as demo
    if (email.toLowerCase() === 'demo@vastyle.app' && password === 'Demo@12345') {
      await loginAsDemo();
      return {};
    }

    const supabase = createClient();
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setIsLoading(false);
        return { error: error.message };
      }
      if (data.user) {
        const authenticatedUser: AuthUser = {
          id: data.user.id,
          email: data.user.email || email,
          user_metadata: data.user.user_metadata,
        };
        setUser(authenticatedUser);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authenticatedUser));
        trackEvent('login', { userId: data.user.id });
        setIsLoading(false);
        router.push('/dashboard');
        return {};
      }
    }

    // Graceful fallback for mock testing without Supabase credentials
    if (password.length >= 6) {
      const mockUser: AuthUser = {
        id: generateUserId(),
        email,
        user_metadata: { full_name: email.split('@')[0] },
      };
      setUser(mockUser);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(mockUser));
      trackEvent('login', { userId: mockUser.id });
      setIsLoading(false);
      router.push('/dashboard');
      return {};
    }

    setIsLoading(false);
    return { error: 'Invalid email or password. Minimum password length is 6 characters.' };
  };

  const signup = async (
    email: string,
    password: string,
    fullName: string
  ): Promise<{ error?: string }> => {
    setIsLoading(true);
    const supabase = createClient();
    if (supabase) {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { full_name: fullName },
        },
      });
      if (error) {
        setIsLoading(false);
        return { error: error.message };
      }
      if (data.user) {
        const newUser: AuthUser = {
          id: data.user.id,
          email: data.user.email || email,
          user_metadata: { full_name: fullName },
        };
        setUser(newUser);
        localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(newUser));
        trackEvent('signup', { userId: data.user.id });
        setIsLoading(false);
        router.push('/dashboard');
        return {};
      }
    }

    // Fallback simulation for local development
    const mockUser: AuthUser = {
      id: generateUserId(),
      email,
      user_metadata: { full_name: fullName },
    };
    setUser(mockUser);
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(mockUser));
    trackEvent('signup', { userId: mockUser.id });
    setIsLoading(false);
    router.push('/dashboard');
    return {};
  };

  const loginAsDemo = async (): Promise<void> => {
    setIsLoading(true);
    const demoUser: AuthUser = {
      id: DEMO_USER_ID,
      email: DEMO_PROFILE.email,
      user_metadata: {
        full_name: DEMO_PROFILE.full_name,
        avatar_url: DEMO_PROFILE.avatar_url || '',
      },
    };
    setUser(demoUser);
    if (typeof window !== 'undefined') {
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(demoUser));
    }
    trackEvent('login', { userId: DEMO_USER_ID, role: 'demo' });
    setIsLoading(false);
    router.push('/dashboard');
  };

  const logout = async (): Promise<void> => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
    router.push('/login');
  };

  const forgotPassword = async (email: string): Promise<{ error?: string; success?: boolean }> => {
    const supabase = createClient();
    if (supabase) {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) return { error: error.message };
    }
    return { success: true };
  };

  const resetPassword = async (newPassword: string): Promise<{ error?: string; success?: boolean }> => {
    const supabase = createClient();
    if (supabase) {
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) return { error: error.message };
    }
    return { success: true };
  };

  const isDemoUser = user?.id === DEMO_USER_ID || user?.email === 'demo@vastyle.app';

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isDemoUser,
        login,
        signup,
        logout,
        loginAsDemo,
        forgotPassword,
        resetPassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
