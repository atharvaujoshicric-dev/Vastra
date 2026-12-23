'use client';

import React, { useState, useEffect } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useAuth } from '@/lib/auth/authContext';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/toast';
import {
  User,
  CreditCard,
  Lock,
  Sparkles,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';

const PALETTE_OPTIONS = ['Black', 'White', 'Navy', 'Beige', 'Grey', 'Olive', 'Brown', 'Cream', 'Light Blue', 'Maroon'];
const STYLE_OPTIONS = ['Smart Casual', 'Minimal', 'Casual', 'Streetwear', 'Old Money', 'Formal', 'Athleisure'];

export default function SettingsPage() {
  const { user, logout, resetPassword } = useAuth();
  const { showToast } = useToast();
  const {
    profile,
    styleProfile,
    updateProfile,
    updateStyleProfile,
    resetDemoData,
  } = useWardrobe();

  const [activeSection, setActiveSection] = useState<'profile' | 'style' | 'subscription' | 'security'>(
    'profile'
  );

  // Profile Form State
  const [fullName, setFullName] = useState(profile.full_name || user?.user_metadata?.full_name || '');
  const [phoneNumber, setPhoneNumber] = useState(
    profile.phone_number || (user?.user_metadata?.phone_number as string) || ''
  );
  const [age, setAge] = useState(styleProfile.age || 27);
  const [heightCm, setHeightCm] = useState(styleProfile.height_cm || 173);
  const [build, setBuild] = useState(styleProfile.build || 'Average');
  const [styleGoal, setStyleGoal] = useState(styleProfile.style_goal || '');
  const [preferredColors, setPreferredColors] = useState<string[]>(styleProfile.preferred_colors || []);
  const [preferredStyles, setPreferredStyles] = useState<string[]>(styleProfile.preferred_styles || []);

  useEffect(() => {
    setFullName(profile.full_name || user?.user_metadata?.full_name || '');
    setPhoneNumber(profile.phone_number || (user?.user_metadata?.phone_number as string) || '');
  }, [profile.full_name, profile.phone_number, user?.user_metadata?.full_name, user?.user_metadata?.phone_number]);

  useEffect(() => {
    if (styleProfile.age) setAge(styleProfile.age);
    if (styleProfile.height_cm) setHeightCm(styleProfile.height_cm);
    if (styleProfile.build) setBuild(styleProfile.build);
    if (styleProfile.style_goal) setStyleGoal(styleProfile.style_goal);
    if (styleProfile.preferred_colors) setPreferredColors(styleProfile.preferred_colors);
    if (styleProfile.preferred_styles) setPreferredStyles(styleProfile.preferred_styles);
  }, [
    styleProfile.age,
    styleProfile.height_cm,
    styleProfile.build,
    styleProfile.style_goal,
    styleProfile.preferred_colors,
    styleProfile.preferred_styles,
  ]);

  // Password State
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const [saveSuccess, setSaveSuccess] = useState(false);
  const [styleSaveSuccess, setStyleSaveSuccess] = useState(false);

  const toggleColor = (color: string) => {
    setPreferredColors((prev) =>
      prev.includes(color) ? prev.filter((c) => c !== color) : [...prev, color]
    );
  };

  const toggleStyle = (style: string) => {
    setPreferredStyles((prev) =>
      prev.includes(style) ? prev.filter((s) => s !== style) : [...prev, style]
    );
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateProfile({ full_name: fullName.trim(), phone_number: phoneNumber.trim() });
    await updateStyleProfile({
      age: Number(age),
      height_cm: Number(heightCm),
    });
    setSaveSuccess(true);
    showToast('Profile saved.', 'success');
    setTimeout(() => setSaveSuccess(false), 2500);
  };

  const handleSaveStyle = async (e: React.FormEvent) => {
    e.preventDefault();
    await updateStyleProfile({
      build,
      style_goal: styleGoal.trim(),
      preferred_colors: preferredColors,
      preferred_styles: preferredStyles,
    });
    setStyleSaveSuccess(true);
    showToast('Style preferences updated.', 'success');
    setTimeout(() => setStyleSaveSuccess(false), 2500);
  };

  const handlePasswordUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError('');
    if (newPassword.length < 6) {
      setPasswordError('Password must be at least 6 characters.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setPasswordError('Passwords do not match.');
      return;
    }
    const res = await resetPassword(newPassword);
    if (res.error) {
      setPasswordError(res.error);
    } else {
      setPasswordSuccess(true);
      setNewPassword('');
      setConfirmNewPassword('');
      showToast('Password updated.', 'success');
      setTimeout(() => setPasswordSuccess(false), 3000);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-8 animate-in fade-in">
        {/* Header */}
        <div className="pb-4 border-b border-stone-200/80">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-stone-400">
              Account Management
            </span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 font-serif">
            Settings & Preferences
          </h1>
        </div>

        {/* 2-COLUMN LAYOUT: SETTINGS NAV & CONTENT */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
          {/* Settings Left Navigation */}
          <div className="md:col-span-4 space-y-1">
            {[
              { id: 'profile', label: 'Personal Profile', icon: User },
              { id: 'style', label: 'Style & Body Preferences', icon: Sparkles },
              { id: 'subscription', label: 'Subscription & Billing', icon: CreditCard },
              { id: 'security', label: 'Security & Access', icon: Lock },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeSection === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveSection(tab.id as typeof activeSection)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-semibold transition-all text-left ${
                    isActive
                      ? 'bg-neutral-950 text-white shadow-xs'
                      : 'bg-white text-stone-600 hover:text-neutral-950 hover:bg-stone-100 border border-stone-200/80'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Settings Content Area */}
          <div className="md:col-span-8">
            {/* PROFILE SECTION */}
            {activeSection === 'profile' && (
              <form
                onSubmit={handleSaveProfile}
                className="bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 shadow-xs space-y-5"
              >
                <h3 className="text-lg font-bold text-neutral-950 font-serif">Profile Details</h3>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="font-semibold text-stone-700 block mb-1.5">Full Name</label>
                    <Input
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="text-xs"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-stone-700 block mb-1.5">
                      Email Address
                    </label>
                    <Input
                      disabled
                      value={user?.email || profile.email || 'atharvaujoshi@gmail.com'}
                      className="text-xs bg-stone-50 text-stone-400"
                    />
                    <span className="text-[11px] text-stone-400 mt-1 block">
                      Primary authenticated email
                    </span>
                  </div>

                  <div>
                    <label className="font-semibold text-stone-700 block mb-1.5">
                      Mobile Number
                    </label>
                    <Input
                      type="tel"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                      placeholder="e.g. 9552334444"
                      className="text-xs"
                    />
                    <span className="text-[11px] text-stone-400 mt-1 block">
                      Used for WhatsApp style delivery & notifications
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="font-semibold text-stone-700 block mb-1.5">Age</label>
                      <Input
                        type="number"
                        value={age}
                        onChange={(e) => setAge(Number(e.target.value))}
                        className="text-xs"
                      />
                    </div>
                    <div>
                      <label className="font-semibold text-stone-700 block mb-1.5">
                        Height (cm)
                      </label>
                      <Input
                        type="number"
                        value={heightCm}
                        onChange={(e) => setHeightCm(Number(e.target.value))}
                        className="text-xs"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                  <Button type="submit" variant="primary" size="md">
                    Save Changes
                  </Button>
                  {saveSuccess && (
                    <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      Saved successfully
                    </span>
                  )}
                </div>
              </form>
            )}

            {/* STYLE & BODY PREFERENCES */}
            {activeSection === 'style' && (
              <form
                onSubmit={handleSaveStyle}
                className="bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 shadow-xs space-y-6"
              >
                <h3 className="text-lg font-bold text-neutral-950 font-serif">
                  Style & Silhouette Preferences
                </h3>

                <div className="space-y-4 text-xs">
                  <div>
                    <label className="font-semibold text-stone-700 block mb-1.5">Body Build</label>
                    <select
                      value={build}
                      onChange={(e) => setBuild(e.target.value)}
                      className="w-full h-10 rounded-xl border border-stone-200 bg-stone-50 px-3 text-xs text-neutral-900"
                    >
                      <option value="Average">Average</option>
                      <option value="Slim">Slim</option>
                      <option value="Athletic">Athletic</option>
                      <option value="Muscular">Muscular</option>
                      <option value="Plus Size">Plus Size</option>
                    </select>
                  </div>

                  <div>
                    <label className="font-semibold text-stone-700 block mb-1.5">Style Goal</label>
                    <textarea
                      rows={3}
                      value={styleGoal}
                      onChange={(e) => setStyleGoal(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 bg-stone-50 p-3 text-xs text-neutral-900 focus:outline-none focus:ring-2 focus:ring-neutral-900"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-stone-700 block mb-1.5">
                      Preferred Styles
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {STYLE_OPTIONS.map((st) => {
                        const selected = preferredStyles.includes(st);
                        return (
                          <button
                            key={st}
                            type="button"
                            onClick={() => toggleStyle(st)}
                            className={`px-3 py-1.5 rounded-full font-semibold border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-neutral-950 text-white border-neutral-950'
                                : 'bg-stone-100 text-stone-700 border-stone-200 hover:border-stone-400'
                            }`}
                          >
                            {st}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label className="font-semibold text-stone-700 block mb-1.5">
                      Preferred Color Palette
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {PALETTE_OPTIONS.map((c) => {
                        const selected = preferredColors.includes(c);
                        return (
                          <button
                            key={c}
                            type="button"
                            onClick={() => toggleColor(c)}
                            className={`px-3 py-1.5 rounded-full font-semibold border transition-colors cursor-pointer ${
                              selected
                                ? 'bg-neutral-950 text-white border-neutral-950'
                                : 'bg-stone-100 text-stone-700 border-stone-200 hover:border-stone-400'
                            }`}
                          >
                            {c}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-stone-100 flex items-center justify-between">
                  <Button type="submit" variant="primary" size="md">
                    Save Style Preferences
                  </Button>
                  {styleSaveSuccess && (
                    <span className="text-xs font-semibold text-emerald-600 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      Saved successfully
                    </span>
                  )}
                </div>
              </form>
            )}

            {/* SUBSCRIPTION & BILLING */}
            {activeSection === 'subscription' && (
              <div className="bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 shadow-xs space-y-6">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-bold text-neutral-950 font-serif">
                    Subscription & Billing
                  </h3>
                  <Badge variant="success" className="uppercase font-bold text-[10px]">
                    Active Free Tier
                  </Badge>
                </div>

                <div className="p-5 rounded-2xl bg-gradient-to-br from-stone-900 to-neutral-950 text-white space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs uppercase tracking-wider text-amber-300 font-bold font-mono">
                      CURRENT PLAN: VASTYLE FREE LIFETIME
                    </span>
                    <span className="text-xs text-emerald-300 font-semibold bg-emerald-500/20 px-2 py-0.5 rounded-full border border-emerald-500/30">
                      Active Forever
                    </span>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold font-serif">₹0</span>
                    <span className="text-stone-400 text-xs">/ lifetime free</span>
                  </div>

                  <p className="text-xs text-stone-300 leading-relaxed">
                    Permanent full access to AI Stylist generator, unlimited garment uploads, wardrobe audits,
                    travel packing studio, and personalized gap analysis.
                  </p>

                  <div className="pt-2 text-[11px] text-stone-400 border-t border-white/10 flex justify-between">
                    <span>Account: {user?.email || profile.email || 'atharvaujoshi@gmail.com'}</span>
                    <span>Status: Fully Unlocked</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200 text-xs text-stone-600 space-y-1">
                  <p className="font-semibold text-neutral-900">Your account is granted lifetime free access.</p>
                  <p>No billing or credit card is required for this account. All current and upcoming AI styling features are permanently active.</p>
                </div>
              </div>
            )}

            {/* SECURITY & ACCESS */}
            {activeSection === 'security' && (
              <div className="bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 shadow-xs space-y-6">
                <h3 className="text-lg font-bold text-neutral-950 font-serif">Security Settings</h3>

                <form onSubmit={handlePasswordUpdate} className="space-y-4 text-xs">
                  <div>
                    <label className="font-semibold text-stone-700 block mb-1.5">
                      New Password
                    </label>
                    <Input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter at least 6 characters"
                      className="text-xs"
                    />
                  </div>

                  <div>
                    <label className="font-semibold text-stone-700 block mb-1.5">
                      Confirm New Password
                    </label>
                    <Input
                      type="password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      placeholder="Repeat new password"
                      className="text-xs"
                    />
                  </div>

                  {passwordError && (
                    <p className="text-xs text-rose-600 font-medium">{passwordError}</p>
                  )}

                  {passwordSuccess && (
                    <p className="text-xs text-emerald-600 font-medium flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Password updated successfully.
                    </p>
                  )}

                  <Button type="submit" variant="outline" size="sm">
                    Update Password
                  </Button>
                </form>

                <div className="pt-5 border-t border-stone-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-xs font-bold text-neutral-900 block">Reset Studio Data</span>
                    <span className="text-[11px] text-stone-400">
                      Restore the default 35-piece wardrobe, outfits, and audit records
                    </span>
                  </div>
                  {confirmReset ? (
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => setConfirmReset(false)}>
                        Cancel
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => {
                          resetDemoData();
                          setConfirmReset(false);
                        }}
                      >
                        Confirm Reset
                      </Button>
                    </div>
                  ) : (
                    <Button variant="outline" size="sm" onClick={() => setConfirmReset(true)} className="gap-1.5">
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Data</span>
                    </Button>
                  )}
                </div>

                <div className="pt-5 border-t border-stone-100 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-neutral-900 block">Sign Out</span>
                    <span className="text-[11px] text-stone-400">
                      Clear current session on this device
                    </span>
                  </div>
                  <Button variant="destructive" size="sm" onClick={logout}>
                    Sign Out
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
