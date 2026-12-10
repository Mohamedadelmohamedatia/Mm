import React, { useState } from 'react';
import {
  Award,
  History,
  ClipboardCheck,
  Code2,
  User,
  Printer,
  AlertCircle,
  Bookmark,
  ArrowRight,
  ShieldCheck,
  BarChart3,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { BOOKS, getBookById, getAllLessonsFlat } from '../data/curriculum.js';
import { ACHIEVEMENT_BADGES } from '../data/cyberLabsAndChallenges.js';
import { generateLearningAnalyticsWithAi } from '../services/aiService.js';

export default function ProfileCertificatesView({
  student,
  examResults = [],
  assignments = [],
  history = [],
  savedLessons = [],
  mistakeHistory = [],
  weeklyActivity = {},
  onUpdateProfile,
  onOpenAuth,
  onOpenLesson,
  isSignedIn,
}) {
  const [tab, setTab] = useState('certificates');
  const [nameInput, setNameInput] = useState(student?.displayName || '');
  const [bioInput, setBioInput] = useState(student?.bio || '');
  const [trackInput, setTrackInput] = useState(student?.trackFocus || 'all');
  const [savedBanner, setSavedBanner] = useState(false);

  // AI Learning Analytics state
  const [analyticsReport, setAnalyticsReport] = useState(null);
  const [analyticsLoading, setAnalyticsLoading] = useState(false);
  const [analyticsError, setAnalyticsError] = useState('');

  const passedFinalExams = examResults.filter(
    (r) => r.examType === 'final_exam' && r.passed
  );

  const certificatesMap = new Map();
  for (const r of passedFinalExams) {
    const prev = certificatesMap.get(r.bookId);
    if (!prev || r.percentage > prev.percentage) {
      certificatesMap.set(r.bookId, r);
    }
  }
  const earnedCertificates = Array.from(certificatesMap.values());

  const xp = student?.xp || 0;
  const studentLevel = Math.floor(xp / 250) + 1;
  const allFlatLessons = getAllLessonsFlat();
  const bookmarkedLessonsList = allFlatLessons.filter((l) => savedLessons.includes(l.id));
  const completedLessons = student?.completedLessons || [];
  const unlockedBadges = ACHIEVEMENT_BADGES.filter((b) => b.criteria(student || {}, examResults));

  const trackBreakdown = BOOKS.map((b) => {
    const bookLessons = b.chapters.flatMap((c) => c.lessons);
    const doneCount = bookLessons.filter((l) => completedLessons.includes(l.id)).length;
    const pct = Math.round((doneCount / Math.max(1, bookLessons.length)) * 100);
    const certified = earnedCertificates.some((c) => c.bookId === b.id);
    return {
      bookId: b.id,
      title: b.title,
      shortTitle: b.shortTitle,
      doneCount,
      totalCount: bookLessons.length,
      pct,
      certified,
    };
  });

  const handleGenerateAnalytics = async () => {
    setAnalyticsLoading(true);
    setAnalyticsError('');
    try {
      const res = await generateLearningAnalyticsWithAi({
        studentName: student?.displayName || 'New Student',
        completedLessonsCount: completedLessons.length,
        totalLessonsCount: allFlatLessons.length,
        xp,
        streakDays: student?.streakDays || 0,
        studyMinutes: student?.studyMinutes || 0,
        trackBreakdown,
        examResults: examResults.map((e) => ({
          title: e.examTitle,
          percentage: e.percentage,
          passed: e.passed,
        })),
        weakTopics: student?.weakTopics || [],
        projectsCount: (student?.completedProjects || []).length,
        labsCount: (student?.completedLabs || []).length,
      });
      setAnalyticsReport(res);
    } catch (err) {
      setAnalyticsError(err.message || 'Could not generate AI Learning Analytics report.');
    } finally {
      setAnalyticsLoading(false);
    }
  };

  const handleProfileSave = (e) => {
    e.preventDefault();
    onUpdateProfile({
      displayName: nameInput.trim() || 'Student',
      bio: bioInput.trim(),
      trackFocus: trackInput,
    });
    setSavedBanner(true);
    setTimeout(() => setSavedBanner(false), 2500);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header Summary */}
      <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-1.5">
          <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
            {isSignedIn ? 'Verified Cloud Account' : 'Local Study Mode'} · Level {studentLevel} · Rating{' '}
            <span className="tabular-nums">{student?.rating ?? 0}</span>
          </p>
          <h1 className="font-display text-3xl font-semibold text-slate-900 dark:text-white">
            {student?.displayName || 'New Student'}
          </h1>
          <p className="text-sm text-slate-600 dark:text-emerald-100/75 max-w-xl">
            {student?.bio || 'Starting from absolute beginner level across C++, Python, C, and Cybersecurity.'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {!isSignedIn && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold"
            >
              Sign In with Google to Sync
            </button>
          )}
          <div className="px-4 py-2.5 rounded-xl border border-emerald-950/10 dark:border-[#D4AF37]/30 bg-emerald-950/[0.03] dark:bg-[#0D1311] text-xs font-mono tabular-nums text-slate-800 dark:text-[#E9C46A]">
            {xp} XP · {student?.studyMinutes || 0}m Study · {assignments.length} Assignments · {earnedCertificates.length}/4 Certificates
          </div>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-emerald-950/5 dark:bg-[#131A17] border border-emerald-950/10 dark:border-[#D4AF37]/25 w-fit">
        {[
          { id: 'certificates', label: 'Certificates & Weak Topics', icon: Award },
          { id: 'passport', label: 'Skill Passport', icon: ShieldCheck },
          { id: 'analytics', label: 'AI Learning Analytics', icon: BarChart3 },
          { id: 'bookmarks', label: `Bookmarked (${bookmarkedLessonsList.length})`, icon: Bookmark },
          { id: 'exams', label: 'Exam & Assignment Results', icon: ClipboardCheck },
          { id: 'history', label: 'Learning History', icon: History },
          { id: 'settings', label: 'Profile Settings', icon: User },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
                tab === t.id
                  ? 'bg-[#1B4332] text-white'
                  : 'text-slate-600 dark:text-emerald-100/75 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: Certificates */}
      {tab === 'certificates' && (
        <div className="space-y-6">
          {earnedCertificates.length === 0 ? (
            <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-8 text-center space-y-3">
              <Award className="w-10 h-10 mx-auto text-[#D4AF37]" />
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                No Volume Certificates Earned Yet
              </h2>
              <p className="text-sm text-slate-600 dark:text-emerald-100/70 max-w-md mx-auto">
                Pass any book&apos;s Final Examination with at least 70% to unlock your official THE FUTURE certificate.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {earnedCertificates.map((cert) => {
                const book = getBookById(cert.bookId);
                return (
                  <div
                    key={cert.bookId}
                    className="rounded-2xl border-2 border-[#D4AF37]/50 bg-gradient-to-br from-[#0F1B15] to-[#0A100D] p-7 text-white space-y-5 shadow-xl"
                  >
                    <div className="flex items-center justify-between text-xs font-mono text-[#E9C46A]">
                      <span>THE FUTURE ACADEMY</span>
                      <span>CERTIFICATE OF MASTERY</span>
                    </div>
                    <div className="space-y-1.5">
                      <p className="text-xs text-emerald-100/70">Awarded to</p>
                      <h3 className="font-display text-2xl font-semibold text-white">
                        {student?.displayName}
                      </h3>
                      <p className="text-sm text-emerald-100/80">
                        For successfully completing <strong className="text-[#E9C46A]">{book.title}</strong> ({book.levelRange}) with a score of{' '}
                        <span className="font-mono tabular-nums">{cert.percentage}%</span>.
                      </p>
                    </div>
                    <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-emerald-100/60">
                      <span>Issued {new Date(cert.createdAt).toLocaleDateString()}</span>
                      <button
                        type="button"
                        onClick={() => window.print()}
                        className="flex items-center gap-1.5 text-[#E9C46A] hover:text-white font-medium"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Print Certificate</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {student?.weakTopics?.length > 0 && (
            <div className="rounded-2xl border border-amber-500/30 bg-amber-500/5 p-5 flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Identified Weak Topics
                </p>
                <p className="text-xs text-slate-600 dark:text-emerald-100/75">
                  {student.weakTopics.join(' · ')}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: Bookmarked Lessons */}
      {tab === 'bookmarks' && (
        <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
            <Bookmark className="w-5 h-5 text-[#D4AF37]" />
            <span>Saved Bookmarks</span>
          </h2>
          {bookmarkedLessonsList.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-emerald-100/65">
              No lessons bookmarked yet. Click &ldquo;Save&rdquo; while reading any chapter lesson.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {bookmarkedLessonsList.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => onOpenLesson && onOpenLesson(l.bookId, l.id)}
                  className="p-4 rounded-xl border border-emerald-950/10 dark:border-[#D4AF37]/20 bg-emerald-950/[0.02] dark:bg-[#0D1311] text-left flex items-center justify-between gap-3 hover:border-[#D4AF37]"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                      {l.bookTitle} · Ch. {l.chapterNumber}
                    </p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                      {l.title}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: Exam & Assignment Results */}
      {tab === 'exams' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-[#2D6A4F] dark:text-[#52B788]" />
              <span>Exam Scores</span>
            </h2>
            {examResults.length === 0 ? (
              <p className="text-sm text-slate-500">No exams taken yet.</p>
            ) : (
              <div className="divide-y divide-emerald-950/10 dark:divide-emerald-900/40">
                {examResults.map((r, i) => (
                  <div key={r.id || i} className="py-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {r.examTitle}
                      </span>
                      <span className="font-mono text-sm font-bold tabular-nums text-[#1B4332] dark:text-[#E9C46A]">
                        {r.percentage}%
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 dark:text-emerald-100/65">
                      {r.score}/{r.totalQuestions} correct · {r.passed ? 'Passed' : 'Needs review'}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Code2 className="w-5 h-5 text-[#2D6A4F] dark:text-[#52B788]" />
              <span>Graded Assignments</span>
            </h2>
            {assignments.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-emerald-100/60">
                Submit a coding assignment inside any book lesson to see your AI grades here.
              </p>
            ) : (
              <div className="divide-y divide-emerald-950/10 dark:divide-emerald-900/40">
                {assignments.map((a, i) => (
                  <div key={a.id || i} className="py-3 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {a.title}
                      </span>
                      <span className="font-mono text-sm font-bold tabular-nums text-[#1B4332] dark:text-[#52B788]">
                        {a.score}/100
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-emerald-100/70 line-clamp-2">
                      {a.aiFeedback}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Learning History */}
      {tab === 'history' && (
        <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            Recent Learning Activity
          </h2>
          {history.length === 0 ? (
            <p className="text-sm text-slate-500">No activity logged yet.</p>
          ) : (
            <div className="divide-y divide-emerald-950/10 dark:divide-emerald-900/40">
              {history.map((item, i) => (
                <div key={item.id || i} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-medium text-slate-900 dark:text-white">
                      {item.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-emerald-100/65">
                      {item.detail} · {new Date(item.createdAt).toLocaleString()}
                    </p>
                  </div>
                  <span className="font-mono text-xs tabular-nums text-[#2D6A4F] dark:text-[#E9C46A] shrink-0">
                    +{item.xpEarned} XP
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB: VERIFIED SKILL PASSPORT */}
      {tab === 'passport' && (
        <div className="space-y-6">
          <div className="rounded-2xl border-2 border-[#D4AF37]/50 bg-gradient-to-br from-[#0E182B] to-[#080E1A] p-6 sm:p-8 text-white space-y-6 shadow-2xl">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#D4AF37]/25 pb-5">
              <div>
                <p className="text-xs font-mono text-[#E6C56B] flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  <span>THE FUTURE · VERIFIED SKILL PASSPORT</span>
                </p>
                <h2 className="font-display text-3xl font-semibold mt-1">
                  {student?.displayName || 'New Student'}
                </h2>
                <p className="text-xs text-slate-300 mt-1">
                  Placement Tier: {student?.recommendedLevel || 'Beginner (Start at Zero)'} · Level {studentLevel} · Rating {student?.rating ?? 0}
                </p>
              </div>
              <button
                type="button"
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl border border-[#D4AF37]/45 text-xs font-semibold text-[#F5DFA0] hover:bg-[#D4AF37]/15 flex items-center gap-1.5"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Skill Passport</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { label: 'Courses Certified', value: `${earnedCertificates.length} / 4` },
                { label: 'Projects Completed', value: String((student?.completedProjects || []).length) },
                { label: 'Cyber Labs Solved', value: String((student?.completedLabs || []).length) },
                { label: 'Battles & Arena Won', value: String((student?.completedCompetitions || []).length) },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="p-4 rounded-xl bg-white/5 border border-white/10 text-center space-y-1"
                >
                  <p className="font-mono text-2xl font-bold text-[#F5DFA0] tabular-nums">{stat.value}</p>
                  <p className="text-[11px] text-slate-300 uppercase tracking-wider">{stat.label}</p>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              <p className="text-xs font-mono text-[#E6C56B]">REAL TRACK MASTERY (FROM COMPLETED LESSONS &amp; FINAL EXAMS)</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {trackBreakdown.map((t) => (
                  <div key={t.bookId} className="p-4 rounded-xl bg-white/5 border border-white/10 space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">{t.title}</span>
                      <span className="font-mono text-[#F5DFA0] tabular-nums">
                        {t.doneCount}/{t.totalCount} ({t.pct}%) {t.certified ? '· Certified' : ''}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#52B788] to-[#E6C56B]"
                        style={{ width: `${t.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-white/10">
              <p className="text-xs font-mono text-[#E6C56B]">
                UNLOCKED CREDENTIALS &amp; BADGES ({unlockedBadges.length}/{ACHIEVEMENT_BADGES.length})
              </p>
              {unlockedBadges.length === 0 ? (
                <p className="text-xs text-slate-300">
                  Complete your first lesson, quiz, project, or lab to earn verified badges on your Skill Passport.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {unlockedBadges.map((b) => (
                    <span
                      key={b.id}
                      className="px-3 py-1.5 rounded-lg border border-[#D4AF37]/45 bg-[#D4AF37]/10 text-xs font-semibold text-[#F5DFA0]"
                    >
                      {b.title}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB: AI LEARNING ANALYTICS */}
      {tab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {[
              { label: 'Lessons Completed', value: `${completedLessons.length}/${allFlatLessons.length}` },
              { label: 'Exam Pass Rate', value: examResults.length ? `${Math.round((examResults.filter((e) => e.passed).length / examResults.length) * 100)}%` : '0%' },
              { label: 'Active Mistake Queue', value: String(mistakeHistory.filter((m) => !m.resolved).length) },
              { label: 'Total Tracked Study', value: `${student?.studyMinutes || 0} min` },
            ].map((card) => (
              <div
                key={card.label}
                className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-5 space-y-1"
              >
                <p className="text-xs text-slate-500 dark:text-emerald-100/65">{card.label}</p>
                <p className="font-mono text-2xl font-bold text-slate-900 dark:text-[#F5DFA0] tabular-nums">
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          {/* Real 7-Day Activity & Track Progress */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Subject Completion Breakdown
              </h2>
              <div className="space-y-3">
                {trackBreakdown.map((t) => (
                  <div key={t.bookId} className="space-y-1 text-xs">
                    <div className="flex justify-between">
                      <span className="font-medium text-slate-800 dark:text-emerald-50">{t.title}</span>
                      <span className="font-mono text-[#2D6A4F] dark:text-[#E9C46A] tabular-nums">{t.pct}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-slate-200 dark:bg-[#182236] overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#2D6A4F] to-[#D4AF37]"
                        style={{ width: `${t.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Recent Exam Score Trajectory
              </h2>
              {examResults.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-emerald-100/65 py-6">
                  No exam scores recorded yet. Complete chapter quizzes or final exams to visualize score progression.
                </p>
              ) : (
                <div className="space-y-2.5">
                  {examResults.slice(0, 5).map((ex, i) => (
                    <div key={ex.id || i} className="space-y-1 text-xs">
                      <div className="flex justify-between">
                        <span className="truncate max-w-[260px] text-slate-800 dark:text-emerald-50">{ex.examTitle}</span>
                        <span className="font-mono font-bold tabular-nums text-[#2D6A4F] dark:text-[#E9C46A]">
                          {ex.percentage}%
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-slate-200 dark:bg-[#182236] overflow-hidden">
                        <div
                          className={`h-full ${ex.passed ? 'bg-emerald-500' : 'bg-amber-500'}`}
                          style={{ width: `${ex.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Gemini Executive Analytics Report */}
          <div className="rounded-2xl border border-[#D4AF37]/35 bg-white dark:bg-[#121916] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A] flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  <span>Gemini Performance Diagnosis</span>
                </p>
                <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                  AI Learning Analytics Report
                </h2>
              </div>
              <button
                type="button"
                disabled={analyticsLoading}
                onClick={handleGenerateAnalytics}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8922A] text-[#080D18] text-xs font-bold flex items-center gap-2 disabled:opacity-50"
              >
                {analyticsLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <BarChart3 className="w-4 h-4" />}
                <span>{analyticsLoading ? 'Analyzing Telemetry...' : 'Generate AI Progress Report'}</span>
              </button>
            </div>

            {analyticsError && <p className="text-xs text-rose-500">{analyticsError}</p>}

            {analyticsReport && (
              <div className="space-y-4 pt-2 border-t border-emerald-950/10 dark:border-[#D4AF37]/20">
                <p className="text-sm text-slate-700 dark:text-emerald-100/90 leading-relaxed">
                  {analyticsReport.executiveSummary}
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-1.5">
                    <p className="font-semibold text-emerald-700 dark:text-emerald-300">Observed Strengths</p>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-emerald-100/80">
                      {(analyticsReport.strengths || []).map((s, i) => <li key={i}>{s}</li>)}
                    </ul>
                  </div>
                  <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-1.5">
                    <p className="font-semibold text-amber-700 dark:text-[#E9C46A]">Areas to Strengthen</p>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-emerald-100/80">
                      {(analyticsReport.weaknesses || []).map((w, i) => <li key={i}>{w}</li>)}
                    </ul>
                  </div>
                  <div className="p-4 rounded-xl bg-sky-500/10 border border-sky-500/25 space-y-1.5">
                    <p className="font-semibold text-sky-700 dark:text-sky-300">Next Week Priority Actions</p>
                    <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-emerald-100/80">
                      {(analyticsReport.nextWeekPlan || []).map((p, i) => <li key={i}>{p}</li>)}
                    </ul>
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-emerald-100/75">
                  <strong>Trajectory:</strong> {analyticsReport.improvementTrajectory}
                </p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: Profile Settings */}
      {tab === 'settings' && (
        <form
          onSubmit={handleProfileSave}
          className="max-w-xl rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4"
        >
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            Edit Student Profile
          </h2>
          {savedBanner && (
            <div className="p-3 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-200">
              Profile updated and saved.
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-emerald-100/80 mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              required
              maxLength={80}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-sm text-slate-900 dark:text-white"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-emerald-100/80 mb-1.5">
              Primary Track
            </label>
            <select
              value={trackInput}
              onChange={(e) => setTrackInput(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-sm text-slate-900 dark:text-white"
            >
              <option value="all">All Four Volumes</option>
              {BOOKS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-emerald-100/80 mb-1.5">
              Bio &amp; Study Goals
            </label>
            <textarea
              rows={3}
              maxLength={300}
              value={bioInput}
              onChange={(e) => setBioInput(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-sm text-slate-900 dark:text-white"
            />
          </div>
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-sm font-semibold transition-colors"
          >
            Save Profile
          </button>
        </form>
      )}
    </div>
  );
}
