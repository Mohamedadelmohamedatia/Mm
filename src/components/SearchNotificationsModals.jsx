import React, { useState, useMemo } from 'react';
import {
  X,
  Search,
  Bell,
  BookOpen,
  CheckCheck,
  ArrowRight,
  Sparkles,
  Briefcase,
  ShieldCheck,
  Map as MapIcon,
  Megaphone,
  CalendarClock,
  Eye,
} from 'lucide-react';
import { BOOKS, getAllLessonsFlat } from '../data/curriculum.js';
import {
  PROJECTS_CATALOG,
  CAREER_ROADMAPS,
  ASSIGNMENT_DEADLINES,
} from '../data/projectsAndRoadmaps.js';
import { CYBER_LAB_SCENARIOS } from '../data/cyberLabsAndChallenges.js';

export function SearchModal({ open, onClose, onSelectLesson, onNavigate }) {
  const [query, setQuery] = useState('');
  const allLessons = useMemo(() => getAllLessonsFlat(), []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const items = [
      ...BOOKS.map((b) => ({
        id: `book-${b.id}`,
        kind: 'Academy Volume',
        bookTitle: b.title,
        title: `${b.title} (${b.levelRange})`,
        subtitle: b.description,
        action: () => onSelectLesson(b.id, b.chapters[0]?.lessons[0]?.id),
      })),
      ...allLessons.map((l) => ({
        id: l.id,
        kind: `Lesson · Ch.${l.chapterNumber}`,
        bookTitle: l.bookTitle,
        title: l.title,
        subtitle: `${l.topicTag} · ${l.summary}`,
        action: () => onSelectLesson(l.bookId, l.id),
      })),
      ...PROJECTS_CATALOG.map((p) => ({
        id: p.id,
        kind: `Project · ${p.difficulty}`,
        bookTitle: p.bookId.toUpperCase(),
        title: p.title,
        subtitle: p.description,
        action: () => onNavigate && onNavigate('projects'),
      })),
      ...CAREER_ROADMAPS.map((r) => ({
        id: r.id,
        kind: 'Career Roadmap',
        bookTitle: 'Path',
        title: r.title,
        subtitle: r.subtitle,
        action: () => onNavigate && onNavigate('projects'),
      })),
      ...CYBER_LAB_SCENARIOS.map((lab) => ({
        id: lab.id,
        kind: 'Cyber Practice Lab',
        bookTitle: lab.category,
        title: lab.title,
        subtitle: lab.description,
        action: () => onNavigate && onNavigate('cyber-lab'),
      })),
      {
        id: 'feat-visual-learning',
        kind: 'Visual Learning',
        bookTitle: 'Interactive Lab',
        title: 'Visual Learning Lab (Loops, Arrays, Pointers, Networking)',
        subtitle: 'Interactive step-by-step memory, pointer, and TCP/TLS simulations',
        action: () => onNavigate && onNavigate('visual-learning'),
      },
      {
        id: 'feat-interview',
        kind: 'AI Interview',
        bookTitle: 'Career Prep',
        title: 'AI Technical Interview Simulator',
        subtitle: 'Simulated multi-turn C++, Python, C & Cybersecurity technical interviews',
        action: () => onNavigate && onNavigate('interview'),
      },
      {
        id: 'feat-level-test',
        kind: 'AI Placement',
        bookTitle: 'Exams & Diagnostics',
        title: 'AI Learning Level Test & Mistake History',
        subtitle: 'Adaptive 8-question placement evaluation and mistake remediation drills',
        action: () => onNavigate && onNavigate('exams'),
      },
      {
        id: 'feat-battles-groups',
        kind: 'Community',
        bookTitle: 'Arena & Groups',
        title: 'Code Battle, Challenge of the Day & Learning Groups',
        subtitle: 'Daily challenges, competitive automated test battles, and group study chat',
        action: () => onNavigate && onNavigate('community'),
      },
      {
        id: 'feat-passport-analytics',
        kind: 'Profile & Analytics',
        bookTitle: 'Skill Passport',
        title: 'Verified Skill Passport & AI Learning Analytics',
        subtitle: 'Verified skill matrix across academies and Gemini executive progress reports',
        action: () => onNavigate && onNavigate('profile'),
      },
    ];

    if (!q) return items.slice(0, 10);
    return items
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          item.bookTitle.toLowerCase().includes(q) ||
          item.kind.toLowerCase().includes(q) ||
          item.subtitle.toLowerCase().includes(q)
      )
      .slice(0, 14);
  }, [query, allLessons, onSelectLesson, onNavigate]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/65 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl border border-emerald-900/40 bg-white dark:bg-[#121916] shadow-2xl overflow-hidden">
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-emerald-950/10 dark:border-[#D4AF37]/25">
          <Search className="w-5 h-5 text-[#2D6A4F] dark:text-[#52B788] shrink-0" />
          <input
            type="text"
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search C++, Python, C, Cybersecurity, projects, roadmaps, labs..."
            className="w-full bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto divide-y divide-emerald-950/5 dark:divide-emerald-900/30">
          {results.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500 dark:text-emerald-100/60">
              No items matched &ldquo;{query}&rdquo;. Try C++, Python, pointers, phishing, or roadmaps.
            </div>
          ) : (
            results.map((item) => {
              const Icon = item.kind.includes('Project')
                ? Briefcase
                : item.kind.includes('Cyber')
                ? ShieldCheck
                : item.kind.includes('Visual')
                ? Eye
                : item.kind.includes('Roadmap')
                ? MapIcon
                : BookOpen;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    item.action();
                    onClose();
                  }}
                  className="w-full px-5 py-3.5 text-left hover:bg-emerald-950/5 dark:hover:bg-emerald-900/25 flex items-center justify-between gap-4 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-[#2D6A4F] dark:text-[#E9C46A]">
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{item.bookTitle}</span>
                      <span aria-hidden="true">·</span>
                      <span>{item.kind}</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate mt-0.5">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-emerald-100/60 truncate">
                      {item.subtitle}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

export function NotificationsModal({
  open,
  onClose,
  notifications = [],
  announcements = [],
  onMarkAllRead,
  onNavigate,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-end p-4 sm:p-6 bg-black/50 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-emerald-900/40 bg-white dark:bg-[#121916] shadow-2xl overflow-hidden mt-14">
        <div className="px-5 py-4 border-b border-emerald-950/10 dark:border-[#D4AF37]/25 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bell className="w-4 h-4 text-[#2D6A4F] dark:text-[#52B788]" />
            <h3 className="text-base font-semibold text-slate-900 dark:text-white">
              Notifications &amp; Deadlines
            </h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onMarkAllRead}
              className="text-xs font-medium text-[#2D6A4F] dark:text-[#52B788] hover:underline flex items-center gap-1"
            >
              <CheckCheck className="w-3.5 h-3.5" />
              Mark read
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="p-1 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="max-h-[65vh] overflow-y-auto divide-y divide-emerald-950/5 dark:divide-emerald-900/30">
          {announcements.map((a) => (
            <div key={a.id} className="p-4 space-y-1 bg-[#D4AF37]/10">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-mono text-[#B8922A] dark:text-[#F5DFA0] flex items-center gap-1">
                  <Megaphone className="w-3.5 h-3.5" />
                  Announcement
                </span>
                <span className="text-[11px] text-slate-400">{new Date(a.createdAt).toLocaleDateString()}</span>
              </div>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{a.title}</p>
              <p className="text-xs text-slate-600 dark:text-emerald-100/80">{a.message}</p>
            </div>
          ))}

          {notifications.map((n) => (
            <div
              key={n.id}
              className={`p-4 space-y-1 ${n.read ? 'opacity-70' : 'bg-emerald-500/5'}`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{n.title}</p>
                <span className="text-xs text-slate-400 shrink-0">{n.time}</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-emerald-100/70 leading-relaxed">
                {n.message}
              </p>
            </div>
          ))}

          <div className="p-4 space-y-2 bg-emerald-950/[0.02] dark:bg-[#0D1311]">
            <p className="text-xs font-semibold text-[#2D6A4F] dark:text-[#E9C46A] flex items-center gap-1.5">
              <CalendarClock className="w-3.5 h-3.5" />
              <span>Recommended Assignment Milestones</span>
            </p>
            {ASSIGNMENT_DEADLINES.slice(0, 2).map((due) => (
              <div key={due.id} className="text-xs text-slate-600 dark:text-emerald-100/75 flex items-center justify-between">
                <span>{due.title}</span>
                <span className="font-mono text-[11px] text-[#E9C46A]">{due.points} pts</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-3 bg-emerald-950/5 dark:bg-[#0D1311] border-t border-emerald-950/10 dark:border-[#D4AF37]/25">
          <button
            type="button"
            onClick={() => {
              onClose();
              onNavigate('ai-teacher');
            }}
            className="w-full py-2 px-4 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-medium flex items-center justify-center gap-2 transition-colors"
          >
            <Sparkles className="w-3.5 h-3.5" />
            Ask AI Teacher for Study Recommendations
          </button>
        </div>
      </div>
    </div>
  );
}
