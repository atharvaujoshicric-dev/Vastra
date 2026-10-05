'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/lib/auth/authContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Sparkles, ShieldCheck } from 'lucide-react';

export default function LoginPage() {
  const { login, loginAsDemo, isLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsSubmitting(true);
    const result = await login(email, password);
    if (result.error) {
      setError(result.error);
    }
    setIsSubmitting(false);
  };

  const handleDemoClick = async () => {
    setError('');
    await loginAsDemo();
  };

  return (
    <div className="min-h-screen bg-stone-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center gap-2 mb-4">
          <div className="w-10 h-10 rounded-xl bg-neutral-950 flex items-center justify-center text-white font-bold text-xl font-serif">
            V
          </div>
          <span className="text-2xl font-bold tracking-tight text-neutral-950 font-serif">
            VASTYLE
          </span>
        </Link>
        <h2 className="text-2xl font-bold tracking-tight text-neutral-900 font-serif">
          Sign in to your digital wardrobe
        </h2>
        <p className="mt-1 text-xs text-stone-500">
          Or{' '}
          <Link href="/signup" className="font-semibold text-neutral-900 hover:underline">
            create a new account
          </Link>
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md px-4">
        {/* DEMO CALLOUT BUTTON */}
        <div className="mb-4 p-4 rounded-2xl bg-gradient-to-r from-stone-900 to-neutral-950 text-white border border-stone-800 shadow-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs uppercase tracking-widest text-amber-300 font-bold font-mono">
              INSTANT EXPLORATION
            </span>
            <Badge variant="editorial" className="bg-amber-400 text-neutral-950">
              Ready to Test
            </Badge>
          </div>
          <p className="text-xs text-stone-300 leading-relaxed mb-3">
            Want to immediately see the 37-item wardrobe, style scores, and AI outfit recommendations?
          </p>
          <Button
            type="button"
            variant="primary"
            size="md"
            onClick={handleDemoClick}
            isLoading={isLoading}
            className="w-full bg-amber-400 text-neutral-950 hover:bg-amber-300 font-bold border-amber-400 shadow-sm"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            <span>Try Demo Account (Atharva)</span>
          </Button>
          <div className="mt-2 text-[10px] text-stone-400 text-center font-mono">
            demo@vastyle.app • Demo@12345
          </div>
        </div>

        {/* Regular Login Form */}
        <div className="bg-white py-8 px-6 shadow-sm rounded-3xl border border-stone-200/90 sm:px-8">
          <form className="space-y-4" onSubmit={handleSubmit}>
            {error && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-xs text-rose-800 font-medium">
                {error}
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-stone-700 mb-1.5">
                Email address
              </label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="text-xs"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-semibold text-stone-700">Password</label>
                <Link
                  href="/forgot-password"
                  className="text-xs font-medium text-stone-500 hover:text-neutral-950 hover:underline"
                >
                  Forgot password?
                </Link>
              </div>
              <Input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="text-xs"
              />
            </div>

            <Button
              type="submit"
              variant="primary"
              size="md"
              isLoading={isSubmitting}
              className="w-full mt-2"
            >
              Sign In
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t border-stone-100 flex items-center justify-center text-xs text-stone-400 gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Protected by Supabase Row Level Security</span>
          </div>
        </div>
      </div>
    </div>
  );
}
