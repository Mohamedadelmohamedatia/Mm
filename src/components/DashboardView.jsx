import React from 'react';
import { motion } from 'framer-motion';
import {
  Target,
  TrendingUp,
  Trophy,
  Sparkles,
  Code2,
  ClipboardCheck,
  MessageSquare,
  Calendar,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import FloatingLibraryBooks from './FloatingLibraryBooks.jsx';
import { BOOKS, PLATFORM_MEDIA, getAllLessonsFlat } from '../data/curriculum.js';

export default function DashboardView({
  student,
  examResults = [],
  assignments = [],
  leaderboard = [],
  onOpenBook,
  onOpenLesson,
  onNavigate,
  onStartExam,
}) {
  const allLessons = getAllLessonsFlat();
  const completedSet = new Set(student?.completedLessons || []);
  const totalLessons = allLessons.length;
  const completedCount = completedSet.size;
  const completionPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

  const completedCoursesCount = BOOKS.filter((book) => {
    const lessons = book.chapters.flatMap((ch) => ch.lessons);
    return lessons.length > 0 && lessons.every((l) => completedSet.has(l.id));
  }).length;

  const avgExamPct =
    examResults.length > 0
      ? Math.round(
          examResults.reduce((sum, item) => sum + (Number(item.percentage) || 0), 0) /
            examResults.length
        )
      : 0;

  const rating = student?.rating ?? 0;
  const streakDays = student?.streakDays ?? 0;
  const isFreshStarter = completedCount === 0 && examResults.length === 0 && assignments.length === 0;

  const nextLesson = allLessons.find((l) => !completedSet.has(l.id)) || allLessons[0];
  const topThree = leaderboard.slice(0, 3);
  const weakTopics = student?.weakTopics || [];

  const radius = 46;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completionPct / 100) * circumference;

  return (
    <div className="relative min-h-[calc(100vh-68px)] overflow-hidden bg-[#F4F7F5] dark:bg-[#050811] flex flex-col justify-between">
      {/* Cinematic Classical Greek Library Atmosphere with Illuminated Marble Bust & Diagonal Golden Beam */}
      <div aria-hidden="true" className="hidden dark:block pointer-events-none fixed inset-0 top-0 overflow-hidden z-0">
        <img
          src={PLATFORM_MEDIA.libraryHero}
          alt=""
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-right opacity-65 scale-[1.01]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#040710]/94 via-[#060C1A]/74 to-[#040812]/32" />
        <div className="absolute inset-0 bg-gradient-to-b from-[#040710]/55 via-transparent to-[#040710]/90" />
        <div className="library-atmosphere absolute inset-0" />
        {/* Delicate Gold Dust Motes matching Reference Atmospheric Sparks */}
        <div
          className="absolute inset-0 opacity-50"
          style={{
            backgroundImage:
              'radial-gradient(1.5px 1.5px at 20% 24%, rgba(245,220,142,0.75) 50%, transparent 100%), radial-gradient(2px 2px at 45% 15%, rgba(245,220,142,0.6) 50%, transparent 100%), radial-gradient(1.5px 1.5px at 56% 34%, rgba(230,197,107,0.65) 50%, transparent 100%), radial-gradient(2.5px 2.5px at 76% 22%, rgba(245,220,142,0.5) 50%, transparent 100%), radial-gradient(1.5px 1.5px at 32% 66%, rgba(230,197,107,0.45) 50%, transparent 100%), radial-gradient(2px 2px at 64% 70%, rgba(245,220,142,0.5) 50%, transparent 100%)',
          }}
        />
      </div>

      {/* Main Single-Screen Composition Floating Directly Over the Library Scene */}
      <div className="relative z-10 w-full max-w-[1320px] mx-auto px-4 sm:px-6 pt-2 pb-5 space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
          {/* LEFT MAIN PANEL (75% Desktop Width -> lg:col-span-9) */}
          <section className="lg:col-span-9 gold-glass-panel rounded-2xl border border-slate-900/10 dark:border-[#D4AF37]/48 bg-white/95 dark:bg-[#080F1D]/74 backdrop-blur-md p-5 sm:px-7 sm:py-5 flex flex-col justify-between gap-4">
            {/* Clean Editorial Welcome Header matching Reference */}
            <div className="space-y-0.5">
              <h1 className="font-display text-3xl sm:text-[34px] font-semibold leading-tight text-slate-900 dark:text-[#F5DFA0] tracking-tight">
                {isFreshStarter
                  ? `Welcome, ${student?.displayName || 'New Student'}`
                  : `Welcome back, ${student?.displayName || 'New Student'}`}
              </h1>
              <p className="text-xs sm:text-[13px] text-slate-600 dark:text-slate-200/80">
                {isFreshStarter
                  ? 'Start from zero — choose any volume below or begin with your first beginner lesson.'
                  : 'Ready to continue your learning path? Keep building your programming and security skills.'}
              </p>
            </div>

            {/* 3 Equal Gold-Trimmed KPI Metric Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25 }}
                className="gold-kpi-card rounded-xl border border-slate-900/10 dark:border-[#D4AF37]/42 bg-slate-50/90 py-3.5 px-4 text-center space-y-0.5"
              >
                <Target className="w-5 h-5 mx-auto text-[#2D6A4F] dark:text-[#F5DC8E]" />
                <p className="text-[10px] uppercase tracking-[0.12em] font-medium text-slate-500 dark:text-slate-200/80 pt-1">
                  Lessons Completed
                </p>
                <p className="text-[28px] sm:text-[31px] font-bold tabular-nums text-slate-900 dark:text-white leading-tight">
                  {completedCount}
                </p>
                <p className="text-[11px] text-[#2D6A4F] dark:text-slate-300/75 tabular-nums">
                  {completedCoursesCount}/4 courses · {completionPct}% overall
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: 0.05 }}
                className="gold-kpi-card rounded-xl border border-slate-900/10 dark:border-[#D4AF37]/42 bg-slate-50/90 py-3.5 px-4 text-center space-y-0.5"
              >
                <TrendingUp className="w-5 h-5 mx-auto text-[#2D6A4F] dark:text-[#F5DC8E]" />
                <p className="text-[10px] uppercase tracking-[0.12em] font-medium text-slate-500 dark:text-slate-200/80 pt-1">
                  Rating
                </p>
                <p className="text-[28px] sm:text-[31px] font-bold tabular-nums text-slate-900 dark:text-white leading-tight">
                  {rating}
                </p>
                <p className="text-[11px] text-[#2D6A4F] dark:text-slate-300/75 tabular-nums">
                  {examResults.length > 0
                    ? `${examResults.length} exams (${avgExamPct}% avg)`
                    : `${assignments.length} assignments · ${examResults.length} exams`}
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.25, delay: 0.1 }}
                className="gold-kpi-card rounded-xl border border-slate-900/10 dark:border-[#D4AF37]/42 bg-slate-50/90 py-3.5 px-4 text-center space-y-0.5"
              >
                <Trophy className="w-5 h-5 mx-auto text-[#2D6A4F] dark:text-[#F5DC8E]" />
                <p className="text-[10px] uppercase tracking-[0.12em] font-medium text-slate-500 dark:text-slate-200/80 pt-1">
                  Streak
                </p>
                <p className="text-[28px] sm:text-[31px] font-bold tabular-nums text-slate-900 dark:text-white leading-tight uppercase">
                  {streakDays} {streakDays === 1 ? 'Day' : 'Days'}
                </p>
                <p className="text-[11px] text-[#2D6A4F] dark:text-slate-300/75">
                  {streakDays > 0 ? 'Active learning streak' : 'Complete a lesson to start'}
                </p>
              </motion.div>
            </div>

            {/* Centerpiece: Floating Library — Core Curriculum (Single Horizontal Row of 4 Books) */}
            <div className="space-y-2.5">
              <div className="flex flex-col items-center text-center relative">
                <h2 className="font-display text-2xl sm:text-[26px] font-semibold text-slate-900 dark:text-[#F5DFA0] leading-snug">
                  Floating Library — Core Curriculum
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-200/75">
                  Explore beginner-to-advanced volumes — click any book to open Lesson 1
                </p>
                <button
                  type="button"
                  onClick={() => onNavigate('library')}
                  className="sm:absolute sm:right-0 sm:top-1 text-xs font-medium text-[#1B4332] dark:text-[#E6C56B] hover:underline whitespace-nowrap shrink-0 mt-1 sm:mt-0"
                >
                  All Volumes →
                </button>
              </div>

              <FloatingLibraryBooks
                completedLessons={student?.completedLessons || []}
                onSelectBook={(bookId) => onOpenBook(bookId)}
              />
            </div>

            {/* Bottom Split Section with Crisp Gold Hairline Horizontal & Vertical Dividers */}
            <div className="grid grid-cols-1 md:grid-cols-2 pt-4 border-t border-slate-900/10 dark:border-[#D4AF37]/30 gap-5 md:gap-0">
              {/* Left: Next Recommended Lesson & Brushed Gold CTA */}
              <div className="md:pr-6 md:border-r md:border-slate-900/10 dark:md:border-[#D4AF37]/25 flex flex-col justify-between gap-2.5">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                    <Calendar className="w-4 h-4 text-[#2D6A4F] dark:text-[#F5DC8E] shrink-0" />
                    <span>{isFreshStarter ? 'Recommended Beginner Lesson' : 'Next Lesson Milestone'}</span>
                  </div>
                  <h3 className="text-[13px] font-semibold text-slate-800 dark:text-slate-100 leading-snug">
                    {nextLesson.bookTitle} — {nextLesson.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-300/75 tabular-nums">
                    Chapter {nextLesson.chapterNumber} · {nextLesson.level} · {nextLesson.durationMinutes} min study
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
                  <button
                    type="button"
                    onClick={() => onOpenLesson(nextLesson.bookId, nextLesson.id)}
                    className="px-6 py-2 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] dark:bg-gradient-to-r dark:from-[#F3D888] dark:via-[#E0B954] dark:to-[#C49633] dark:hover:from-[#F8E29B] dark:hover:to-[#D0A23F] text-white dark:text-[#080D18] text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5 shadow-md transition-all"
                  >
                    <span>{isFreshStarter ? 'Start Lesson 1' : 'Start Lesson'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onStartExam(nextLesson.bookId, 'final')}
                    className="px-3.5 py-2 rounded-lg border border-slate-900/15 dark:border-[#D4AF37]/30 hover:bg-slate-900/5 dark:hover:bg-[#142038] text-xs font-medium text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 transition-colors"
                  >
                    Final Exam
                  </button>
                </div>
              </div>

              {/* Right: Leaderboard — Top Scholars */}
              <div className="md:pl-6 flex flex-col justify-between gap-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                    <Trophy className="w-4 h-4 text-[#2D6A4F] dark:text-[#F5DC8E] shrink-0" />
                    <span>Leaderboard — Top Scholars</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('community')}
                    className="text-xs font-medium text-[#2D6A4F] dark:text-[#E6C56B] hover:underline"
                  >
                    View All
                  </button>
                </div>

                <div className="space-y-1.5">
                  {topThree.map((entry, idx) => (
                    <div
                      key={entry.uid || idx}
                      className="flex items-center justify-between text-[13px] py-0.5"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-4 text-xs font-mono tabular-nums text-slate-400 dark:text-slate-300/75">
                          {idx + 1}.
                        </span>
                        <span className="font-medium text-slate-800 dark:text-slate-100 truncate">
                          {entry.displayName}
                        </span>
                      </div>
                      <span className="font-mono text-xs tabular-nums text-[#2D6A4F] dark:text-[#E6C56B] shrink-0">
                        {entry.xp || 0} pts
                      </span>
                    </div>
                  ))}
                  {topThree.length === 1 && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 pt-0.5">
                      Complete lessons &amp; exams to earn XP and climb the live rankings.
                    </p>
                  )}
                </div>
              </div>
            </div>
          </section>

          {/* RIGHT SIDEBAR COLUMN (25% Desktop Width -> lg:col-span-3, Exact 2 Stacked Cards) */}
          <aside className="lg:col-span-3 flex flex-col gap-4">
            {/* Sidebar Card 1: Quick Actions with 4 Gold-Trimmed Capsule Pills */}
            <div className="gold-glass-panel rounded-2xl border border-slate-900/10 dark:border-[#D4AF37]/48 bg-white/95 dark:bg-[#080F1D]/76 backdrop-blur-md p-5 space-y-3.5">
              <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-[#F5DFA0] text-center">
                Quick Actions
              </h3>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => onNavigate('ai-teacher')}
                  className="w-full py-2.5 px-4 rounded-full border border-[#1B4332] dark:border-[#D4AF37]/75 bg-[#1B4332] hover:bg-[#245741] dark:bg-[#0E182D]/90 dark:hover:bg-[#162442] text-white dark:text-white text-xs sm:text-[13px] font-medium flex items-center justify-center gap-2 shadow-[0_0_18px_-6px_rgba(230,197,107,0.35)] transition-all"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#F5DC8E] shrink-0" />
                  <span>Ask AI Personal Teacher</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('codelab')}
                  className="w-full py-2.5 px-4 rounded-full border border-slate-900/15 dark:border-[#D4AF37]/45 bg-slate-50 dark:bg-[#0B1324]/70 hover:bg-slate-100 dark:hover:bg-[#142038] text-xs sm:text-[13px] font-medium text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2 transition-colors"
                >
                  <Code2 className="w-3.5 h-3.5 text-[#2D6A4F] dark:text-[#E6C56B] shrink-0" />
                  <span>Open Code Lab</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('exams')}
                  className="w-full py-2.5 px-4 rounded-full border border-slate-900/15 dark:border-[#D4AF37]/45 bg-slate-50 dark:bg-[#0B1324]/70 hover:bg-slate-100 dark:hover:bg-[#142038] text-xs sm:text-[13px] font-medium text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2 transition-colors"
                >
                  <ClipboardCheck className="w-3.5 h-3.5 text-[#2D6A4F] dark:text-[#E6C56B] shrink-0" />
                  <span>Exams &amp; Quizzes</span>
                </button>

                <button
                  type="button"
                  onClick={() => onNavigate('community')}
                  className="w-full py-2.5 px-4 rounded-full border border-slate-900/15 dark:border-[#D4AF37]/45 bg-slate-50 dark:bg-[#0B1324]/70 hover:bg-slate-100 dark:hover:bg-[#142038] text-xs sm:text-[13px] font-medium text-slate-800 dark:text-slate-100 flex items-center justify-center gap-2 transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-[#2D6A4F] dark:text-[#E6C56B] shrink-0" />
                  <span>Discussions</span>
                </button>
              </div>
            </div>

            {/* Sidebar Card 2: Your Progress — Centered Golden Circular Ring */}
            <div className="flex-1 gold-glass-panel rounded-2xl border border-slate-900/10 dark:border-[#D4AF37]/48 bg-white/95 dark:bg-[#080F1D]/76 backdrop-blur-md p-5 flex flex-col items-center justify-center text-center gap-3">
              <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-[#F5DFA0]">
                Your Progress
              </h3>

              <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
                <svg className="w-28 h-28 -rotate-90" viewBox="0 0 112 112">
                  <circle
                    cx="56"
                    cy="56"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6.5"
                    className="text-slate-200 dark:text-[#1A253C]"
                  />
                  <circle
                    cx="56"
                    cy="56"
                    r={radius}
                    fill="none"
                    stroke="url(#futureGoldProgressGrad)"
                    strokeWidth="6.5"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    className="transition-all duration-700"
                  />
                  <defs>
                    <linearGradient id="futureGoldProgressGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#C49633" />
                      <stop offset="100%" stopColor="#F5DC8E" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl font-bold tabular-nums text-slate-900 dark:text-white">
                    {completionPct}%
                  </span>
                </div>
              </div>

              <div className="space-y-0.5">
                <p className="text-xs font-medium text-slate-700 dark:text-slate-200/90 leading-snug">
                  Learning Path
                  <br />
                  Completion
                </p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  {BOOKS.length} volumes · {completedCount}/{totalLessons} lessons
                </p>
              </div>

              {weakTopics.length > 0 && (
                <button
                  type="button"
                  onClick={() => onNavigate('ai-teacher')}
                  className="pt-2 border-t border-slate-900/10 dark:border-[#D4AF37]/20 w-full flex items-center justify-center gap-1.5 text-[11px] font-medium text-amber-700 dark:text-[#F5DC8E] hover:underline"
                >
                  <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>Review {weakTopics.length} Weak Topic{weakTopics.length > 1 ? 's' : ''} →</span>
                </button>
              )}
            </div>
          </aside>
        </div>

        {/* Standalone Bottom Single-Line Footer Pill matching Reference */}
        <footer className="px-6 py-2.5 rounded-xl border border-slate-900/10 dark:border-[#D4AF37]/28 bg-white/85 dark:bg-[#070C17]/82 backdrop-blur-md flex flex-wrap items-center justify-center gap-3 sm:gap-5 text-xs text-slate-500 dark:text-slate-300/80 shadow-lg">
          <span className="dark:text-[#E6C56B]/90 font-medium">THE FUTURE</span>
          <span aria-hidden="true" className="text-slate-300 dark:text-[#D4AF37]/40">
            ·
          </span>
          <span className="hidden sm:inline text-slate-500 dark:text-slate-300/75">
            Learn Today. Build Tomorrow.
          </span>
          <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-[#D4AF37]/40">
            ·
          </span>
          <button
            type="button"
            onClick={() => onNavigate('library')}
            className="hover:text-slate-900 dark:hover:text-[#F5DC8E] transition-colors"
          >
            Books
          </button>
          <span aria-hidden="true" className="text-slate-300 dark:text-[#D4AF37]/40">
            ·
          </span>
          <button
            type="button"
            onClick={() => onNavigate('exams')}
            className="hover:text-slate-900 dark:hover:text-[#F5DC8E] transition-colors"
          >
            Examinations
          </button>
          <span aria-hidden="true" className="text-slate-300 dark:text-[#D4AF37]/40">
            ·
          </span>
          <button
            type="button"
            onClick={() => onNavigate('profile')}
            className="hover:text-slate-900 dark:hover:text-[#F5DC8E] transition-colors"
          >
            Certificates
          </button>
          <span aria-hidden="true" className="text-slate-300 dark:text-[#D4AF37]/40">
            ·
          </span>
          <button
            type="button"
            onClick={() => onNavigate('community')}
            className="hover:text-slate-900 dark:hover:text-[#F5DC8E] transition-colors"
          >
            Community
          </button>
        </footer>
      </div>
    </div>
  );
}
