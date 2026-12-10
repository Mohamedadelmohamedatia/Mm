import React, { useState } from 'react';
import {
  Briefcase,
  Sparkles,
  Send,
  CheckCircle2,
  Loader2,
  RotateCcw,
  Award,
  MessageSquare,
} from 'lucide-react';
import { runAiInterviewTurn } from '../services/aiService.js';

const INTERVIEW_TRACKS = [
  { id: 'cpp', label: 'C++ Systems Engineer', bookId: 'cpp' },
  { id: 'python', label: 'Python Backend Developer', bookId: 'python' },
  { id: 'c', label: 'C Embedded & Low-Level Engineer', bookId: 'c' },
  { id: 'cybersecurity', label: 'Defensive Cybersecurity Analyst', bookId: 'cybersecurity' },
];

export default function InterviewSimulatorView({
  student,
  onCompleteInterview,
}) {
  const [selectedTrackId, setSelectedTrackId] = useState('cpp');
  const [difficulty, setDifficulty] = useState('Beginner');
  const [roundType, setRoundType] = useState('Conceptual & Problem Solving');

  const [sessionActive, setSessionActive] = useState(false);
  const [sessionFinished, setSessionFinished] = useState(false);
  const [turnNumber, setTurnNumber] = useState(1);
  const [interviewerIntro, setInterviewerIntro] = useState('');
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [studentAnswer, setStudentAnswer] = useState('');
  const [turnsHistory, setTurnsHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const trackObj = INTERVIEW_TRACKS.find((t) => t.id === selectedTrackId) || INTERVIEW_TRACKS[0];

  const handleStartInterview = async () => {
    setLoading(true);
    setError('');
    setSessionFinished(false);
    setTurnsHistory([]);
    setStudentAnswer('');
    setTurnNumber(1);
    try {
      const res = await runAiInterviewTurn({
        action: 'start',
        track: trackObj.label,
        difficulty,
        roundType,
      });
      setInterviewerIntro(res.interviewerIntro || '');
      setCurrentQuestion({
        question: res.question,
        topicTag: res.topicTag,
        listeningFor: res.listeningFor,
      });
      setSessionActive(true);
    } catch (err) {
      setError(err.message || 'Could not start technical interview.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async (e) => {
    e.preventDefault();
    if (!studentAnswer.trim() || !currentQuestion) return;
    setLoading(true);
    setError('');
    try {
      const res = await runAiInterviewTurn({
        action: 'evaluate',
        track: trackObj.label,
        difficulty,
        roundType,
        question: currentQuestion.question,
        studentAnswer: studentAnswer.trim(),
        turnNumber,
      });

      const recordedTurn = {
        turn: turnNumber,
        question: currentQuestion.question,
        topicTag: currentQuestion.topicTag,
        studentAnswer: studentAnswer.trim(),
        scoreOutOf10: res.scoreOutOf10 ?? 0,
        verdict: res.verdict || 'Evaluated',
        strengths: res.strengths || [],
        gaps: res.gaps || [],
        idealAnswerOutline: res.idealAnswerOutline || '',
      };

      const nextHistory = [...turnsHistory, recordedTurn];
      setTurnsHistory(nextHistory);
      setStudentAnswer('');

      if (turnNumber >= 4) {
        setSessionFinished(true);
        const avg = Math.round(
          (nextHistory.reduce((s, t) => s + (t.scoreOutOf10 || 0), 0) / nextHistory.length) * 10
        ) / 10;
        if (onCompleteInterview) {
          onCompleteInterview({
            bookId: trackObj.bookId,
            track: trackObj.label,
            difficulty,
            averageScore: avg,
            turnCount: nextHistory.length,
          });
        }
      } else {
        setTurnNumber((n) => n + 1);
        setCurrentQuestion({
          question: res.nextQuestion,
          topicTag: res.nextTopicTag || 'Follow-Up',
          listeningFor: '',
        });
      }
    } catch (err) {
      setError(err.message || 'Could not evaluate answer.');
    } finally {
      setLoading(false);
    }
  };

  const handleFinishEarly = () => {
    setSessionFinished(true);
    if (turnsHistory.length > 0 && onCompleteInterview) {
      const avg = Math.round(
        (turnsHistory.reduce((s, t) => s + (t.scoreOutOf10 || 0), 0) / turnsHistory.length) * 10
      ) / 10;
      onCompleteInterview({
        bookId: trackObj.bookId,
        track: trackObj.label,
        difficulty,
        averageScore: avg,
        turnCount: turnsHistory.length,
      });
    }
  };

  const avgScore =
    turnsHistory.length > 0
      ? (turnsHistory.reduce((s, t) => s + (t.scoreOutOf10 || 0), 0) / turnsHistory.length).toFixed(1)
      : '0.0';

  return (
    <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
            Interactive Career Readiness · Real Gemini Rubric Evaluation
          </p>
          <h1 className="font-display text-3xl font-semibold text-slate-900 dark:text-white">
            AI Technical Interview Simulator
          </h1>
          <p className="text-sm text-slate-600 dark:text-emerald-100/70 mt-1">
            Practice realistic 4-question interviews for C++, Python, C, and Cybersecurity with 0–10 scoring, gap analysis, and model answer outlines.
          </p>
        </div>

        {sessionActive && (
          <button
            type="button"
            onClick={() => {
              setSessionActive(false);
              setSessionFinished(false);
              setTurnsHistory([]);
            }}
            className="px-4 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 text-xs font-semibold text-slate-700 dark:text-emerald-100 flex items-center gap-1.5 self-start"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Change Track / Reset</span>
          </button>
        )}
      </div>

      {!sessionActive && (
        <div className="rounded-2xl border border-[#D4AF37]/35 bg-white dark:bg-[#121916] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
              Configure Your Mock Interview
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-emerald-100/75 leading-relaxed">
              Hi {student?.displayName || 'Student'}, choose your target engineering role, seniority level, and interview round. Your interviewer adapts follow-up questions based on each answer you write.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-emerald-100/80 mb-1">
                  Target Role
                </label>
                <select
                  value={selectedTrackId}
                  onChange={(e) => setSelectedTrackId(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs text-slate-900 dark:text-white"
                >
                  {INTERVIEW_TRACKS.map((t) => (
                    <option key={t.id} value={t.id}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-emerald-100/80 mb-1">
                  Difficulty Level
                </label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs text-slate-900 dark:text-white"
                >
                  <option value="Beginner">Beginner / Intern</option>
                  <option value="Junior">Junior Engineer</option>
                  <option value="Mid-Level">Mid-Level Engineer</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-emerald-100/80 mb-1">
                  Round Type
                </label>
                <select
                  value={roundType}
                  onChange={(e) => setRoundType(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs text-slate-900 dark:text-white"
                >
                  <option value="Conceptual & Problem Solving">Conceptual &amp; Problem Solving</option>
                  <option value="Debugging & Code Analysis">Debugging &amp; Code Analysis</option>
                  <option value="Architecture & Defensive Security">Architecture &amp; Defensive Security</option>
                </select>
              </div>
            </div>

            {error && <p className="text-xs text-rose-500">{error}</p>}

            <button
              type="button"
              disabled={loading}
              onClick={handleStartInterview}
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8922A] text-[#080D18] text-xs sm:text-sm font-bold flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Briefcase className="w-4 h-4" />}
              <span>{loading ? 'Preparing Interview Room...' : 'Begin Simulated Interview'}</span>
            </button>
          </div>

          <div className="lg:col-span-5 rounded-2xl border border-[#D4AF37]/30 bg-gradient-to-br from-[#122019] to-[#0B1218] p-6 text-white space-y-3">
            <p className="text-xs font-mono text-[#E9C46A] flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              <span>How Grading Works</span>
            </p>
            <ul className="space-y-2 text-xs text-emerald-100/80 list-disc pl-4 leading-relaxed">
              <li>4 progressive technical questions tailored to your chosen role.</li>
              <li>Instant 0–10 score, hire signal verdict, strengths, and blind spots.</li>
              <li>Model answer outline after each turn so you learn how senior engineers frame trade-offs.</li>
              <li>Completing an interview awards +100 XP toward your Skill Passport.</li>
            </ul>
          </div>
        </div>
      )}

      {sessionActive && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Active Question & Answer Panel */}
          <div className="lg:col-span-7 space-y-5">
            {sessionFinished ? (
              <div className="rounded-2xl border border-[#D4AF37]/40 bg-gradient-to-br from-[#122019] to-[#0B1218] p-6 sm:p-8 text-white space-y-4">
                <div className="flex items-center gap-2 text-xs font-mono text-[#E9C46A]">
                  <Award className="w-4 h-4" />
                  <span>Interview Completed · +100 XP Earned</span>
                </div>
                <h2 className="font-display text-2xl font-semibold">
                  Average Score: {avgScore} / 10
                </h2>
                <p className="text-sm text-emerald-100/80">
                  Review your turn-by-turn feedback and model answer outlines on the right to sharpen weak areas before your next round.
                </p>
                <button
                  type="button"
                  onClick={handleStartInterview}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#E6C56B] to-[#C29635] text-[#080D18] text-xs font-bold flex items-center gap-2"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Run Another Mock Interview</span>
                </button>
              </div>
            ) : (
              <form
                onSubmit={handleSubmitAnswer}
                className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-white dark:bg-[#121916] p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-950/10 dark:border-[#D4AF37]/20 pb-3">
                  <span className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                    Question {turnNumber} of 4 · {currentQuestion?.topicTag || trackObj.label}
                  </span>
                  {turnsHistory.length > 0 && (
                    <button
                      type="button"
                      onClick={handleFinishEarly}
                      className="text-xs font-semibold text-slate-500 hover:text-[#E9C46A]"
                    >
                      Finish &amp; Save Early
                    </button>
                  )}
                </div>

                {turnNumber === 1 && interviewerIntro && (
                  <p className="text-xs italic text-slate-500 dark:text-emerald-100/70">
                    {interviewerIntro}
                  </p>
                )}

                <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white leading-snug">
                  {currentQuestion?.question}
                </h2>

                {currentQuestion?.listeningFor && (
                  <p className="text-[11px] text-slate-500 dark:text-emerald-100/60 bg-emerald-950/[0.03] dark:bg-[#0D1311] px-3 py-2 rounded-lg border border-emerald-950/10 dark:border-[#D4AF37]/20">
                    <strong>Hint — Interviewer looks for:</strong> {currentQuestion.listeningFor}
                  </p>
                )}

                <textarea
                  rows={7}
                  required
                  value={studentAnswer}
                  onChange={(e) => setStudentAnswer(e.target.value)}
                  placeholder="Write your explanation, complexity analysis, edge cases, or defensive trade-offs clearly..."
                  className="w-full p-4 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0B100E] text-xs sm:text-sm text-slate-900 dark:text-white leading-relaxed"
                />

                {error && <p className="text-xs text-rose-500">{error}</p>}

                <div className="flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">
                    Aim for clear structure: concept → example → edge cases.
                  </span>
                  <button
                    type="submit"
                    disabled={loading || !studentAnswer.trim()}
                    className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-2"
                  >
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                    <span>{loading ? 'Evaluating Answer...' : 'Submit Answer'}</span>
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Turn-by-Turn Feedback Feed */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-5 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-[#D4AF37]" />
                <span>Interviewer Feedback Log ({turnsHistory.length}/4)</span>
              </span>
              <span className="font-mono text-xs font-bold tabular-nums text-[#2D6A4F] dark:text-[#E9C46A]">
                Avg: {avgScore}/10
              </span>
            </div>

            {turnsHistory.length === 0 ? (
              <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 text-xs text-slate-500 dark:text-emerald-100/65 text-center">
                Submit your first answer on the left to receive rubric scoring, gaps, and an ideal model answer outline.
              </div>
            ) : (
              [...turnsHistory].reverse().map((item) => (
                <div
                  key={item.turn}
                  className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-5 space-y-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                      Turn {item.turn} · {item.verdict}
                    </span>
                    <span className="font-mono font-bold tabular-nums px-2 py-0.5 rounded bg-[#D4AF37]/15 text-[#B8922A] dark:text-[#F5DFA0]">
                      {item.scoreOutOf10}/10
                    </span>
                  </div>
                  <p className="font-semibold text-slate-900 dark:text-white">{item.question}</p>

                  {item.strengths?.length > 0 && (
                    <div className="space-y-1 text-emerald-700 dark:text-emerald-300">
                      <p className="font-semibold flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Strengths:</span>
                      </p>
                      <ul className="list-disc pl-4 space-y-0.5">
                        {item.strengths.map((s, i) => <li key={i}>{s}</li>)}
                      </ul>
                    </div>
                  )}

                  {item.gaps?.length > 0 && (
                    <div className="space-y-1 text-amber-600 dark:text-amber-300">
                      <p className="font-semibold">Gaps to Improve:</p>
                      <ul className="list-disc pl-4 space-y-0.5">
                        {item.gaps.map((g, i) => <li key={i}>{g}</li>)}
                      </ul>
                    </div>
                  )}

                  <div className="p-3 rounded-xl bg-emerald-950/[0.03] dark:bg-[#0D1311] border border-emerald-950/10 dark:border-[#D4AF37]/20 text-slate-700 dark:text-emerald-100/80">
                    <strong className="text-slate-900 dark:text-[#E9C46A]">Model Answer Outline:</strong>{' '}
                    {item.idealAnswerOutline}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
