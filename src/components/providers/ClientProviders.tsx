'use client';

import React from 'react';
import { AuthProvider } from '@/lib/auth/authContext';
import { WardrobeProvider } from '@/lib/wardrobe/wardrobeContext';

export function ClientProviders({ children }: { children: React.ReactNode }) {
  return (
    <AuthProvider>
      <WardrobeProvider>{children}</WardrobeProvider>
    </AuthProvider>
  );
}
