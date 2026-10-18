'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Shirt,
  Sparkles,
  Layers,
  ShieldCheck,
  Compass,
  BookOpen,
  Camera,
  Luggage,
  Settings,
  LogOut,
  Sparkle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useAuth } from '@/lib/auth/authContext';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';

const NAV_ITEMS = [
  { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
  { name: 'My Wardrobe', href: '/wardrobe', icon: Shirt },
  { name: 'AI Stylist', href: '/stylist', icon: Sparkles },
  { name: 'Outfits', href: '/outfits', icon: Layers },
  { name: 'Capsule & Travel', href: '/capsule', icon: Luggage },
  { name: 'Wardrobe Audit', href: '/audit', icon: ShieldCheck },
  { name: 'Wardrobe Gaps', href: '/gaps', icon: Compass },
  { name: 'Style Lessons', href: '/learn', icon: BookOpen },
  { name: 'Outfit Feedback', href: '/feedback', icon: Camera },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export function DesktopSidebar() {
  const pathname = usePathname();
  const { user, logout, isDemoUser } = useAuth();
  const { items, profile, subscription } = useWardrobe();
  const [daysLeft, setDaysLeft] = useState(5);

  useEffect(() => {
    if (subscription?.trial_end) {
      const remaining = Math.max(
        0,
        Math.ceil((new Date(subscription.trial_end).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
      );
      setDaysLeft(remaining);
    }
  }, [subscription?.trial_end]);

  const displayName = user?.user_metadata?.full_name || profile?.full_name || 'Atharva';

  return (
    <aside className="hidden lg:flex w-64 flex-col fixed inset-y-0 left-0 bg-white border-r border-stone-200/80 z-30">
      {/* Brand Header */}
      <div className="h-20 flex items-center justify-between px-6 border-b border-stone-100">
        <Link href="/dashboard" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-neutral-950 flex items-center justify-center text-white font-bold text-base tracking-tighter">
            V
          </div>
          <div>
            <span className="text-xl font-bold tracking-tight text-neutral-950 font-serif">
              VASTYLE
            </span>
            <span className="block text-[10px] uppercase tracking-widest text-stone-400 font-sans font-medium -mt-1">
              AI Wardrobe
            </span>
          </div>
        </Link>
        {isDemoUser && (
          <span className="text-[10px] font-semibold bg-stone-100 text-stone-600 px-2 py-0.5 rounded-full border border-stone-200">
            DEMO
          </span>
        )}
      </div>

      {/* Navigation Links */}
      <div className="flex-1 overflow-y-auto py-5 px-3 space-y-1">
        <div className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-stone-400">
          Wardrobe Studio
        </div>
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                'flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all group',
                isActive
                  ? 'bg-neutral-950 text-white shadow-sm'
                  : 'text-stone-600 hover:text-neutral-950 hover:bg-stone-100'
              )}
            >
              <div className="flex items-center gap-3">
                <Icon
                  className={cn(
                    'w-4 h-4 transition-colors',
                    isActive ? 'text-white' : 'text-stone-400 group-hover:text-neutral-950'
                  )}
                />
                <span>{item.name}</span>
              </div>
              {item.name === 'My Wardrobe' && (
                <span
                  className={cn(
                    'text-xs font-semibold px-2 py-0.5 rounded-full',
                    isActive ? 'bg-neutral-800 text-stone-200' : 'bg-stone-100 text-stone-600'
                  )}
                >
                  {items.length}
                </span>
              )}
              {item.name === 'AI Stylist' && (
                <Sparkle
                  className={cn(
                    'w-3 h-3',
                    isActive ? 'text-amber-300' : 'text-amber-500 opacity-80'
                  )}
                />
              )}
            </Link>
          );
        })}
      </div>

      {/* Trial Status Card */}
      <div className="p-4 mx-3 mb-3 rounded-xl bg-gradient-to-br from-stone-900 to-neutral-950 text-white text-xs shadow-md">
        <div className="flex items-center justify-between mb-1.5">
          <span className="font-semibold tracking-wide uppercase text-[10px] text-amber-300">
            Pro Free Trial
          </span>
          <span className="text-[10px] text-stone-400">{daysLeft} days left</span>
        </div>
        <p className="text-stone-300 text-[11px] leading-relaxed mb-2.5">
          All AI outfit combinations unlocked. Then ₹99/month.
        </p>
        <Link
          href="/settings"
          className="inline-block text-[11px] font-semibold text-white underline underline-offset-4 hover:text-amber-300 transition-colors"
        >
          Manage Plan →
        </Link>
      </div>

      {/* User Footer Profile */}
      <div className="p-4 border-t border-stone-100 flex items-center justify-between">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-full bg-stone-200 flex items-center justify-center font-medium text-stone-800 text-sm overflow-hidden shrink-0">
            {user?.user_metadata?.avatar_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={user.user_metadata.avatar_url}
                alt="Avatar"
                className="w-full h-full object-cover"
              />
            ) : (
              (displayName[0] || 'A').toUpperCase()
            )}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-neutral-900 truncate">
              {displayName}
            </p>
            <p className="text-xs text-stone-400 truncate">{user?.email || 'demo@vastyle.app'}</p>
          </div>
        </div>
        <button
          onClick={logout}
          className="text-stone-400 hover:text-neutral-950 p-1.5 rounded-lg hover:bg-stone-100 transition-colors"
          title="Sign out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </aside>
  );
}
