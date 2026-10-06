'use client';

import Link from 'next/link';
import { Plus, Sparkles, ShieldCheck, Compass, BookOpen, Camera, Luggage } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth/authContext';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';

interface AppHeaderProps {
  onOpenAddModal?: () => void;
}

export function AppHeader({ onOpenAddModal }: AppHeaderProps) {
  const { isDemoUser } = useAuth();
  const { styleProfile } = useWardrobe();

  return (
    <header className="sticky top-0 z-20 bg-stone-50/90 backdrop-blur-md border-b border-stone-200/80 px-3 sm:px-8 py-2.5 sm:py-3.5 flex items-center justify-between min-w-0">
      {/* Mobile Brand / Quick Context */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0">
        <Link href="/dashboard" className="lg:hidden flex items-center gap-2 shrink-0">
          <div className="w-7 h-7 rounded-lg bg-neutral-950 flex items-center justify-center text-white font-bold text-xs">
            V
          </div>
          <span className="font-serif font-bold text-base sm:text-lg text-neutral-900 tracking-tight">VASTYLE</span>
        </Link>

        {/* Quick feature links on tablet/desktop */}
        <div className="hidden md:flex items-center gap-2 text-xs text-stone-500">
          <Link
            href="/audit"
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:bg-stone-200/60 hover:text-stone-900 transition-colors"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-stone-400" />
            <span>Audit</span>
          </Link>
          <Link
            href="/capsule"
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:bg-stone-200/60 hover:text-stone-900 transition-colors"
          >
            <Luggage className="w-3.5 h-3.5 text-stone-400" />
            <span>Capsule</span>
          </Link>
          <Link
            href="/gaps"
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:bg-stone-200/60 hover:text-stone-900 transition-colors"
          >
            <Compass className="w-3.5 h-3.5 text-stone-400" />
            <span>Gaps</span>
          </Link>
          <Link
            href="/learn"
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:bg-stone-200/60 hover:text-stone-900 transition-colors"
          >
            <BookOpen className="w-3.5 h-3.5 text-stone-400" />
            <span>Lessons</span>
          </Link>
          <Link
            href="/feedback"
            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg hover:bg-stone-200/60 hover:text-stone-900 transition-colors"
          >
            <Camera className="w-3.5 h-3.5 text-stone-400" />
            <span>Selfie Feedback</span>
          </Link>
        </div>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        {/* Style Score Pill */}
        <Link
          href="/dashboard"
          className="flex items-center gap-1 bg-white border border-stone-200 px-2 sm:px-2.5 py-1 rounded-full text-xs font-semibold text-neutral-800 shadow-xs hover:border-stone-400 transition-colors shrink-0"
        >
          <Sparkles className="w-3 h-3 text-amber-500" />
          <span className="hidden sm:inline text-stone-500 font-medium">Style Score:</span>
          <span className="text-neutral-950 font-bold">{styleProfile?.style_score || 78}</span>
          <span className="text-[10px] text-stone-400 font-normal">/100</span>
        </Link>

        {/* Demo banner indicator */}
        {isDemoUser && (
          <span className="hidden sm:inline-block text-[11px] font-medium bg-amber-50 text-amber-900 border border-amber-200/70 px-2.5 py-0.5 rounded-full">
            Demo Mode
          </span>
        )}

        {/* Add Clothes Trigger */}
        {onOpenAddModal ? (
          <Button size="sm" variant="primary" onClick={onOpenAddModal} className="h-8 sm:h-9 px-2.5 sm:px-3 text-xs gap-1.5 shrink-0">
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Add Clothes</span>
            <span className="sm:hidden">Add</span>
          </Button>
        ) : (
          <Link href="/wardrobe?action=add">
            <Button size="sm" variant="primary" className="h-8 sm:h-9 px-2.5 sm:px-3 text-xs gap-1.5 shrink-0">
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Add Clothes</span>
              <span className="sm:hidden">Add</span>
            </Button>
          </Link>
        )}
      </div>
    </header>
  );
}
