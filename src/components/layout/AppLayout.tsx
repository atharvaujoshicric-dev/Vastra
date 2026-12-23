'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import { DesktopSidebar } from './DesktopSidebar';
import { MobileBottomNav } from './MobileBottomNav';
import { AppHeader } from './AppHeader';
import { AddClothingModal } from '@/components/wardrobe/AddClothingModal';
import { StylistChatModal } from '@/components/stylist/StylistChatModal';
import { useAuth } from '@/lib/auth/authContext';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, isLoading } = useAuth();
  const { isAddModalOpen, openAddModal, closeAddModal } = useWardrobe();
  const router = useRouter();

  // Route protection
  React.useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [user, isLoading, router]);

  if (isLoading || !user) {
    return (
      <div className="min-h-screen bg-stone-50 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-neutral-950 flex items-center justify-center text-white font-serif font-bold text-xl animate-pulse">
            V
          </div>
          <p className="text-xs uppercase tracking-widest text-stone-500 font-medium">
            {isLoading ? 'Loading VASTYLE...' : 'Redirecting to sign in...'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-stone-50 flex overflow-x-clip w-full">
      {/* Desktop Left Sidebar */}
      <DesktopSidebar />

      {/* Main Content Area */}
      <div className="flex-1 lg:pl-64 flex flex-col min-h-screen min-w-0 w-full overflow-x-clip">
        <AppHeader onOpenAddModal={openAddModal} />

        <main className="flex-1 pb-28 lg:pb-12 max-w-7xl w-full mx-auto px-3.5 sm:px-8 py-4 sm:py-6 min-w-0">
          {children}
        </main>

        {/* Mobile Navigation */}
        <MobileBottomNav />
      </div>

      {/* Unified Add Clothing Flow Modal */}
      <AddClothingModal
        isOpen={isAddModalOpen}
        onClose={closeAddModal}
      />

      {/* Floating Interactive AI Stylist Assistant */}
      <StylistChatModal />
    </div>
  );
}
