import React, { useState } from 'react';
import {
  Briefcase,
  Map as MapIcon,
  CheckCircle2,
  Code2,
  BookOpen,
  ArrowRight,
  Award,
  Sparkles,
  Loader2,
} from 'lucide-react';
import { PROJECTS_CATALOG, CAREER_ROADMAPS } from '../data/projectsAndRoadmaps.js';
import { BOOKS, getBookById } from '../data/curriculum.js';
import { generateAiProject } from '../services/aiService.js';

export default function ProjectsCareerView({
  student,
  onCompleteProject,
  onOpenCodeLab,
  onOpenBook,
}) {
  const [tab, setTab] = useState('projects');
  const [trackFilter, setTrackFilter] = useState('all');
  const [difficultyFilter, setDifficultyFilter] = useState('all');
  const [checkedTasks, setCheckedTasks] = useState({});

  // AI Project Generator state
  const [aiBookId, setAiBookId] = useState('python');
  const [aiLevel, setAiLevel] = useState('Beginner');
  const [aiInterest, setAiInterest] = useState('');
  const [aiProject, setAiProject] = useState(null);
  const [aiProjLoading, setAiProjLoading] = useState(false);
  const [aiProjError, setAiProjError] = useState('');

  const completedLessons = student?.completedLessons || [];
  const completedProjects = student?.completedProjects || [];

  const filteredProjects = PROJECTS_CATALOG.filter((p) => {
    if (trackFilter !== 'all' && p.bookId !== trackFilter) return false;
    if (difficultyFilter !== 'all' && p.difficulty !== difficultyFilter) return false;
    return true;
  });

  const toggleProjectTask = (projId, idx) => {
    const key = `${projId}:${idx}`;
    setCheckedTasks((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handleGenerateAiProject = async (e) => {
    e.preventDefault();
    setAiProjLoading(true);
    setAiProjError('');
    try {
      const res = await generateAiProject({
        bookId: aiBookId,
        level: aiLevel,
        completedLessonsCount: completedLessons.length,
        weakTopics: student?.weakTopics || [],
        interest: aiInterest,
      });
      setAiProject(res);
    } catch (err) {
      setAiProjError(err.message || 'Could not generate AI project.');
    } finally {
      setAiProjLoading(false);
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
            Portfolio Builders &amp; Career Tracks
          </p>
          <h1 className="font-display text-3xl font-semibold text-slate-900 dark:text-white">
            Practical Projects &amp; Career Roadmaps
          </h1>
          <p className="text-sm text-slate-600 dark:text-emerald-100/70 mt-1">
            Apply your C++, Python, C, and Cybersecurity lessons to build portfolio projects and follow structured career milestones.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-emerald-950/5 dark:bg-[#131A17] border border-emerald-950/10 dark:border-[#D4AF37]/25 w-fit">
          <button
            type="button"
            onClick={() => setTab('projects')}
            className={`px-4 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors ${
              tab === 'projects'
                ? 'bg-[#1B4332] text-white'
                : 'text-slate-600 dark:text-emerald-100/75 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span>Projects ({completedProjects.length}/{PROJECTS_CATALOG.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('ai-generator')}
            className={`px-4 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors ${
              tab === 'ai-generator'
                ? 'bg-[#1B4332] text-white'
                : 'text-slate-600 dark:text-emerald-100/75 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-[#E9C46A]" />
            <span>AI Project Generator</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('roadmaps')}
            className={`px-4 py-2 rounded-lg text-xs font-medium flex items-center gap-2 transition-colors ${
              tab === 'roadmaps'
                ? 'bg-[#1B4332] text-white'
                : 'text-slate-600 dark:text-emerald-100/75 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <MapIcon className="w-3.5 h-3.5" />
            <span>Career Roadmaps (7)</span>
          </button>
        </div>
      </div>

      {tab === 'projects' && (
        <div className="space-y-6">
          {/* Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setTrackFilter('all')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                  trackFilter === 'all'
                    ? 'bg-[#1B4332] border-[#1B4332] text-white'
                    : 'border-emerald-950/15 dark:border-[#D4AF37]/25 text-slate-600 dark:text-emerald-100/75'
                }`}
              >
                All Academies
              </button>
              {BOOKS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setTrackFilter(b.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${
                    trackFilter === b.id
                      ? 'bg-[#1B4332] border-[#1B4332] text-white'
                      : 'border-emerald-950/15 dark:border-[#D4AF37]/25 text-slate-600 dark:text-emerald-100/75'
                  }`}
                >
                  {b.shortTitle}
                </button>
              ))}
            </div>

            <select
              value={difficultyFilter}
              onChange={(e) => setDifficultyFilter(e.target.value)}
              className="px-3 py-1.5 rounded-lg border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-white dark:bg-[#121916] text-xs text-slate-800 dark:text-white"
            >
              <option value="all">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredProjects.map((proj) => {
              const book = getBookById(proj.bookId);
              const isDone = completedProjects.includes(proj.id);

              return (
                <article
                  key={proj.id}
                  className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                        {book.shortTitle} · {proj.difficulty}
                      </span>
                      <span className="font-mono text-slate-500 dark:text-emerald-100/60 tabular-nums">
                        +{proj.xpReward} XP
                      </span>
                    </div>

                    <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                      {proj.title}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-emerald-100/75 leading-relaxed">
                      {proj.description}
                    </p>

                    <div className="space-y-1.5 pt-1">
                      <p className="text-[11px] font-semibold text-slate-700 dark:text-emerald-100/80">
                        Build Milestones:
                      </p>
                      {proj.tasks.map((task, idx) => {
                        const checked = Boolean(checkedTasks[`${proj.id}:${idx}`]);
                        return (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => toggleProjectTask(proj.id, idx)}
                            className="w-full text-left flex items-start gap-2 text-xs text-slate-600 dark:text-emerald-100/75 hover:text-slate-900 dark:hover:text-white"
                          >
                            <input
                              type="checkbox"
                              readOnly
                              checked={checked}
                              className="mt-0.5 rounded border-emerald-600 text-[#1B4332]"
                            />
                            <span className={checked ? 'line-through opacity-60' : ''}>{task}</span>
                          </button>
                        );
                      })}
                    </div>

                    <p className="text-[11px] text-slate-500 dark:text-emerald-100/60 pt-1">
                      <strong>Expected Outcome:</strong> {proj.expectedResult}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-emerald-950/10 dark:border-[#D4AF37]/20 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenCodeLab(proj.language, proj.starterCode, proj.title)}
                      className="flex-1 px-3 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 hover:bg-emerald-950/5 dark:hover:bg-[#1A263C] text-xs font-semibold text-slate-800 dark:text-emerald-50 flex items-center justify-center gap-1.5"
                    >
                      <Code2 className="w-3.5 h-3.5 text-[#52B788]" />
                      <span>Open Starter</span>
                    </button>

                    <button
                      type="button"
                      disabled={isDone}
                      onClick={() => onCompleteProject(proj)}
                      className={`flex-1 px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors ${
                        isDone
                          ? 'bg-emerald-500/15 text-emerald-500 border border-emerald-500/30'
                          : 'bg-[#1B4332] hover:bg-[#2D6A4F] text-white'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isDone ? 'Completed' : 'Mark Done'}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'roadmaps' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {CAREER_ROADMAPS.map((road) => {
            // Compute real progress across roadmap stage targets
            const stageStats = road.stages.map((st) => {
              const b = getBookById(st.bookId);
              const bookLessons = b.chapters.flatMap((c) => c.lessons);
              const doneInBook = bookLessons.filter((l) => completedLessons.includes(l.id)).length;
              const pct = Math.min(100, Math.round((doneInBook / Math.max(1, st.targetLessonCount)) * 100));
              return { ...st, bookTitle: b.shortTitle, doneInBook, pct };
            });

            const overallPct = Math.round(
              stageStats.reduce((s, x) => s + x.pct, 0) / Math.max(1, stageStats.length)
            );

            return (
              <div
                key={road.id}
                className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2 text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                      <Award className="w-3.5 h-3.5" />
                      <span>Career Track</span>
                    </div>
                    <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white mt-0.5">
                      {road.title}
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-emerald-100/70 mt-1">
                      {road.subtitle}
                    </p>
                  </div>
                  <span className="font-mono text-lg font-bold tabular-nums text-[#1B4332] dark:text-[#E9C46A]">
                    {overallPct}%
                  </span>
                </div>

                <div className="space-y-3">
                  {stageStats.map((st, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl bg-emerald-950/[0.02] dark:bg-[#0D1311] border border-emerald-950/10 dark:border-[#D4AF37]/20 p-3.5 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-slate-900 dark:text-white">{st.stage}</span>
                        <span className="font-mono text-[11px] text-[#2D6A4F] dark:text-[#E9C46A] tabular-nums">
                          {st.bookTitle} ({st.doneInBook}/{st.targetLessonCount} lessons)
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-emerald-100/70">{st.detail}</p>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-[#192438] overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-[#2D6A4F] to-[#D4AF37]"
                            style={{ width: `${st.pct}%` }}
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => onOpenBook(st.bookId)}
                          className="text-[11px] font-semibold text-[#1B4332] dark:text-[#E9C46A] hover:underline flex items-center gap-1 shrink-0"
                        >
                          <BookOpen className="w-3 h-3" />
                          <span>Study</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {tab === 'ai-generator' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleGenerateAiProject}
            className="lg:col-span-4 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4"
          >
            <div className="space-y-1">
              <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Custom Portfolio Blueprint</span>
              </p>
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                AI Project Generator
              </h2>
              <p className="text-xs text-slate-600 dark:text-emerald-100/70">
                Tailored to your {completedLessons.length} completed lessons and skill focus.
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-emerald-100/80 mb-1">
                Course / Academy
              </label>
              <select
                value={aiBookId}
                onChange={(e) => setAiBookId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
              >
                {BOOKS.map((b) => (
                  <option key={b.id} value={b.id}>{b.title}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-emerald-100/80 mb-1">
                Target Difficulty
              </label>
              <select
                value={aiLevel}
                onChange={(e) => setAiLevel(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-emerald-100/80 mb-1">
                Optional Domain / Interest
              </label>
              <input
                type="text"
                value={aiInterest}
                onChange={(e) => setAiInterest(e.target.value)}
                placeholder="e.g., CLI task manager, log parser, memory allocator..."
                className="w-full px-3 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
              />
            </div>

            <button
              type="submit"
              disabled={aiProjLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8922A] text-[#080D18] text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {aiProjLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{aiProjLoading ? 'Designing Project...' : 'Recommend Custom Project'}</span>
            </button>

            {aiProjError && <p className="text-xs text-rose-500">{aiProjError}</p>}
          </form>

          <div className="lg:col-span-8 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-5">
            {!aiProject ? (
              <p className="text-sm text-slate-500 dark:text-emerald-100/65 py-12 text-center">
                Choose a course and difficulty on the left to generate a personalized portfolio project with milestones and starter code.
              </p>
            ) : (
              <>
                <div className="flex flex-wrap items-start justify-between gap-3 border-b border-emerald-950/10 dark:border-[#D4AF37]/20 pb-4">
                  <div>
                    <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                      {getBookById(aiProject.bookId || aiBookId).shortTitle} · {aiProject.difficulty} · ~{aiProject.estimatedMinutes} min
                    </p>
                    <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">
                      {aiProject.title}
                    </h2>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onOpenCodeLab(
                          aiProject.bookId === 'cybersecurity' ? 'security' : aiProject.language || 'python',
                          aiProject.starterCode,
                          aiProject.title
                        )
                      }
                      className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Code2 className="w-3.5 h-3.5" />
                      <span>Open in Code Lab</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onCompleteProject({
                          id: `ai-proj-${aiProject.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 32)}`,
                          bookId: aiProject.bookId || aiBookId,
                          title: aiProject.title,
                          difficulty: aiProject.difficulty || aiLevel,
                          xpReward: 150,
                        })
                      }
                      className="px-4 py-2 rounded-xl border border-[#D4AF37]/40 text-xs font-semibold text-[#B8922A] dark:text-[#F5DFA0] flex items-center gap-1.5"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Complete (+150 XP)</span>
                    </button>
                  </div>
                </div>

                <p className="text-xs sm:text-sm text-slate-700 dark:text-emerald-100/85 leading-relaxed">
                  {aiProject.overview}
                </p>

                <div className="p-3.5 rounded-xl bg-emerald-950/[0.03] dark:bg-[#0D1311] border border-emerald-950/10 dark:border-[#D4AF37]/20 text-xs text-slate-700 dark:text-emerald-100/80">
                  <strong className="text-[#2D6A4F] dark:text-[#E9C46A]">Why this fits your progress:</strong>{' '}
                  {aiProject.whyThisFitsYou}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div className="space-y-1.5">
                    <p className="font-semibold text-slate-900 dark:text-white">Build Milestones</p>
                    <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-emerald-100/75">
                      {(aiProject.milestones || []).map((m, i) => <li key={i}>{m}</li>)}
                    </ul>
                  </div>
                  <div className="space-y-1.5">
                    <p className="font-semibold text-slate-900 dark:text-white">Verification Criteria</p>
                    <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-emerald-100/75">
                      {(aiProject.verificationChecklist || []).map((v, i) => <li key={i}>{v}</li>)}
                    </ul>
                  </div>
                </div>

                <pre className="p-4 rounded-xl bg-[#0B100E] border border-emerald-900/40 text-xs font-mono text-emerald-100 overflow-x-auto leading-6">
                  <code>{aiProject.starterCode}</code>
                </pre>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
