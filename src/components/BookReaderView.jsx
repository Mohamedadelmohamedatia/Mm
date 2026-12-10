import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  CheckCircle2,
  Circle,
  Play,
  Sparkles,
  Send,
  Copy,
  Check,
  ArrowLeft,
  ArrowRight,
  ClipboardCheck,
  Terminal,
  Bookmark,
  StickyNote,
  GitBranch,
  Eye,
  Loader2,
} from 'lucide-react';
import { getBookById } from '../data/curriculum.js';
import {
  runCodeInSandbox,
  gradeAssignmentWithAi,
  askAiTutor,
  generateMindMapWithAi,
} from '../services/aiService.js';
import MarkdownMessage from './MarkdownMessage.jsx';
import MindMapCanvas from './MindMapCanvas.jsx';

export default function BookReaderView({
  bookId,
  selectedLessonId,
  completedLessons = [],
  savedLessons = [],
  customCourses = [],
  student,
  onSelectBook,
  onSelectLesson,
  onCompleteLesson,
  onToggleSavedLesson,
  onSaveNote,
  onSaveAssignment,
  onStartExam,
  onBackDashboard,
  onNavigate,
}) {
  const book = getBookById(bookId);
  const allBookLessons = book.chapters.flatMap((ch) =>
    ch.lessons.map((l) => ({ ...l, chapterId: ch.id, chapterTitle: ch.title, chapterNumber: ch.number }))
  );

  const currentLesson =
    allBookLessons.find((l) => l.id === selectedLessonId) || allBookLessons[0];

  const currentChapter =
    book.chapters.find((c) => c.id === currentLesson.chapterId) || book.chapters[0];

  const [code, setCode] = useState(currentLesson.starterCode || '');
  const [runOutput, setRunOutput] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [isGrading, setIsGrading] = useState(false);
  const [gradeResult, setGradeResult] = useState(null);
  const [aiNote, setAiNote] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeExampleIdx, setActiveExampleIdx] = useState(0);
  const [quickNoteOpen, setQuickNoteOpen] = useState(false);
  const [quickNoteText, setQuickNoteText] = useState('');
  const [noteSavedToast, setNoteSavedToast] = useState(false);
  const [mindMapData, setMindMapData] = useState(null);
  const [mindMapLoading, setMindMapLoading] = useState(false);
  const [mindMapError, setMindMapError] = useState('');

  const examplesList =
    Array.isArray(currentLesson.practicalExamples) && currentLesson.practicalExamples.length > 0
      ? currentLesson.practicalExamples
      : [{ title: 'Annotated Example', code: currentLesson.codeExample }];
  const activeExample = examplesList[activeExampleIdx] || examplesList[0];

  useEffect(() => {
    setCode(currentLesson.starterCode || '');
    setRunOutput(null);
    setGradeResult(null);
    setAiNote('');
    setActiveExampleIdx(0);
    setQuickNoteOpen(false);
    setMindMapData(null);
    setMindMapError('');
  }, [currentLesson.id]);

  const isCompleted = completedLessons.includes(currentLesson.id);
  const isSaved = savedLessons.includes(currentLesson.id);
  const currentIndex = allBookLessons.findIndex((l) => l.id === currentLesson.id);
  const prevLesson = currentIndex > 0 ? allBookLessons[currentIndex - 1] : null;
  const nextLesson = allBookLessons[currentIndex + 1] || null;
  const bookCustomModules = customCourses.filter((m) => m.bookId === book.id);

  const handleCopyExample = async () => {
    try {
      await navigator.clipboard.writeText(activeExample.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleLoadExampleIntoEditor = () => {
    setCode(activeExample.code);
    setRunOutput(null);
    setGradeResult(null);
  };

  const handleRunCode = async () => {
    setIsRunning(true);
    setRunOutput(null);
    try {
      const result = await runCodeInSandbox({
        language: book.language,
        code,
      });
      setRunOutput(result);
    } catch (err) {
      setRunOutput({ stderr: err.message, exitCode: 1 });
    } finally {
      setIsRunning(false);
    }
  };

  const handleSubmitAssignment = async () => {
    setIsGrading(true);
    setGradeResult(null);
    try {
      let execResult = runOutput;
      if (!execResult) {
        execResult = await runCodeInSandbox({ language: book.language, code });
        setRunOutput(execResult);
      }
      const runtimeStr = [execResult?.stdout, execResult?.stderr].filter(Boolean).join('\n');
      const graded = await gradeAssignmentWithAi({
        language: book.language,
        title: currentLesson.assignment.title,
        prompt: currentLesson.assignment.prompt,
        code,
        runtimeOutput: runtimeStr,
      });
      setGradeResult(graded);
      onSaveAssignment({
        bookId: book.id,
        chapterId: currentLesson.chapterId,
        lessonId: currentLesson.id,
        title: currentLesson.assignment.title,
        language: book.language,
        code,
        status: 'graded',
        score: graded.score,
        aiFeedback: `${graded.feedback}${graded.improvementTip ? ` Tip: ${graded.improvementTip}` : ''}`,
        weakTopic: graded.weakTopic,
      });
    } catch (err) {
      setGradeResult({ error: err.message });
    } finally {
      setIsGrading(false);
    }
  };

  const handleQuickAiHelp = async (mode) => {
    setAiLoading(true);
    setAiNote('');
    try {
      const res = await askAiTutor({
        mode,
        bookTitle: book.title,
        chapterTitle: currentChapter.title,
        lessonTitle: currentLesson.title,
        lessonContent: `${currentLesson.body}\n\nExample:\n${activeExample.code}`,
        weakTopics: student?.weakTopics || [],
        completedLessons,
        studentName: student?.displayName || 'Student',
      });
      setAiNote(res.reply);
    } catch (err) {
      setAiNote(`AI Teacher notice: ${err.message}`);
    } finally {
      setAiLoading(false);
    }
  };

  const handleGenerateMindMap = async () => {
    setMindMapLoading(true);
    setMindMapError('');
    try {
      const res = await generateMindMapWithAi({
        title: currentLesson.title,
        bookTitle: book.title,
        content: `${currentLesson.summary}\n${currentLesson.body}\nKey takeaways: ${(currentLesson.takeaways || []).join('; ')}`,
      });
      setMindMapData(res);
    } catch (err) {
      setMindMapError(err.message || 'Could not generate mind map.');
    } finally {
      setMindMapLoading(false);
    }
  };

  const handleSaveQuickNote = (e) => {
    e.preventDefault();
    if (!quickNoteText.trim() || !onSaveNote) return;
    onSaveNote({
      id: `note-${Date.now()}`,
      title: `${book.shortTitle}: ${currentLesson.title}`,
      bookId: book.id,
      content: quickNoteText.trim(),
      createdAt: new Date().toISOString(),
    });
    setQuickNoteText('');
    setNoteSavedToast(true);
    setTimeout(() => setNoteSavedToast(false), 2000);
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-6 space-y-6">
      {/* Top Volume Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackDashboard}
            className="p-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 hover:bg-emerald-950/5 dark:hover:bg-emerald-900/30 text-slate-700 dark:text-emerald-100"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
              {book.volume} · {book.levelRange}
            </p>
            <h1 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
              {book.title}
            </h1>
          </div>
        </div>

        {/* Volume Switcher */}
        <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-xl bg-emerald-950/5 dark:bg-[#131A17] border border-emerald-950/10 dark:border-[#D4AF37]/25">
          {[
            { id: 'cpp', label: 'C++' },
            { id: 'python', label: 'Python' },
            { id: 'c', label: 'C' },
            { id: 'cybersecurity', label: 'Cybersecurity' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelectBook(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                book.id === tab.id
                  ? 'bg-[#1B4332] text-white'
                  : 'text-slate-600 dark:text-emerald-100/70 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* LEFT SIDEBAR: Chapters, Lessons, Quizzes & Final Exam */}
        <aside className="lg:col-span-4 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-5 space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-emerald-950/10 dark:border-[#D4AF37]/25">
            <img
              src={book.coverImage}
              alt={book.title}
              referrerPolicy="no-referrer"
              className="w-14 h-20 rounded-lg object-cover border border-[#D4AF37]/40 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{book.title}</p>
              <p className="text-xs text-slate-500 dark:text-emerald-100/65 mt-0.5 leading-relaxed">
                {book.description}
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {book.chapters.map((chapter) => (
              <div key={chapter.id} className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-900 dark:text-emerald-50">
                    {chapter.number}. {chapter.title}
                  </span>
                  <span className="text-slate-400">{chapter.level}</span>
                </div>

                <div className="space-y-1">
                  {chapter.lessons.map((lesson) => {
                    const active = lesson.id === currentLesson.id;
                    const done = completedLessons.includes(lesson.id);
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => onSelectLesson(book.id, lesson.id)}
                        className={`w-full px-3 py-2 rounded-xl text-left text-xs flex items-center justify-between gap-2 transition-colors ${
                          active
                            ? 'bg-[#1B4332] text-white font-medium'
                            : 'text-slate-700 dark:text-emerald-100/80 hover:bg-emerald-950/5 dark:hover:bg-emerald-900/30'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          {done ? (
                            <CheckCircle2 className={`w-4 h-4 shrink-0 ${active ? 'text-[#E9C46A]' : 'text-[#2D6A4F] dark:text-[#52B788]'}`} />
                          ) : (
                            <Circle className="w-4 h-4 shrink-0 opacity-50" />
                          )}
                          <span className="truncate">{lesson.title}</span>
                        </span>
                        <span className="text-[11px] opacity-70 tabular-nums shrink-0">
                          {lesson.durationMinutes}m
                        </span>
                      </button>
                    );
                  })}

                  <button
                    type="button"
                    onClick={() => onStartExam(book.id, chapter.id)}
                    className="w-full px-3 py-2 rounded-xl text-left text-xs font-medium text-[#1B4332] dark:text-[#E9C46A] hover:bg-emerald-950/5 dark:hover:bg-emerald-900/25 flex items-center justify-between"
                  >
                    <span className="flex items-center gap-2">
                      <ClipboardCheck className="w-4 h-4 shrink-0" />
                      <span>Chapter {chapter.number} Quiz</span>
                    </span>
                    <span className="tabular-nums">{chapter.quiz.length} Qs</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          {bookCustomModules.length > 0 && (
            <div className="pt-3 border-t border-emerald-950/10 dark:border-[#D4AF37]/20 space-y-2">
              <p className="text-xs font-semibold text-[#2D6A4F] dark:text-[#E9C46A]">
                Instructor Supplemental Notes ({bookCustomModules.length})
              </p>
              {bookCustomModules.map((mod) => (
                <div
                  key={mod.id}
                  className="p-3 rounded-xl bg-emerald-950/[0.03] dark:bg-[#0D1311] border border-emerald-950/10 dark:border-[#D4AF37]/20 text-xs space-y-1"
                >
                  <p className="font-semibold text-slate-900 dark:text-white">{mod.title}</p>
                  <p className="text-slate-600 dark:text-emerald-100/70">{mod.body}</p>
                </div>
              ))}
            </div>
          )}

          <div className="pt-4 border-t border-emerald-950/10 dark:border-[#D4AF37]/25">
            <button
              type="button"
              onClick={() => onStartExam(book.id, 'final')}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8922A] hover:from-[#DFBC49] hover:to-[#C59D33] text-[#0B120E] text-xs font-bold flex items-center justify-center gap-2 transition-all"
            >
              <ClipboardCheck className="w-4 h-4" />
              <span>Take {book.shortTitle} Final Examination</span>
            </button>
          </div>
        </aside>

        {/* MAIN LESSON CANVAS + LIVE CODE LAB */}
        <main className="lg:col-span-8 space-y-6">
          <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-emerald-950/10 dark:border-[#D4AF37]/25 pb-5">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-[#2D6A4F] dark:text-[#52B788]">
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Chapter {currentLesson.chapterNumber}: {currentLesson.chapterTitle}</span>
                  <span aria-hidden="true">·</span>
                  <span>{currentLesson.level}</span>
                  <span aria-hidden="true">·</span>
                  <span>{currentLesson.durationMinutes} min</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">
                  {currentLesson.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-emerald-100/75">
                  {currentLesson.summary}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {onToggleSavedLesson && (
                  <button
                    type="button"
                    onClick={() => onToggleSavedLesson(currentLesson.id)}
                    className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 transition-colors ${
                      isSaved
                        ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#B8922A] dark:text-[#F5DFA0]'
                        : 'border-emerald-950/15 dark:border-[#D4AF37]/30 text-slate-700 dark:text-emerald-100'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{isSaved ? 'Saved' : 'Save'}</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => setQuickNoteOpen((v) => !v)}
                  className="px-3 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 text-xs font-semibold text-slate-700 dark:text-emerald-100 flex items-center gap-1.5"
                >
                  <StickyNote className="w-3.5 h-3.5 text-[#52B788]" />
                  <span>Note</span>
                </button>

                <button
                  type="button"
                  onClick={() => onCompleteLesson(currentLesson)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-2 transition-colors ${
                    isCompleted
                      ? 'bg-emerald-500/15 text-[#1B4332] dark:text-[#52B788] border border-emerald-500/30'
                      : 'bg-[#1B4332] hover:bg-[#2D6A4F] text-white'
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isCompleted ? 'Completed' : 'Mark Complete (+50 XP)'}</span>
                </button>
              </div>
            </div>

            {quickNoteOpen && (
              <form
                onSubmit={handleSaveQuickNote}
                className="rounded-xl border border-[#D4AF37]/30 bg-emerald-950/[0.03] dark:bg-[#0E182B] p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between text-xs font-semibold text-slate-800 dark:text-[#E9C46A]">
                  <span>Save Study Note for {currentLesson.title}</span>
                  {noteSavedToast && <span className="text-emerald-400">Saved to Study Notebook!</span>}
                </div>
                <textarea
                  rows={2}
                  value={quickNoteText}
                  onChange={(e) => setQuickNoteText(e.target.value)}
                  placeholder="Write a quick takeaway or formula to remember..."
                  className="w-full px-3 py-2 rounded-lg border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#0B100E] text-xs text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="px-4 py-1.5 rounded-lg bg-[#1B4332] text-white text-xs font-semibold"
                >
                  Save Note
                </button>
              </form>
            )}

            {/* Lesson Prose */}
            <div className="space-y-4 text-[15px] leading-7 text-slate-700 dark:text-emerald-50/85 whitespace-pre-line">
              {currentLesson.body}
            </div>

            {/* Practical Code Examples */}
            <div className="rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-[#0D1311] overflow-hidden">
              <div className="px-4 py-2.5 border-b border-emerald-900/40 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-100/70">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-[#E9C46A]">
                    Practical Example{examplesList.length > 1 ? 's' : ''} · {book.shortTitle}
                  </span>
                  {examplesList.length > 1 && (
                    <div className="flex flex-wrap items-center gap-1 ml-1">
                      {examplesList.map((ex, idx) => (
                        <button
                          key={ex.title || idx}
                          type="button"
                          onClick={() => setActiveExampleIdx(idx)}
                          className={`px-2 py-1 rounded-md text-[11px] font-medium transition-colors ${
                            idx === activeExampleIdx
                              ? 'bg-[#1B4332] text-white'
                              : 'text-emerald-100/65 hover:text-white hover:bg-emerald-900/40'
                          }`}
                        >
                          {idx + 1}. {ex.title}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <button
                    type="button"
                    onClick={handleLoadExampleIntoEditor}
                    className="flex items-center gap-1 text-[#E9C46A] hover:text-white font-medium"
                  >
                    <Play className="w-3 h-3" />
                    <span>Load in Editor</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyExample}
                    className="flex items-center gap-1.5 text-emerald-200 hover:text-white"
                  >
                    {copied ? <Check className="w-3.5 h-3.5 text-[#52B788]" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
              </div>
              <pre className="p-4 text-xs sm:text-sm font-mono text-emerald-50 overflow-x-auto leading-6">
                <code>{activeExample.code}</code>
              </pre>
            </div>

            {/* Key Takeaways */}
            <div className="rounded-xl bg-emerald-950/[0.03] dark:bg-[#0E182B] border border-emerald-950/10 dark:border-[#D4AF37]/30 p-5 space-y-2.5">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Key Takeaways
              </h3>
              <ul className="space-y-1.5 text-sm text-slate-700 dark:text-emerald-100/80 list-disc pl-5">
                {currentLesson.takeaways.map((tip, i) => (
                  <li key={i}>{tip}</li>
                ))}
              </ul>
            </div>

            {/* Inline AI Personal Teacher Quick-Help + Explain It Differently + AI Mind Map */}
            <div className="pt-4 border-t border-emerald-950/10 dark:border-[#D4AF37]/25 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-800 dark:text-emerald-100 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-[#2D6A4F] dark:text-[#E9C46A]" />
                  <span>Gemini AI Study Assistant on this lesson:</span>
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { mode: 'explain_line_by_line', label: 'Line-by-Line Code' },
                    { mode: 'summarize_lesson', label: 'AI Summary' },
                    { mode: 'revision_notes', label: 'Revision Notes' },
                    { mode: 'generate_quiz', label: 'Auto Quiz' },
                    { mode: 'generate_exercise', label: 'Extra Exercise' },
                  ].map((btn) => (
                    <button
                      key={btn.mode}
                      type="button"
                      disabled={aiLoading}
                      onClick={() => handleQuickAiHelp(btn.mode)}
                      className="px-2.5 py-1.5 rounded-lg border border-emerald-950/15 dark:border-[#D4AF37]/30 hover:bg-[#1B4332] hover:text-white text-xs font-medium text-slate-700 dark:text-emerald-100 transition-colors disabled:opacity-50"
                    >
                      {btn.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={mindMapLoading}
                    onClick={handleGenerateMindMap}
                    className="px-2.5 py-1.5 rounded-lg border border-[#D4AF37]/45 bg-[#D4AF37]/10 hover:bg-[#D4AF37] hover:text-[#080D18] text-xs font-semibold text-[#B8922A] dark:text-[#F5DFA0] flex items-center gap-1 transition-colors disabled:opacity-50"
                  >
                    {mindMapLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <GitBranch className="w-3.5 h-3.5" />}
                    <span>AI Mind Map</span>
                  </button>
                  {onNavigate && (
                    <button
                      type="button"
                      onClick={() => onNavigate('visual-learning')}
                      className="px-2.5 py-1.5 rounded-lg border border-sky-500/35 bg-sky-500/10 hover:bg-sky-600 hover:text-white text-xs font-medium text-sky-700 dark:text-sky-300 flex items-center gap-1 transition-colors"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Visual Lab</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Explain It Differently 4-Style Bar */}
              <div className="rounded-xl border border-emerald-950/10 dark:border-[#D4AF37]/20 bg-emerald-950/[0.02] dark:bg-[#0D1311] p-3 flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-700 dark:text-[#E9C46A]">
                  Explain It Differently:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { mode: 'explain_simple_examples', label: 'Simple Examples' },
                    { mode: 'explain_real_world', label: 'Real-World Analogy' },
                    { mode: 'explain_visual', label: 'Visual Explanation' },
                    { mode: 'explain_beginner', label: 'Beginner-Friendly' },
                  ].map((styleBtn) => (
                    <button
                      key={styleBtn.mode}
                      type="button"
                      disabled={aiLoading}
                      onClick={() => handleQuickAiHelp(styleBtn.mode)}
                      className="px-2.5 py-1 rounded-lg border border-emerald-950/15 dark:border-[#D4AF37]/25 hover:border-[#D4AF37] hover:bg-[#1B4332] hover:text-white text-[11px] font-medium text-slate-700 dark:text-emerald-100 transition-colors disabled:opacity-50"
                    >
                      {styleBtn.label}
                    </button>
                  ))}
                </div>
              </div>

              {aiLoading && (
                <div className="p-4 rounded-xl bg-emerald-950/5 dark:bg-[#0D1311] text-xs text-slate-500 dark:text-emerald-100/70 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#D4AF37]" />
                  <span>AI Teacher is preparing your personalized explanation...</span>
                </div>
              )}
              {aiNote && !aiLoading && (
                <div className="p-4 rounded-xl border border-[#2D6A4F]/30 bg-emerald-950/[0.03] dark:bg-[#0E1814] text-slate-800 dark:text-emerald-50">
                  <MarkdownMessage content={aiNote} />
                </div>
              )}

              {mindMapError && (
                <p className="text-xs text-rose-500">{mindMapError}</p>
              )}
              {mindMapLoading && (
                <div className="p-4 rounded-xl bg-emerald-950/5 dark:bg-[#0D1311] text-xs text-slate-500 dark:text-emerald-100/70 flex items-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#D4AF37]" />
                  <span>Building interactive AI Mind Map for {currentLesson.title}...</span>
                </div>
              )}
              {mindMapData && !mindMapLoading && (
                <div className="pt-2 space-y-2">
                  <p className="text-xs font-semibold text-[#1B4332] dark:text-[#E9C46A] flex items-center gap-1.5">
                    <GitBranch className="w-3.5 h-3.5" />
                    <span>Lesson Concept Mind Map</span>
                  </p>
                  <MindMapCanvas mindMap={mindMapData} />
                </div>
              )}
            </div>
          </div>

          {/* Interactive Code Playground & Assignment Submission */}
          <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 sm:p-8 space-y-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-xs font-medium text-[#2D6A4F] dark:text-[#E9C46A]">
                <Terminal className="w-4 h-4" />
                <span>Hands-on Assignment</span>
              </div>
              <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                {currentLesson.assignment.title}
              </h3>
              <p className="text-sm text-slate-600 dark:text-emerald-100/75 leading-relaxed">
                {currentLesson.assignment.prompt}
              </p>
            </div>

            <div className="rounded-xl border border-emerald-950/20 dark:border-[#D4AF37]/30 overflow-hidden bg-[#0B100E]">
              <div className="px-4 py-2 border-b border-emerald-900/40 flex items-center justify-between text-xs text-emerald-100/70 font-mono">
                <span>
                  {book.language === 'cpp'
                    ? 'main.cpp (C++17)'
                    : book.language === 'c'
                    ? 'main.c (C11)'
                    : 'main.py (Python 3)'}
                </span>
                <button
                  type="button"
                  onClick={() => setCode(currentLesson.starterCode || '')}
                  className="hover:text-white"
                >
                  Reset Starter
                </button>
              </div>
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                rows={10}
                spellCheck={false}
                className="w-full p-4 bg-transparent font-mono text-xs sm:text-sm text-emerald-50 focus:outline-none resize-y leading-6"
              />
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                disabled={isRunning}
                onClick={handleRunCode}
                className="px-4 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/35 bg-emerald-950/5 dark:bg-[#111C33] hover:bg-emerald-900/15 dark:hover:bg-emerald-900/40 text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2 disabled:opacity-50 transition-colors"
              >
                <Play className="w-4 h-4 text-[#2D6A4F] dark:text-[#52B788]" />
                <span>{isRunning ? 'Compiling & Running...' : 'Run Code'}</span>
              </button>

              <button
                type="button"
                disabled={isGrading}
                onClick={handleSubmitAssignment}
                className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-sm font-semibold flex items-center gap-2 disabled:opacity-50 transition-colors"
              >
                <Send className="w-4 h-4" />
                <span>{isGrading ? 'Grading Submission...' : 'Submit & Grade with AI'}</span>
              </button>
            </div>

            {runOutput && (
              <div className="rounded-xl bg-[#090D0B] border border-emerald-900/40 p-4 font-mono text-xs space-y-2">
                <div className="flex items-center justify-between text-emerald-100/60">
                  <span>Terminal Output</span>
                  <span className="tabular-nums">
                    Exit {runOutput.exitCode} {runOutput.durationMs ? `· ${runOutput.durationMs}ms` : ''}
                  </span>
                </div>
                {runOutput.stdout && (
                  <pre className="text-emerald-300 whitespace-pre-wrap">{runOutput.stdout}</pre>
                )}
                {runOutput.stderr && (
                  <pre className="text-rose-400 whitespace-pre-wrap">{runOutput.stderr}</pre>
                )}
                {!runOutput.stdout && !runOutput.stderr && (
                  <p className="text-slate-400">(Program exited with no console output)</p>
                )}
              </div>
            )}

            {gradeResult && (
              <div
                className={`rounded-xl border p-4 space-y-2 ${
                  gradeResult.error
                    ? 'border-rose-500/30 bg-rose-500/10 text-rose-200'
                    : gradeResult.passed
                    ? 'border-emerald-500/30 bg-emerald-500/10'
                    : 'border-amber-500/30 bg-amber-500/10'
                }`}
              >
                {gradeResult.error ? (
                  <p className="text-sm">{gradeResult.error}</p>
                ) : (
                  <>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        Assignment Evaluation: {gradeResult.passed ? 'Passed' : 'Needs Revision'}
                      </span>
                      <span className="font-mono text-sm font-bold tabular-nums text-[#1B4332] dark:text-[#E9C46A]">
                        {gradeResult.score}/100
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-emerald-50/85 leading-relaxed">
                      {gradeResult.feedback}
                    </p>
                    {gradeResult.improvementTip && (
                      <p className="text-xs text-slate-600 dark:text-emerald-100/70">
                        Next step: {gradeResult.improvementTip}
                      </p>
                    )}
                  </>
                )}
              </div>
            )}

            {/* Lesson & Quiz Navigation */}
            <div className="pt-4 border-t border-emerald-950/10 dark:border-[#D4AF37]/25 flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {prevLesson && (
                  <button
                    type="button"
                    onClick={() => onSelectLesson(book.id, prevLesson.id)}
                    className="px-3.5 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 text-xs font-semibold text-slate-700 dark:text-emerald-100/80 hover:bg-emerald-950/5 dark:hover:bg-emerald-900/30 flex items-center gap-1.5"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Previous</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onStartExam(book.id, currentChapter.id)}
                  className="px-4 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 text-xs font-semibold text-slate-800 dark:text-emerald-100 hover:bg-emerald-950/5 dark:hover:bg-emerald-900/30"
                >
                  Take Chapter {currentChapter.number} Quiz ({currentChapter.quiz.length} Qs)
                </button>
              </div>

              {nextLesson ? (
                <button
                  type="button"
                  onClick={() => onSelectLesson(book.id, nextLesson.id)}
                  className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold flex items-center gap-2"
                >
                  <span>Next: {nextLesson.title}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onStartExam(book.id, 'final')}
                  className="px-4 py-2 rounded-xl bg-[#D4AF37] text-[#0B120E] text-xs font-bold flex items-center gap-2"
                >
                  <span>Proceed to Final Examination</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
