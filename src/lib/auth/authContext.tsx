'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@/lib/supabase/client';
import { DEMO_USER_ID } from '@/lib/wardrobe/sampleData';
import { trackEvent } from '@/lib/analytics/events';

function generateUserId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `usr_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `usr_${Date.now().toString(36)}_${Math.random().toString(36).substring(2, 8)}`;
}

export interface AuthUser {
  id: string;
  email: string;
  user_metadata?: {
    full_name?: string;
    phone_number?: string;
    avatar_url?: string;
    plan?: string;
  };
}

export const PRIMARY_USER: AuthUser = {
  id: DEMO_USER_ID,
  email: 'atharvaujoshi@gmail.com',
  user_metadata: {
    full_name: 'Atharva Joshi',
    phone_number: '9552334444',
    avatar_url: '',
    plan: 'free',
  },
};

interface AuthContextType {
  user: AuthUser | null;
  isLoading: boolean;
  isDemoUser: boolean;
  login: (email: string, password: string) => Promise<{ error?: string }>;
  signup: (email: string, password: string, fullName: string) => Promise<{ error?: string }>;
  logout: () => Promise<void>;
  loginAsDemo: () => Promise<void>;
  updateUserMetadata: (metadata: Partial<NonNullable<AuthUser['user_metadata']>>) => void;
  forgotPassword: (email: string) => Promise<{ error?: string; success?: boolean }>;
  resetPassword: (newPassword: string) => Promise<{ error?: string; success?: boolean }>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = 'vastyle_auth_user';
const LOGGED_OUT_KEY = 'vastyle_logged_out';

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

        if (typeof window !== 'undefined') {
          const explicitlyLoggedOut = localStorage.getItem(LOGGED_OUT_KEY) === 'true';
          const stored = localStorage.getItem(AUTH_STORAGE_KEY);
          if (stored) {
            setUser(JSON.parse(stored));
          } else if (!explicitlyLoggedOut) {
            // Default to Atharva Joshi account for first-time local preview
            setUser(PRIMARY_USER);
            localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(PRIMARY_USER));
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

  const persistUser = useCallback((nextUser: AuthUser) => {
    setUser(nextUser);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(LOGGED_OUT_KEY);
      localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(nextUser));
    }
  }, []);

  const login = async (email: string, password: string): Promise<{ error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();

    // Check Atharva Joshi primary account credentials
    if (cleanEmail === 'atharvaujoshi@gmail.com') {
      if (password === 'Atharva@123') {
        persistUser(PRIMARY_USER);
        trackEvent('login', { userId: PRIMARY_USER.id });
        router.push('/dashboard');
        return {};
      }
      return { error: 'Incorrect password for atharvaujoshi@gmail.com' };
    }

    const supabase = createClient();
    if (supabase) {
      const { data, error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
      if (error) {
        return { error: error.message };
      }
      if (data.user) {
        const authenticatedUser: AuthUser = {
          id: data.user.id,
          email: data.user.email || cleanEmail,
          user_metadata: data.user.user_metadata,
        };
        persistUser(authenticatedUser);
        trackEvent('login', { userId: data.user.id });
        router.push('/dashboard');
        return {};
      }
    }

    // Graceful fallback for local testing without Supabase credentials
    if (password.length >= 6) {
      const mockUser: AuthUser = {
        id: generateUserId(),
        email: cleanEmail,
        user_metadata: { full_name: cleanEmail.split('@')[0] },
      };
      persistUser(mockUser);
      trackEvent('login', { userId: mockUser.id });
      router.push('/dashboard');
      return {};
    }

    return { error: 'Invalid email or password. Minimum password length is 6 characters.' };
  };

  const signup = async (
    email: string,
    password: string,
    fullName: string
  ): Promise<{ error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    const cleanName = fullName.trim();

    if (password.length < 6) {
      return { error: 'Password must be at least 6 characters long.' };
    }

    const supabase = createClient();
    if (supabase) {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: { full_name: cleanName },
        },
      });
      if (error) {
        return { error: error.message };
      }
      if (data.user) {
        const newUser: AuthUser = {
          id: data.user.id,
          email: data.user.email || cleanEmail,
          user_metadata: { full_name: cleanName },
        };
        persistUser(newUser);
        trackEvent('signup', { userId: data.user.id });
        router.push('/dashboard');
        return {};
      }
    }

    const mockUser: AuthUser = {
      id: generateUserId(),
      email: cleanEmail,
      user_metadata: { full_name: cleanName },
    };
    persistUser(mockUser);
    trackEvent('signup', { userId: mockUser.id });
    router.push('/dashboard');
    return {};
  };

  const loginAsDemo = async (): Promise<void> => {
    persistUser(PRIMARY_USER);
    trackEvent('login', { userId: PRIMARY_USER.id });
    router.push('/dashboard');
  };

  const updateUserMetadata = useCallback(
    (metadata: Partial<NonNullable<AuthUser['user_metadata']>>) => {
      setUser((prev) => {
        if (!prev) return prev;
        const updated: AuthUser = {
          ...prev,
          user_metadata: {
            ...prev.user_metadata,
            ...metadata,
          },
        };
        if (typeof window !== 'undefined') {
          localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(updated));
        }
        return updated;
      });
    },
    []
  );

  const logout = async (): Promise<void> => {
    const supabase = createClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    if (typeof window !== 'undefined') {
      localStorage.removeItem(AUTH_STORAGE_KEY);
      localStorage.setItem(LOGGED_OUT_KEY, 'true');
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

  const isDemoUser = false;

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
        updateUserMetadata,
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
