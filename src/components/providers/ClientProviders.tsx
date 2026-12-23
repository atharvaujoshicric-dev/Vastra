'use client';

import React from 'react';
import { AuthProvider } from '@/lib/auth/authContext';
import { WardrobeProvider } from '@/lib/wardrobe/wardrobeContext';
import { ToastProvider } from '@/components/ui/toast';

export function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <AuthProvider>
        <WardrobeProvider>{children}</WardrobeProvider>
      </AuthProvider>
    </ToastProvider>
  );
}
