import React, { useState, useEffect } from 'react';
import {
  Play,
  Sparkles,
  Terminal,
  RotateCcw,
  Download,
  Save,
  CheckCircle2,
  XCircle,
  Wand2,
  Lightbulb,
  Bug,
  Code2,
  ShieldAlert,
  Loader2,
  Check,
} from 'lucide-react';
import {
  runCodeInSandbox,
  runCodeTests,
  askAiTutor,
  reviewCodeWithAi,
} from '../services/aiService.js';
import { CODELAB_EXERCISES } from '../data/cyberLabsAndChallenges.js';
import MarkdownMessage from './MarkdownMessage.jsx';

const TEMPLATES = {
  cpp: {
    label: 'C++17 (g++)',
    ext: 'cpp',
    code: `#include <iostream>\n#include <vector>\n#include <numeric>\n\nint main() {\n    std::vector<int> scores{88, 94, 79, 96};\n    double avg = std::accumulate(scores.begin(), scores.end(), 0.0) / scores.size();\n    std::cout << "THE FUTURE C++ Lab — Average: " << avg << "%\\n";\n    return 0;\n}`,
  },
  python: {
    label: 'Python 3',
    ext: 'py',
    code: `def mastery_report(topics):\n    return {t: len(t) * 10 for t in topics}\n\nreport = mastery_report(["Algorithms", "Generators", "Security"])\nfor topic, xp in report.items():\n    print(f"{topic}: +{xp} XP")`,
  },
  c: {
    label: 'C11 (gcc)',
    ext: 'c',
    code: `#include <stdio.h>\n#include <stdint.h>\n\nint main(void) {\n    uint32_t mask = (1u << 0) | (1u << 2);\n    printf("Bitmask flags value: %u\\n", mask);\n    return 0;\n}`,
  },
  security: {
    label: 'Defensive Security (Python)',
    ext: 'py',
    code: `import hashlib\nimport hmac\n\nkey = b"future-defensive-key"\nmsg = b"user=student&role=learner"\nsig = hmac.new(key, msg, hashlib.sha256).hexdigest()\nprint("HMAC-SHA256:", sig[:32] + "...")\nprint("Constant-time check:", hmac.compare_digest(sig, sig))`,
  },
};

const SNIPPETS_KEY = 'the_future_saved_snippets_v1';

export default function CodeLabView({ student, initialDraft = null }) {
  const [language, setLanguage] = useState(initialDraft?.language || 'cpp');
  const [code, setCode] = useState(initialDraft?.code || TEMPLATES.cpp.code);
  const [draftTitle, setDraftTitle] = useState(initialDraft?.title || '');
  const [stdin, setStdin] = useState('');
  const [output, setOutput] = useState(null);
  const [running, setRunning] = useState(false);

  const [selectedExerciseId, setSelectedExerciseId] = useState('');
  const [testResults, setTestResults] = useState(null);
  const [testing, setTesting] = useState(false);

  const [aiReview, setAiReview] = useState('');
  const [structuredReview, setStructuredReview] = useState(null);
  const [reviewError, setReviewError] = useState('');
  const [reviewing, setReviewing] = useState(false);

  const [savedSnippets, setSavedSnippets] = useState(() => {
    try {
      const raw = localStorage.getItem(SNIPPETS_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [saveBanner, setSaveBanner] = useState('');

  useEffect(() => {
    if (initialDraft?.ts) {
      setLanguage(initialDraft.language || 'cpp');
      setCode(initialDraft.code || TEMPLATES[initialDraft.language || 'cpp'].code);
      setDraftTitle(initialDraft.title || '');
      setSelectedExerciseId('');
      setTestResults(null);
      setOutput(null);
      setAiReview('');
      setStructuredReview(null);
      setReviewError('');
    }
  }, [initialDraft?.ts]);

  const exercises = CODELAB_EXERCISES[language] || [];
  const activeExercise = exercises.find((e) => e.id === selectedExerciseId) || null;
  const lineCount = Math.max(12, code.split('\n').length);

  const handleSwitchLanguage = (lang) => {
    setLanguage(lang);
    setCode(TEMPLATES[lang].code);
    setDraftTitle('');
    setSelectedExerciseId('');
    setTestResults(null);
    setOutput(null);
    setAiReview('');
    setStructuredReview(null);
  };

  const handleSelectExercise = (exId) => {
    setSelectedExerciseId(exId);
    setTestResults(null);
    setOutput(null);
    if (!exId) {
      setCode(TEMPLATES[language].code);
      setDraftTitle('');
      return;
    }
    const found = exercises.find((e) => e.id === exId);
    if (found) {
      setCode(found.starterCode);
      setDraftTitle(found.title);
      setStdin(found.tests?.[0]?.stdin || '');
    }
  };

  const handleRun = async () => {
    setRunning(true);
    setOutput(null);
    try {
      const res = await runCodeInSandbox({ language, code, stdin });
      setOutput(res);
    } catch (err) {
      setOutput({ stderr: err.message, exitCode: 1 });
    } finally {
      setRunning(false);
    }
  };

  const handleRunTests = async () => {
    if (!activeExercise?.tests?.length) return;
    setTesting(true);
    setTestResults(null);
    try {
      const res = await runCodeTests({
        language,
        code,
        tests: activeExercise.tests,
      });
      setTestResults(res);
    } catch (err) {
      setTestResults({ error: err.message });
    } finally {
      setTesting(false);
    }
  };

  const handleDeepCodeReview = async () => {
    setReviewing(true);
    setAiReview('');
    setStructuredReview(null);
    setReviewError('');
    try {
      const res = await reviewCodeWithAi({
        language: TEMPLATES[language].label,
        code,
        goal: activeExercise?.prompt || draftTitle || '',
      });
      setStructuredReview(res);
    } catch (err) {
      setReviewError(err.message || 'AI Code Review unavailable.');
    } finally {
      setReviewing(false);
    }
  };

  const handleAiCoach = async (coachMode) => {
    setReviewing(true);
    setAiReview('');
    setStructuredReview(null);
    setReviewError('');
    const promptByMode = {
      explain_line_by_line: `Explain this ${TEMPLATES[language].label} code line by line for a student learning ${language.toUpperCase()}:\n\n\`\`\`${language}\n${code}\n\`\`\``,
      debug: `Identify any logical bugs, compilation risks, edge cases, or security flaws in this ${TEMPLATES[language].label} code and show the fixed version:\n\n\`\`\`${language}\n${code}\n\`\`\`\n${output?.stderr ? `\nObserved error:\n${output.stderr}` : ''}`,
      step_by_step_hint: `Do NOT give away the full final solution. Give numbered progressive hints for this ${TEMPLATES[language].label} code${activeExercise ? ` solving "${activeExercise.title}"` : ''}:\n\n\`\`\`${language}\n${code}\n\`\`\``,
    };

    try {
      const res = await askAiTutor({
        mode: coachMode === 'explain_line_by_line' ? 'explain_line_by_line' : coachMode === 'step_by_step_hint' ? 'step_by_step_hint' : 'chat',
        bookTitle: TEMPLATES[language].label,
        lessonTitle: activeExercise?.title || draftTitle || 'Interactive Code Lab',
        message: promptByMode[coachMode] || promptByMode.debug,
        studentName: student?.displayName || 'Student',
      });
      setAiReview(res.reply);
    } catch (err) {
      setAiReview(`AI Coach unavailable: ${err.message}`);
    } finally {
      setReviewing(false);
    }
  };

  const handleFormatCode = () => {
    // Clean trailing whitespace and normalize line endings
    const formatted = code
      .replace(/\r\n/g, '\n')
      .split('\n')
      .map((line) => line.replace(/[ \t]+$/g, ''))
      .join('\n')
      .trimEnd() + '\n';
    setCode(formatted);
  };

  const handleSaveSnippet = () => {
    const entry = {
      id: `snip-${Date.now()}`,
      title: draftTitle || activeExercise?.title || `${TEMPLATES[language].label} Snippet`,
      language,
      code,
      savedAt: new Date().toISOString(),
    };
    const next = [entry, ...savedSnippets].slice(0, 15);
    setSavedSnippets(next);
    try {
      localStorage.setItem(SNIPPETS_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
    setSaveBanner('Snippet saved locally!');
    setTimeout(() => setSaveBanner(''), 2200);
  };

  const handleDownloadCode = () => {
    const ext = TEMPLATES[language]?.ext || 'txt';
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `the-future-lab.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
            Multi-Language Compiler, Automated Test Runner &amp; AI Coach
          </p>
          <h1 className="font-display text-3xl font-semibold text-slate-900 dark:text-white">
            Interactive Code Lab
          </h1>
          <p className="text-sm text-slate-600 dark:text-emerald-100/70 mt-1">
            Write, format, execute, test, and debug C++17, C11, Python 3, and defensive security scripts live.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-emerald-950/5 dark:bg-[#131A17] border border-emerald-950/10 dark:border-[#D4AF37]/25">
          {Object.entries(TEMPLATES).map(([key, info]) => (
            <button
              key={key}
              type="button"
              onClick={() => handleSwitchLanguage(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                language === key
                  ? 'bg-[#1B4332] text-white'
                  : 'text-slate-600 dark:text-emerald-100/70 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {info.label}
            </button>
          ))}
        </div>
      </div>

      {/* Practice Exercise Selector & Saved Snippets Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] px-4 py-3">
        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-semibold text-slate-700 dark:text-emerald-100">
            Practice Problem:
          </label>
          <select
            value={selectedExerciseId}
            onChange={(e) => handleSelectExercise(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs text-slate-900 dark:text-white"
          >
            <option value="">Free Playground ({TEMPLATES[language].label})</option>
            {exercises.map((ex) => (
              <option key={ex.id} value={ex.id}>
                [{ex.difficulty}] {ex.title}
              </option>
            ))}
          </select>

          {savedSnippets.length > 0 && (
            <select
              defaultValue=""
              onChange={(e) => {
                const s = savedSnippets.find((item) => item.id === e.target.value);
                if (s) {
                  setLanguage(s.language);
                  setCode(s.code);
                  setDraftTitle(s.title);
                }
              }}
              className="px-3 py-1.5 rounded-lg border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs text-slate-900 dark:text-white"
            >
              <option value="" disabled>
                Load Saved Snippet ({savedSnippets.length})
              </option>
              {savedSnippets.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title} ({s.language.toUpperCase()})
                </option>
              ))}
            </select>
          )}
        </div>

        {saveBanner && (
          <span className="text-xs font-mono text-emerald-500">{saveBanner}</span>
        )}
      </div>

      {activeExercise && (
        <div className="rounded-2xl border border-[#D4AF37]/35 bg-emerald-950/[0.03] dark:bg-[#0E182B] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
              Automated Exercise · {activeExercise.difficulty}
            </p>
            <p className="text-sm font-semibold text-slate-900 dark:text-white">{activeExercise.title}</p>
            <p className="text-xs text-slate-600 dark:text-emerald-100/75">{activeExercise.prompt}</p>
          </div>
          <button
            type="button"
            disabled={testing}
            onClick={handleRunTests}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8922A] text-[#080D18] text-xs font-bold whitespace-nowrap shrink-0 flex items-center gap-1.5"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{testing ? 'Testing...' : `Run ${activeExercise.tests.length} Test Cases`}</span>
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Line-Numbered Editor Pane */}
        <div className="lg:col-span-7 rounded-2xl border border-emerald-950/20 dark:border-[#D4AF37]/30 bg-[#0B100E] overflow-hidden flex flex-col">
          <div className="px-4 py-2.5 border-b border-emerald-900/40 flex flex-wrap items-center justify-between gap-2 text-xs text-emerald-100/75 font-mono">
            <span>
              {draftTitle ? `${draftTitle} · ` : ''}
              {TEMPLATES[language].label}
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" onClick={handleFormatCode} className="flex items-center gap-1 hover:text-white">
                <Wand2 className="w-3.5 h-3.5 text-[#E9C46A]" />
                <span>Format</span>
              </button>
              <button type="button" onClick={handleSaveSnippet} className="flex items-center gap-1 hover:text-white">
                <Save className="w-3.5 h-3.5 text-[#52B788]" />
                <span>Save</span>
              </button>
              <button type="button" onClick={handleDownloadCode} className="flex items-center gap-1 hover:text-white">
                <Download className="w-3.5 h-3.5" />
                <span>Download</span>
              </button>
              <button
                type="button"
                onClick={() => setCode(activeExercise ? activeExercise.starterCode : TEMPLATES[language].code)}
                className="flex items-center gap-1 hover:text-white"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <div className="flex flex-1 overflow-x-auto bg-[#0B100E]">
            <div
              aria-hidden="true"
              className="select-none py-4 px-3 text-right font-mono text-xs text-emerald-100/30 bg-[#080C0A] border-r border-emerald-900/30 leading-6"
            >
              {Array.from({ length: lineCount }, (_, idx) => (
                <div key={idx}>{idx + 1}</div>
              ))}
            </div>
            <textarea
              value={code}
              onChange={(e) => setCode(e.target.value)}
              rows={Math.max(15, lineCount)}
              spellCheck={false}
              className="w-full p-4 bg-transparent font-mono text-xs sm:text-sm text-emerald-50 focus:outline-none leading-6 flex-1 resize-y"
            />
          </div>

          <div className="p-4 border-t border-emerald-900/40 space-y-3 bg-[#0E1512]">
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-emerald-100/60 shrink-0">stdin:</span>
              <input
                type="text"
                value={stdin}
                onChange={(e) => setStdin(e.target.value)}
                placeholder="Optional standard input (lines can use \\n)..."
                className="w-full px-3 py-1.5 rounded-lg bg-[#090D0B] border border-emerald-900/40 text-xs font-mono text-white focus:outline-none focus:ring-1 focus:ring-[#52B788]"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={reviewing}
                  onClick={handleDeepCodeReview}
                  className="px-3 py-1.5 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/50 text-[#F5DFA0] hover:bg-[#D4AF37] hover:text-[#080D18] text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 transition-colors"
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  <span>AI Code Review</span>
                </button>
                <button
                  type="button"
                  disabled={reviewing}
                  onClick={() => handleAiCoach('explain_line_by_line')}
                  className="px-3 py-1.5 rounded-xl border border-[#D4AF37]/35 text-[#E9C46A] hover:bg-[#D4AF37]/10 text-xs font-medium flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Code2 className="w-3.5 h-3.5" />
                  <span>Explain Line-by-Line</span>
                </button>
                <button
                  type="button"
                  disabled={reviewing}
                  onClick={() => handleAiCoach('debug')}
                  className="px-3 py-1.5 rounded-xl border border-[#D4AF37]/35 text-[#E9C46A] hover:bg-[#D4AF37]/10 text-xs font-medium flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Bug className="w-3.5 h-3.5" />
                  <span>AI Debug</span>
                </button>
                <button
                  type="button"
                  disabled={reviewing}
                  onClick={() => handleAiCoach('step_by_step_hint')}
                  className="px-3 py-1.5 rounded-xl border border-[#D4AF37]/35 text-[#E9C46A] hover:bg-[#D4AF37]/10 text-xs font-medium flex items-center gap-1.5 disabled:opacity-50"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  <span>Step Hints</span>
                </button>
              </div>

              <button
                type="button"
                disabled={running}
                onClick={handleRun}
                className="px-5 py-2 rounded-xl bg-[#2D6A4F] hover:bg-[#388261] text-white text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50 ml-auto"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{running ? 'Running...' : 'Run Code'}</span>
              </button>
            </div>
          </div>
        </div>

        {/* Output, Automated Test Cases & AI Coach Pane */}
        <div className="lg:col-span-5 space-y-5">
          {testResults && (
            <div className="rounded-2xl border border-[#D4AF37]/35 bg-white dark:bg-[#121916] p-5 space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="text-slate-900 dark:text-white">Automated Test Suite</span>
                {!testResults.error && (
                  <span
                    className={`font-mono tabular-nums ${
                      testResults.allPassed || (testResults.totalCount > 0 && testResults.passedCount === testResults.totalCount)
                        ? 'text-emerald-500'
                        : 'text-amber-500'
                    }`}
                  >
                    {testResults.passedCount}/{testResults.totalCount} Passed
                  </span>
                )}
              </div>

              {testResults.error ? (
                <p className="text-xs text-rose-500">{testResults.error}</p>
              ) : (
                <div className="space-y-2">
                  {testResults.results?.map((r, i) => (
                    <div
                      key={i}
                      className={`p-3 rounded-xl border text-xs space-y-1 ${
                        r.passed
                          ? 'border-emerald-500/30 bg-emerald-500/10'
                          : 'border-rose-500/30 bg-rose-500/10'
                      }`}
                    >
                      <div className="flex items-center justify-between font-semibold">
                        <span className="flex items-center gap-1.5">
                          {r.passed ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 text-rose-500" />
                          )}
                          {r.name}
                        </span>
                        <span className="font-mono">{r.passed ? 'PASS' : 'FAIL'}</span>
                      </div>
                      {!r.passed && (
                        <div className="font-mono text-[11px] opacity-85">
                          Expected: &ldquo;{r.expectedStdout ?? r.expected}&rdquo; | Got: &ldquo;{r.actualStdout ?? r.actual ?? r.stderr}&rdquo;
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-[#0A0F0D] p-5 space-y-3 min-h-[200px]">
            <div className="flex items-center justify-between text-xs font-mono text-emerald-100/70 pb-2 border-b border-emerald-900/40">
              <span className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-[#52B788]" />
                <span>Execution Output</span>
              </span>
              {output && (
                <span className="tabular-nums">
                  Exit {output.exitCode} · {output.durationMs || 0}ms
                </span>
              )}
            </div>

            {!output ? (
              <p className="text-xs font-mono text-emerald-100/45 pt-3">
                Click &ldquo;Run Code&rdquo; to compile and execute inside the server sandbox.
              </p>
            ) : (
              <div className="space-y-2 font-mono text-xs">
                {output.stdout && (
                  <pre className="text-emerald-300 whitespace-pre-wrap leading-relaxed">
                    {output.stdout}
                  </pre>
                )}
                {output.stderr && (
                  <pre className="text-rose-400 whitespace-pre-wrap leading-relaxed">
                    {output.stderr}
                  </pre>
                )}
                {!output.stdout && !output.stderr && (
                  <p className="text-slate-400">(Exited cleanly with no output)</p>
                )}
              </div>
            )}
          </div>

          <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-5 space-y-3 min-h-[220px]">
            <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#1B4332] dark:text-[#E9C46A] pb-2 border-b border-emerald-950/10 dark:border-[#D4AF37]/25">
              <span className="flex items-center gap-2">
                <Sparkles className="w-4 h-4" />
                <span>AI Code Reviewer &amp; Coach</span>
              </span>
              {structuredReview && (
                <span className="font-mono tabular-nums px-2 py-0.5 rounded-md bg-[#D4AF37]/15 text-[#B8922A] dark:text-[#F5DFA0]">
                  Score: {structuredReview.codeQualityScore}/100
                </span>
              )}
            </div>

            {reviewing ? (
              <p className="text-xs text-slate-500 dark:text-emerald-100/65 flex items-center gap-2">
                <Loader2 className="w-4 h-4 animate-spin text-[#D4AF37]" />
                <span>Inspecting bugs, edge cases, complexity, and security...</span>
              </p>
            ) : reviewError ? (
              <p className="text-xs text-rose-500">{reviewError}</p>
            ) : structuredReview ? (
              <div className="space-y-3.5 max-h-[420px] overflow-y-auto pr-1 text-xs">
                <p className="text-slate-700 dark:text-emerald-50 leading-relaxed font-medium">
                  {structuredReview.overallVerdict}
                </p>

                {structuredReview.strengths?.length > 0 && (
                  <div className="space-y-1">
                    <p className="font-semibold text-emerald-700 dark:text-emerald-400">Strengths</p>
                    <ul className="list-disc pl-4 space-y-0.5 text-slate-600 dark:text-emerald-100/80">
                      {structuredReview.strengths.map((s, idx) => (
                        <li key={idx}>{s}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {structuredReview.issues?.length > 0 && (
                  <div className="space-y-2">
                    <p className="font-semibold text-amber-600 dark:text-[#E9C46A]">Issues &amp; Improvements</p>
                    {structuredReview.issues.map((iss, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl border border-emerald-950/10 dark:border-[#D4AF37]/25 bg-emerald-950/[0.02] dark:bg-[#0D1311] space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-slate-900 dark:text-white">{iss.area}</span>
                          <span
                            className={`px-2 py-0.5 rounded font-mono text-[10px] ${
                              iss.severity === 'High'
                                ? 'bg-rose-500/20 text-rose-400'
                                : iss.severity === 'Medium'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-sky-500/20 text-sky-300'
                            }`}
                          >
                            {iss.severity}
                          </span>
                        </div>
                        <p className="text-slate-600 dark:text-emerald-100/75">{iss.problem}</p>
                        <p className="text-emerald-700 dark:text-[#52B788]">Fix: {iss.fix}</p>
                      </div>
                    ))}
                  </div>
                )}

                <p className="text-slate-600 dark:text-emerald-100/75 border-t border-emerald-950/10 dark:border-[#D4AF37]/20 pt-2">
                  <strong className="text-slate-800 dark:text-white">Complexity &amp; Safety:</strong>{' '}
                  {structuredReview.complexityAndSecurity}
                </p>

                {structuredReview.improvedCode && (
                  <button
                    type="button"
                    onClick={() => {
                      setCode(structuredReview.improvedCode);
                      setSaveBanner('Applied AI improved code to editor!');
                      setTimeout(() => setSaveBanner(''), 2500);
                    }}
                    className="w-full py-2 px-3 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white font-semibold flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5 text-[#E9C46A]" />
                    <span>Apply Improved Code to Editor</span>
                  </button>
                )}
              </div>
            ) : aiReview ? (
              <div className="max-h-[340px] overflow-y-auto text-slate-800 dark:text-emerald-50">
                <MarkdownMessage content={aiReview} />
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-emerald-100/60 leading-relaxed">
                Click &ldquo;AI Code Review&rdquo; for a full bug, security, complexity &amp; refactoring audit, or use &ldquo;Explain Line-by-Line&rdquo;, &ldquo;AI Debug&rdquo;, or &ldquo;Step Hints&rdquo;.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
