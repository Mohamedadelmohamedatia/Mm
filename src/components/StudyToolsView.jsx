import React, { useState, useEffect } from 'react';
import {
  FileText,
  Upload,
  Sparkles,
  Layers,
  Clock,
  Bookmark,
  StickyNote,
  CheckCircle2,
  Trash2,
  Play,
  Pause,
  RotateCcw,
  Plus,
  Loader2,
  ArrowRight,
  CalendarDays,
  GitBranch,
  Brain,
  Check,
} from 'lucide-react';
import { BOOKS, getAllLessonsFlat } from '../data/curriculum.js';
import {
  askPdfAssistant,
  generateFlashcardsWithAi,
  askStudyCompanionWithAi,
  generateSmartRevisionWithAi,
  generateMindMapWithAi,
} from '../services/aiService.js';
import MarkdownMessage from './MarkdownMessage.jsx';
import MindMapCanvas from './MindMapCanvas.jsx';

export default function StudyToolsView({
  student,
  savedLessons = [],
  notes = [],
  flashcardDecks = [],
  studyTasks = [],
  weeklyActivity = {},
  examResults = [],
  mistakeHistory = [],
  onAddStudyMinutes,
  onSaveNote,
  onDeleteNote,
  onSaveDeck,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onUpdateDailyGoal,
  onOpenLesson,
  onResolveWeakTopic,
  onRecordRevisionHistory,
}) {
  const [tab, setTab] = useState('pdf');

  // PDF Assistant state
  const [pdfFile, setPdfFile] = useState(null); // { name, sizeKb, base64 }
  const [pdfMode, setPdfMode] = useState('summarize');
  const [pdfQuestion, setPdfQuestion] = useState('');
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfReply, setPdfReply] = useState('');
  const [pdfError, setPdfError] = useState('');

  // Flashcards state
  const [fcTopic, setFcTopic] = useState('C++ Pointers & References');
  const [fcBookId, setFcBookId] = useState('cpp');
  const [fcCount, setFcCount] = useState(6);
  const [fcLoading, setFcLoading] = useState(false);
  const [fcError, setFcError] = useState('');
  const [activeDeckId, setActiveDeckId] = useState(flashcardDecks[0]?.id || null);
  const [flippedCard, setFlippedCard] = useState({});

  // Focus Timer (Pomodoro) & Planner state
  const [timerPreset, setTimerPreset] = useState(25);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);
  const [goalInput, setGoalInput] = useState(student?.dailyGoalMinutes || 30);
  const [taskInput, setTaskInput] = useState('');

  // Smart Notes state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBook, setNoteBook] = useState('cpp');
  const [noteContent, setNoteContent] = useState('');

  // AI Study Companion state
  const [companionGoal, setCompanionGoal] = useState('Build a balanced 5-day plan for my current track');
  const [companionPlan, setCompanionPlan] = useState(null);
  const [companionLoading, setCompanionLoading] = useState(false);
  const [companionError, setCompanionError] = useState('');
  const [companionToast, setCompanionToast] = useState('');

  // Smart Revision state
  const [revisionSession, setRevisionSession] = useState(null);
  const [revisionAnswers, setRevisionAnswers] = useState({});
  const [revisionSubmitted, setRevisionSubmitted] = useState(false);
  const [revisionLoading, setRevisionLoading] = useState(false);
  const [revisionError, setRevisionError] = useState('');

  // AI Mind Maps state
  const [mmBookId, setMmBookId] = useState('cpp');
  const [mmCustomTopic, setMmCustomTopic] = useState('C++ Pointers, References & RAII');
  const [mmData, setMmData] = useState(null);
  const [mmLoading, setMmLoading] = useState(false);
  const [mmError, setMmError] = useState('');

  const allLessons = getAllLessonsFlat();
  const bookmarkedLessonItems = allLessons.filter((l) => savedLessons.includes(l.id));
  const activeDeck = flashcardDecks.find((d) => d.id === activeDeckId) || flashcardDecks[0] || null;

  useEffect(() => {
    if (!timerRunning) return undefined;
    const id = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(id);
          setTimerRunning(false);
          if (onAddStudyMinutes) onAddStudyMinutes(timerPreset);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [timerRunning, timerPreset, onAddStudyMinutes]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setPdfError('');
    setPdfReply('');
    if (!file) return;
    if (file.type !== 'application/pdf') {
      setPdfError('Please upload a valid .pdf document.');
      return;
    }
    if (file.size > 6.5 * 1024 * 1024) {
      setPdfError('PDF exceeds 6.5 MB limit. Please upload a smaller study document.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
      setPdfFile({
        name: file.name,
        sizeKb: Math.max(1, Math.round(file.size / 1024)),
        base64,
      });
    };
    reader.onerror = () => setPdfError('Could not read the selected PDF file.');
    reader.readAsDataURL(file);
  };

  const handleAnalyzePdf = async (overrideMode) => {
    if (!pdfFile?.base64) {
      setPdfError('Upload a PDF document first.');
      return;
    }
    const chosenMode = overrideMode || pdfMode;
    setPdfMode(chosenMode);
    setPdfLoading(true);
    setPdfError('');
    try {
      const res = await askPdfAssistant({
        pdfBase64: pdfFile.base64,
        fileName: pdfFile.name,
        mode: chosenMode,
        question: pdfQuestion.trim(),
      });
      setPdfReply(res.reply);
    } catch (err) {
      setPdfError(err.message);
    } finally {
      setPdfLoading(false);
    }
  };

  const handleGenerateFlashcards = async (e) => {
    e.preventDefault();
    if (!fcTopic.trim()) return;
    setFcLoading(true);
    setFcError('');
    try {
      const book = BOOKS.find((b) => b.id === fcBookId) || BOOKS[0];
      const res = await generateFlashcardsWithAi({
        topic: fcTopic.trim(),
        bookTitle: book.title,
        count: fcCount,
      });
      const deck = {
        id: `deck-${Date.now()}`,
        title: res.deckTitle || fcTopic.trim(),
        bookId: fcBookId,
        cards: res.cards || [],
        createdAt: new Date().toISOString(),
      };
      onSaveDeck(deck);
      setActiveDeckId(deck.id);
      setFlippedCard({});
    } catch (err) {
      setFcError(err.message);
    } finally {
      setFcLoading(false);
    }
  };

  const handleCreateNote = (e) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    onSaveNote({
      id: `note-${Date.now()}`,
      title: noteTitle.trim(),
      bookId: noteBook,
      content: noteContent.trim(),
      createdAt: new Date().toISOString(),
    });
    setNoteTitle('');
    setNoteContent('');
  };

  const handleCreateTask = (e) => {
    e.preventDefault();
    if (!taskInput.trim()) return;
    onAddTask(taskInput.trim());
    setTaskInput('');
  };

  const handleAskCompanion = async (e) => {
    e.preventDefault();
    setCompanionLoading(true);
    setCompanionError('');
    setCompanionToast('');
    try {
      const res = await askStudyCompanionWithAi({
        studentName: student?.displayName || 'Student',
        dailyGoalMinutes: student?.dailyGoalMinutes || 30,
        completedLessonsCount: (student?.completedLessons || []).length,
        weakTopics: student?.weakTopics || [],
        studyRequest: companionGoal,
      });
      setCompanionPlan(res);
    } catch (err) {
      setCompanionError(err.message || 'Could not contact AI Study Companion.');
    } finally {
      setCompanionLoading(false);
    }
  };

  const handleGenerateRevision = async () => {
    setRevisionLoading(true);
    setRevisionError('');
    setRevisionAnswers({});
    setRevisionSubmitted(false);
    try {
      const examSummary = examResults
        .slice(0, 5)
        .map((r) => `${r.examTitle}: ${r.percentage}%`)
        .join('; ');
      const mistakeTopics = mistakeHistory.filter((m) => !m.resolved).map((m) => m.topic);
      const res = await generateSmartRevisionWithAi({
        completedLessons: student?.completedLessons || [],
        weakTopics: student?.weakTopics || [],
        examSummary,
        mistakeTopics,
      });
      setRevisionSession(res);
    } catch (err) {
      setRevisionError(err.message || 'Could not generate Smart Revision session.');
    } finally {
      setRevisionLoading(false);
    }
  };

  const handleSubmitRevisionQuiz = () => {
    if (!revisionSession?.checkQuestions?.length) return;
    setRevisionSubmitted(true);
    const qs = revisionSession.checkQuestions;
    const correctQs = qs.filter((q, idx) => revisionAnswers[idx] === q.correctIndex);
    if (onResolveWeakTopic) {
      correctQs.forEach((q) => {
        if (q.topic) onResolveWeakTopic(q.topic);
      });
    }
    if (onRecordRevisionHistory) {
      onRecordRevisionHistory({
        sessionTitle: revisionSession.sessionTitle,
        correctCount: correctQs.length,
        totalCount: qs.length,
      });
    }
  };

  const handleGenerateMindMapTab = async (e) => {
    e.preventDefault();
    if (!mmCustomTopic.trim()) return;
    setMmLoading(true);
    setMmError('');
    try {
      const book = BOOKS.find((b) => b.id === mmBookId) || BOOKS[0];
      const matchedLesson = allLessons.find(
        (l) => l.bookId === book.id && l.title.toLowerCase().includes(mmCustomTopic.trim().toLowerCase())
      );
      const res = await generateMindMapWithAi({
        title: mmCustomTopic.trim(),
        bookTitle: book.title,
        content: matchedLesson
          ? `${matchedLesson.summary}\n${matchedLesson.body}`
          : `Structured conceptual overview of ${mmCustomTopic.trim()} in ${book.title}`,
      });
      setMmData(res);
    } catch (err) {
      setMmError(err.message || 'Mind map generation failed.');
    } finally {
      setMmLoading(false);
    }
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const todayKey = new Date().toISOString().slice(0, 10);
  const todayMinutes = weeklyActivity[todayKey] || 0;
  const goalPct = Math.min(
    100,
    Math.round((todayMinutes / Math.max(5, student?.dailyGoalMinutes || 30)) * 100)
  );

  // Last 7 days bar metrics
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86400000);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString(undefined, { weekday: 'short' });
    return { key, label, minutes: weeklyActivity[key] || 0 };
  });
  const maxDayMins = Math.max(30, ...last7Days.map((x) => x.minutes));

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
            AI Study Suite &amp; Productivity
          </p>
          <h1 className="font-display text-3xl font-semibold text-slate-900 dark:text-white">
            Study Tools, PDF Assistant &amp; Planner
          </h1>
          <p className="text-sm text-slate-600 dark:text-emerald-100/70 mt-1">
            Analyze uploaded PDF study materials with Gemini, generate flashcards, manage study timers, and organize saved lessons.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-emerald-950/5 dark:bg-[#131A17] border border-emerald-950/10 dark:border-[#D4AF37]/25">
          {[
            { id: 'pdf', label: 'AI PDF Assistant', icon: FileText },
            { id: 'companion', label: 'AI Study Companion', icon: CalendarDays },
            { id: 'revision', label: 'Smart Revision', icon: Brain },
            { id: 'mindmap', label: 'AI Mind Maps', icon: GitBranch },
            { id: 'flashcards', label: 'AI Flashcards', icon: Layers },
            { id: 'focus', label: 'Timer & Planner', icon: Clock },
            { id: 'notes', label: 'Notes & Bookmarks', icon: Bookmark },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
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

      {/* TAB 1: AI PDF ASSISTANT */}
      {tab === 'pdf' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-5">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                Upload Study PDF
              </h2>
              <p className="text-xs text-slate-600 dark:text-emerald-100/70 mt-1">
                Upload lecture slides, textbook chapters, or cybersecurity guides (max 6.5 MB).
              </p>
            </div>

            <label className="block cursor-pointer rounded-xl border-2 border-dashed border-emerald-950/20 dark:border-[#D4AF37]/35 hover:border-[#D4AF37] p-6 text-center space-y-2 transition-colors">
              <Upload className="w-7 h-7 mx-auto text-[#2D6A4F] dark:text-[#E9C46A]" />
              <p className="text-xs font-medium text-slate-800 dark:text-emerald-50">
                {pdfFile ? `${pdfFile.name} (${pdfFile.sizeKb} KB)` : 'Click to select a PDF file'}
              </p>
              <input
                type="file"
                accept="application/pdf"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-800 dark:text-emerald-100">
                Quick AI Actions
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'summarize', label: 'Summarize PDF' },
                  { id: 'explain', label: 'Explain Concepts' },
                  { id: 'takeaways', label: 'Key Takeaways' },
                  { id: 'quiz', label: 'Quiz From PDF' },
                  { id: 'revision_notes', label: 'Revision Sheet' },
                ].map((act) => (
                  <button
                    key={act.id}
                    type="button"
                    disabled={pdfLoading || !pdfFile}
                    onClick={() => handleAnalyzePdf(act.id)}
                    className="px-3 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 hover:bg-[#1B4332] hover:text-white disabled:opacity-50 text-xs font-medium text-slate-700 dark:text-emerald-100 transition-colors"
                  >
                    {act.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-emerald-950/10 dark:border-[#D4AF37]/20">
              <label className="block text-xs font-medium text-slate-700 dark:text-emerald-100/80">
                Ask a Specific Question About This PDF
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={pdfQuestion}
                  onChange={(e) => setPdfQuestion(e.target.value)}
                  placeholder="e.g., Explain page 3 pointer diagram..."
                  className="flex-1 px-3 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  disabled={pdfLoading || !pdfFile || !pdfQuestion.trim()}
                  onClick={() => handleAnalyzePdf('qa')}
                  className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] disabled:opacity-50 text-white text-xs font-semibold"
                >
                  Ask
                </button>
              </div>
            </div>

            {pdfError && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-500">
                {pdfError}
              </div>
            )}
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 min-h-[420px] space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#1B4332] dark:text-[#E9C46A] pb-3 border-b border-emerald-950/10 dark:border-[#D4AF37]/20">
              <Sparkles className="w-4 h-4" />
              <span>Gemini PDF Study Workspace</span>
            </div>

            {pdfLoading ? (
              <div className="py-16 flex flex-col items-center justify-center gap-3 text-xs text-slate-500 dark:text-emerald-100/70">
                <Loader2 className="w-6 h-6 animate-spin text-[#D4AF37]" />
                <span>Reading your PDF pages and preparing structured study notes...</span>
              </div>
            ) : pdfReply ? (
              <div className="text-slate-800 dark:text-emerald-50">
                <MarkdownMessage content={pdfReply} />
              </div>
            ) : (
              <p className="text-sm text-slate-500 dark:text-emerald-100/65 py-10 text-center">
                Upload a PDF document on the left and select any AI study action to summarize, explain, or quiz yourself on the content.
              </p>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: AI FLASHCARDS GENERATOR */}
      {tab === 'flashcards' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleGenerateFlashcards}
            className="lg:col-span-4 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
              Generate Revision Deck
            </h2>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-emerald-100/80 mb-1">
                Academy Volume
              </label>
              <select
                value={fcBookId}
                onChange={(e) => setFcBookId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
              >
                {BOOKS.map((b) => (
                  <option key={b.id} value={b.id}>{b.title}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-emerald-100/80 mb-1">
                Topic or Weak Concept
              </label>
              <input
                type="text"
                required
                value={fcTopic}
                onChange={(e) => setFcTopic(e.target.value)}
                placeholder="e.g., C++ RAII & Smart Pointers"
                className="w-full px-3 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-emerald-100/80 mb-1">
                Card Count
              </label>
              <select
                value={fcCount}
                onChange={(e) => setFcCount(Number(e.target.value))}
                className="w-full px-3 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
              >
                {[4, 6, 8, 10].map((n) => (
                  <option key={n} value={n}>{n} Flashcards</option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={fcLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-2"
            >
              {fcLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4 text-[#E9C46A]" />}
              <span>{fcLoading ? 'Generating Cards...' : 'Generate AI Flashcards'}</span>
            </button>

            {fcError && <p className="text-xs text-rose-500">{fcError}</p>}

            {flashcardDecks.length > 0 && (
              <div className="pt-3 border-t border-emerald-950/10 dark:border-[#D4AF37]/20 space-y-1.5">
                <p className="text-xs font-semibold text-slate-700 dark:text-emerald-100">
                  Saved Decks ({flashcardDecks.length})
                </p>
                {flashcardDecks.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setActiveDeckId(d.id)}
                    className={`w-full text-left px-3 py-2 rounded-lg text-xs transition-colors ${
                      activeDeck?.id === d.id
                        ? 'bg-[#1B4332] text-white font-semibold'
                        : 'text-slate-600 dark:text-emerald-100/75 hover:bg-emerald-950/5'
                    }`}
                  >
                    {d.title} ({d.cards.length} cards)
                  </button>
                ))}
              </div>
            )}
          </form>

          <div className="lg:col-span-8 space-y-4">
            {!activeDeck ? (
              <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-10 text-center text-sm text-slate-500 dark:text-emerald-100/65">
                Generate your first AI flashcard deck to practice active recall — click any card to flip between prompt and answer.
              </div>
            ) : (
              <>
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                    {activeDeck.title}
                  </h2>
                  <span className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                    Click card to flip
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {activeDeck.cards.map((card, i) => {
                    const isFlipped = Boolean(flippedCard[i]);
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => setFlippedCard((p) => ({ ...p, [i]: !p[i] }))}
                        className={`rounded-2xl border p-5 text-left min-h-[160px] flex flex-col justify-between transition-all ${
                          isFlipped
                            ? 'border-[#D4AF37] bg-[#101C17] text-white'
                            : 'border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] hover:border-[#D4AF37]/60'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                          <span>{isFlipped ? 'ANSWER' : `CARD ${i + 1}`}</span>
                          <span>{card.tag || activeDeck.bookId?.toUpperCase()}</span>
                        </div>
                        <p className="text-sm font-medium leading-relaxed my-3">
                          {isFlipped ? card.back : card.front}
                        </p>
                        <span className="text-[11px] opacity-60">
                          {isFlipped ? 'Click to see question' : 'Click to reveal answer'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: FOCUS TIMER & STUDY PLANNER */}
      {tab === 'focus' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Focus Pomodoro & Daily Goal */}
          <div className="lg:col-span-5 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-5 text-center">
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
              Focus Study Timer
            </h2>

            <div className="flex justify-center gap-2">
              {[15, 25, 45].map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setTimerPreset(mins);
                    setSecondsLeft(mins * 60);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold border ${
                    timerPreset === mins
                      ? 'bg-[#1B4332] border-[#1B4332] text-white'
                      : 'border-emerald-950/15 dark:border-[#D4AF37]/30 text-slate-600 dark:text-emerald-100/75'
                  }`}
                >
                  {mins}m
                </button>
              ))}
            </div>

            <div className="py-6 rounded-2xl border border-[#D4AF37]/35 bg-emerald-950/[0.03] dark:bg-[#0D1311]">
              <p className="font-mono text-5xl font-bold tabular-nums text-slate-900 dark:text-[#F5DFA0]">
                {mm}:{ss}
              </p>
              <p className="text-xs text-slate-500 dark:text-emerald-100/65 mt-2">
                Completing a session logs +{timerPreset} study minutes
              </p>
            </div>

            <div className="flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setTimerRunning((v) => !v)}
                className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold flex items-center gap-2"
              >
                {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                <span>{timerRunning ? 'Pause' : 'Start Focus'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setTimerRunning(false);
                  setSecondsLeft(timerPreset * 60);
                }}
                className="px-4 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 text-xs font-medium text-slate-700 dark:text-emerald-100 flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>

            <div className="pt-4 border-t border-emerald-950/10 dark:border-[#D4AF37]/20 space-y-2 text-left">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-700 dark:text-emerald-100">
                  Today&apos;s Study Goal: {todayMinutes}/{student?.dailyGoalMinutes || 30} min ({goalPct}%)
                </span>
                <button
                  type="button"
                  onClick={() => onAddStudyMinutes && onAddStudyMinutes(10)}
                  className="text-[11px] font-semibold text-[#2D6A4F] dark:text-[#E9C46A] hover:underline"
                >
                  + Log 10m Study
                </button>
              </div>
              <div className="h-2 rounded-full bg-slate-200 dark:bg-[#192438] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#2D6A4F] to-[#D4AF37]"
                  style={{ width: `${goalPct}%` }}
                />
              </div>
              <div className="flex items-center gap-2 pt-2">
                <label className="text-xs text-slate-500 dark:text-emerald-100/65">Daily Goal (min):</label>
                <input
                  type="number"
                  min={5}
                  max={720}
                  value={goalInput}
                  onChange={(e) => setGoalInput(Number(e.target.value))}
                  className="w-20 px-2.5 py-1 rounded-lg border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs font-mono text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() => onUpdateDailyGoal && onUpdateDailyGoal(goalInput)}
                  className="px-3 py-1 rounded-lg bg-[#1B4332] text-white text-xs font-medium"
                >
                  Save
                </button>
              </div>
            </div>
          </div>

          {/* Weekly Chart + Study Planner Tasks */}
          <div className="lg:col-span-7 space-y-6">
            <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                  Weekly Study Activity
                </h2>
                <span className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A] tabular-nums">
                  Total Tracked: {student?.studyMinutes || 0} mins
                </span>
              </div>

              <div className="grid grid-cols-7 gap-3 items-end h-36 pt-4">
                {last7Days.map((day) => {
                  const hPct = Math.max(6, Math.round((day.minutes / maxDayMins) * 100));
                  return (
                    <div key={day.key} className="flex flex-col items-center gap-1.5 h-full justify-end">
                      <span className="text-[10px] font-mono text-slate-500 dark:text-emerald-100/65 tabular-nums">
                        {day.minutes}m
                      </span>
                      <div className="w-full max-w-[34px] flex-1 flex items-end bg-emerald-950/5 dark:bg-[#0D1311] rounded-lg overflow-hidden">
                        <div
                          className="w-full rounded-t-lg bg-gradient-to-t from-[#2D6A4F] to-[#E6C56B] transition-all"
                          style={{ height: `${hPct}%` }}
                        />
                      </div>
                      <span className="text-[11px] font-medium text-slate-600 dark:text-emerald-100/75">
                        {day.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4">
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                Daily Study Planner
              </h2>

              <form onSubmit={handleCreateTask} className="flex gap-2">
                <input
                  type="text"
                  value={taskInput}
                  onChange={(e) => setTaskInput(e.target.value)}
                  placeholder="Add a study task (e.g., Complete Python Lesson 5)..."
                  className="flex-1 px-3.5 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
                />
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add</span>
                </button>
              </form>

              {studyTasks.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-emerald-100/60">
                  No study tasks yet. Plan your next lesson or quiz above.
                </p>
              ) : (
                <div className="space-y-2">
                  {studyTasks.map((t) => (
                    <div
                      key={t.id}
                      className="px-3.5 py-2.5 rounded-xl border border-emerald-950/10 dark:border-[#D4AF37]/20 bg-emerald-950/[0.02] dark:bg-[#0D1311] flex items-center justify-between gap-3"
                    >
                      <button
                        type="button"
                        onClick={() => onToggleTask(t.id)}
                        className="flex items-center gap-2.5 text-left text-xs sm:text-sm text-slate-800 dark:text-emerald-50 flex-1"
                      >
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 ${
                            t.done ? 'text-emerald-500' : 'text-slate-400'
                          }`}
                        />
                        <span className={t.done ? 'line-through opacity-55' : ''}>{t.title}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteTask(t.id)}
                        className="p-1 text-slate-400 hover:text-rose-500"
                        aria-label="Delete task"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: SMART NOTES & BOOKMARKED LESSONS */}
      {tab === 'notes' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-5">
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Bookmark className="w-5 h-5 text-[#D4AF37]" />
              <span>Bookmarked Lessons ({bookmarkedLessonItems.length})</span>
            </h2>

            {bookmarkedLessonItems.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-emerald-100/65">
                Click the Bookmark button inside any Book Reader lesson to save quick-reference links here.
              </p>
            ) : (
              <div className="space-y-2">
                {bookmarkedLessonItems.map((l) => (
                  <button
                    key={l.id}
                    type="button"
                    onClick={() => onOpenLesson(l.bookId, l.id)}
                    className="w-full p-3 rounded-xl border border-emerald-950/10 dark:border-[#D4AF37]/20 bg-emerald-950/[0.02] dark:bg-[#0D1311] hover:border-[#D4AF37]/60 text-left flex items-center justify-between gap-2 transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-[11px] font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                        {l.bookTitle} · Ch. {l.chapterNumber}
                      </p>
                      <p className="text-sm font-medium text-slate-900 dark:text-white truncate">{l.title}</p>
                    </div>
                    <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="lg:col-span-7 space-y-5">
            <form
              onSubmit={handleCreateNote}
              className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-3"
            >
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <StickyNote className="w-5 h-5 text-[#52B788]" />
                <span>Smart Study Notebook</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <select
                  value={noteBook}
                  onChange={(e) => setNoteBook(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs text-slate-900 dark:text-white"
                >
                  {BOOKS.map((b) => (
                    <option key={b.id} value={b.id}>{b.shortTitle}</option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="Note title..."
                  className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
                />
              </div>
              <textarea
                rows={4}
                required
                value={noteContent}
                onChange={(e) => setNoteContent(e.target.value)}
                placeholder="Write key syntax rules, pointer diagrams, or reminders..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Save Note</span>
              </button>
            </form>

            <div className="space-y-3">
              {notes.map((n) => (
                <article
                  key={n.id}
                  className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-5 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                      {n.bookId?.toUpperCase()} · {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                    <button
                      type="button"
                      onClick={() => onDeleteNote(n.id)}
                      className="text-slate-400 hover:text-rose-500 p-1"
                      aria-label="Delete note"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{n.title}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-emerald-100/75 whitespace-pre-wrap">
                    {n.content}
                  </p>
                </article>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: AI STUDY COMPANION */}
      {tab === 'companion' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAskCompanion}
            className="lg:col-span-5 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4"
          >
            <div className="space-y-1">
              <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A] flex items-center gap-1.5">
                <CalendarDays className="w-4 h-4" />
                <span>Personal Learning Organizer</span>
              </p>
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                AI Study Companion
              </h2>
              <p className="text-xs text-slate-600 dark:text-emerald-100/70">
                Tell your companion your goals, exam dates, or daily time budget to generate an organized multi-day study schedule.
              </p>
            </div>

            <textarea
              rows={4}
              value={companionGoal}
              onChange={(e) => setCompanionGoal(e.target.value)}
              placeholder="e.g., I have 45 minutes daily this week and want to strengthen C++ pointers and pass the Chapter 2 quiz..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
            />

            <button
              type="submit"
              disabled={companionLoading}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8922A] text-[#080D18] text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {companionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{companionLoading ? 'Organizing Your Schedule...' : 'Generate Personalized Study Plan'}</span>
            </button>

            {companionError && <p className="text-xs text-rose-500">{companionError}</p>}
          </form>

          <div className="lg:col-span-7 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-5">
            {!companionPlan ? (
              <p className="text-sm text-slate-500 dark:text-emerald-100/65 py-10 text-center">
                Describe your learning goals on the left to build a realistic daily study schedule and checklist.
              </p>
            ) : (
              <>
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-950/10 dark:border-[#D4AF37]/20 pb-4">
                  <div>
                    <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                      Recommended Pace: {companionPlan.recommendedDailyMinutes} min/day
                    </p>
                    <p className="text-sm text-slate-800 dark:text-emerald-50 mt-1">
                      {companionPlan.coachGreeting}
                    </p>
                  </div>
                  {onUpdateDailyGoal && (
                    <button
                      type="button"
                      onClick={() => {
                        onUpdateDailyGoal(companionPlan.recommendedDailyMinutes);
                        setGoalInput(companionPlan.recommendedDailyMinutes);
                        setCompanionToast(`Updated daily goal to ${companionPlan.recommendedDailyMinutes} mins!`);
                        setTimeout(() => setCompanionToast(''), 2500);
                      }}
                      className="px-3.5 py-2 rounded-xl border border-[#D4AF37]/40 text-xs font-semibold text-[#B8922A] dark:text-[#F5DFA0] hover:bg-[#D4AF37]/10"
                    >
                      Apply {companionPlan.recommendedDailyMinutes}m Daily Goal
                    </button>
                  )}
                </div>

                {companionToast && (
                  <p className="text-xs font-mono text-emerald-500">{companionToast}</p>
                )}

                <div className="space-y-2.5">
                  {(companionPlan.schedule || []).map((block, i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-xl border border-emerald-950/10 dark:border-[#D4AF37]/20 bg-emerald-950/[0.02] dark:bg-[#0D1311] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                    >
                      <div className="space-y-0.5">
                        <p className="text-[11px] font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                          {block.dayLabel} · {block.focusTrack} · {block.minutes} min
                        </p>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {block.activityTitle}
                        </p>
                        <p className="text-xs text-slate-600 dark:text-emerald-100/70">
                          {block.objective}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {companionPlan.suggestedTasks?.length > 0 && (
                  <div className="pt-3 border-t border-emerald-950/10 dark:border-[#D4AF37]/20 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-semibold text-slate-800 dark:text-white">
                        Actionable Study Tasks
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          companionPlan.suggestedTasks.forEach((task) => onAddTask && onAddTask(task));
                          setCompanionToast('Added all suggested tasks to your Daily Study Planner!');
                          setTimeout(() => setCompanionToast(''), 2500);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold flex items-center gap-1"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>Add All to Study Planner</span>
                      </button>
                    </div>
                    <ul className="space-y-1.5 text-xs text-slate-700 dark:text-emerald-100/80 list-disc pl-5">
                      {companionPlan.suggestedTasks.map((t, idx) => (
                        <li key={idx}>{t}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      )}

      {/* TAB 6: SMART REVISION */}
      {tab === 'revision' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#D4AF37]/35 bg-gradient-to-br from-[#122019] to-[#0B1218] p-6 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-1 max-w-2xl">
              <p className="text-xs font-mono text-[#E9C46A] flex items-center gap-1.5">
                <Brain className="w-4 h-4" />
                <span>Spaced-Repetition &amp; Mistake Remediation</span>
              </p>
              <h2 className="font-display text-2xl font-semibold">Smart Revision Session</h2>
              <p className="text-xs sm:text-sm text-emerald-100/80">
                Personalized from your {student?.completedLessons?.length || 0} completed lessons, {examResults.length} exam attempts, and {mistakeHistory.filter((m) => !m.resolved).length} unresolved mistakes.
              </p>
            </div>
            <button
              type="button"
              disabled={revisionLoading}
              onClick={handleGenerateRevision}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E6C56B] to-[#C29635] text-[#080D18] text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-2 disabled:opacity-50"
            >
              {revisionLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{revisionLoading ? 'Preparing Session...' : 'Start Smart Revision'}</span>
            </button>
          </div>

          {revisionError && <p className="text-xs text-rose-500">{revisionError}</p>}

          {revisionSession && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-2">
                <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                  {revisionSession.sessionTitle}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-emerald-100/75">
                  {revisionSession.focusReason}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {(revisionSession.recapCards || []).map((card, i) => (
                  <div
                    key={i}
                    className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-5 space-y-2.5"
                  >
                    <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                      Concept Card {i + 1}
                    </p>
                    <h4 className="font-display text-base font-semibold text-slate-900 dark:text-white">
                      {card.title}
                    </h4>
                    <p className="text-xs text-slate-700 dark:text-emerald-100/80 leading-relaxed">
                      {card.rule}
                    </p>
                    <pre className="p-2.5 rounded-lg bg-[#0B100E] text-emerald-200 font-mono text-[11px] overflow-x-auto">
                      {card.miniExample}
                    </pre>
                  </div>
                ))}
              </div>

              {revisionSession.checkQuestions?.length > 0 && (
                <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4">
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    Quick Active-Recall Check
                  </h3>
                  <div className="space-y-4">
                    {revisionSession.checkQuestions.map((q, qIdx) => {
                      const chosen = revisionAnswers[qIdx];
                      return (
                        <div
                          key={qIdx}
                          className="p-4 rounded-xl border border-emerald-950/10 dark:border-[#D4AF37]/20 bg-emerald-950/[0.02] dark:bg-[#0D1311] space-y-2.5"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                              Check {qIdx + 1} · {q.topic}
                            </span>
                            {revisionSubmitted && (
                              <span
                                className={`font-mono font-semibold ${
                                  chosen === q.correctIndex ? 'text-emerald-500' : 'text-rose-400'
                                }`}
                              >
                                {chosen === q.correctIndex ? 'Correct' : 'Missed'}
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-semibold text-slate-900 dark:text-white">{q.prompt}</p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {(q.options || []).map((opt, optIdx) => (
                              <button
                                key={optIdx}
                                type="button"
                                disabled={revisionSubmitted}
                                onClick={() => setRevisionAnswers((p) => ({ ...p, [qIdx]: optIdx }))}
                                className={`px-3 py-2 rounded-lg border text-left text-xs ${
                                  revisionSubmitted
                                    ? optIdx === q.correctIndex
                                      ? 'border-emerald-500 bg-emerald-500/15 text-emerald-300 font-semibold'
                                      : chosen === optIdx
                                      ? 'border-rose-500 bg-rose-500/15 text-rose-300'
                                      : 'border-emerald-950/10 dark:border-[#D4AF37]/20 opacity-60'
                                    : chosen === optIdx
                                    ? 'bg-[#1B4332] border-[#2D6A4F] text-white'
                                    : 'border-emerald-950/15 dark:border-[#D4AF37]/25 text-slate-700 dark:text-emerald-100/80'
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                          {revisionSubmitted && (
                            <p className="text-xs text-slate-600 dark:text-emerald-100/75 pt-1">
                              <strong>Explanation:</strong> {q.explanation}
                            </p>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {!revisionSubmitted && (
                    <button
                      type="button"
                      onClick={handleSubmitRevisionQuiz}
                      className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold flex items-center gap-1.5"
                    >
                      <Check className="w-4 h-4 text-[#E9C46A]" />
                      <span>Check Revision Answers</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB 7: AI MIND MAPS */}
      {tab === 'mindmap' && (
        <div className="space-y-6">
          <form
            onSubmit={handleGenerateMindMapTab}
            className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          >
            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-slate-700 dark:text-emerald-100/80 mb-1">
                Academy Subject
              </label>
              <select
                value={mmBookId}
                onChange={(e) => setMmBookId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
              >
                {BOOKS.map((b) => (
                  <option key={b.id} value={b.id}>{b.title}</option>
                ))}
              </select>
            </div>
            <div className="md:col-span-6">
              <label className="block text-xs font-medium text-slate-700 dark:text-emerald-100/80 mb-1">
                Lesson or Concept to Map
              </label>
              <input
                type="text"
                required
                value={mmCustomTopic}
                onChange={(e) => setMmCustomTopic(e.target.value)}
                placeholder="e.g., C++ Polymorphism, TCP/IP Handshake, C Dynamic Allocation..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
              />
            </div>
            <div className="md:col-span-3">
              <button
                type="submit"
                disabled={mmLoading}
                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8922A] text-[#080D18] text-xs font-bold flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {mmLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <GitBranch className="w-4 h-4" />}
                <span>{mmLoading ? 'Mapping...' : 'Generate Mind Map'}</span>
              </button>
            </div>
          </form>

          {mmError && <p className="text-xs text-rose-500">{mmError}</p>}
          {mmData && <MindMapCanvas mindMap={mmData} />}
          {!mmData && !mmLoading && (
            <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-10 text-center text-sm text-slate-500 dark:text-emerald-100/65">
              Enter any programming or cybersecurity topic above—or click &ldquo;AI Mind Map&rdquo; inside any lesson—to visualize its core concepts and sub-branches interactively.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
