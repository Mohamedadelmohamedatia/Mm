import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  Sparkles,
  Award,
  ArrowRight,
  ArrowLeft,
  RotateCcw,
  ClipboardCheck,
  Flag,
  Play,
  Terminal,
  LayoutList,
  Maximize2,
  Loader2,
  History,
  BookOpen,
  Shuffle,
  CalendarClock,
  Compass,
  AlertTriangle,
  Code2,
  Check,
} from 'lucide-react';
import { BOOKS, getBookById, getAllLessonsFlat } from '../data/curriculum.js';
import { ASSIGNMENT_DEADLINES } from '../data/projectsAndRoadmaps.js';
import {
  analyzeExamWithAi,
  gradeAssignmentWithAi,
  runCodeInSandbox,
  generatePlacementTestWithAi,
  evaluatePlacementTestWithAi,
  generatePersonalizedExercise,
} from '../services/aiService.js';

function normalizeOutput(str) {
  return String(str || '')
    .trim()
    .replace(/\r\n/g, '\n')
    .replace(/[ \t]+/g, ' ');
}

function normalizeShortAnswer(str) {
  return String(str || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function isQuestionAnswered(q, chosen) {
  if (q.type === 'short_answer') {
    return typeof chosen === 'string' && chosen.trim().length > 0;
  }
  return chosen !== undefined && chosen !== null;
}

function isQuestionCorrect(q, chosen) {
  if (q.type === 'short_answer') {
    const norm = normalizeShortAnswer(chosen);
    if (!norm) return false;
    return (q.acceptableAnswers || []).some((ans) => normalizeShortAnswer(ans) === norm);
  }
  return chosen === q.correctIndex;
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatDuration(secs) {
  const safe = Math.max(0, Math.round(secs || 0));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function formatDateShort(iso) {
  try {
    return new Date(iso).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return 'Recent';
  }
}

export default function ExamCenterView({
  initialBookId = 'cpp',
  initialTarget = null,
  examResults = [],
  assignments = [],
  mistakeHistory = [],
  placementResult = null,
  onSaveExamResult,
  onResolveMistake,
  onSavePlacementResult,
  onOpenLesson,
  onOpenCodeLab,
  onNavigate,
}) {
  const [selectedBookId, setSelectedBookId] = useState(initialBookId || 'cpp');
  const [centerTab, setCenterTab] = useState('exams'); // 'exams' | 'assignments' | 'placement' | 'mistakes'
  const [shuffleQuestions, setShuffleQuestions] = useState(false);

  // AI Placement Test state
  const [placementFocus, setPlacementFocus] = useState('all');
  const [placementTest, setPlacementTest] = useState(null);
  const [placementAnswers, setPlacementAnswers] = useState({});
  const [placementLoading, setPlacementLoading] = useState(false);
  const [placementSubmitting, setPlacementSubmitting] = useState(false);
  const [placementError, setPlacementError] = useState('');

  // Mistake History targeted practice state
  const [mistakeFilter, setMistakeFilter] = useState('active'); // 'active' | 'resolved'
  const [practiceLoadingId, setPracticeLoadingId] = useState('');
  const [generatedDrill, setGeneratedDrill] = useState(null);

  const [activeExam, setActiveExam] = useState(null);
  const [answers, setAnswers] = useState({});
  const [flaggedIds, setFlaggedIds] = useState([]);
  const [viewMode, setViewMode] = useState('focus'); // 'focus' | 'all'
  const [currentStep, setCurrentStep] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);

  // Practical coding state (Final Exams)
  const [codingCode, setCodingCode] = useState('');
  const [codeRunOutput, setCodeRunOutput] = useState(null);
  const [runningCode, setRunningCode] = useState(false);

  // Grading & Results state
  const [submitting, setSubmitting] = useState(false);
  const [submittedResult, setSubmittedResult] = useState(null);
  const [reviewFilter, setReviewFilter] = useState('all'); // 'all' | 'incorrect'
  const [aiAnalysis, setAiAnalysis] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  const timerRef = useRef(null);
  const timerArmedRef = useRef(false);
  const answersRef = useRef(answers);
  const codingCodeRef = useRef(codingCode);
  const codeRunOutputRef = useRef(codeRunOutput);
  const secondsLeftRef = useRef(secondsLeft);
  const activeExamRef = useRef(activeExam);
  const submittedRef = useRef(submittedResult);
  const submittingRef = useRef(submitting);

  answersRef.current = answers;
  codingCodeRef.current = codingCode;
  codeRunOutputRef.current = codeRunOutput;
  secondsLeftRef.current = secondsLeft;
  activeExamRef.current = activeExam;
  submittedRef.current = submittedResult;
  submittingRef.current = submitting;

  const allLessons = getAllLessonsFlat();

  const findRecommendedLesson = (topic) => {
    const low = String(topic || '').toLowerCase();
    return (
      allLessons.find(
        (l) =>
          l.bookId === selectedBookId &&
          (l.topicTag.toLowerCase().includes(low) || l.title.toLowerCase().includes(low))
      ) ||
      allLessons.find((l) => l.topicTag.toLowerCase().includes(low) || l.title.toLowerCase().includes(low)) ||
      null
    );
  };

  const startAssessment = useCallback(
    (bookId, targetId) => {
      const book = getBookById(bookId);
      let assessment = null;

      if (targetId === 'final') {
        const qs = shuffleQuestions ? shuffleArray(book.finalExam.questions) : book.finalExam.questions;
        assessment = {
          bookId: book.id,
          bookTitle: book.title,
          chapterId: `${book.id}-final`,
          examTitle: book.finalExam.title,
          examType: 'final_exam',
          durationMinutes: book.finalExam.durationMinutes,
          passPercentage: book.finalExam.passPercentage,
          questions: qs,
          codingChallenge: book.finalExam.codingChallenge || null,
        };
      } else {
        const ch = book.chapters.find((c) => c.id === targetId) || book.chapters[0];
        const qs = shuffleQuestions ? shuffleArray(ch.quiz) : ch.quiz;
        assessment = {
          bookId: book.id,
          bookTitle: book.title,
          chapterId: ch.id,
          examTitle: `Chapter ${ch.number}: ${ch.title} Quiz`,
          examType: 'chapter_quiz',
          durationMinutes: Math.max(4, ch.quiz.length * 2),
          passPercentage: 70,
          questions: qs,
          codingChallenge: null,
        };
      }

      const totalSec = assessment.durationMinutes * 60;
      timerArmedRef.current = true;

      setCenterTab('exams');
      setSelectedBookId(book.id);
      setActiveExam(assessment);
      setAnswers({});
      setFlaggedIds([]);
      setCurrentStep(0);
      setViewMode('focus');
      setCodingCode(assessment.codingChallenge?.starterCode || '');
      setCodeRunOutput(null);
      setSubmitting(false);
      setSubmittedResult(null);
      setReviewFilter('all');
      setAiAnalysis(null);
      setSecondsLeft(totalSec);
    },
    [shuffleQuestions]
  );

  useEffect(() => {
    if (initialTarget) {
      startAssessment(initialBookId || 'cpp', initialTarget);
    }
  }, [initialBookId, initialTarget, startAssessment]);

  const handleRunChallengeCode = async () => {
    const exam = activeExamRef.current;
    if (!exam?.codingChallenge || runningCode) return;
    setRunningCode(true);
    try {
      const res = await runCodeInSandbox({
        language: exam.codingChallenge.language,
        code: codingCodeRef.current,
        stdin: exam.codingChallenge.sampleInput || '',
      });
      setCodeRunOutput(res);
      return res;
    } catch (err) {
      const errOut = { stderr: err.message || 'Execution failed.', exitCode: 1 };
      setCodeRunOutput(errOut);
      return errOut;
    } finally {
      setRunningCode(false);
    }
  };

  const handleSubmitExam = useCallback(
    async (timedOut = false) => {
      const exam = activeExamRef.current;
      if (!exam || submittedRef.current || submittingRef.current) return;

      timerArmedRef.current = false;
      if (timerRef.current) clearInterval(timerRef.current);

      setSubmitting(true);
      submittingRef.current = true;

      const latestAnswers = answersRef.current;
      const latestCode = codingCodeRef.current;
      const totalMcq = exam.questions.length;
      let mcqScore = 0;
      const mistakes = [];

      exam.questions.forEach((q) => {
        const chosen = latestAnswers[q.id];
        if (isQuestionCorrect(q, chosen)) {
          mcqScore += 1;
        } else {
          const selectedDisplay =
            q.type === 'short_answer'
              ? chosen || 'No answer entered'
              : chosen !== undefined
              ? q.options[chosen]
              : 'No answer selected';
          const correctDisplay =
            q.type === 'short_answer'
              ? (q.acceptableAnswers || [])[0] || ''
              : q.options[q.correctIndex];
          mistakes.push({
            topic: q.topic,
            question: q.question,
            selectedOption: selectedDisplay,
            correctOption: correctDisplay,
            explanation: q.explanation || '',
          });
        }
      });

      const mcqPercentage = totalMcq > 0 ? Math.round((mcqScore / totalMcq) * 100) : 0;

      // Grade practical coding challenge if part of this Final Exam
      let codingEvaluation = null;
      if (exam.codingChallenge) {
        const challenge = exam.codingChallenge;
        const untouchedStarter =
          normalizeOutput(latestCode) === normalizeOutput(challenge.starterCode) ||
          normalizeOutput(latestCode).length === 0;

        if (untouchedStarter) {
          codingEvaluation = {
            score: 0,
            passed: false,
            feedback: 'The practical coding challenge starter template was not completed before submission.',
            weakTopic: challenge.topic,
            improvementTip: `Complete the TODO section and run your code to match expected output:\n${challenge.expectedOutputHint}`,
            runtimeOutput: '',
          };
          mistakes.push({
            topic: challenge.topic,
            question: `Coding Challenge: ${challenge.title}`,
            selectedOption: 'Starter template left unmodified',
            correctOption: challenge.expectedOutputHint,
          });
        } else {
          let runRes = codeRunOutputRef.current;
          try {
            runRes = await runCodeInSandbox({
              language: challenge.language,
              code: latestCode,
              stdin: challenge.sampleInput || '',
            });
            setCodeRunOutput(runRes);
          } catch {
            // Preserve prior output if sandbox call fails
          }

          const observedText = [
            runRes?.stdout ? `STDOUT:\n${runRes.stdout}` : '',
            runRes?.stderr ? `STDERR:\n${runRes.stderr}` : '',
          ]
            .filter(Boolean)
            .join('\n');

          try {
            const graded = await gradeAssignmentWithAi({
              language: challenge.language,
              title: challenge.title,
              prompt: `${challenge.prompt}\nExpected output hint:\n${challenge.expectedOutputHint}`,
              code: latestCode,
              runtimeOutput: observedText,
            });
            codingEvaluation = {
              score: graded.score,
              passed: graded.passed,
              feedback: graded.feedback,
              weakTopic: graded.weakTopic || challenge.topic,
              improvementTip: graded.improvementTip || challenge.solutionOutline,
              runtimeOutput: observedText,
            };
          } catch {
            const expectedNorm = normalizeOutput(challenge.expectedOutputHint);
            const actualNorm = normalizeOutput(runRes?.stdout || '');
            const matchedExact = actualNorm.length > 0 && actualNorm === expectedNorm;
            const compiledClean = runRes && runRes.exitCode === 0 && !runRes.compileError;
            const fallbackScore = matchedExact ? 100 : compiledClean ? 60 : 25;

            codingEvaluation = {
              score: fallbackScore,
              passed: fallbackScore >= 70,
              feedback: matchedExact
                ? 'Output matched expected criteria cleanly in sandbox execution.'
                : compiledClean
                ? 'Program ran without runtime errors, though stdout differed from the expected output.'
                : 'Program failed compilation or exited with errors during automated check.',
              weakTopic: fallbackScore >= 70 ? '' : challenge.topic,
              improvementTip: challenge.solutionOutline,
              runtimeOutput: observedText,
            };
          }

          if (!codingEvaluation.passed) {
            mistakes.push({
              topic: codingEvaluation.weakTopic || challenge.topic,
              question: `Coding Challenge: ${challenge.title}`,
              selectedOption: codingEvaluation.runtimeOutput || 'Code did not meet expected criteria',
              correctOption: challenge.expectedOutputHint,
            });
          }
        }
      }

      const finalPercentage = exam.codingChallenge
        ? Math.round(mcqPercentage * 0.7 + (codingEvaluation?.score || 0) * 0.3)
        : mcqPercentage;

      const totalItems = exam.codingChallenge ? totalMcq + 1 : totalMcq;
      const totalPointsEarned = mcqScore + (codingEvaluation?.passed ? 1 : 0);
      const passed = finalPercentage >= exam.passPercentage;
      const weakTopics = [...new Set(mistakes.map((m) => m.topic).filter(Boolean))];
      const totalSeconds = exam.durationMinutes * 60;
      const timeSpentSeconds = Math.max(1, totalSeconds - secondsLeftRef.current);

      const baseResult = {
        bookId: exam.bookId,
        chapterId: exam.chapterId,
        examTitle: exam.examTitle,
        examType: exam.examType,
        score: totalPointsEarned,
        totalQuestions: totalItems,
        mcqScore,
        mcqTotal: totalMcq,
        mcqPercentage,
        codingEvaluation,
        percentage: finalPercentage,
        passed,
        timeSpentSeconds,
        weakTopics,
        timedOut,
        submittedAnswers: { ...latestAnswers },
      };

      setSubmittedResult(baseResult);
      setSubmitting(false);
      setAnalyzing(true);

      let aiSummaryText = passed
        ? `Strong performance (${finalPercentage}%) across assessed concepts.`
        : `Review ${weakTopics.join(', ') || 'core concepts'} and retake once ready.`;

      try {
        const analysis = await analyzeExamWithAi({
          bookTitle: exam.bookTitle,
          examTitle: exam.examTitle,
          score: totalPointsEarned,
          totalQuestions: totalItems,
          mistakes,
        });
        setAiAnalysis(analysis);
        aiSummaryText = analysis.summary || aiSummaryText;
        if (Array.isArray(analysis.weakTopics) && analysis.weakTopics.length > 0) {
          baseResult.weakTopics = [...new Set([...weakTopics, ...analysis.weakTopics])].slice(0, 12);
        }
      } catch {
        const fallbackSteps = mistakes.slice(0, 4).map(
          (m) => `${m.topic}: Review "${m.question.slice(0, 85)}" (Expected: ${m.correctOption}).`
        );
        setAiAnalysis({
          summary:
            mistakes.length === 0
              ? 'Flawless run — every theory question and practical check met target standards.'
              : `You answered ${mcqScore} of ${totalMcq} theory questions correctly${
                  codingEvaluation ? ` and scored ${codingEvaluation.score}/100 on the coding challenge` : ''
                }. Focus next on ${weakTopics.join(', ') || 'the missed explanations below'}.`,
          weakTopics,
          remediationSteps:
            fallbackSteps.length > 0
              ? fallbackSteps
              : ['Proceed to the next chapter or practice advanced exercises with the AI Teacher.'],
          recommendedAction: weakTopics[0]
            ? `Open AI Teacher and ask for a targeted walkthrough on ${weakTopics[0]}.`
            : 'Continue to the next volume module.',
        });
      } finally {
        setAnalyzing(false);
      }

      if (onSaveExamResult) {
        onSaveExamResult({
          bookId: baseResult.bookId,
          chapterId: baseResult.chapterId,
          examTitle: baseResult.examTitle,
          examType: baseResult.examType,
          score: baseResult.score,
          totalQuestions: baseResult.totalQuestions,
          percentage: baseResult.percentage,
          passed: baseResult.passed,
          timeSpentSeconds: baseResult.timeSpentSeconds,
          weakTopics: baseResult.weakTopics,
          aiAnalysis: aiSummaryText,
          mistakes,
        });
      }
    },
    [onSaveExamResult]
  );

  const handleStartPlacement = async () => {
    setPlacementLoading(true);
    setPlacementError('');
    setPlacementTest(null);
    setPlacementAnswers({});
    try {
      const res = await generatePlacementTestWithAi({ focusTrack: placementFocus });
      setPlacementTest(res);
    } catch (err) {
      setPlacementError(err.message || 'Could not generate AI Level Test.');
    } finally {
      setPlacementLoading(false);
    }
  };

  const handleSubmitPlacement = async () => {
    if (!placementTest?.questions?.length) return;
    setPlacementSubmitting(true);
    setPlacementError('');
    try {
      const resultsSummary = placementTest.questions.map((q) => ({
        bookId: q.bookId,
        difficulty: q.difficulty,
        topic: q.topic,
        correct: placementAnswers[q.id] === q.correctIndex,
      }));
      const score = resultsSummary.filter((r) => r.correct).length;
      const evalRes = await evaluatePlacementTestWithAi({
        focusTrack: placementFocus,
        resultsSummary,
        score,
        total: placementTest.questions.length,
      });
      if (onSavePlacementResult) {
        onSavePlacementResult({
          ...evalRes,
          score,
          total: placementTest.questions.length,
          focusTrack: placementFocus,
          evaluatedAt: new Date().toISOString(),
        });
      }
    } catch (err) {
      setPlacementError(err.message || 'Could not evaluate placement test.');
    } finally {
      setPlacementSubmitting(false);
    }
  };

  const handlePracticeMistake = async (m) => {
    setPracticeLoadingId(m.id);
    setGeneratedDrill(null);
    try {
      const book = getBookById(m.bookId || 'cpp');
      const res = await generatePersonalizedExercise({
        bookId: book.id,
        bookTitle: book.title,
        language: book.language,
        targetTopic: m.topic,
        difficulty: 'Beginner',
        weakTopics: [m.topic],
      });
      setGeneratedDrill({ ...res, mistakeId: m.id });
    } catch (err) {
      setGeneratedDrill({ error: err.message || 'Could not generate targeted exercise.' });
    } finally {
      setPracticeLoadingId('');
    }
  };

  useEffect(() => {
    if (!activeExam || submittedResult || submitting) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeExam, submittedResult, submitting]);

  useEffect(() => {
    if (
      activeExam &&
      !submittedResult &&
      !submitting &&
      timerArmedRef.current &&
      secondsLeft === 0
    ) {
      handleSubmitExam(true);
    }
  }, [activeExam, submittedResult, submitting, secondsLeft, handleSubmitExam]);

  const toggleFlagQuestion = (qId) => {
    setFlaggedIds((prev) =>
      prev.includes(qId) ? prev.filter((id) => id !== qId) : [...prev, qId]
    );
  };

  const currentBook = getBookById(selectedBookId);
  const totalSteps = activeExam
    ? activeExam.questions.length + (activeExam.codingChallenge ? 1 : 0)
    : 0;
  const isCodingStep = Boolean(
    activeExam?.codingChallenge && currentStep === activeExam.questions.length
  );
  const answeredCount = activeExam
    ? activeExam.questions.filter((q) => isQuestionAnswered(q, answers[q.id])).length
    : 0;
  const totalSecondsAllotted = activeExam ? activeExam.durationMinutes * 60 : 1;
  const timeRemainingPct = activeExam
    ? Math.max(0, Math.min(100, Math.round((secondsLeft / totalSecondsAllotted) * 100)))
    : 100;

  const filteredReviewQuestions = activeExam
    ? activeExam.questions.filter((q) => {
        if (!submittedResult || reviewFilter === 'all') return true;
        const chosen = submittedResult.submittedAnswers[q.id];
        return !isQuestionCorrect(q, chosen);
      })
    : [];

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
            Timed Assessments, Assignments &amp; Certification
          </p>
          <h1 className="font-display text-3xl font-semibold text-slate-900 dark:text-white">
            Examination &amp; Assignment Center
          </h1>
          <p className="text-sm text-slate-600 dark:text-emerald-100/70 mt-1">
            MCQ, True/False, short-answer &amp; live coding exams with timers, automatic grading, and targeted revision links.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!activeExam && (
            <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-emerald-950/5 dark:bg-[#131A17] border border-emerald-950/10 dark:border-[#D4AF37]/25">
              <button
                type="button"
                onClick={() => setCenterTab('exams')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                  centerTab === 'exams'
                    ? 'bg-[#1B4332] text-white'
                    : 'text-slate-600 dark:text-emerald-100/70'
                }`}
              >
                Quizzes &amp; Exams
              </button>
              <button
                type="button"
                onClick={() => setCenterTab('placement')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 ${
                  centerTab === 'placement'
                    ? 'bg-[#1B4332] text-white'
                    : 'text-slate-600 dark:text-emerald-100/70'
                }`}
              >
                <Compass className="w-3.5 h-3.5 text-[#E9C46A]" />
                <span>AI Level Test</span>
              </button>
              <button
                type="button"
                onClick={() => setCenterTab('mistakes')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 ${
                  centerTab === 'mistakes'
                    ? 'bg-[#1B4332] text-white'
                    : 'text-slate-600 dark:text-emerald-100/70'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                <span>
                  Mistake History ({mistakeHistory.filter((m) => !m.resolved).length})
                </span>
              </button>
              <button
                type="button"
                onClick={() => setCenterTab('assignments')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                  centerTab === 'assignments'
                    ? 'bg-[#1B4332] text-white'
                    : 'text-slate-600 dark:text-emerald-100/70'
                }`}
              >
                Assignments
              </button>
            </div>
          )}

          <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-emerald-950/5 dark:bg-[#131A17] border border-emerald-950/10 dark:border-[#D4AF37]/25">
            {BOOKS.map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => {
                  timerArmedRef.current = false;
                  setSelectedBookId(b.id);
                  setActiveExam(null);
                  setSubmittedResult(null);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                  selectedBookId === b.id
                    ? 'bg-[#1B4332] text-white'
                    : 'text-slate-600 dark:text-emerald-100/70 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {b.shortTitle}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* AI LEARNING LEVEL PLACEMENT TEST TAB */}
      {!activeExam && centerTab === 'placement' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#D4AF37]/35 bg-gradient-to-br from-[#122019] to-[#0B1218] p-6 text-white flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1.5 max-w-xl">
              <p className="text-xs font-mono text-[#E9C46A] flex items-center gap-1.5">
                <Compass className="w-4 h-4" />
                <span>Intelligent Adaptive Diagnostic</span>
              </p>
              <h2 className="font-display text-2xl font-semibold">
                AI Learning Level Placement Test
              </h2>
              <p className="text-xs sm:text-sm text-emerald-100/80">
                Take an 8-question diagnostic calibrated from Beginner to Advanced. Gemini evaluates your exact level and recommends your ideal starting chapter.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <select
                value={placementFocus}
                onChange={(e) => setPlacementFocus(e.target.value)}
                className="px-3.5 py-2.5 rounded-xl bg-[#09101E] border border-[#D4AF37]/35 text-xs text-white"
              >
                <option value="all">All Four Academies</option>
                {BOOKS.map((b) => (
                  <option key={b.id} value={b.id}>{b.title}</option>
                ))}
              </select>
              <button
                type="button"
                disabled={placementLoading}
                onClick={handleStartPlacement}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E6C56B] to-[#C29635] text-[#080D18] text-xs font-bold flex items-center gap-2 disabled:opacity-50"
              >
                {placementLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{placementLoading ? 'Generating Diagnostic...' : placementTest ? 'New Level Test' : 'Start AI Level Test'}</span>
              </button>
            </div>
          </div>

          {placementError && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-400">
              {placementError}
            </div>
          )}

          {placementResult && (
            <div className="rounded-2xl border border-[#D4AF37]/40 bg-white dark:bg-[#121916] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-emerald-950/10 dark:border-[#D4AF37]/25 pb-4">
                <div>
                  <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                    Verified Placement Profile · Scored {placementResult.score}/{placementResult.total}
                  </p>
                  <h3 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
                    Recommended Level: {placementResult.recommendedLevel}
                  </h3>
                </div>
                {onOpenLesson && (
                  <button
                    type="button"
                    onClick={() => {
                      const recBook = getBookById(placementResult.recommendedBookId || 'cpp');
                      const chIdx = Math.max(0, Math.min(recBook.chapters.length - 1, (placementResult.recommendedChapterNumber || 1) - 1));
                      const firstL = recBook.chapters[chIdx]?.lessons[0] || recBook.chapters[0]?.lessons[0];
                      if (firstL) onOpenLesson(recBook.id, firstL.id);
                    }}
                    className="px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold flex items-center gap-2"
                  >
                    <span>Start {getBookById(placementResult.recommendedBookId || 'cpp').shortTitle} Ch. {placementResult.recommendedChapterNumber}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <p className="text-sm text-slate-700 dark:text-emerald-100/85 leading-relaxed">
                {placementResult.readinessSummary}
              </p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/25 space-y-1.5">
                  <p className="font-semibold text-emerald-700 dark:text-emerald-300">Verified Strengths</p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-emerald-100/80">
                    {(placementResult.strengthAreas || []).map((s, i) => <li key={i}>{s}</li>)}
                  </ul>
                </div>
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/25 space-y-1.5">
                  <p className="font-semibold text-amber-700 dark:text-[#E9C46A]">Gaps to Address</p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-emerald-100/80">
                    {(placementResult.gapsToAddress || []).map((g, i) => <li key={i}>{g}</li>)}
                  </ul>
                </div>
                <div className="p-4 rounded-xl bg-sky-500/10 border border-sky-500/25 space-y-1.5">
                  <p className="font-semibold text-sky-700 dark:text-sky-300">Week 1 Action Plan</p>
                  <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-emerald-100/80">
                    {(placementResult.startingPlan || []).map((step, i) => <li key={i}>{step}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {placementTest?.questions?.length > 0 && (
            <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-5">
              <div className="flex items-center justify-between border-b border-emerald-950/10 dark:border-[#D4AF37]/20 pb-3">
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  {placementTest.testTitle}
                </h3>
                <span className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A] tabular-nums">
                  {Object.keys(placementAnswers).length}/{placementTest.questions.length} answered
                </span>
              </div>

              <div className="space-y-4">
                {placementTest.questions.map((q, idx) => (
                  <div
                    key={q.id || idx}
                    className="p-4 rounded-xl border border-emerald-950/10 dark:border-[#D4AF37]/20 bg-emerald-950/[0.02] dark:bg-[#0D1311] space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                        Q{idx + 1} · {q.bookId?.toUpperCase()} · {q.difficulty}
                      </span>
                      <span className="text-slate-400">{q.topic}</span>
                    </div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{q.prompt}</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {(q.options || []).map((opt, optIdx) => {
                        const selected = placementAnswers[q.id] === optIdx;
                        return (
                          <button
                            key={optIdx}
                            type="button"
                            onClick={() => setPlacementAnswers((p) => ({ ...p, [q.id]: optIdx }))}
                            className={`px-3.5 py-2.5 rounded-xl border text-left text-xs transition-colors ${
                              selected
                                ? 'bg-[#1B4332] border-[#2D6A4F] text-white font-semibold'
                                : 'border-emerald-950/15 dark:border-[#D4AF37]/25 text-slate-700 dark:text-emerald-100/80 hover:border-[#D4AF37]/60'
                            }`}
                          >
                            <span className="font-mono mr-2">{String.fromCharCode(65 + optIdx)}.</span>
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>

              <button
                type="button"
                disabled={placementSubmitting}
                onClick={handleSubmitPlacement}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8922A] text-[#080D18] text-xs font-bold flex items-center gap-2 disabled:opacity-50"
              >
                {placementSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{placementSubmitting ? 'Evaluating Placement...' : 'Submit Diagnostic & Get Recommended Level'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* MISTAKE HISTORY & REMEDIATION TAB */}
      {!activeExam && centerTab === 'mistakes' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] px-5 py-4">
            <div>
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                Mistake History &amp; Targeted Practice
              </h2>
              <p className="text-xs text-slate-600 dark:text-emerald-100/70">
                Every incorrect exam or quiz answer is tracked here so you can practice weak concepts directly.
              </p>
            </div>
            <div className="flex gap-1.5 p-1 rounded-xl bg-emerald-950/5 dark:bg-[#0D1311] border border-emerald-950/10 dark:border-[#D4AF37]/25">
              <button
                type="button"
                onClick={() => setMistakeFilter('active')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                  mistakeFilter === 'active' ? 'bg-[#1B4332] text-white' : 'text-slate-600 dark:text-emerald-100/70'
                }`}
              >
                Needs Review ({mistakeHistory.filter((m) => !m.resolved).length})
              </button>
              <button
                type="button"
                onClick={() => setMistakeFilter('resolved')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium ${
                  mistakeFilter === 'resolved' ? 'bg-[#1B4332] text-white' : 'text-slate-600 dark:text-emerald-100/70'
                }`}
              >
                Mastered ({mistakeHistory.filter((m) => m.resolved).length})
              </button>
            </div>
          </div>

          {generatedDrill && (
            <div className="rounded-2xl border border-[#D4AF37]/40 bg-emerald-950/[0.03] dark:bg-[#0E182B] p-6 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-[#E9C46A]">
                  Targeted AI Remediation Exercise
                </span>
                <button
                  type="button"
                  onClick={() => setGeneratedDrill(null)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Dismiss
                </button>
              </div>
              {generatedDrill.error ? (
                <p className="text-xs text-rose-400">{generatedDrill.error}</p>
              ) : (
                <>
                  <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    {generatedDrill.title} ({generatedDrill.targetWeakTopic})
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-700 dark:text-emerald-100/85">
                    {generatedDrill.problemStatement}
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {onOpenCodeLab && (
                      <button
                        type="button"
                        onClick={() =>
                          onOpenCodeLab(
                            generatedDrill.language === 'cybersecurity' ? 'security' : generatedDrill.language,
                            generatedDrill.starterCode,
                            generatedDrill.title
                          )
                        }
                        className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold flex items-center gap-1.5"
                      >
                        <Code2 className="w-3.5 h-3.5" />
                        <span>Solve in Code Lab →</span>
                      </button>
                    )}
                    {onResolveMistake && generatedDrill.mistakeId && (
                      <button
                        type="button"
                        onClick={() => onResolveMistake(generatedDrill.mistakeId)}
                        className="px-4 py-2 rounded-xl border border-emerald-500/40 text-emerald-400 text-xs font-semibold flex items-center gap-1.5"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Mark Mistake Mastered</span>
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          )}

          {mistakeHistory.filter((m) => (mistakeFilter === 'active' ? !m.resolved : m.resolved)).length === 0 ? (
            <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-10 text-center text-sm text-slate-500 dark:text-emerald-100/65">
              {mistakeFilter === 'active'
                ? 'No unresolved mistakes tracked yet. Any missed exam or quiz questions will appear here automatically with targeted exercises.'
                : 'No mastered mistakes archived yet.'}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {mistakeHistory
                .filter((m) => (mistakeFilter === 'active' ? !m.resolved : m.resolved))
                .map((m) => {
                  const recLesson = findRecommendedLesson(m.topic);
                  return (
                    <div
                      key={m.id}
                      className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                          {(m.bookId || 'cpp').toUpperCase()} · {m.topic}
                        </span>
                        <span className="text-slate-400">{formatDateShort(m.createdAt)}</span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {m.questionPrompt}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                        <div className="p-2.5 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-300">
                          <strong>Your Answer:</strong> {m.selectedAnswer}
                        </div>
                        <div className="p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                          <strong>Correct Answer:</strong> {m.correctAnswer}
                        </div>
                      </div>
                      {m.explanation && (
                        <p className="text-xs text-slate-600 dark:text-emerald-100/75 leading-relaxed">
                          <strong>Explanation:</strong> {m.explanation}
                        </p>
                      )}
                      <div className="flex flex-wrap items-center gap-2 pt-1">
                        <button
                          type="button"
                          disabled={practiceLoadingId === m.id}
                          onClick={() => handlePracticeMistake(m)}
                          className="px-3.5 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
                        >
                          {practiceLoadingId === m.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5 text-[#E9C46A]" />
                          )}
                          <span>Practice Targeted Exercise</span>
                        </button>
                        {recLesson && onOpenLesson && (
                          <button
                            type="button"
                            onClick={() => onOpenLesson(recLesson.bookId, recLesson.id)}
                            className="px-3.5 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 text-xs font-medium text-slate-700 dark:text-emerald-100 flex items-center gap-1.5"
                          >
                            <BookOpen className="w-3.5 h-3.5 text-[#52B788]" />
                            <span>Open &ldquo;{recLesson.title}&rdquo;</span>
                          </button>
                        )}
                        {!m.resolved && onResolveMistake && (
                          <button
                            type="button"
                            onClick={() => onResolveMistake(m.id)}
                            className="px-3.5 py-2 rounded-xl border border-emerald-500/35 text-xs font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1.5 ml-auto"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>Mark Mastered</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {/* ASSIGNMENTS & DEADLINES TAB */}
      {!activeExam && centerTab === 'assignments' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <CalendarClock className="w-5 h-5 text-[#D4AF37]" />
              <span>Upcoming Assignment Milestones</span>
            </h2>
            <div className="space-y-3">
              {ASSIGNMENT_DEADLINES.map((due) => (
                <div
                  key={due.id}
                  className="p-4 rounded-xl border border-emerald-950/10 dark:border-[#D4AF37]/25 bg-emerald-950/[0.02] dark:bg-[#0D1311] flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="text-[11px] font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                      {getBookById(due.bookId).shortTitle} · {due.dueLabel} · {due.points} pts
                    </p>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{due.title}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenLesson && onOpenLesson(due.bookId, due.lessonId)}
                    className="px-3.5 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold shrink-0"
                  >
                    Open Lesson →
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4">
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
              <Terminal className="w-5 h-5 text-[#52B788]" />
              <span>Submitted &amp; Graded Assignments ({assignments.length})</span>
            </h2>
            {assignments.length === 0 ? (
              <p className="text-sm text-slate-500 dark:text-emerald-100/65">
                No coding assignments submitted yet. Open any lesson and click &ldquo;Submit &amp; Grade with AI&rdquo;.
              </p>
            ) : (
              <div className="divide-y divide-emerald-950/10 dark:divide-emerald-900/40">
                {assignments.slice(0, 8).map((a, idx) => (
                  <div key={a.id || idx} className="py-3 space-y-1">
                    <div className="flex items-center justify-between text-sm font-semibold">
                      <span className="text-slate-900 dark:text-white">{a.title}</span>
                      <span className="font-mono text-[#2D6A4F] dark:text-[#E9C46A] tabular-nums">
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

      {/* Assessment Selector when no active exam */}
      {!activeExam && centerTab === 'exams' && (
        <div className="space-y-8">
          <div className="flex items-center justify-between rounded-xl border border-emerald-950/10 dark:border-[#D4AF37]/20 bg-white dark:bg-[#121916] px-4 py-3 text-xs">
            <span className="text-slate-600 dark:text-emerald-100/75">
              Select a chapter quiz or final exam for <strong>{currentBook.title}</strong>
            </span>
            <button
              type="button"
              onClick={() => setShuffleQuestions((v) => !v)}
              className={`px-3 py-1.5 rounded-lg border font-medium flex items-center gap-1.5 transition-colors ${
                shuffleQuestions
                  ? 'border-[#D4AF37] bg-[#D4AF37]/15 text-[#B8922A] dark:text-[#F5DFA0]'
                  : 'border-emerald-950/15 dark:border-[#D4AF37]/30 text-slate-600 dark:text-emerald-100/75'
              }`}
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Randomize Questions: {shuffleQuestions ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {currentBook.chapters.map((ch) => {
              const attempts = examResults.filter((r) => r.chapterId === ch.id);
              const bestScore =
                attempts.length > 0 ? Math.max(...attempts.map((a) => a.percentage || 0)) : null;
              const latest = attempts[0];

              return (
                <div
                  key={ch.id}
                  className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 flex flex-col justify-between gap-4"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-emerald-100/60">
                      <span>Chapter {ch.number} Quiz</span>
                      <span className="tabular-nums">
                        {ch.quiz.length} Questions · {Math.max(4, ch.quiz.length * 2)} min
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                      {ch.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-emerald-100/70">{ch.summary}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-emerald-950/10 dark:border-[#D4AF37]/25">
                    <span className="text-xs font-mono tabular-nums text-[#2D6A4F] dark:text-[#52B788]">
                      {bestScore !== null
                        ? `Best: ${bestScore}% · Last: ${latest.percentage}%`
                        : 'Not attempted'}
                    </span>
                    <button
                      type="button"
                      onClick={() => startAssessment(currentBook.id, ch.id)}
                      className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <span>{latest ? 'Retake Quiz' : 'Start Quiz'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Final Exam Highlight Card */}
            <div className="md:col-span-2 rounded-2xl border border-[#D4AF37]/40 bg-gradient-to-br from-[#13221B] to-[#0D1411] p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-6">
              <div className="space-y-2 max-w-xl">
                <div className="flex items-center gap-2 text-xs font-mono text-[#E9C46A]">
                  <Award className="w-4 h-4" />
                  <span>
                    Official Volume Certification · Pass Threshold {currentBook.finalExam.passPercentage}%
                  </span>
                </div>
                <h2 className="font-display text-2xl font-semibold">
                  {currentBook.finalExam.title}
                </h2>
                <p className="text-sm text-emerald-100/75">
                  {currentBook.finalExam.questions.length} theory questions (70%) + 1 live coding challenge (30%) ·{' '}
                  {currentBook.finalExam.durationMinutes} min timer · Unlocks your {currentBook.title} Certificate upon passing.
                </p>
              </div>
              <button
                type="button"
                onClick={() => startAssessment(currentBook.id, 'final')}
                className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8922A] hover:from-[#DFBC49] hover:to-[#C59D33] text-[#0B120E] text-sm font-bold whitespace-nowrap shrink-0 flex items-center gap-2 transition-all"
              >
                <ClipboardCheck className="w-4 h-4" />
                <span>Begin Final Exam</span>
              </button>
            </div>
          </div>

          {/* Recent Exam Attempts History */}
          {examResults.length > 0 && (
            <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <History className="w-4 h-4 text-[#2D6A4F] dark:text-[#E9C46A]" />
                  <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                    Recent Examination History
                  </h2>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-emerald-100/60">
                  {examResults.length} recorded attempts
                </span>
              </div>

              <div className="divide-y divide-emerald-950/10 dark:divide-emerald-900/40">
                {examResults.slice(0, 6).map((res, idx) => (
                  <div
                    key={res.id || `${res.chapterId}-${idx}`}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                  >
                    <div className="space-y-0.5">
                      <p className="font-semibold text-slate-900 dark:text-white">
                        {res.examTitle}
                      </p>
                      <p className="text-slate-500 dark:text-emerald-100/60 tabular-nums">
                        {getBookById(res.bookId).shortTitle} · {res.score}/{res.totalQuestions} points ·{' '}
                        {formatDuration(res.timeSpentSeconds)} spent · {formatDateShort(res.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-4">
                      <span
                        className={`font-mono font-semibold tabular-nums ${
                          res.passed
                            ? 'text-emerald-600 dark:text-emerald-400'
                            : 'text-amber-600 dark:text-amber-400'
                        }`}
                      >
                        {res.percentage}% · {res.passed ? 'Passed' : 'Review'}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          startAssessment(
                            res.bookId,
                            res.examType === 'final_exam' ? 'final' : res.chapterId
                          )
                        }
                        className="text-xs font-semibold text-[#2D6A4F] dark:text-[#E9C46A] hover:underline"
                      >
                        Retake
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Active Timed Exam */}
      {activeExam && (
        <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 sm:p-8 space-y-6">
          <div className="space-y-3 pb-5 border-b border-emerald-950/10 dark:border-[#D4AF37]/25">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                  {activeExam.bookTitle} ·{' '}
                  {activeExam.examType === 'final_exam' ? 'Final Certification Exam' : 'Chapter Quiz'}
                </p>
                <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
                  {activeExam.examTitle}
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {!submittedResult && (
                  <>
                    <div className="flex items-center rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 p-0.5 bg-emerald-950/[0.03] dark:bg-[#0D1311]">
                      <button
                        type="button"
                        onClick={() => setViewMode('focus')}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors ${
                          viewMode === 'focus'
                            ? 'bg-[#1B4332] text-white'
                            : 'text-slate-600 dark:text-emerald-100/70'
                        }`}
                      >
                        <Maximize2 className="w-3.5 h-3.5" />
                        <span>Focus</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setViewMode('all')}
                        className={`px-2.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1 transition-colors ${
                          viewMode === 'all'
                            ? 'bg-[#1B4332] text-white'
                            : 'text-slate-600 dark:text-emerald-100/70'
                        }`}
                      >
                        <LayoutList className="w-3.5 h-3.5" />
                        <span>All</span>
                      </button>
                    </div>

                    <div
                      className={`px-4 py-2 rounded-xl border font-mono text-sm font-semibold tabular-nums flex items-center gap-2 ${
                        secondsLeft < 60
                          ? 'border-rose-500/40 bg-rose-500/10 text-rose-500'
                          : 'border-emerald-900/40 bg-emerald-950/5 dark:bg-[#0D1311] text-slate-900 dark:text-[#E9C46A]'
                      }`}
                    >
                      <Clock className="w-4 h-4" />
                      <span>{formatDuration(secondsLeft)}</span>
                    </div>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => {
                    timerArmedRef.current = false;
                    setActiveExam(null);
                    setSubmittedResult(null);
                  }}
                  className="px-3 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 text-xs font-medium text-slate-600 dark:text-emerald-100/75 hover:bg-emerald-950/5"
                >
                  All Exams
                </button>
              </div>
            </div>

            {!submittedResult && (
              <div className="h-1.5 w-full rounded-full bg-emerald-950/10 dark:bg-[#142038] overflow-hidden">
                <div
                  className={`h-full transition-all duration-700 ${
                    secondsLeft < 60
                      ? 'bg-rose-500'
                      : 'bg-gradient-to-r from-[#2D6A4F] to-[#D4AF37]'
                  }`}
                  style={{ width: `${timeRemainingPct}%` }}
                />
              </div>
            )}
          </div>

          {!submittedResult && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-emerald-950/10 dark:border-[#D4AF37]/25 bg-emerald-950/[0.02] dark:bg-[#0E1412] p-3.5">
              <div className="flex flex-wrap items-center gap-2">
                {activeExam.questions.map((q, idx) => {
                  const isAnswered = isQuestionAnswered(q, answers[q.id]);
                  const isFlagged = flaggedIds.includes(q.id);
                  const isCurrent = viewMode === 'focus' && currentStep === idx;

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => {
                        setViewMode('focus');
                        setCurrentStep(idx);
                      }}
                      className={`relative w-9 h-9 rounded-lg font-mono text-xs font-semibold tabular-nums border transition-all ${
                        isCurrent
                          ? 'ring-2 ring-[#D4AF37] border-[#D4AF37] bg-[#1B4332] text-white'
                          : isAnswered
                          ? 'border-emerald-600/50 bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                          : 'border-emerald-950/15 dark:border-[#D4AF37]/30 text-slate-600 dark:text-emerald-100/70 hover:bg-emerald-950/5'
                      }`}
                    >
                      {idx + 1}
                      {isFlagged && (
                        <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-amber-400" />
                      )}
                    </button>
                  );
                })}

                {activeExam.codingChallenge && (
                  <button
                    type="button"
                    onClick={() => {
                      setViewMode('focus');
                      setCurrentStep(activeExam.questions.length);
                    }}
                    className={`px-3 h-9 rounded-lg font-mono text-xs font-semibold border flex items-center gap-1.5 transition-all ${
                      isCodingStep && viewMode === 'focus'
                        ? 'ring-2 ring-[#D4AF37] border-[#D4AF37] bg-[#1B4332] text-white'
                        : normalizeOutput(codingCode) !==
                          normalizeOutput(activeExam.codingChallenge.starterCode)
                        ? 'border-emerald-600/50 bg-emerald-600/15 text-emerald-700 dark:text-emerald-300'
                        : 'border-emerald-950/15 dark:border-[#D4AF37]/30 text-slate-600 dark:text-emerald-100/70 hover:bg-emerald-950/5'
                    }`}
                  >
                    <Terminal className="w-3.5 h-3.5" />
                    <span>Code Lab</span>
                  </button>
                )}
              </div>

              <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-emerald-100/65">
                {answeredCount}/{activeExam.questions.length} answered
                {flaggedIds.length > 0 ? ` · ${flaggedIds.length} flagged` : ''}
              </span>
            </div>
          )}

          {/* Results Summary Banner & Breakdown */}
          {submittedResult && (
            <div className="space-y-5">
              <div
                className={`rounded-2xl border p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6 ${
                  submittedResult.passed
                    ? 'border-emerald-500/40 bg-emerald-500/10'
                    : 'border-amber-500/40 bg-amber-500/10'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-white">
                    {submittedResult.passed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                    ) : (
                      <XCircle className="w-5 h-5 text-amber-500" />
                    )}
                    <span>
                      {submittedResult.passed
                        ? 'Examination Passed!'
                        : 'Needs Reinforcement — Review Explanations & Weak Topics Below'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-emerald-100/80 tabular-nums">
                    Theory Questions: {submittedResult.mcqScore}/{submittedResult.mcqTotal} ({submittedResult.mcqPercentage}%)
                    {submittedResult.codingEvaluation &&
                      ` · Coding Challenge: ${submittedResult.codingEvaluation.score}/100`}
                    {' · '}Time Spent: {formatDuration(submittedResult.timeSpentSeconds)}
                    {submittedResult.timedOut ? ' · Auto-submitted on timer' : ''}
                  </p>
                </div>

                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="text-3xl font-bold font-mono tabular-nums text-slate-900 dark:text-white">
                      {submittedResult.percentage}%
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 dark:text-emerald-100/60">
                      Pass target {activeExam.passPercentage}%
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      startAssessment(
                        activeExam.bookId,
                        activeExam.examType === 'final_exam' ? 'final' : activeExam.chapterId
                      )
                    }
                    className="px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold flex items-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Retake</span>
                  </button>
                </div>
              </div>

              {/* Recommended Revision Lessons for Weak Topics */}
              {submittedResult.weakTopics?.length > 0 && onOpenLesson && (
                <div className="rounded-2xl border border-amber-500/35 bg-amber-500/5 p-5 space-y-3">
                  <p className="text-xs font-semibold text-amber-700 dark:text-[#E9C46A]">
                    Recommended Lessons to Review Weak Topics
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {submittedResult.weakTopics.map((topic) => {
                      const rec = findRecommendedLesson(topic);
                      return rec ? (
                        <button
                          key={topic}
                          type="button"
                          onClick={() => onOpenLesson(rec.bookId, rec.id)}
                          className="px-3 py-1.5 rounded-xl border border-[#D4AF37]/35 bg-white dark:bg-[#0D1311] text-xs font-medium text-slate-800 dark:text-emerald-100 hover:border-[#D4AF37] flex items-center gap-1.5"
                        >
                          <BookOpen className="w-3.5 h-3.5 text-[#52B788]" />
                          <span>{topic}: Open &ldquo;{rec.title}&rdquo; →</span>
                        </button>
                      ) : null;
                    })}
                  </div>
                </div>
              )}

              {/* Practical Coding Evaluation Summary */}
              {submittedResult.codingEvaluation && activeExam.codingChallenge && (
                <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-emerald-950/[0.02] dark:bg-[#0E1412] p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                      <Terminal className="w-4 h-4 text-[#2D6A4F] dark:text-[#52B788]" />
                      <span>Practical Code Grading: {activeExam.codingChallenge.title}</span>
                    </div>
                    <span
                      className={`text-xs font-mono font-bold tabular-nums ${
                        submittedResult.codingEvaluation.passed
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {submittedResult.codingEvaluation.score}/100{' '}
                      {submittedResult.codingEvaluation.passed ? '· Passed' : '· Needs Improvement'}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 dark:text-emerald-100/85 leading-relaxed">
                    {submittedResult.codingEvaluation.feedback}
                  </p>

                  <p className="text-xs text-slate-600 dark:text-emerald-100/70">
                    <strong className="text-[#1B4332] dark:text-[#52B788]">Solution Approach:</strong>{' '}
                    {submittedResult.codingEvaluation.improvementTip}
                  </p>

                  {submittedResult.codingEvaluation.runtimeOutput && (
                    <pre className="p-3 rounded-xl bg-[#090E0C] text-emerald-200 font-mono text-xs overflow-x-auto border border-emerald-900/40">
                      {submittedResult.codingEvaluation.runtimeOutput}
                    </pre>
                  )}
                </div>
              )}

              {/* Gemini AI Mistake Analysis */}
              <div className="rounded-2xl border border-[#D4AF37]/30 bg-emerald-950/[0.03] dark:bg-[#0D1512] p-5 space-y-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#1B4332] dark:text-[#E9C46A]">
                  <Sparkles className="w-4 h-4" />
                  <span>AI Performance &amp; Mistake Analysis</span>
                </div>

                {analyzing ? (
                  <p className="text-xs text-slate-500 dark:text-emerald-100/70 flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Analyzing your answers and identifying weak topics...</span>
                  </p>
                ) : aiAnalysis ? (
                  <div className="space-y-3 text-sm text-slate-700 dark:text-emerald-100/85">
                    <p>{aiAnalysis.summary}</p>
                    {aiAnalysis.weakTopics?.length > 0 && (
                      <p className="text-xs font-medium text-amber-700 dark:text-amber-300">
                        Weak Topics Flagged: {aiAnalysis.weakTopics.join(' · ')}
                      </p>
                    )}
                    {aiAnalysis.remediationSteps?.length > 0 && (
                      <ul className="list-disc pl-5 text-xs space-y-1 text-slate-600 dark:text-emerald-100/75">
                        {aiAnalysis.remediationSteps.map((step, i) => (
                          <li key={i}>{step}</li>
                        ))}
                      </ul>
                    )}
                    <div className="pt-2 flex flex-wrap gap-4">
                      <button
                        type="button"
                        onClick={() => onNavigate('ai-teacher')}
                        className="text-xs font-semibold text-[#1B4332] dark:text-[#52B788] hover:underline"
                      >
                        Practice Weak Topics with AI Teacher →
                      </button>
                      <button
                        type="button"
                        onClick={() => onNavigate('book-reader')}
                        className="text-xs font-semibold text-slate-600 dark:text-emerald-100/80 hover:underline flex items-center gap-1"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Review Book Lessons</span>
                      </button>
                      {submittedResult.passed && activeExam.examType === 'final_exam' && (
                        <button
                          type="button"
                          onClick={() => onNavigate('profile')}
                          className="text-xs font-semibold text-[#B8922A] dark:text-[#E9C46A] hover:underline"
                        >
                          View Earned Certificate →
                        </button>
                      )}
                    </div>
                  </div>
                ) : null}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                  Question-by-Question Review &amp; Explanations
                </h3>
                <div className="flex items-center gap-1.5 p-1 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-emerald-950/[0.03] dark:bg-[#0D1311]">
                  <button
                    type="button"
                    onClick={() => setReviewFilter('all')}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      reviewFilter === 'all'
                        ? 'bg-[#1B4332] text-white'
                        : 'text-slate-600 dark:text-emerald-100/70'
                    }`}
                  >
                    All ({activeExam.questions.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setReviewFilter('incorrect')}
                    className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors ${
                      reviewFilter === 'incorrect'
                        ? 'bg-[#1B4332] text-white'
                        : 'text-slate-600 dark:text-emerald-100/70'
                    }`}
                  >
                    Incorrect Only ({activeExam.questions.length - submittedResult.mcqScore})
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Active Questions & Review List */}
          <div className="space-y-5">
            {(submittedResult
              ? filteredReviewQuestions
              : viewMode === 'focus'
              ? isCodingStep
                ? []
                : [activeExam.questions[currentStep]].filter(Boolean)
              : activeExam.questions
            ).map((q) => {
              const qIdx = activeExam.questions.findIndex((item) => item.id === q.id);
              const chosen = submittedResult ? submittedResult.submittedAnswers[q.id] : answers[q.id];
              const isFlagged = flaggedIds.includes(q.id);
              const isCorrectAnswer = isQuestionCorrect(q, chosen);
              const isShort = q.type === 'short_answer';

              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-emerald-950/10 dark:border-[#D4AF37]/25 p-5 space-y-4 bg-emerald-950/[0.02] dark:bg-[#0E1412]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <p className="text-sm sm:text-base font-semibold text-slate-900 dark:text-white leading-snug">
                      <span className="font-mono text-[#2D6A4F] dark:text-[#E9C46A] mr-2">
                        Q{qIdx + 1}.
                      </span>
                      {q.question}
                    </p>

                    <div className="flex items-center gap-3 shrink-0">
                      <span className="text-[11px] text-slate-400">
                        {q.topic}
                        {q.type === 'true_false' ? ' · T/F' : q.type === 'short_answer' ? ' · Short' : ''}
                      </span>
                      {!submittedResult ? (
                        <button
                          type="button"
                          onClick={() => toggleFlagQuestion(q.id)}
                          className={`p-1.5 rounded-lg border text-xs flex items-center gap-1 transition-colors ${
                            isFlagged
                              ? 'border-amber-500/50 bg-amber-500/10 text-amber-500'
                              : 'border-emerald-950/15 dark:border-[#D4AF37]/30 text-slate-400 hover:text-amber-500'
                          }`}
                          title="Flag for review"
                        >
                          <Flag className="w-3.5 h-3.5" />
                        </button>
                      ) : (
                        <span
                          className={`text-xs font-mono font-semibold ${
                            isCorrectAnswer
                              ? 'text-emerald-600 dark:text-emerald-400'
                              : 'text-rose-600 dark:text-rose-400'
                          }`}
                        >
                          {isCorrectAnswer ? 'Correct' : 'Incorrect'}
                        </span>
                      )}
                    </div>
                  </div>

                  {isShort ? (
                    <input
                      type="text"
                      disabled={Boolean(submittedResult)}
                      value={typeof chosen === 'string' ? chosen : ''}
                      onChange={(e) => setAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))}
                      placeholder="Type your exact short answer..."
                      className="w-full px-4 py-3 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-white dark:bg-[#090E0C] font-mono text-xs sm:text-sm text-slate-900 dark:text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {(q.options || []).map((opt, optIdx) => {
                        const isSelected = chosen === optIdx;
                        const isCorrect = q.correctIndex === optIdx;

                        let optionClass =
                          'border-emerald-950/15 dark:border-[#D4AF37]/30 text-slate-700 dark:text-emerald-100/85 hover:bg-emerald-950/5 dark:hover:bg-emerald-900/30';

                        if (submittedResult) {
                          if (isCorrect) {
                            optionClass =
                              'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200 font-medium';
                          } else if (isSelected && !isCorrect) {
                            optionClass =
                              'border-rose-500 bg-rose-500/15 text-rose-700 dark:text-rose-200';
                          }
                        } else if (isSelected) {
                          optionClass = 'border-[#2D6A4F] bg-[#1B4332] text-white font-medium';
                        }

                        return (
                          <button
                            key={optIdx}
                            type="button"
                            disabled={Boolean(submittedResult)}
                            onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                            className={`px-4 py-3 rounded-xl border text-left text-xs sm:text-sm transition-colors ${optionClass}`}
                          >
                            <span className="font-mono mr-2 opacity-70">
                              {String.fromCharCode(65 + optIdx)}.
                            </span>
                            {opt}
                          </button>
                        );
                      })}
                    </div>
                  )}

                  {submittedResult && (
                    <div className="rounded-lg bg-white/70 dark:bg-[#090E0C] border border-emerald-950/10 dark:border-[#D4AF37]/20 p-3.5 text-xs text-slate-600 dark:text-emerald-100/80 leading-relaxed space-y-1">
                      <p>
                        <strong className="text-[#1B4332] dark:text-[#52B788]">Explanation:</strong>{' '}
                        {q.explanation}
                      </p>
                      {!isCorrectAnswer && (
                        <p className="text-slate-500 dark:text-emerald-100/60">
                          Your answer:{' '}
                          <span className="text-rose-500 font-medium">
                            {isShort
                              ? chosen || 'No answer entered'
                              : chosen !== undefined
                              ? q.options[chosen]
                              : 'No answer selected'}
                          </span>{' '}
                          · Correct:{' '}
                          <span className="text-emerald-500 font-medium">
                            {isShort ? (q.acceptableAnswers || [])[0] : q.options[q.correctIndex]}
                          </span>
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {submittedResult && reviewFilter === 'incorrect' && filteredReviewQuestions.length === 0 && (
              <p className="text-sm text-emerald-600 dark:text-emerald-400 font-medium py-4">
                Zero incorrect theory questions — perfect score!
              </p>
            )}

            {/* Practical Coding Challenge Section */}
            {!submittedResult &&
              activeExam.codingChallenge &&
              (viewMode === 'all' || isCodingStep) && (
                <div className="rounded-xl border border-[#D4AF37]/30 p-5 space-y-4 bg-emerald-950/[0.02] dark:bg-[#0E1412]">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <p className="text-[11px] font-mono text-[#B8922A] dark:text-[#E9C46A]">
                        Practical Coding Challenge · 30% of Final Score
                      </p>
                      <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                        {activeExam.codingChallenge.title}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCodingCode(activeExam.codingChallenge.starterCode)}
                      className="text-xs font-medium text-slate-500 hover:text-slate-900 dark:text-emerald-100/65 dark:hover:text-white flex items-center gap-1"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Starter Code</span>
                    </button>
                  </div>

                  <p className="text-xs sm:text-sm text-slate-700 dark:text-emerald-100/80 leading-relaxed">
                    {activeExam.codingChallenge.prompt}
                  </p>

                  <div className="rounded-lg bg-emerald-950/5 dark:bg-[#090E0C] border border-emerald-950/10 dark:border-[#D4AF37]/25 px-3.5 py-2.5 text-xs text-slate-600 dark:text-emerald-100/75">
                    <span className="font-semibold text-[#1B4332] dark:text-[#52B788]">
                      Expected Output:
                    </span>{' '}
                    <code className="font-mono whitespace-pre-wrap">
                      {activeExam.codingChallenge.expectedOutputHint}
                    </code>
                  </div>

                  <textarea
                    value={codingCode}
                    onChange={(e) => setCodingCode(e.target.value)}
                    spellCheck={false}
                    rows={11}
                    className="w-full rounded-xl bg-[#090E0C] text-emerald-100 font-mono text-xs sm:text-sm p-4 border border-emerald-900/50 focus:outline-none focus:border-[#D4AF37] resize-y leading-relaxed"
                  />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      disabled={runningCode}
                      onClick={handleRunChallengeCode}
                      className="px-4 py-2 rounded-xl bg-emerald-900/80 hover:bg-[#2D6A4F] disabled:opacity-60 text-white text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      {runningCode ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Play className="w-3.5 h-3.5" />
                      )}
                      <span>{runningCode ? 'Running...' : 'Run & Test Output'}</span>
                    </button>

                    {codeRunOutput && (
                      <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-emerald-100/65">
                        Exit {codeRunOutput.exitCode}
                        {codeRunOutput.durationMs ? ` · ${codeRunOutput.durationMs}ms` : ''}
                      </span>
                    )}
                  </div>

                  {codeRunOutput && (
                    <div className="rounded-xl bg-[#090E0C] border border-emerald-900/40 p-3.5 font-mono text-xs space-y-1.5">
                      {codeRunOutput.stdout && (
                        <pre className="text-emerald-300 whitespace-pre-wrap">
                          {codeRunOutput.stdout}
                        </pre>
                      )}
                      {codeRunOutput.stderr && (
                        <pre className="text-rose-300 whitespace-pre-wrap">
                          {codeRunOutput.stderr}
                        </pre>
                      )}
                      {!codeRunOutput.stdout && !codeRunOutput.stderr && (
                        <span className="text-slate-400">Program exited with no output.</span>
                      )}
                    </div>
                  )}
                </div>
              )}
          </div>

          {!submittedResult && (
            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-emerald-950/10 dark:border-[#D4AF37]/25">
              {viewMode === 'focus' ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={currentStep === 0}
                    onClick={() => setCurrentStep((s) => Math.max(0, s - 1))}
                    className="px-3.5 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 text-xs font-semibold text-slate-700 dark:text-emerald-100/80 disabled:opacity-40 flex items-center gap-1"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    <span>Previous</span>
                  </button>
                  <button
                    type="button"
                    disabled={currentStep >= totalSteps - 1}
                    onClick={() => setCurrentStep((s) => Math.min(totalSteps - 1, s + 1))}
                    className="px-3.5 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 text-xs font-semibold text-slate-700 dark:text-emerald-100/80 disabled:opacity-40 flex items-center gap-1"
                  >
                    <span>Next</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <span className="text-xs text-slate-500 dark:text-emerald-100/65 tabular-nums">
                  Answered {answeredCount} of {activeExam.questions.length}
                </span>
              )}

              <button
                type="button"
                disabled={submitting}
                onClick={() => handleSubmitExam(false)}
                className="px-6 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] disabled:opacity-60 text-white text-sm font-semibold flex items-center gap-2 transition-colors ml-auto"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{submitting ? 'Grading Exam...' : 'Submit Exam & Grade'}</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
