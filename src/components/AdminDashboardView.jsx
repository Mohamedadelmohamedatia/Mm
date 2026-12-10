import React, { useState } from 'react';
import {
  ShieldAlert,
  Megaphone,
  BookPlus,
  Trophy,
  Users,
  Trash2,
  Plus,
  ShieldCheck,
} from 'lucide-react';
import { BOOKS } from '../data/curriculum.js';

export default function AdminDashboardView({
  student,
  isAdmin,
  isSignedIn,
  leaderboard = [],
  discussions = [],
  announcements = [],
  customCourses = [],
  competitions = [],
  onCreateAnnouncement,
  onDeleteAnnouncement,
  onCreateCustomLesson,
  onDeleteCustomLesson,
  onCreateCompetition,
  onDeleteCompetition,
  onOpenAuth,
}) {
  const [tab, setTab] = useState('announcements');

  // Announcement form
  const [annTitle, setAnnTitle] = useState('');
  const [annMessage, setAnnMessage] = useState('');
  const [annPriority, setAnnPriority] = useState('info');

  // Custom lesson module form
  const [modBook, setModBook] = useState('cpp');
  const [modTitle, setModTitle] = useState('');
  const [modLevel, setModLevel] = useState('Beginner');
  const [modSummary, setModSummary] = useState('');
  const [modBody, setModBody] = useState('');

  // Competition form
  const [compTitle, setCompTitle] = useState('');
  const [compLang, setCompLang] = useState('python');
  const [compXp, setCompXp] = useState(150);
  const [compMins, setCompMins] = useState(20);
  const [compDesc, setCompDesc] = useState('');

  const [busy, setBusy] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  if (!isAdmin) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16">
        <div className="rounded-2xl border border-rose-500/35 bg-white dark:bg-[#121916] p-8 text-center space-y-4 shadow-xl">
          <ShieldAlert className="w-12 h-12 mx-auto text-rose-500" />
          <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
            Administrator Access Required
          </h1>
          <p className="text-sm text-slate-600 dark:text-emerald-100/75 leading-relaxed">
            This management studio is protected by Role-Based Access Control (RBAC). Only verified administrators can manage announcements, supplemental curriculum modules, and platform competitions.
          </p>
          {!isSignedIn && (
            <button
              type="button"
              onClick={onOpenAuth}
              className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold"
            >
              Sign In with Admin Google Account
            </button>
          )}
        </div>
      </div>
    );
  }

  const handlePublishAnnouncement = async (e) => {
    e.preventDefault();
    if (annTitle.trim().length < 3 || annMessage.trim().length < 5) return;
    setBusy(true);
    setStatusMsg('');
    try {
      await onCreateAnnouncement({
        title: annTitle.trim(),
        message: annMessage.trim(),
        priority: annPriority,
      });
      setAnnTitle('');
      setAnnMessage('');
      setStatusMsg('Announcement published to all learners.');
    } catch (err) {
      setStatusMsg(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handlePublishModule = async (e) => {
    e.preventDefault();
    if (modTitle.trim().length < 3 || modSummary.trim().length < 5 || modBody.trim().length < 10) return;
    setBusy(true);
    setStatusMsg('');
    try {
      await onCreateCustomLesson({
        bookId: modBook,
        title: modTitle.trim(),
        level: modLevel,
        summary: modSummary.trim(),
        body: modBody.trim(),
      });
      setModTitle('');
      setModSummary('');
      setModBody('');
      setStatusMsg('Supplemental course module added.');
    } catch (err) {
      setStatusMsg(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handlePublishComp = async (e) => {
    e.preventDefault();
    if (compTitle.trim().length < 3 || compDesc.trim().length < 5) return;
    setBusy(true);
    setStatusMsg('');
    try {
      await onCreateCompetition({
        title: compTitle.trim(),
        language: compLang,
        xpReward: Number(compXp),
        durationMinutes: Number(compMins),
        description: compDesc.trim(),
      });
      setCompTitle('');
      setCompDesc('');
      setStatusMsg('Competition scheduled.');
    } catch (err) {
      setStatusMsg(err.message);
    } finally {
      setBusy(false);
    }
  };

  const totalXpSum = leaderboard.reduce((s, x) => s + (x.xp || 0), 0);
  const avgXp = leaderboard.length > 0 ? Math.round(totalXpSum / leaderboard.length) : 0;

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 space-y-7">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4" />
            <span>Verified Administrator · {student?.email}</span>
          </p>
          <h1 className="font-display text-3xl font-semibold text-slate-900 dark:text-white">
            THE FUTURE Admin Control Center
          </h1>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-emerald-950/5 dark:bg-[#131A17] border border-emerald-950/10 dark:border-[#D4AF37]/25">
          {[
            { id: 'announcements', label: 'Announcements', icon: Megaphone },
            { id: 'courses', label: 'Course Modules', icon: BookPlus },
            { id: 'competitions', label: 'Competitions', icon: Trophy },
            { id: 'analytics', label: 'Learner Analytics', icon: Users },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors ${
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
      </div>

      {/* Platform KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Active Learners', value: leaderboard.length },
          { label: 'Average Learner XP', value: avgXp },
          { label: 'Published Notices', value: announcements.length },
          { label: 'Forum Posts', value: discussions.length },
        ].map((k) => (
          <div
            key={k.label}
            className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-4"
          >
            <p className="text-[11px] font-mono uppercase text-slate-500 dark:text-emerald-100/65">
              {k.label}
            </p>
            <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-[#F5DFA0] mt-1">
              {k.value}
            </p>
          </div>
        ))}
      </div>

      {statusMsg && (
        <div className="px-4 py-2.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xs text-emerald-700 dark:text-emerald-200">
          {statusMsg}
        </div>
      )}

      {/* TAB 1: Announcements */}
      {tab === 'announcements' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handlePublishAnnouncement}
            className="lg:col-span-5 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
              Broadcast Platform Announcement
            </h2>
            <select
              value={annPriority}
              onChange={(e) => setAnnPriority(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs text-slate-900 dark:text-white"
            >
              <option value="info">General Notice</option>
              <option value="important">Important Update</option>
              <option value="deadline">Exam / Assignment Deadline</option>
            </select>
            <input
              type="text"
              required
              minLength={3}
              maxLength={140}
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Announcement title..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
            />
            <textarea
              rows={3}
              required
              minLength={5}
              maxLength={1000}
              value={annMessage}
              onChange={(e) => setAnnMessage(e.target.value)}
              placeholder="Announcement message for all students..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Publish Announcement</span>
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {announcements.length === 0 ? (
              <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-8 text-center text-sm text-slate-500">
                No announcements published yet.
              </div>
            ) : (
              announcements.map((a) => (
                <div
                  key={a.id}
                  className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-5 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <span className="text-[11px] font-mono uppercase text-[#2D6A4F] dark:text-[#E9C46A]">
                      {a.priority} · {new Date(a.createdAt).toLocaleDateString()}
                    </span>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{a.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-emerald-100/75">{a.message}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteAnnouncement(a.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 shrink-0"
                    aria-label="Delete announcement"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 2: Supplemental Course Modules */}
      {tab === 'courses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handlePublishModule}
            className="lg:col-span-5 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-3.5"
          >
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
              Add Supplemental Academy Lesson
            </h2>
            <div className="grid grid-cols-2 gap-2.5">
              <select
                value={modBook}
                onChange={(e) => setModBook(e.target.value)}
                className="px-3 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs text-slate-900 dark:text-white"
              >
                {BOOKS.map((b) => (
                  <option key={b.id} value={b.id}>{b.shortTitle}</option>
                ))}
              </select>
              <select
                value={modLevel}
                onChange={(e) => setModLevel(e.target.value)}
                className="px-3 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs text-slate-900 dark:text-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>
            <input
              type="text"
              required
              minLength={3}
              maxLength={140}
              value={modTitle}
              onChange={(e) => setModTitle(e.target.value)}
              placeholder="Lesson module title..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
            />
            <input
              type="text"
              required
              minLength={5}
              maxLength={300}
              value={modSummary}
              onChange={(e) => setModSummary(e.target.value)}
              placeholder="Short summary..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
            />
            <textarea
              rows={4}
              required
              minLength={10}
              maxLength={4000}
              value={modBody}
              onChange={(e) => setModBody(e.target.value)}
              placeholder="Lesson explanation and notes..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Publish Module</span>
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {customCourses.length === 0 ? (
              <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-8 text-center text-sm text-slate-500">
                No supplemental modules created yet. Built-in volumes cover 73 lessons across all 4 academies.
              </div>
            ) : (
              customCourses.map((c) => (
                <div
                  key={c.id}
                  className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-5 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <span className="text-[11px] font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                      {c.bookId?.toUpperCase()} · {c.level}
                    </span>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{c.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-emerald-100/75">{c.summary}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteCustomLesson(c.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 shrink-0"
                    aria-label="Delete module"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 3: Competitions */}
      {tab === 'competitions' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handlePublishComp}
            className="lg:col-span-5 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-3.5"
          >
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
              Schedule Coding Competition
            </h2>
            <input
              type="text"
              required
              minLength={3}
              maxLength={140}
              value={compTitle}
              onChange={(e) => setCompTitle(e.target.value)}
              placeholder="Competition title..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                value={compLang}
                onChange={(e) => setCompLang(e.target.value)}
                className="px-2.5 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs text-slate-900 dark:text-white"
              >
                <option value="cpp">C++</option>
                <option value="python">Python</option>
                <option value="c">C</option>
                <option value="security">Security</option>
              </select>
              <input
                type="number"
                min={20}
                max={1000}
                value={compXp}
                onChange={(e) => setCompXp(e.target.value)}
                placeholder="XP"
                className="px-2.5 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs font-mono text-slate-900 dark:text-white"
              />
              <input
                type="number"
                min={5}
                max={120}
                value={compMins}
                onChange={(e) => setCompMins(e.target.value)}
                placeholder="Mins"
                className="px-2.5 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs font-mono text-slate-900 dark:text-white"
              />
            </div>
            <textarea
              rows={3}
              required
              minLength={5}
              maxLength={1000}
              value={compDesc}
              onChange={(e) => setCompDesc(e.target.value)}
              placeholder="Competition challenge rules and objectives..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
            />
            <button
              type="submit"
              disabled={busy}
              className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Create Competition</span>
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {competitions.length === 0 ? (
              <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-8 text-center text-sm text-slate-500">
                No custom competitions published yet.
              </div>
            ) : (
              competitions.map((comp) => (
                <div
                  key={comp.id}
                  className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-5 flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <span className="text-[11px] font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                      {comp.language?.toUpperCase()} · {comp.durationMinutes}m · +{comp.xpReward} XP
                    </span>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{comp.title}</h3>
                    <p className="text-xs text-slate-600 dark:text-emerald-100/75">{comp.description}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteCompetition(comp.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 shrink-0"
                    aria-label="Delete competition"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TAB 4: Learner Analytics */}
      {tab === 'analytics' && (
        <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4">
          <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
            Learner Standings &amp; Activity Overview
          </h2>
          {leaderboard.length === 0 ? (
            <p className="text-sm text-slate-500">No learner standings synced yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-emerald-950/10 dark:border-[#D4AF37]/20 text-slate-500 dark:text-emerald-100/60 font-mono">
                    <th className="py-2.5 pr-4">Scholar</th>
                    <th className="py-2.5 pr-4">Track Focus</th>
                    <th className="py-2.5 pr-4">Lessons</th>
                    <th className="py-2.5 pr-4">Exams Passed</th>
                    <th className="py-2.5 pr-4">Streak</th>
                    <th className="py-2.5 text-right">Total XP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-emerald-950/10 dark:divide-emerald-900/30">
                  {leaderboard.map((row) => (
                    <tr key={row.uid}>
                      <td className="py-3 pr-4 font-semibold text-slate-900 dark:text-white">{row.displayName}</td>
                      <td className="py-3 pr-4 uppercase font-mono text-slate-500 dark:text-emerald-100/70">{row.trackFocus}</td>
                      <td className="py-3 pr-4 tabular-nums">{row.completedLessonsCount || 0}</td>
                      <td className="py-3 pr-4 tabular-nums">{row.examsPassedCount || 0}</td>
                      <td className="py-3 pr-4 tabular-nums">{row.streakDays || 0}d</td>
                      <td className="py-3 text-right font-mono font-semibold text-[#2D6A4F] dark:text-[#E9C46A] tabular-nums">
                        {row.xp || 0}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
