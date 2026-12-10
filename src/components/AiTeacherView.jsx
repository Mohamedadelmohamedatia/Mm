import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  Send,
  BookOpen,
  Compass,
  Lightbulb,
  Dumbbell,
  SearchCheck,
  AlertTriangle,
  Play,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Mic,
  Square,
  Volume2,
  FileText,
  Code2,
  ClipboardList,
  Loader2,
} from 'lucide-react';
import { BOOKS, PLATFORM_MEDIA, getBookById } from '../data/curriculum.js';
import {
  askAiTutor,
  diagnoseStudentWithAi,
  analyzeMistakeWithAi,
  generatePersonalizedExercise,
  runCodeInSandbox,
  gradeAssignmentWithAi,
  synthesizeSpeechWithAi,
  transcribeAudioWithAi,
} from '../services/aiService.js';
import MarkdownMessage from './MarkdownMessage.jsx';

export default function AiTeacherView({
  student,
  examResults = [],
  assignments = [],
  activeBookId = 'cpp',
  onSyncWeakTopics,
  onResolveWeakTopic,
  onSaveAssignment,
  onNavigate,
}) {
  const [activeTab, setActiveTab] = useState('tutor');
  const [bookId, setBookId] = useState(activeBookId);
  const book = getBookById(bookId);
  const allLessons = book.chapters.flatMap((ch) =>
    ch.lessons.map((l) => ({ ...l, chapterTitle: ch.title }))
  );
  const [lessonId, setLessonId] = useState(allLessons[0]?.id || '');
  const currentLesson = allLessons.find((l) => l.id === lessonId) || allLessons[0];

  // Tab 1: Tutor Chat & Voice Teacher state
  const [messages, setMessages] = useState([
    {
      id: 'welcome',
      role: 'assistant',
      text: `Hello **${student?.displayName || 'Scholar'}**. I am your Gemini AI Personal Teacher on **THE FUTURE**.\n\nSelect any volume or lesson on the left, speak using the **Voice Mic**, or listen to explanations aloud. You can also switch tabs above to:\n- **Explain Lessons, Summarize & Generate Quizzes**\n- **Analyze Mistakes & Weak Topics**\n- **Generate Personalized Exercises** compiled live`,
    },
  ]);
  const [input, setInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const endRef = useRef(null);

  // Voice recording & TTS playback state
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const [voiceError, setVoiceError] = useState('');
  const [speakingMsgId, setSpeakingMsgId] = useState(null);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const activeAudioRef = useRef(null);

  // Tab 2: Diagnosis & Mistake Analyzer state
  const [diagnosing, setDiagnosing] = useState(false);
  const [diagnosisResult, setDiagnosisResult] = useState(null);
  const [diagnosisError, setDiagnosisError] = useState('');

  const [mistakeCode, setMistakeCode] = useState('');
  const [mistakeErrorText, setMistakeErrorText] = useState('');
  const [mistakeContext, setMistakeContext] = useState('');
  const [analyzingMistake, setAnalyzingMistake] = useState(false);
  const [mistakeResult, setMistakeResult] = useState(null);
  const [mistakeApiError, setMistakeApiError] = useState('');

  // Tab 3: Personalized Exercise Lab state
  const [targetTopic, setTargetTopic] = useState(student?.weakTopics?.[0] || '');
  const [difficulty, setDifficulty] = useState('Intermediate');
  const [generatingExercise, setGeneratingExercise] = useState(false);
  const [exercise, setExercise] = useState(null);
  const [exerciseError, setExerciseError] = useState('');
  const [exerciseCode, setExerciseCode] = useState('');
  const [showHints, setShowHints] = useState(false);
  const [runningExercise, setRunningExercise] = useState(false);
  const [exerciseRunOutput, setExerciseRunOutput] = useState(null);
  const [gradingExercise, setGradingExercise] = useState(false);
  const [exerciseGrade, setExerciseGrade] = useState(null);

  useEffect(() => {
    setLessonId(allLessons[0]?.id || '');
  }, [bookId]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, chatLoading]);

  useEffect(() => {
    return () => {
      if (activeAudioRef.current) {
        activeAudioRef.current.pause();
      }
    };
  }, []);

  const sendTutorRequest = async (mode, customPrompt = '') => {
    const userLabel =
      customPrompt ||
      {
        explain_simply: `Explain "${currentLesson?.title}" simply`,
        more_examples: `Show practical examples for "${currentLesson?.title}"`,
        explain_line_by_line: `Explain the example code in "${currentLesson?.title}" line by line`,
        summarize_lesson: `Summarize "${currentLesson?.title}" in concise bullets`,
        revision_notes: `Create a revision cheat-sheet for "${currentLesson?.title}"`,
        generate_quiz: `Generate a 3-question practice quiz for "${currentLesson?.title}"`,
        recommend_next: `Recommend my next study milestone in ${book.title}`,
      }[mode] ||
      'Help me study';

    setMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: userLabel }]);
    setChatLoading(true);

    const recentExamSummary = examResults
      .slice(0, 4)
      .map((r) => `${r.examTitle}: ${r.percentage}%`)
      .join('; ');

    try {
      const res = await askAiTutor({
        mode,
        message: customPrompt || userLabel,
        history: messages.slice(-6),
        bookTitle: book.title,
        chapterTitle: currentLesson?.chapterTitle || '',
        lessonTitle: currentLesson?.title || '',
        lessonContent: currentLesson
          ? `${currentLesson.body}\n\nExample:\n${currentLesson.codeExample}`
          : '',
        weakTopics: student?.weakTopics || [],
        completedLessons: student?.completedLessons || [],
        examSummary: recentExamSummary,
        studentName: student?.displayName || 'Student',
      });
      setMessages((prev) => [
        ...prev,
        { id: `a-${Date.now()}`, role: 'assistant', text: res.reply },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          text: `**Notice:** ${err.message}`,
        },
      ]);
    } finally {
      setChatLoading(false);
    }
  };

  const handleChatSubmit = (e) => {
    e.preventDefault();
    if (!input.trim() || chatLoading) return;
    const text = input.trim();
    setInput('');
    sendTutorRequest('chat', text);
  };

  // Real Microphone Voice Input -> /api/ai/transcribe
  const handleToggleVoiceRecord = async () => {
    setVoiceError('');
    if (recording) {
      mediaRecorderRef.current?.stop();
      setRecording(false);
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setVoiceError('Microphone recording is not supported in this browser.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : 'audio/mp4';
      const recorder = new MediaRecorder(stream, { mimeType });
      audioChunksRef.current = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
      };

      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(audioChunksRef.current, { type: mimeType });
        if (blob.size < 200) return;
        setTranscribing(true);
        try {
          const reader = new FileReader();
          const dataUrl = await new Promise((resolve, reject) => {
            reader.onload = () => resolve(String(reader.result || ''));
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
          const audioBase64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
          const res = await transcribeAudioWithAi({ audioBase64, mimeType });
          if (res.transcript) {
            setInput((prev) => (prev ? `${prev} ${res.transcript}` : res.transcript));
          }
        } catch (err) {
          setVoiceError(err.message);
        } finally {
          setTranscribing(false);
        }
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch (err) {
      setVoiceError(err?.message || 'Microphone access was denied.');
    }
  };

  // Real Gemini TTS Listen -> /api/ai/tts
  const handleSpeakMessage = async (msg) => {
    setVoiceError('');
    if (speakingMsgId === msg.id) {
      activeAudioRef.current?.pause();
      setSpeakingMsgId(null);
      return;
    }

    if (activeAudioRef.current) {
      activeAudioRef.current.pause();
    }

    setSpeakingMsgId(msg.id);
    try {
      const res = await synthesizeSpeechWithAi({ text: msg.text });
      const audio = new Audio(`data:${res.mimeType || 'audio/wav'};base64,${res.audioBase64}`);
      activeAudioRef.current = audio;
      audio.onended = () => setSpeakingMsgId(null);
      audio.onerror = () => {
        setSpeakingMsgId(null);
        setVoiceError('Audio playback failed in this browser.');
      };
      await audio.play();
    } catch (err) {
      setSpeakingMsgId(null);
      setVoiceError(err.message);
    }
  };

  const handleRunDiagnosis = async () => {
    setDiagnosing(true);
    setDiagnosisError('');
    try {
      const res = await diagnoseStudentWithAi({
        studentName: student?.displayName || 'Student',
        completedLessons: student?.completedLessons || [],
        examResults,
        assignments,
        existingWeakTopics: student?.weakTopics || [],
      });
      setDiagnosisResult(res);
      if (Array.isArray(res.identifiedWeakTopics) && res.identifiedWeakTopics.length > 0 && onSyncWeakTopics) {
        const topicNames = res.identifiedWeakTopics.map((w) => w.topic).filter(Boolean);
        onSyncWeakTopics(topicNames);
      }
    } catch (err) {
      setDiagnosisError(err.message);
    } finally {
      setDiagnosing(false);
    }
  };

  const handleAnalyzeMistake = async (e) => {
    e.preventDefault();
    if (!mistakeCode.trim()) return;
    setAnalyzingMistake(true);
    setMistakeApiError('');
    setMistakeResult(null);
    try {
      const res = await analyzeMistakeWithAi({
        bookTitle: book.title,
        language: book.language,
        studentAttempt: mistakeCode,
        errorOrWrongOutput: mistakeErrorText,
        questionContext: mistakeContext,
      });
      setMistakeResult(res);
      if (res.weakTopicIdentified && onSyncWeakTopics) {
        onSyncWeakTopics([res.weakTopicIdentified]);
      }
    } catch (err) {
      setMistakeApiError(err.message);
    } finally {
      setAnalyzingMistake(false);
    }
  };

  const handleGenerateExercise = async (overrideTopic, overrideBookId) => {
    const chosenBook = overrideBookId ? getBookById(overrideBookId) : book;
    if (overrideBookId) setBookId(overrideBookId);
    if (overrideTopic !== undefined) setTargetTopic(overrideTopic);

    setActiveTab('exercise');
    setGeneratingExercise(true);
    setExerciseError('');
    setExerciseRunOutput(null);
    setExerciseGrade(null);
    setShowHints(false);

    try {
      const res = await generatePersonalizedExercise({
        bookId: chosenBook.id,
        bookTitle: chosenBook.title,
        language: chosenBook.language,
        lessonTitle: currentLesson?.title || '',
        targetTopic: overrideTopic !== undefined ? overrideTopic : targetTopic,
        difficulty,
        weakTopics: student?.weakTopics || [],
      });
      setExercise(res);
      setExerciseCode(res.starterCode || '');
    } catch (err) {
      setExerciseError(err.message);
    } finally {
      setGeneratingExercise(false);
    }
  };

  const handleRunExerciseCode = async () => {
    if (!exercise || !exerciseCode.trim()) return;
    setRunningExercise(true);
    setExerciseRunOutput(null);
    try {
      const out = await runCodeInSandbox({
        language: exercise.language || book.language,
        code: exerciseCode,
      });
      setExerciseRunOutput(out);
    } catch (err) {
      setExerciseRunOutput({ stderr: err.message, exitCode: 1 });
    } finally {
      setRunningExercise(false);
    }
  };

  const handleGradeExercise = async () => {
    if (!exercise || !exerciseCode.trim()) return;
    setGradingExercise(true);
    setExerciseGrade(null);
    try {
      let runRes = exerciseRunOutput;
      if (!runRes) {
        runRes = await runCodeInSandbox({
          language: exercise.language || book.language,
          code: exerciseCode,
        });
        setExerciseRunOutput(runRes);
      }
      const runtimeOutput = [runRes?.stdout, runRes?.stderr].filter(Boolean).join('\n');
      const graded = await gradeAssignmentWithAi({
        language: exercise.language || book.language,
        title: exercise.title,
        prompt: exercise.problemStatement,
        code: exerciseCode,
        runtimeOutput,
      });
      setExerciseGrade(graded);

      if (onSaveAssignment) {
        onSaveAssignment({
          bookId: exercise.bookId || book.id,
          chapterId: 'ai-practice',
          lessonId: `ai-ex-${Date.now()}`,
          title: `AI Practice: ${exercise.title}`,
          language: exercise.language || book.language,
          code: exerciseCode,
          status: 'graded',
          score: graded.score,
          aiFeedback: `${graded.feedback}${graded.improvementTip ? ` Tip: ${graded.improvementTip}` : ''}`,
          weakTopic: graded.weakTopic,
        });
      }

      if (graded.passed && exercise.targetWeakTopic && onResolveWeakTopic) {
        onResolveWeakTopic(exercise.targetWeakTopic);
      }
    } catch (err) {
      setExerciseGrade({ error: err.message });
    } finally {
      setGradingExercise(false);
    }
  };

  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      {/* Studio Header & Mode Tabs */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-full border border-[#D4AF37]/70 overflow-hidden bg-[#08101F] shadow-md shrink-0">
            <img
              src={PLATFORM_MEDIA.greekScholar}
              alt="Classical Greek Mentor Portrait"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
              Gemini AI Personal Teacher &amp; Voice Tutor
            </p>
            <h1 className="font-display text-3xl font-semibold text-slate-900 dark:text-white">
              Intelligent Tutoring Studio
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-emerald-950/5 dark:bg-[#131A17] border border-emerald-950/10 dark:border-[#D4AF37]/25">
          {[
            { id: 'tutor', label: 'Explain, Quiz & Voice', icon: Sparkles },
            { id: 'diagnose', label: 'Analyze Mistakes & Weak Topics', icon: SearchCheck },
            { id: 'exercise', label: 'Personalized Exercise Lab', icon: Dumbbell },
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-2 rounded-lg text-xs font-medium flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#1B4332] text-white'
                    : 'text-slate-600 dark:text-emerald-100/75 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Context & Weak Topics Sidebar */}
        <aside className="lg:col-span-4 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-5">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
              Curriculum Context
            </h2>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-emerald-100/80 mb-1.5">
                Volume
              </label>
              <select
                value={bookId}
                onChange={(e) => setBookId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-sm text-slate-900 dark:text-white"
              >
                {BOOKS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-emerald-100/80 mb-1.5">
                Lesson Focus
              </label>
              <select
                value={currentLesson?.id || ''}
                onChange={(e) => setLessonId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-sm text-slate-900 dark:text-white"
              >
                {allLessons.map((l) => (
                  <option key={l.id} value={l.id}>
                    {l.title} ({l.level})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* One-Click Teaching Actions */}
          <div className="space-y-2 pt-3 border-t border-emerald-950/10 dark:border-[#D4AF37]/25">
            <p className="text-xs font-semibold text-slate-800 dark:text-emerald-100">
              Instant AI Study Tools
            </p>
            {[
              { mode: 'explain_simply', label: 'Explain Lesson Simply', icon: Lightbulb },
              { mode: 'explain_line_by_line', label: 'Explain Code Line-by-Line', icon: Code2 },
              { mode: 'summarize_lesson', label: 'Summarize Key Ideas', icon: FileText },
              { mode: 'revision_notes', label: 'Generate Revision Notes', icon: BookOpen },
              { mode: 'generate_quiz', label: 'Generate 3-Question Quiz', icon: ClipboardList },
            ].map((btn) => {
              const Icon = btn.icon;
              return (
                <button
                  key={btn.mode}
                  type="button"
                  disabled={chatLoading}
                  onClick={() => {
                    setActiveTab('tutor');
                    sendTutorRequest(btn.mode);
                  }}
                  className="w-full px-3.5 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 hover:bg-[#1B4332] hover:text-white text-left text-xs font-medium text-slate-700 dark:text-emerald-100 flex items-center gap-2.5 transition-colors disabled:opacity-50"
                >
                  <Icon className="w-4 h-4 shrink-0 text-[#D4AF37]" />
                  <span>{btn.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              disabled={chatLoading}
              onClick={() => {
                setActiveTab('tutor');
                sendTutorRequest('recommend_next');
              }}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-left text-xs font-semibold flex items-center gap-2.5 transition-colors disabled:opacity-50"
            >
              <Compass className="w-4 h-4 shrink-0 text-[#E9C46A]" />
              <span>Recommend My Next Lesson</span>
            </button>
          </div>

          {/* Tracked Weak Topics */}
          <div className="pt-3 border-t border-emerald-950/10 dark:border-[#D4AF37]/25 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-amber-700 dark:text-amber-300 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>Tracked Weak Topics</span>
              </span>
              <span className="text-[11px] font-mono tabular-nums text-slate-400">
                {(student?.weakTopics || []).length}
              </span>
            </div>

            {student?.weakTopics?.length > 0 ? (
              <div className="space-y-1.5">
                {student.weakTopics.map((topic) => (
                  <div
                    key={topic}
                    className="px-3 py-2 rounded-xl bg-amber-500/10 border border-amber-500/25 flex items-center justify-between gap-2 text-xs"
                  >
                    <span className="text-slate-800 dark:text-amber-100 truncate">{topic}</span>
                    <button
                      type="button"
                      onClick={() => handleGenerateExercise(topic)}
                      className="text-[11px] font-semibold text-[#1B4332] dark:text-[#E9C46A] hover:underline shrink-0"
                    >
                      Practice →
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-emerald-100/60">
                No weak topics flagged yet. Run a diagnosis or take an exam to detect gaps.
              </p>
            )}
          </div>
        </aside>

        {/* Right Main Studio Panel */}
        <main className="lg:col-span-8">
          {/* TAB 1: EXPLAIN & VOICE TUTOR CHAT */}
          {activeTab === 'tutor' && (
            <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] flex flex-col h-[710px]">
              <div className="px-6 py-4 border-b border-emerald-950/10 dark:border-[#D4AF37]/25 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-lg bg-[#1B4332] text-[#E9C46A] flex items-center justify-center">
                    <Sparkles className="w-4 h-4" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">
                      Personal Tutoring &amp; Voice Studio
                    </p>
                    <p className="text-xs text-slate-500 dark:text-emerald-100/60">
                      Context: {book.title} · {currentLesson?.title}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('codelab')}
                  className="text-xs font-medium text-[#1B4332] dark:text-[#52B788] hover:underline"
                >
                  Open Code Lab →
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[88%] rounded-2xl px-4 py-3.5 ${
                        msg.role === 'user'
                          ? 'bg-[#1B4332] text-white rounded-br-sm text-sm'
                          : 'bg-emerald-950/[0.03] dark:bg-[#0D1311] border border-emerald-950/10 dark:border-[#D4AF37]/25 text-slate-800 dark:text-emerald-50 rounded-bl-sm'
                      }`}
                    >
                      {msg.role === 'user' ? (
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                      ) : (
                        <div className="space-y-2">
                          <MarkdownMessage content={msg.text} />
                          <div className="pt-1 border-t border-emerald-950/10 dark:border-[#D4AF37]/15 flex items-center justify-end">
                            <button
                              type="button"
                              onClick={() => handleSpeakMessage(msg)}
                              className="text-[11px] font-medium text-[#2D6A4F] dark:text-[#E9C46A] hover:underline flex items-center gap-1"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                              <span>{speakingMsgId === msg.id ? 'Stop Audio' : 'Listen Aloud'}</span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}

                {chatLoading && (
                  <div className="flex justify-start">
                    <div className="rounded-2xl px-4 py-3 text-xs bg-emerald-950/[0.04] dark:bg-[#0D1311] border border-emerald-950/10 dark:border-[#D4AF37]/25 text-slate-500 dark:text-emerald-100/70">
                      Gemini AI Teacher is preparing your explanation...
                    </div>
                  </div>
                )}
                <div ref={endRef} />
              </div>

              <div className="p-4 border-t border-emerald-950/10 dark:border-[#D4AF37]/25 space-y-2">
                {voiceError && (
                  <p className="text-xs text-rose-500">{voiceError}</p>
                )}
                <form onSubmit={handleChatSubmit} className="flex items-center gap-2.5">
                  <button
                    type="button"
                    disabled={transcribing}
                    onClick={handleToggleVoiceRecord}
                    title={recording ? 'Stop voice recording' : 'Speak your question'}
                    className={`p-2.5 rounded-xl border transition-colors shrink-0 ${
                      recording
                        ? 'bg-rose-600 border-rose-500 text-white animate-pulse'
                        : 'border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-slate-700 dark:text-[#E9C46A] hover:bg-emerald-950/5'
                    }`}
                  >
                    {transcribing ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : recording ? (
                      <Square className="w-4 h-4" />
                    ) : (
                      <Mic className="w-4 h-4" />
                    )}
                  </button>

                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder={
                      recording
                        ? 'Listening... click stop when done'
                        : transcribing
                        ? 'Transcribing speech...'
                        : `Ask or speak a question about ${currentLesson?.title || 'your lessons'}...`
                    }
                    className="flex-1 px-4 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-sm text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                  />
                  <button
                    type="submit"
                    disabled={chatLoading || !input.trim()}
                    className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] disabled:opacity-50 text-white text-sm font-semibold flex items-center gap-2 transition-colors"
                  >
                    <span>Send</span>
                    <Send className="w-4 h-4" />
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 2: MISTAKE & WEAK-TOPIC ANALYZER */}
          {activeTab === 'diagnose' && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                      Exam &amp; Assignment Weakness Detector
                    </h2>
                    <p className="text-xs text-slate-600 dark:text-emerald-100/70">
                      Gemini analyzes your {examResults.length} exam(s), {assignments.length} assignment(s), and completed lessons to pinpoint weak topics.
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={diagnosing}
                    onClick={handleRunDiagnosis}
                    className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] disabled:opacity-50 text-white text-xs font-semibold whitespace-nowrap shrink-0 flex items-center gap-2"
                  >
                    <SearchCheck className="w-4 h-4 text-[#E9C46A]" />
                    <span>{diagnosing ? 'Diagnosing History...' : 'Analyze My Progress & Weak Topics'}</span>
                  </button>
                </div>

                {diagnosisError && (
                  <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-600 dark:text-rose-300">
                    {diagnosisError}
                  </div>
                )}

                {diagnosisResult && (
                  <div className="space-y-4 pt-3 border-t border-emerald-950/10 dark:border-[#D4AF37]/25">
                    <p className="text-sm text-slate-800 dark:text-emerald-50 leading-relaxed">
                      {diagnosisResult.overallAssessment}
                    </p>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {diagnosisResult.identifiedWeakTopics?.map((item, i) => (
                        <div
                          key={i}
                          className="rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-emerald-950/[0.02] dark:bg-[#0D1311] p-4 flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-1.5">
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-semibold text-slate-900 dark:text-white">
                                {item.topic}
                              </span>
                              <span
                                className={`font-mono text-[11px] ${
                                  item.severity === 'High'
                                    ? 'text-rose-500'
                                    : item.severity === 'Medium'
                                    ? 'text-amber-500'
                                    : 'text-[#52B788]'
                                }`}
                              >
                                {item.severity} Priority
                              </span>
                            </div>
                            <p className="text-xs text-slate-600 dark:text-emerald-100/70 leading-relaxed">
                              {item.reason}
                            </p>
                            <p className="text-xs text-[#1B4332] dark:text-[#52B788]">
                              Action: {item.actionStep}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleGenerateExercise(item.topic, item.bookId)}
                            className="px-3 py-1.5 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-medium w-fit"
                          >
                            Generate Targeted Exercise →
                          </button>
                        </div>
                      ))}
                    </div>

                    {diagnosisResult.studyPlan?.length > 0 && (
                      <div className="rounded-xl bg-emerald-950/[0.03] dark:bg-[#0E182B] p-4 space-y-1.5">
                        <p className="text-xs font-semibold text-slate-900 dark:text-[#E9C46A]">
                          Recommended Study Plan
                        </p>
                        <ul className="list-disc pl-5 text-xs text-slate-700 dark:text-emerald-100/80 space-y-1">
                          {diagnosisResult.studyPlan.map((s, idx) => (
                            <li key={idx}>{s}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>

              <form
                onSubmit={handleAnalyzeMistake}
                className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4"
              >
                <div>
                  <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                    Analyze a Specific Code Mistake or Wrong Answer
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-emerald-100/70 mt-0.5">
                    Paste your buggy {book.shortTitle} code or wrong answer below—Gemini will explain why it failed and fix the underlying concept.
                  </p>
                </div>

                <input
                  type="text"
                  value={mistakeContext}
                  onChange={(e) => setMistakeContext(e.target.value)}
                  placeholder="Optional: Problem or quiz question"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
                />

                <textarea
                  rows={6}
                  required
                  value={mistakeCode}
                  onChange={(e) => setMistakeCode(e.target.value)}
                  spellCheck={false}
                  placeholder={`Paste your ${book.shortTitle} code or answer attempt here...`}
                  className="w-full px-4 py-3 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-[#0B100E] font-mono text-xs sm:text-sm text-emerald-50 focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
                />

                <input
                  type="text"
                  value={mistakeErrorText}
                  onChange={(e) => setMistakeErrorText(e.target.value)}
                  placeholder="Optional: Compiler error, segfault, or wrong output observed..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
                />

                <button
                  type="submit"
                  disabled={analyzingMistake || !mistakeCode.trim()}
                  className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-[#E9C46A]" />
                  <span>{analyzingMistake ? 'Analyzing Mistake...' : 'Diagnose My Mistake'}</span>
                </button>

                {mistakeApiError && <p className="text-xs text-rose-500">{mistakeApiError}</p>}

                {mistakeResult && (
                  <div className="mt-4 pt-4 border-t border-emerald-950/10 dark:border-[#D4AF37]/25 space-y-3 text-sm">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">
                        What Went Wrong
                      </span>
                      <span className="text-xs font-mono text-amber-600 dark:text-[#E9C46A]">
                        Topic: {mistakeResult.weakTopicIdentified}
                      </span>
                    </div>
                    <p className="text-slate-700 dark:text-emerald-100/85">
                      {mistakeResult.whatWentWrong}
                    </p>
                    <div>
                      <p className="text-xs font-semibold text-[#1B4332] dark:text-[#52B788] mb-1">
                        Why It Happened
                      </p>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-emerald-100/75 leading-relaxed">
                        {mistakeResult.whyItHappened}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[#0A0F0D] border border-emerald-900/40 p-4 overflow-x-auto">
                      <p className="text-[11px] font-mono text-[#E9C46A] mb-2">Corrected Solution</p>
                      <pre className="text-xs font-mono text-emerald-100 whitespace-pre">
                        <code>{mistakeResult.correctedCode}</code>
                      </pre>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-emerald-100/75">
                      <strong>Practice Tip:</strong> {mistakeResult.practiceTip}
                    </p>
                  </div>
                )}
              </form>
            </div>
          )}

          {/* TAB 3: PERSONALIZED EXERCISE GENERATOR & LIVE SANDBOX */}
          {activeTab === 'exercise' && (
            <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-5">
              <div className="space-y-4 pb-5 border-b border-emerald-950/10 dark:border-[#D4AF37]/25">
                <div>
                  <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                    Personalized Exercise Generator
                  </h2>
                  <p className="text-xs text-slate-600 dark:text-emerald-100/70 mt-0.5">
                    Gemini crafts a runnable {book.shortTitle} coding challenge tailored to your weak topics, then compiles and grades your solution live.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
                  <input
                    type="text"
                    value={targetTopic}
                    onChange={(e) => setTargetTopic(e.target.value)}
                    placeholder={`Target topic (e.g., ${student?.weakTopics?.[0] || currentLesson?.topicTag})`}
                    className="sm:col-span-6 px-3.5 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
                  />
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value)}
                    className="sm:col-span-3 px-3 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
                  >
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                  <button
                    type="button"
                    disabled={generatingExercise}
                    onClick={() => handleGenerateExercise()}
                    className="sm:col-span-3 px-4 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-2 whitespace-nowrap"
                  >
                    <Dumbbell className="w-4 h-4 text-[#E9C46A]" />
                    <span>{generatingExercise ? 'Crafting...' : 'New Exercise'}</span>
                  </button>
                </div>
              </div>

              {exerciseError && (
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-xs text-rose-500">
                  {exerciseError}
                </div>
              )}

              {!exercise && !generatingExercise && (
                <div className="py-10 text-center space-y-2 text-sm text-slate-500 dark:text-emerald-100/65">
                  <p>Click &ldquo;New Exercise&rdquo; above to generate a custom coding challenge for your current level.</p>
                </div>
              )}

              {generatingExercise && (
                <div className="py-10 text-center text-xs text-slate-500 dark:text-emerald-100/70">
                  Generating a tailored {difficulty} challenge for {book.title}...
                </div>
              )}

              {exercise && !generatingExercise && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                        {exercise.title}
                      </h3>
                      <span className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                        {exercise.difficulty} · {exercise.targetWeakTopic}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 dark:text-emerald-100/85 leading-relaxed">
                      {exercise.problemStatement}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-emerald-100/65">
                      <strong>Expected verification:</strong> {exercise.expectedOutputDescription}
                    </p>
                  </div>

                  {exercise.hints?.length > 0 && (
                    <div>
                      <button
                        type="button"
                        onClick={() => setShowHints((v) => !v)}
                        className="text-xs font-medium text-[#1B4332] dark:text-[#52B788] flex items-center gap-1"
                      >
                        {showHints ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                        <span>{showHints ? 'Hide Hints' : `Show ${exercise.hints.length} Hints`}</span>
                      </button>
                      {showHints && (
                        <ul className="mt-2 list-disc pl-5 text-xs text-slate-600 dark:text-emerald-100/75 space-y-1">
                          {exercise.hints.map((h, i) => (
                            <li key={i}>{h}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  )}

                  <textarea
                    rows={10}
                    value={exerciseCode}
                    onChange={(e) => setExerciseCode(e.target.value)}
                    spellCheck={false}
                    className="w-full p-4 rounded-xl border border-emerald-950/20 dark:border-[#D4AF37]/30 bg-[#0B100E] font-mono text-xs sm:text-sm text-emerald-50 focus:outline-none leading-6"
                  />

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      disabled={runningExercise}
                      onClick={handleRunExerciseCode}
                      className="px-4 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/35 bg-emerald-950/5 dark:bg-[#111C33] text-xs font-semibold text-slate-900 dark:text-white flex items-center gap-2"
                    >
                      <Play className="w-3.5 h-3.5 text-[#52B788]" />
                      <span>{runningExercise ? 'Running...' : 'Run Code'}</span>
                    </button>

                    <button
                      type="button"
                      disabled={gradingExercise}
                      onClick={handleGradeExercise}
                      className="px-5 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold flex items-center gap-2"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#E9C46A]" />
                      <span>{gradingExercise ? 'Grading...' : 'Submit Solution for AI Grading'}</span>
                    </button>
                  </div>

                  {exerciseRunOutput && (
                    <div className="rounded-xl bg-[#090D0B] border border-emerald-900/40 p-4 font-mono text-xs space-y-1.5">
                      <div className="text-emerald-100/60">Output (Exit {exerciseRunOutput.exitCode})</div>
                      {exerciseRunOutput.stdout && (
                        <pre className="text-emerald-300 whitespace-pre-wrap">{exerciseRunOutput.stdout}</pre>
                      )}
                      {exerciseRunOutput.stderr && (
                        <pre className="text-rose-400 whitespace-pre-wrap">{exerciseRunOutput.stderr}</pre>
                      )}
                    </div>
                  )}

                  {exerciseGrade && (
                    <div
                      className={`rounded-xl border p-4 space-y-2 ${
                        exerciseGrade.error
                          ? 'border-rose-500/30 bg-rose-500/10 text-rose-400'
                          : exerciseGrade.passed
                          ? 'border-emerald-500/30 bg-emerald-500/10'
                          : 'border-amber-500/30 bg-amber-500/10'
                      }`}
                    >
                      {exerciseGrade.error ? (
                        <p className="text-xs">{exerciseGrade.error}</p>
                      ) : (
                        <>
                          <div className="flex items-center justify-between text-sm font-semibold text-slate-900 dark:text-white">
                            <span>
                              {exerciseGrade.passed
                                ? 'Challenge Mastered! Weak topic reinforced.'
                                : 'Almost there — review feedback below'}
                            </span>
                            <span className="font-mono tabular-nums text-[#1B4332] dark:text-[#E9C46A]">
                              {exerciseGrade.score}/100
                            </span>
                          </div>
                          <p className="text-xs sm:text-sm text-slate-700 dark:text-emerald-100/85">
                            {exerciseGrade.feedback}
                          </p>
                          {exerciseGrade.improvementTip && (
                            <p className="text-xs text-slate-500 dark:text-emerald-100/70">
                              Next tip: {exerciseGrade.improvementTip}
                            </p>
                          )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
