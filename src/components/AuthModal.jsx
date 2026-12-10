import React, { useState } from 'react';
import { X, ShieldCheck, BookOpen, ArrowRight } from 'lucide-react';
import { BOOKS } from '../data/curriculum.js';

export default function AuthModal({
  open,
  onClose,
  onGoogleSignIn,
  onSaveLocalProfile,
  student,
  isSignedIn,
  authLoading,
  authError,
}) {
  const [name, setName] = useState(student?.displayName || '');
  const [trackFocus, setTrackFocus] = useState(student?.trackFocus || 'all');
  const [bio, setBio] = useState(student?.bio || '');

  if (!open) return null;

  const handleLocalSubmit = (e) => {
    e.preventDefault();
    onSaveLocalProfile({
      displayName: name.trim() || 'Student',
      trackFocus,
      bio: bio.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-emerald-900/50 bg-white dark:bg-[#121916] shadow-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-emerald-950/10 dark:border-[#D4AF37]/25 flex items-center justify-between">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
              {isSignedIn ? 'Student Account' : 'Student Registration & Sign In'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-emerald-100/65 mt-0.5">
              Sync your progress, exam scores, certificates, and leaderboard rank.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close account modal"
            className="p-2 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {authError && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-300">
              {authError}
            </div>
          )}

          {!isSignedIn && (
            <div className="space-y-3">
              <button
                type="button"
                disabled={authLoading}
                onClick={onGoogleSignIn}
                className="w-full py-3 px-4 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] disabled:opacity-60 text-white text-sm font-semibold flex items-center justify-center gap-3 transition-colors shadow-lg shadow-emerald-950/30"
              >
                <ShieldCheck className="w-4 h-4 text-[#E9C46A]" />
                <span>{authLoading ? 'Connecting Account...' : 'Continue with Google (Cloud Sync)'}</span>
              </button>
              <p className="text-xs text-center text-slate-500 dark:text-emerald-100/60">
                Creates or restores your verified student profile in Firestore automatically.
              </p>
            </div>
          )}

          <div className="relative flex items-center">
            <div className="flex-grow border-t border-emerald-950/10 dark:border-[#D4AF37]/25" />
            <span className="px-3 text-xs text-slate-400">
              {isSignedIn ? 'Profile Preferences' : 'Or Customize Local Study Profile'}
            </span>
            <div className="flex-grow border-t border-emerald-950/10 dark:border-[#D4AF37]/25" />
          </div>

          <form onSubmit={handleLocalSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-emerald-100/80 mb-1.5">
                Student Full Name
              </label>
              <input
                type="text"
                required
                maxLength={80}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your name"
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-emerald-100/80 mb-1.5">
                Primary Learning Focus
              </label>
              <select
                value={trackFocus}
                onChange={(e) => setTrackFocus(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
              >
                <option value="all">All Four Volumes (Complete Track)</option>
                {BOOKS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-emerald-100/80 mb-1.5">
                Learning Goal
              </label>
              <textarea
                rows={2}
                maxLength={300}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="e.g., Building systems fluency in C++ and defensive security..."
                className="w-full px-3.5 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl border border-[#2D6A4F]/50 bg-emerald-950/5 dark:bg-[#111C33] hover:bg-emerald-900/15 dark:hover:bg-emerald-900/40 text-[#1B4332] dark:text-[#52B788] text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
            >
              <BookOpen className="w-4 h-4" />
              <span>{isSignedIn ? 'Save Profile Changes' : 'Continue in Local Study Mode'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
