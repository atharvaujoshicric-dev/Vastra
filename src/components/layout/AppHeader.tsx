'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Plus,
  Sparkles,
  ShieldCheck,
  Compass,
  BookOpen,
  Camera,
  Luggage,
  Menu,
  X,
  LayoutDashboard,
  Shirt,
  Layers,
  Settings,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/lib/auth/authContext';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';
import { cn } from '@/lib/utils';

interface AppHeaderProps {
  onOpenAddModal?: () => void;
}

const ALL_NAV_LINKS = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'My Wardrobe', href: '/wardrobe', icon: Shirt },
  { name: 'AI Stylist', href: '/stylist', icon: Sparkles },
  { name: 'Outfits & History', href: '/outfits', icon: Layers },
  { name: 'Capsule & Travel', href: '/capsule', icon: Luggage },
  { name: 'Wardrobe Audit', href: '/audit', icon: ShieldCheck },
  { name: 'Wardrobe Gaps', href: '/gaps', icon: Compass },
  { name: 'Style Lessons', href: '/learn', icon: BookOpen },
  { name: 'Selfie Feedback', href: '/feedback', icon: Camera },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function AppHeader({ onOpenAddModal }: AppHeaderProps) {
  const { isDemoUser } = useAuth();
  const { styleProfile, openAddModal } = useWardrobe();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();

  const handleAddClick = onOpenAddModal || openAddModal;

  return (
    <>
      <header className="sticky top-0 z-20 bg-stone-50/90 backdrop-blur-md border-b border-stone-200/80 px-3 sm:px-8 py-2.5 sm:py-3.5 flex items-center justify-between min-w-0">
        {/* Mobile Brand / Quick Context */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {/* Mobile hamburger menu button */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="lg:hidden p-1.5 rounded-lg text-stone-600 hover:text-neutral-950 hover:bg-stone-200/60 transition-colors"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" />
          </button>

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
              className={cn(
                'flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors',
                pathname === '/audit' ? 'bg-stone-200 text-neutral-950 font-semibold' : 'hover:bg-stone-200/60 hover:text-stone-900'
              )}
            >
              <ShieldCheck className="w-3.5 h-3.5 text-stone-400" />
              <span>Audit</span>
            </Link>
            <Link
              href="/capsule"
              className={cn(
                'flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors',
                pathname === '/capsule' ? 'bg-stone-200 text-neutral-950 font-semibold' : 'hover:bg-stone-200/60 hover:text-stone-900'
              )}
            >
              <Luggage className="w-3.5 h-3.5 text-stone-400" />
              <span>Capsule</span>
            </Link>
            <Link
              href="/gaps"
              className={cn(
                'flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors',
                pathname === '/gaps' ? 'bg-stone-200 text-neutral-950 font-semibold' : 'hover:bg-stone-200/60 hover:text-stone-900'
              )}
            >
              <Compass className="w-3.5 h-3.5 text-stone-400" />
              <span>Gaps</span>
            </Link>
            <Link
              href="/learn"
              className={cn(
                'flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors',
                pathname === '/learn' ? 'bg-stone-200 text-neutral-950 font-semibold' : 'hover:bg-stone-200/60 hover:text-stone-900'
              )}
            >
              <BookOpen className="w-3.5 h-3.5 text-stone-400" />
              <span>Lessons</span>
            </Link>
            <Link
              href="/feedback"
              className={cn(
                'flex items-center gap-1.5 px-2.5 py-1 rounded-lg transition-colors',
                pathname === '/feedback' ? 'bg-stone-200 text-neutral-950 font-semibold' : 'hover:bg-stone-200/60 hover:text-stone-900'
              )}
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
          <Button
            size="sm"
            variant="primary"
            onClick={handleAddClick}
            className="h-8 sm:h-9 px-2.5 sm:px-3 text-xs gap-1.5 shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Add Clothes</span>
            <span className="sm:hidden">Add</span>
          </Button>
        </div>
      </header>

      {/* Slide-over Mobile Menu Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity animate-in fade-in"
            onClick={() => setMobileMenuOpen(false)}
          />

          {/* Menu Drawer */}
          <div className="relative w-4/5 max-w-xs bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-left duration-200">
            <div className="h-16 flex items-center justify-between px-5 border-b border-stone-100">
              <Link
                href="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-2"
              >
                <div className="w-8 h-8 rounded-lg bg-neutral-950 flex items-center justify-center text-white font-bold text-sm">
                  V
                </div>
                <span className="text-lg font-bold font-serif text-neutral-950 tracking-tight">
                  VASTYLE
                </span>
              </Link>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-lg text-stone-400 hover:text-neutral-950 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-3 px-3 space-y-1">
              <div className="px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                Navigation
              </div>
              {ALL_NAV_LINKS.map((link) => {
                const isActive = pathname === link.href;
                const Icon = link.icon;
                return (
                  <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={cn(
                      'flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold transition-colors',
                      isActive
                        ? 'bg-neutral-950 text-white shadow-xs'
                        : 'text-stone-700 hover:bg-stone-100 hover:text-neutral-950'
                    )}
                  >
                    <Icon className={cn('w-4 h-4', isActive ? 'text-white' : 'text-stone-400')} />
                    <span>{link.name}</span>
                  </Link>
                );
              })}
            </div>

            <div className="p-4 border-t border-stone-100">
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setMobileMenuOpen(false);
                  handleAddClick();
                }}
                className="w-full gap-2 text-xs h-10"
              >
                <Plus className="w-4 h-4" />
                <span>Add Clothes to Wardrobe</span>
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
