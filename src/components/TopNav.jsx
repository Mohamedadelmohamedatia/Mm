import React, { useState } from 'react';
import {
  Search,
  Bell,
  Sun,
  Moon,
  Menu,
  X,
  User,
  LogOut,
  Award,
  ChevronDown,
  ShieldCheck,
  Briefcase,
  FileText,
  Trophy,
  Eye,
  Sparkles,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'library', label: 'Books' },
  { id: 'exams', label: 'Exams' },
  { id: 'codelab', label: 'Code Lab' },
  { id: 'ai-teacher', label: 'AI Teacher' },
];

const EXPLORE_ITEMS = [
  { id: 'visual-learning', label: 'Visual Learning Lab', icon: Eye },
  { id: 'interview', label: 'AI Interview Simulator', icon: Sparkles },
  { id: 'cyber-lab', label: 'Cyber Practice Lab', icon: ShieldCheck },
  { id: 'projects', label: 'Projects & Career Paths', icon: Briefcase },
  { id: 'study-tools', label: 'Study Tools & PDF AI', icon: FileText },
  { id: 'community', label: 'Arena, Badges & Forum', icon: Trophy },
];

export default function TopNav({
  activeView,
  onNavigate,
  theme,
  onToggleTheme,
  onOpenSearch,
  onOpenNotifications,
  unreadCount,
  student,
  isSignedIn,
  isAdmin,
  onOpenAuth,
  onSignOut,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [exploreMenuOpen, setExploreMenuOpen] = useState(false);

  const initials = (student?.displayName || 'S')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const isDashboard = activeView === 'dashboard';
  const isExploreActive = EXPLORE_ITEMS.some((i) => i.id === activeView) || activeView === 'admin';

  return (
    <header
      className={`sticky top-0 z-40 transition-colors ${
        isDashboard
          ? 'border-b border-slate-900/10 dark:border-transparent bg-white/90 dark:bg-gradient-to-b dark:from-[#040710]/90 dark:via-[#040710]/55 dark:to-transparent dark:backdrop-blur-[2px]'
          : 'border-b border-slate-900/10 dark:border-[#D4AF37]/15 bg-white/92 dark:bg-[#050811]/88 backdrop-blur-md'
      }`}
    >
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 h-[68px] flex items-center justify-between gap-4">
        {/* Zone 1: Golden Laurel Wreath Emblem + Serif Wordmark */}
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="flex items-center gap-3 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37] rounded-lg py-1"
        >
          <span className="relative w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center shrink-0">
            <svg
              aria-hidden="true"
              viewBox="0 0 64 64"
              className="w-full h-full text-[#D4AF37]"
              fill="none"
            >
              <path
                d="M21 51C11 45 7 33 10 21C12 14 17 10 20 8.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M15 44L9 41M12 37L6.5 33M10.5 29L5.5 24M11.5 21L7.5 16M14.5 14L11.5 9.5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <path
                d="M43 51C53 45 57 33 54 21C52 14 47 10 44 8.5"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path
                d="M49 44L55 41M52 37L57.5 33M53.5 29L58.5 24M52.5 21L56.5 16M49.5 14L52.5 9.5"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
              <circle
                cx="32"
                cy="30"
                r="14.5"
                fill="#09101E"
                stroke="#F2D27C"
                strokeWidth="1.4"
              />
            </svg>
            <span className="absolute inset-0 flex items-center justify-center pb-0.5 font-mono text-[11px] font-bold text-[#F5DC8E]">
              &lt;/&gt;
            </span>
          </span>

          <div className="leading-none">
            <span className="block font-display text-2xl sm:text-[30px] font-medium tracking-tight text-[#111916] dark:text-[#F5DFA0]">
              THE FUTURE
            </span>
            <span className="hidden sm:block text-[9px] tracking-[0.22em] uppercase text-slate-500 dark:text-[#D3C192]/90 mt-1">
              LEARN TODAY · BUILD TOMORROW · DASHBOARD
            </span>
          </div>
        </button>

        {/* Zone 2: Quiet Single-Line Navigation Links + Compact Explore Menu */}
        <nav className="hidden lg:flex items-center gap-5" aria-label="Primary Navigation">
          {NAV_ITEMS.map((item) => {
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onNavigate(item.id)}
                className={`text-[13px] font-medium whitespace-nowrap shrink-0 py-1 border-b transition-colors ${
                  isActive
                    ? 'border-[#1B4332] dark:border-[#E6C56B] text-[#1B4332] dark:text-[#F5DFA0]'
                    : 'border-transparent text-slate-600 dark:text-slate-300/70 hover:text-[#1B4332] dark:hover:text-[#F5DFA0]'
                }`}
              >
                {item.label}
              </button>
            );
          })}

          <div
            className="relative"
            onMouseLeave={() => setExploreMenuOpen(false)}
          >
            <button
              type="button"
              onClick={() => setExploreMenuOpen((v) => !v)}
              className={`text-[13px] font-medium whitespace-nowrap shrink-0 py-1 border-b flex items-center gap-1 transition-colors ${
                isExploreActive
                  ? 'border-[#1B4332] dark:border-[#E6C56B] text-[#1B4332] dark:text-[#F5DFA0]'
                  : 'border-transparent text-slate-600 dark:text-slate-300/70 hover:text-[#1B4332] dark:hover:text-[#F5DFA0]'
              }`}
            >
              <span>Academies+</span>
              <ChevronDown className="w-3.5 h-3.5" />
            </button>

            {exploreMenuOpen && (
              <div className="absolute left-0 mt-2 w-60 rounded-xl border border-slate-900/15 dark:border-[#D4AF37]/35 bg-white dark:bg-[#0B1222] shadow-2xl py-2 z-50">
                {EXPLORE_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setExploreMenuOpen(false);
                        onNavigate(item.id);
                      }}
                      className="w-full px-4 py-2 text-left text-xs sm:text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#162138] flex items-center gap-2.5"
                    >
                      <Icon className="w-4 h-4 text-[#2D6A4F] dark:text-[#E6C56B]" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setExploreMenuOpen(false);
                      onNavigate('admin');
                    }}
                    className="w-full px-4 py-2 text-left text-xs sm:text-sm font-semibold text-[#B8922A] dark:text-[#F5DFA0] hover:bg-slate-100 dark:hover:bg-[#162138] flex items-center gap-2.5 border-t border-slate-900/10 dark:border-[#D4AF37]/20 mt-1 pt-2.5"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Admin Control Center</span>
                  </button>
                )}
              </div>
            )}
          </div>
        </nav>

        {/* Zone 3: Floating Dark-Navy Gold-Rimmed Utility Pill Island */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 rounded-full border border-slate-900/15 dark:border-[#D4AF37]/40 bg-slate-100/90 dark:bg-[#091120]/88 px-3 py-1.5 shadow-[0_8px_28px_-8px_rgba(0,0,0,0.75)]">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search curriculum"
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium text-slate-700 dark:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-[#152038] transition-colors"
            >
              <Search className="w-3.5 h-3.5 dark:text-[#E6C56B]" />
              <span className="hidden md:inline">Search</span>
            </button>

            <button
              type="button"
              onClick={onOpenNotifications}
              aria-label="Notifications"
              className="relative flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium text-slate-700 dark:text-slate-100 hover:bg-slate-200/70 dark:hover:bg-[#152038] transition-colors"
            >
              <Bell className="w-3.5 h-3.5 dark:text-[#E6C56B]" />
              <span className="hidden md:inline">Notifications</span>
              {unreadCount > 0 && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#F5DC8E]" />
              )}
            </button>

            <button
              type="button"
              onClick={onToggleTheme}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="p-1.5 rounded-full text-slate-700 dark:text-[#E6C56B] hover:bg-slate-200/70 dark:hover:bg-[#152038] transition-colors"
            >
              {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
            </button>

            <div className="relative pl-1">
              <button
                type="button"
                onClick={() => setProfileMenuOpen((v) => !v)}
                className="flex items-center gap-1.5 pl-0.5 pr-1 py-0.5 rounded-full hover:bg-slate-200/70 dark:hover:bg-[#152038] transition-colors whitespace-nowrap shrink-0"
              >
                <span className="w-8 h-8 rounded-full bg-gradient-to-b from-[#17243E] to-[#0A1120] border-[1.5px] border-[#E6C56B]/85 text-[#F5DFA0] font-display text-sm font-semibold flex items-center justify-center">
                  {initials}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-slate-500 dark:text-[#E6C56B]/85" />
              </button>

              {profileMenuOpen && (
                <div
                  className="absolute right-0 mt-2.5 w-60 rounded-xl border border-slate-900/15 dark:border-[#D4AF37]/35 bg-white dark:bg-[#0B1222] shadow-2xl py-2 z-50"
                  onMouseLeave={() => setProfileMenuOpen(false)}
                >
                  <div className="px-4 py-2.5 border-b border-slate-900/10 dark:border-[#D4AF37]/20">
                    <p className="text-sm font-semibold text-slate-900 dark:text-[#F5DFA0] truncate">
                      {student?.displayName}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {isSignedIn ? student?.email : 'Local Study Mode'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onNavigate('profile');
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#162138] flex items-center gap-2.5"
                  >
                    <User className="w-4 h-4 dark:text-[#E6C56B]" />
                    Profile &amp; Certificates
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onNavigate('study-tools');
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#162138] flex items-center gap-2.5"
                  >
                    <FileText className="w-4 h-4 dark:text-[#E6C56B]" />
                    Study Tools &amp; PDF AI
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      onNavigate('community');
                    }}
                    className="w-full px-4 py-2 text-left text-sm text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#162138] flex items-center gap-2.5"
                  >
                    <Award className="w-4 h-4 dark:text-[#E6C56B]" />
                    Arena, Badges &amp; Forum
                  </button>
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onNavigate('admin');
                      }}
                      className="w-full px-4 py-2 text-left text-sm font-semibold text-[#B8922A] dark:text-[#F5DFA0] hover:bg-slate-100 dark:hover:bg-[#162138] flex items-center gap-2.5"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      Admin Control Center
                    </button>
                  )}
                  {isSignedIn ? (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onSignOut();
                      }}
                      className="w-full px-4 py-2 text-left text-sm text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 flex items-center gap-2.5"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign Out
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        onOpenAuth();
                      }}
                      className="w-full px-4 py-2 text-left text-sm font-medium text-[#1B4332] dark:text-[#F5DFA0] hover:bg-emerald-500/10 flex items-center gap-2.5"
                    >
                      <User className="w-4 h-4" />
                      Sign In / Register
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-label="Toggle menu"
            className="lg:hidden p-2 rounded-lg border border-slate-900/15 dark:border-[#D4AF37]/30 text-slate-700 dark:text-[#F5DFA0]"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-slate-900/10 dark:border-[#D4AF37]/20 bg-white dark:bg-[#09101E] px-4 py-3 space-y-1">
          {[
            ...NAV_ITEMS,
            ...EXPLORE_ITEMS,
            ...(isAdmin ? [{ id: 'admin', label: 'Admin Control Center' }] : []),
            { id: 'profile', label: 'Profile & Certificates' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onNavigate(item.id);
                setMobileMenuOpen(false);
              }}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                activeView === item.id
                  ? 'bg-[#1B4332] dark:bg-gradient-to-r dark:from-[#E6C56B] dark:to-[#C29635] text-white dark:text-[#080D18] font-semibold'
                  : 'text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#141F36]'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
