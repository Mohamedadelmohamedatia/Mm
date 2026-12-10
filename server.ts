import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
import { spawn } from 'child_process';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

let cachedTtsClient: GoogleGenAI | null = null;
let cachedTtsKey = '';

function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function getTtsGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!cachedTtsClient || cachedTtsKey !== apiKey) {
    cachedTtsKey = apiKey;
    cachedTtsClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedTtsClient;
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function callGeminiWithRetry<T>(operation: () => Promise<T>, maxAttempts = 3): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await operation();
    } catch (err) {
      lastErr = err;
      const errObj = err as { status?: number; code?: number; message?: string };
      const msg = String(errObj?.message || '');
      const status = Number(errObj?.status || errObj?.code || 0);
      const isTransient =
        status === 503 ||
        status === 429 ||
        msg.includes('UNAVAILABLE') ||
        msg.includes('high demand') ||
        msg.includes('503');
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await sleep(500 * Math.pow(2, attempt - 1));
    }
  }
  throw lastErr;
}

function extractReadableErrorMessage(err: unknown): { status: number; message: string } {
  const errObj = err as { status?: number; code?: number; message?: string };
  let rawMessage = errObj?.message || 'AI service error';
  let status = Number(errObj?.status || errObj?.code || 500);

  if (rawMessage.startsWith('{')) {
    try {
      const parsed = JSON.parse(rawMessage);
      if (parsed?.error?.message) rawMessage = parsed.error.message;
      if (parsed?.error?.code) status = Number(parsed.error.code);
    } catch {
      // keep rawMessage
    }
  }

  if (status === 403 || rawMessage.includes('PERMISSION_DENIED') || rawMessage.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'Gemini API key is missing or invalid. Please check Settings > Secrets in AI Studio.',
    };
  }
  if (status === 429 || rawMessage.includes('RESOURCE_EXHAUSTED')) {
    return {
      status: 429,
      message: 'AI quota limit reached. Please try again shortly or check your API plan in Settings > Secrets.',
    };
  }
  if (status === 503 || rawMessage.includes('UNAVAILABLE')) {
    return {
      status: 503,
      message: 'Gemini is temporarily experiencing high demand. Please retry in a few seconds.',
    };
  }
  return { status: status >= 400 && status < 600 ? status : 500, message: rawMessage };
}

function handleGeminiError(res: Response, err: unknown) {
  const { status, message } = extractReadableErrorMessage(err);
  console.error('Gemini API error:', message);
  return res.status(status).json({ error: message });
}

function runProcess(
  command: string,
  args: string[],
  cwd: string,
  stdinText = '',
  timeoutMs = 3500
): Promise<{ stdout: string; stderr: string; exitCode: number }> {
  return new Promise((resolve) => {
    const child = spawn(command, args, { cwd, stdio: ['pipe', 'pipe', 'pipe'] });
    const maxBytes = 128 * 1024;
    let stdout = '';
    let stderr = '';
    let settled = false;

    const timer = setTimeout(() => {
      if (!settled) {
        settled = true;
        child.kill('SIGKILL');
        resolve({
          stdout,
          stderr: `${stderr}${stderr ? '\n' : ''}Execution timed out (${timeoutMs / 1000}s limit).`,
          exitCode: 124,
        });
      }
    }, timeoutMs);

    child.stdout.on('data', (chunk: Buffer) => {
      if (stdout.length < maxBytes) {
        stdout += chunk.toString('utf8').slice(0, maxBytes - stdout.length);
      }
    });

    child.stderr.on('data', (chunk: Buffer) => {
      if (stderr.length < maxBytes) {
        stderr += chunk.toString('utf8').slice(0, maxBytes - stderr.length);
      }
    });

    child.on('error', (err: Error) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve({ stdout, stderr: err.message, exitCode: 1 });
      }
    });

    child.on('close', (code: number | null) => {
      if (!settled) {
        settled = true;
        clearTimeout(timer);
        resolve({ stdout, stderr, exitCode: code ?? 0 });
      }
    });

    if (stdinText) {
      child.stdin.write(stdinText);
    }
    child.stdin.end();
  });
}

function normalizeOut(s: string) {
  return String(s || '').trim().replace(/\r\n/g, '\n');
}

const app = express();

// Apply larger JSON body parsers specifically to base64 media routes first
app.post('/api/ai/pdf-assistant', express.json({ limit: '10mb' }), async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  try {
    const {
      pdfBase64 = '',
      fileName = 'document.pdf',
      action = 'summarize',
      question = '',
    } = req.body || {};

    if (typeof pdfBase64 !== 'string' || pdfBase64.length < 32 || pdfBase64.length > 9_500_000) {
      return res.status(400).json({ error: 'Please upload a valid PDF document (max ~7 MB).' });
    }

    const cleanBase64 = pdfBase64.replace(/^data:application\/pdf;base64,/i, '').trim();

    let instruction = '';
    if (action === 'summarize') {
      instruction = 'Summarize this uploaded PDF clearly with an overview, section-by-section summary, and core concepts.';
    } else if (action === 'explain') {
      instruction = `Explain the difficult concepts or sections of this PDF in simple, beginner-friendly language.${question ? ` Focus especially on: ${String(question).slice(0, 600)}` : ''}`;
    } else if (action === 'key_takeaways') {
      instruction = 'Extract the key definitions, formulas, rules, and important takeaways from this PDF as organized bullet points.';
    } else if (action === 'quiz') {
      instruction = 'Create a 5-question practice quiz (mix of multiple-choice and short answer) strictly based on the uploaded PDF, followed by an answer key with brief explanations referencing the document.';
    } else if (action === 'revision_notes') {
      instruction = 'Generate structured study revision notes and quick-review flashcards from this uploaded PDF.';
    } else {
      instruction = `Answer the student's question accurately based strictly on the uploaded PDF: "${String(question || 'Summarize main topics').slice(0, 1200)}".`;
    }

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            { inlineData: { mimeType: 'application/pdf', data: cleanBase64 } },
            { text: instruction },
          ],
        },
        config: {
          systemInstruction:
            `You are the AI PDF Study Assistant on THE FUTURE educational platform. Document name: ${String(fileName).slice(0, 100)}. Base your answers faithfully on the uploaded PDF content; if the document does not mention something asked, state clearly what is in the PDF versus general clarification.`,
        },
      })
    );

    return res.json({
      reply: response.text || 'Could not extract an answer from this PDF.',
    });
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

app.post('/api/ai/transcribe', express.json({ limit: '8mb' }), async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  try {
    const { audioBase64 = '', mimeType = 'audio/webm' } = req.body || {};
    const allowedMimes = ['audio/webm', 'audio/mp3', 'audio/mpeg', 'audio/wav', 'audio/ogg', 'audio/mp4'];
    const safeMime = allowedMimes.includes(String(mimeType).split(';')[0])
      ? String(mimeType).split(';')[0]
      : 'audio/webm';

    if (typeof audioBase64 !== 'string' || audioBase64.length < 32 || audioBase64.length > 7_500_000) {
      return res.status(400).json({ error: 'Invalid or empty audio recording.' });
    }

    const cleanAudio = audioBase64.replace(/^data:[^;]+;base64,/i, '').trim();

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: 'gemini-3.5-transcribe',
        contents: {
          parts: [
            { inlineData: { mimeType: safeMime, data: cleanAudio } },
            { text: 'Transcribe the spoken student question accurately into plain text.' },
          ],
        },
      })
    );

    return res.json({ text: (response.text || '').trim() });
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

app.use(express.json({ limit: '300kb' }));

app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ ok: true, platform: 'THE FUTURE' });
});

// 1. AI Personal Teacher Conversational & Lesson Explainer Endpoint
app.post('/api/ai/tutor', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  try {
    const {
      mode = 'chat',
      message = '',
      history = [],
      bookTitle = 'General Computer Science',
      chapterTitle = '',
      lessonTitle = '',
      lessonContent = '',
      weakTopics = [],
      completedLessons = [],
      examSummary = '',
      studentName = 'Student',
    } = req.body || {};

    const safeWeak = Array.isArray(weakTopics) ? weakTopics.slice(0, 15).join(', ') : '';
    const safeCompleted = Array.isArray(completedLessons) ? completedLessons.slice(0, 50).join(', ') : '';

    const systemInstruction = [
      'You are the AI Personal Teacher for "THE FUTURE" educational platform ("Learn Today. Build Tomorrow.").',
      'You teach C++, Python, C, and Defensive/Ethical Cybersecurity from beginner to advanced levels.',
      'Guidelines: Be clear, encouraging, accurate, and pedagogical. Format with clean headings, concise bullet points, and fenced code blocks.',
      'For cybersecurity questions, focus strictly on ethical, defensive security, secure coding, threat modeling, and hardening.',
      `Student name: ${String(studentName).slice(0, 60)}.`,
      bookTitle ? `Current book: ${String(bookTitle).slice(0, 100)}.` : '',
      chapterTitle ? `Current chapter: ${String(chapterTitle).slice(0, 100)}.` : '',
      lessonTitle ? `Current lesson: ${String(lessonTitle).slice(0, 120)}.` : '',
      safeWeak ? `Tracked weak topics: ${safeWeak}.` : '',
      safeCompleted ? `Completed lesson IDs: ${safeCompleted}.` : '',
      examSummary ? `Recent exam/assignment context: ${String(examSummary).slice(0, 1000)}.` : '',
    ]
      .filter(Boolean)
      .join('\n');

    let taskPrompt = '';
    if (mode === 'explain_simply' || mode === 'explain_simple_examples') {
      taskPrompt = `Explain "${lessonTitle}" (${bookTitle}) using simple, crystal-clear examples (start with a tiny 4-6 line code example, trace the exact values step by step, then give one everyday example). Lesson context:\n${String(lessonContent).slice(0, 2500)}`;
    } else if (mode === 'explain_real_world') {
      taskPrompt = `Explain "${lessonTitle}" (${bookTitle}) using compelling real-world analogies (e.g., banking, warehouse shelving, traffic control, lockboxes, dispatch desks) mapped directly back to how the code works. Lesson context:\n${String(lessonContent).slice(0, 2500)}`;
    } else if (mode === 'explain_visual') {
      taskPrompt = `Explain "${lessonTitle}" (${bookTitle}) visually using clean ASCII/text diagrams, memory box layouts, flow arrows (-->), and step-by-step state tables so the student can picture execution mentally. Lesson context:\n${String(lessonContent).slice(0, 2500)}`;
    } else if (mode === 'explain_beginner') {
      taskPrompt = `Explain "${lessonTitle}" (${bookTitle}) in warm, zero-jargon beginner-friendly language as if teaching someone on Day 1 of programming. Avoid scary terminology or explain every single new word immediately. Lesson context:\n${String(lessonContent).slice(0, 2500)}`;
    } else if (mode === 'explain_line_by_line') {
      taskPrompt = `Walk through the code from "${lessonTitle}" (${bookTitle}) line by line, explaining what each statement stores, computes, or checks, and highlight common pitfalls. Code/context:\n${String(message || lessonContent).slice(0, 3000)}`;
    } else if (mode === 'summarize_lesson') {
      taskPrompt = `Create a crisp, high-retention lesson summary for "${lessonTitle}" with: (1) One-sentence core idea, (2) 3–5 bullet highlights, (3) Key syntax pattern to remember. Lesson context:\n${String(lessonContent).slice(0, 2500)}`;
    } else if (mode === 'revision_notes') {
      taskPrompt = `Create structured revision notes for "${lessonTitle}" (${bookTitle}) including key rules, common bugs to avoid, and quick memory hooks. Lesson context:\n${String(lessonContent).slice(0, 2500)}`;
    } else if (mode === 'generate_quiz') {
      taskPrompt = `Generate a quick 3-question interactive check-up quiz for "${lessonTitle}" (1 MCQ, 1 True/False, 1 Short Answer) followed by a clearly separated Answer Key with explanations. Context:\n${String(lessonContent).slice(0, 2200)}`;
    } else if (mode === 'step_by_step_hint') {
      taskPrompt = `Give ONLY progressive step-by-step guidance and 2 small hints for solving the problem below without spoiling the complete finished code immediately:\n${String(message || lessonContent).slice(0, 3000)}`;
    } else if (mode === 'more_examples') {
      taskPrompt = `Provide 2 distinct practical code examples for "${lessonTitle}" (${bookTitle})—one foundational and one applied—with concise commentary explaining each key line. Lesson context:\n${String(lessonContent).slice(0, 2000)}`;
    } else if (mode === 're_explain') {
      taskPrompt = `The student found "${lessonTitle}" confusing. Re-explain it from a completely fresh angle, tracing memory/execution step-by-step and clearing up common misconceptions. Student note: ${String(message).slice(0, 800)}\nLesson context:\n${String(lessonContent).slice(0, 2000)}`;
    } else if (mode === 'generate_exercise') {
      taskPrompt = `Generate 1 personalized hands-on coding or defensive analysis exercise tailored to "${lessonTitle}" and the student's weak topics (${safeWeak || 'core fundamentals'}). Include: (1) Problem statement, (2) Starter hint without spoiling the solution, (3) Expected output or verification criteria.`;
    } else if (mode === 'recommend_next') {
      taskPrompt = `Based on the student's completed lessons (${safeCompleted || 'none yet'}), weak topics (${safeWeak || 'none recorded yet'}), and recent exam context (${String(examSummary).slice(0, 600) || 'none'}) in ${bookTitle}, recommend the exact next lesson or review focus, explain why in 3 concise bullet points, and suggest a 15-minute study plan.`;
    } else {
      const priorTurns = Array.isArray(history)
        ? history
            .slice(-8)
            .map((h: { role?: string; text?: string }) => `${h.role === 'user' ? 'Student' : 'AI Teacher'}: ${String(h.text || '').slice(0, 1000)}`)
            .join('\n')
        : '';
      taskPrompt = `${priorTurns ? `Recent conversation:\n${priorTurns}\n\n` : ''}${lessonContent ? `Current lesson reference:\n${String(lessonContent).slice(0, 1500)}\n\n` : ''}Student question: ${String(message).slice(0, 2000)}`;
    }

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: taskPrompt,
        config: { systemInstruction },
      })
    );

    return res.json({
      reply: response.text || 'I could not generate a response. Please try phrasing your question again.',
    });
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

// 1b. AI Flashcards Generator (Structured JSON)
app.post('/api/ai/flashcards', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  try {
    const {
      topic = 'C++ Pointers & References',
      bookTitle = 'C++ Programming',
      count = 6,
      sourceNotes = '',
    } = req.body || {};

    const safeCount = Math.max(3, Math.min(10, Number(count) || 6));
    const prompt = `Generate ${safeCount} crisp study flashcards for "${String(topic).slice(0, 150)}" in "${String(bookTitle).slice(0, 100)}".
${sourceNotes ? `Student notes/context:\n${String(sourceNotes).slice(0, 2500)}\n` : ''}
Each card needs:
- front: focused question or concept prompt
- back: clear, accurate concise explanation/answer
- hint: short 1-line memory cue
- topic: 2-4 word topic tag`;

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: 'You create high-yield computer science and defensive cybersecurity study flashcards.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              cards: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    front: { type: Type.STRING },
                    back: { type: Type.STRING },
                    hint: { type: Type.STRING },
                    topic: { type: Type.STRING },
                  },
                  required: ['front', 'back', 'hint', 'topic'],
                },
              },
            },
            required: ['cards'],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text || '{"cards":[]}').trim());
    return res.json({ cards: Array.isArray(parsed.cards) ? parsed.cards : [] });
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

// 1c. AI Voice Teacher Text-to-Speech (v1beta dedicated client)
app.post('/api/ai/tts', async (req: Request, res: Response) => {
  const ttsAi = getTtsGeminiClient();
  if (!ttsAi) {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  try {
    const { text = '', voiceName = 'Kore' } = req.body || {};
    const cleanText = String(text)
      .replace(/```[\s\S]*?```/g, ' code snippet shown on screen. ')
      .replace(/[#*_`]/g, '')
      .trim()
      .slice(0, 1400);

    if (!cleanText) {
      return res.status(400).json({ error: 'Text to speak cannot be empty.' });
    }

    const allowedVoices = ['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr'];
    const safeVoice = allowedVoices.includes(voiceName) ? voiceName : 'Kore';

    const response = await callGeminiWithRetry(() =>
      ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: cleanText,
                speechMetadata: {
                  style: 'Warm, articulate computer science mentor speaking clearly to a student',
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: safeVoice },
            },
          },
        },
      })
    );

    const audioBase64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (!audioBase64) {
      return res.status(502).json({ error: 'Voice synthesis returned no audio data.' });
    }

    return res.json({ audioBase64, mimeType: 'audio/wav' });
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

// 2. AI Student Performance & Weak-Topic Diagnosis (Structured JSON)
app.post('/api/ai/diagnose-student', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  try {
    const {
      studentName = 'Student',
      completedLessons = [],
      examResults = [],
      assignments = [],
      existingWeakTopics = [],
    } = req.body || {};

    const examText = Array.isArray(examResults) && examResults.length > 0
      ? examResults
          .slice(0, 12)
          .map((e: { examTitle?: string; bookId?: string; percentage?: number; passed?: boolean; weakTopics?: string[] }) =>
            `- ${e.examTitle} (${e.bookId}): ${e.percentage}% (${e.passed ? 'Passed' : 'Failed'}), missed topics: ${(e.weakTopics || []).join(', ') || 'none'}`
          )
          .join('\n')
      : 'No exams recorded yet.';

    const assignText = Array.isArray(assignments) && assignments.length > 0
      ? assignments
          .slice(0, 10)
          .map((a: { title?: string; language?: string; score?: number; aiFeedback?: string }) =>
            `- ${a.title} (${a.language}): ${a.score}/100. Notes: ${String(a.aiFeedback || '').slice(0, 200)}`
          )
          .join('\n')
      : 'No assignments submitted yet.';

    const prompt = `Diagnose learning progress and weaknesses for ${String(studentName).slice(0, 60)} on THE FUTURE platform (books: C++, Python, C, Defensive Cybersecurity).
Completed lessons (${Array.isArray(completedLessons) ? completedLessons.length : 0}): ${Array.isArray(completedLessons) ? completedLessons.slice(0, 50).join(', ') : 'none'}.
Existing weak topics: ${Array.isArray(existingWeakTopics) ? existingWeakTopics.join(', ') : 'none'}.

Exam History:
${examText}

Assignment History:
${assignText}

Provide a structured academic diagnosis:
- overallAssessment: 2-3 sentence summary of strengths and patterns in mistakes.
- identifiedWeakTopics: array of 2 to 4 concrete weak topics (each with topic name, severity "High"|"Medium"|"Low", bookId "cpp"|"python"|"c"|"cybersecurity", reason, and actionStep).
- nextRecommendedBookId: one of "cpp"|"python"|"c"|"cybersecurity".
- studyPlan: 3 concrete next steps.`;

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are an academic diagnostic coach analyzing programming and cybersecurity student mastery.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallAssessment: { type: Type.STRING },
              identifiedWeakTopics: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    topic: { type: Type.STRING },
                    severity: { type: Type.STRING },
                    bookId: { type: Type.STRING },
                    reason: { type: Type.STRING },
                    actionStep: { type: Type.STRING },
                  },
                  required: ['topic', 'severity', 'bookId', 'reason', 'actionStep'],
                },
              },
              nextRecommendedBookId: { type: Type.STRING },
              studyPlan: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
            },
            required: ['overallAssessment', 'identifiedWeakTopics', 'nextRecommendedBookId', 'studyPlan'],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text || '{}').trim());
    return res.json(parsed);
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

// 3. AI Mistake & Bug Diagnosis
app.post('/api/ai/analyze-mistake', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  try {
    const {
      bookTitle = 'C++ Programming',
      language = 'cpp',
      studentAttempt = '',
      errorOrWrongOutput = '',
      questionContext = '',
    } = req.body || {};

    if (!String(studentAttempt).trim()) {
      return res.status(400).json({ error: 'Please enter your code or answer attempt to analyze.' });
    }

    const prompt = `A student in "${bookTitle}" (${language}) made a mistake and needs clear personal coaching.
${questionContext ? `Problem / Question context: ${String(questionContext).slice(0, 1000)}\n` : ''}
Student attempt:
\`\`\`
${String(studentAttempt).slice(0, 6000)}
\`\`\`
${errorOrWrongOutput ? `Observed error or wrong output:\n${String(errorOrWrongOutput).slice(0, 2000)}\n` : ''}

Diagnose clearly:
- whatWentWrong: concise 1-2 sentence summary of the exact bug or misconception.
- whyItHappened: clear explanation of the underlying concept so the student understands why.
- weakTopicIdentified: short 2-5 word topic label.
- correctedCode: clean corrected code or corrected solution.
- practiceTip: 1 concrete tip to avoid this mistake next time.`;

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are an empathetic, technically rigorous programming and defensive cybersecurity mentor.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              whatWentWrong: { type: Type.STRING },
              whyItHappened: { type: Type.STRING },
              weakTopicIdentified: { type: Type.STRING },
              correctedCode: { type: Type.STRING },
              practiceTip: { type: Type.STRING },
            },
            required: ['whatWentWrong', 'whyItHappened', 'weakTopicIdentified', 'correctedCode', 'practiceTip'],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text || '{}').trim());
    return res.json(parsed);
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

// 4. AI Personalized Exercise Generator
app.post('/api/ai/generate-exercise', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  try {
    const {
      bookId = 'cpp',
      bookTitle = 'C++ Programming',
      language = 'cpp',
      lessonTitle = '',
      targetTopic = '',
      difficulty = 'Intermediate',
      weakTopics = [],
    } = req.body || {};

    const focus = targetTopic || (Array.isArray(weakTopics) && weakTopics[0]) || lessonTitle || bookTitle;
    const runnableLang = language === 'security' ? 'python' : language;

    const prompt = `Create 1 personalized, self-contained coding exercise for a student studying "${bookTitle}" (focusing on "${focus}", difficulty: ${difficulty}).
Requirements:
- Must compile and run cleanly in a standalone ${runnableLang} file (${language === 'cpp' ? 'C++17 with main()' : language === 'c' ? 'C11 with main(void)' : 'Python 3'}) with NO external libraries.
- starterCode should give the student a clean skeleton to complete.
- Provide 2 progressive hints and clear expectedOutputDescription.`;

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You design practical, deterministic coding exercises for C++, Python, C, and defensive cybersecurity.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              difficulty: { type: Type.STRING },
              targetWeakTopic: { type: Type.STRING },
              problemStatement: { type: Type.STRING },
              starterCode: { type: Type.STRING },
              hints: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              expectedOutputDescription: { type: Type.STRING },
            },
            required: [
              'title',
              'difficulty',
              'targetWeakTopic',
              'problemStatement',
              'starterCode',
              'hints',
              'expectedOutputDescription',
            ],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text || '{}').trim());
    return res.json({
      ...parsed,
      bookId,
      language,
    });
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

// 5. AI Exam Mistake Analyzer
app.post('/api/ai/analyze-exam', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  try {
    const {
      bookTitle = '',
      examTitle = '',
      score = 0,
      totalQuestions = 1,
      mistakes = [],
    } = req.body || {};

    const mistakesSummary = Array.isArray(mistakes)
      ? mistakes
          .slice(0, 20)
          .map(
            (m: { topic?: string; question?: string; selectedOption?: string; correctOption?: string }, i: number) =>
              `${i + 1}. Topic: ${m.topic}\nQuestion: ${m.question}\nStudent Answer: ${m.selectedOption}\nCorrect Answer: ${m.correctOption}`
          )
          .join('\n\n')
      : '';

    const prompt = `Analyze this student's exam performance for "${examTitle}" in "${bookTitle}".
Score: ${score}/${totalQuestions}.
Incorrect answers:
${mistakesSummary || 'None — the student scored 100%.'}

Provide:
1. A clear encouraging diagnosis summary.
2. Specific weak topic tags (2 to 4 short tags, or empty if 100%).
3. Concise mistake-by-mistake clarifications.
4. Recommended next study action.`;

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are an expert computer science and defensive cybersecurity examiner on THE FUTURE platform.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              summary: { type: Type.STRING },
              weakTopics: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              remediationSteps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              recommendedAction: { type: Type.STRING },
            },
            required: ['summary', 'weakTopics', 'remediationSteps', 'recommendedAction'],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text || '{}').trim());
    return res.json(parsed);
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

// 6. AI Assignment Grader & Code Reviewer
app.post('/api/ai/grade-code', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  try {
    const {
      language = 'python',
      title = 'Coding Assignment',
      prompt = '',
      code = '',
      runtimeOutput = '',
    } = req.body || {};

    if (!code || String(code).trim().length === 0) {
      return res.status(400).json({ error: 'Code submission cannot be empty.' });
    }

    const gradingPrompt = `Evaluate this student submission for "${title}" (${language}).
Assignment prompt: ${String(prompt).slice(0, 1500)}
Student code:
\`\`\`${language}
${String(code).slice(0, 12000)}
\`\`\`
${runtimeOutput ? `Observed execution output:\n${String(runtimeOutput).slice(0, 1500)}` : ''}

Grade fairly from 0 to 100, explain strengths, identify bugs or edge cases, and suggest one concrete improvement.`;

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: gradingPrompt,
        config: {
          systemInstruction:
            'You are a strict yet supportive programming and defensive security instructor grading student assignments.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.INTEGER },
              passed: { type: Type.BOOLEAN },
              feedback: { type: Type.STRING },
              weakTopic: { type: Type.STRING },
              improvementTip: { type: Type.STRING },
            },
            required: ['score', 'passed', 'feedback', 'weakTopic', 'improvementTip'],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text || '{}').trim());
    const clampedScore = Math.max(0, Math.min(100, Number(parsed.score) || 0));
    return res.json({
      score: clampedScore,
      passed: clampedScore >= 70,
      feedback: parsed.feedback || 'Evaluated successfully.',
      weakTopic: parsed.weakTopic || '',
      improvementTip: parsed.improvementTip || '',
    });
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

// 7. Real Code Execution Sandbox
app.post('/api/code/run', async (req: Request, res: Response) => {
  const { language = 'python', code = '', stdin = '' } = req.body || {};
  const allowedLangs = ['cpp', 'c', 'python', 'security'];
  if (!allowedLangs.includes(language)) {
    return res.status(400).json({ error: 'Unsupported language.' });
  }
  if (typeof code !== 'string' || code.trim().length === 0 || code.length > 15000) {
    return res.status(400).json({ error: 'Code must be between 1 and 15,000 characters.' });
  }

  const safeStdin = typeof stdin === 'string' ? stdin.slice(0, 2000) : '';
  let tmpDir: string | null = null;

  try {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'thefuture-lab-'));

    if (language === 'python' || language === 'security') {
      const scriptPath = path.join(tmpDir, 'main.py');
      fs.writeFileSync(scriptPath, code, 'utf8');
      const start = Date.now();
      const result = await runProcess('python3', ['-I', scriptPath], tmpDir, safeStdin, 3500);
      return res.json({
        ...result,
        durationMs: Date.now() - start,
      });
    }

    const isCpp = language === 'cpp';
    const srcPath = path.join(tmpDir, isCpp ? 'main.cpp' : 'main.c');
    const binPath = path.join(tmpDir, 'program');
    fs.writeFileSync(srcPath, code, 'utf8');

    const compiler = isCpp ? 'g++' : 'gcc';
    const compilerArgs = isCpp
      ? ['-std=c++17', '-O2', '-Wall', srcPath, '-o', binPath]
      : ['-std=c11', '-O2', '-Wall', srcPath, '-o', binPath];

    const start = Date.now();
    const compileRes = await runProcess(compiler, compilerArgs, tmpDir, '', 5000);
    if (compileRes.exitCode !== 0) {
      return res.json({
        stdout: '',
        stderr: compileRes.stderr || 'Compilation failed.',
        exitCode: compileRes.exitCode,
        compileError: true,
        durationMs: Date.now() - start,
      });
    }

    const execRes = await runProcess(binPath, [], tmpDir, safeStdin, 3500);
    return res.json({
      ...execRes,
      durationMs: Date.now() - start,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Sandbox execution failed.';
    return res.status(500).json({ error: msg });
  } finally {
    if (tmpDir && fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }
});

// 8. Automated Test Case Suite Runner (for Code Lab Exercises & Competitions)
app.post('/api/code/test', async (req: Request, res: Response) => {
  const { language = 'python', code = '', tests = [] } = req.body || {};
  const allowedLangs = ['cpp', 'c', 'python', 'security'];
  if (!allowedLangs.includes(language)) {
    return res.status(400).json({ error: 'Unsupported language.' });
  }
  if (typeof code !== 'string' || code.trim().length === 0 || code.length > 15000) {
    return res.status(400).json({ error: 'Code must be between 1 and 15,000 characters.' });
  }
  if (!Array.isArray(tests) || tests.length === 0 || tests.length > 6) {
    return res.status(400).json({ error: 'Provide between 1 and 6 test cases.' });
  }

  let tmpDir: string | null = null;
  try {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'thefuture-test-'));
    let command = 'python3';
    let baseArgs: string[] = [];

    if (language === 'python' || language === 'security') {
      const scriptPath = path.join(tmpDir, 'main.py');
      fs.writeFileSync(scriptPath, code, 'utf8');
      baseArgs = ['-I', scriptPath];
    } else {
      const isCpp = language === 'cpp';
      const srcPath = path.join(tmpDir, isCpp ? 'main.cpp' : 'main.c');
      const binPath = path.join(tmpDir, 'program');
      fs.writeFileSync(srcPath, code, 'utf8');

      const compiler = isCpp ? 'g++' : 'gcc';
      const compilerArgs = isCpp
        ? ['-std=c++17', '-O2', '-Wall', srcPath, '-o', binPath]
        : ['-std=c11', '-O2', '-Wall', srcPath, '-o', binPath];
      const compileRes = await runProcess(compiler, compilerArgs, tmpDir, '', 5000);
      if (compileRes.exitCode !== 0) {
        return res.json({
          compileError: true,
          stderr: compileRes.stderr || 'Compilation failed.',
          passedCount: 0,
          totalCount: tests.length,
          results: tests.map((t: { name?: string; expectedStdout?: string }, idx: number) => ({
            name: String(t.name || `Test ${idx + 1}`).slice(0, 80),
            passed: false,
            actualStdout: '',
            expectedStdout: String(t.expectedStdout || ''),
            stderr: compileRes.stderr,
            exitCode: compileRes.exitCode,
          })),
        });
      }
      command = binPath;
      baseArgs = [];
    }

    const results = [];
    let passedCount = 0;

    for (let i = 0; i < tests.length; i++) {
      const t = tests[i] as { name?: string; stdin?: string; expectedStdout?: string };
      const safeStdin = typeof t.stdin === 'string' ? t.stdin.slice(0, 2000) : '';
      const expected = normalizeOut(String(t.expectedStdout || ''));
      const runRes = await runProcess(command, baseArgs, tmpDir, safeStdin, 3000);
      const actual = normalizeOut(runRes.stdout);
      const passed = runRes.exitCode === 0 && actual === expected;
      if (passed) passedCount++;
      results.push({
        name: String(t.name || `Test ${i + 1}`).slice(0, 80),
        passed,
        actualStdout: actual,
        expectedStdout: expected,
        stderr: runRes.stderr,
        exitCode: runRes.exitCode,
      });
    }

    return res.json({
      compileError: false,
      passedCount,
      totalCount: tests.length,
      results,
    });
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Test runner failed.';
    return res.status(500).json({ error: msg });
  } finally {
    if (tmpDir && fs.existsSync(tmpDir)) {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  }
});

// 9. AI Code Reviewer (Deep Bug, Security & Style Review + Refactored Code)
app.post('/api/ai/review-code', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  try {
    const { language = 'cpp', code = '', goal = '' } = req.body || {};
    if (!String(code).trim()) {
      return res.status(400).json({ error: 'Please provide code to review.' });
    }

    const prompt = `Review this ${String(language).slice(0, 30)} code written by a student on THE FUTURE platform.
${goal ? `Student goal/context: ${String(goal).slice(0, 400)}\n` : ''}
Code:
\`\`\`${language}
${String(code).slice(0, 12000)}
\`\`\`

Perform a thorough senior engineer review:
- overallVerdict: concise 2-sentence engineering assessment.
- codeQualityScore: integer 0-100 reflecting correctness, safety, clarity, and efficiency.
- strengths: 2-3 specific things done well.
- issues: array of up to 5 concrete bugs, edge cases, memory risks, or style weaknesses (each with area, severity "High"|"Medium"|"Low", problem, fix).
- complexityAndSecurity: brief note on time/space complexity and defensive/memory safety.
- improvedCode: clean, complete improved version of the student's code.`;

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You are a senior software & defensive security code reviewer mentoring learners on C++, Python, C, and Cybersecurity.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              overallVerdict: { type: Type.STRING },
              codeQualityScore: { type: Type.INTEGER },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              issues: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    area: { type: Type.STRING },
                    severity: { type: Type.STRING },
                    problem: { type: Type.STRING },
                    fix: { type: Type.STRING },
                  },
                  required: ['area', 'severity', 'problem', 'fix'],
                },
              },
              complexityAndSecurity: { type: Type.STRING },
              improvedCode: { type: Type.STRING },
            },
            required: ['overallVerdict', 'codeQualityScore', 'strengths', 'issues', 'complexityAndSecurity', 'improvedCode'],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text || '{}').trim());
    return res.json(parsed);
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

// 10a. AI Learning Level Placement Test Generator
app.post('/api/ai/placement-test', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  try {
    const { focusTrack = 'all' } = req.body || {};
    const scope =
      focusTrack === 'all'
        ? 'balanced across C++ Programming, Python Programming, C Programming, and Defensive Cybersecurity (2 questions per subject = 8 total)'
        : `focused on ${String(focusTrack).slice(0, 40)} progressing from absolute beginner (Q1-Q2) to intermediate (Q3-Q5) to advanced (Q6-Q8)`;

    const prompt = `Create an 8-question intelligent diagnostic placement test ${scope}.
Each question must test genuine understanding (not trivia) with 4 distinct options, a valid correctIndex (0..3), difficulty ("Beginner"|"Intermediate"|"Advanced"), bookId ("cpp"|"python"|"c"|"cybersecurity"), topic, and concise explanation.`;

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'You design calibrated computer science and defensive cybersecurity diagnostic placement exams.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              testTitle: { type: Type.STRING },
              questions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    id: { type: Type.STRING },
                    bookId: { type: Type.STRING },
                    difficulty: { type: Type.STRING },
                    topic: { type: Type.STRING },
                    prompt: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                  },
                  required: ['id', 'bookId', 'difficulty', 'topic', 'prompt', 'options', 'correctIndex', 'explanation'],
                },
              },
            },
            required: ['testTitle', 'questions'],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text || '{"questions":[]}').trim());
    return res.json(parsed);
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

// 10b. AI Learning Level Placement Evaluator
app.post('/api/ai/evaluate-placement', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  try {
    const { focusTrack = 'all', resultsSummary = [], score = 0, total = 8 } = req.body || {};
    const prompt = `Evaluate this student's placement diagnostic (${score}/${total}, chosen focus: ${focusTrack}).
Question breakdown:
${Array.isArray(resultsSummary) ? resultsSummary.map((r: { difficulty?: string; bookId?: string; topic?: string; correct?: boolean }) => `- [${r.bookId} / ${r.difficulty}] ${r.topic}: ${r.correct ? 'CORRECT' : 'MISSED'}`).join('\n') : ''}

Determine:
- recommendedLevel: "Absolute Beginner" | "Foundations" | "Intermediate" | "Advanced"
- recommendedBookId: "cpp" | "python" | "c" | "cybersecurity"
- recommendedChapterNumber: integer 1..5
- readinessSummary: 2-3 sentence honest placement evaluation
- strengthAreas: 2-3 areas
- gapsToAddress: 2-3 concrete gaps
- startingPlan: 3 immediate steps for Week 1.`;

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: 'You are an academic placement advisor on THE FUTURE platform.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendedLevel: { type: Type.STRING },
              recommendedBookId: { type: Type.STRING },
              recommendedChapterNumber: { type: Type.INTEGER },
              readinessSummary: { type: Type.STRING },
              strengthAreas: { type: Type.ARRAY, items: { type: Type.STRING } },
              gapsToAddress: { type: Type.ARRAY, items: { type: Type.STRING } },
              startingPlan: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: [
              'recommendedLevel',
              'recommendedBookId',
              'recommendedChapterNumber',
              'readinessSummary',
              'strengthAreas',
              'gapsToAddress',
              'startingPlan',
            ],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text || '{}').trim());
    return res.json(parsed);
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

// 11. AI Study Companion (Daily Goals & Schedule Organizer)
app.post('/api/ai/study-companion', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  try {
    const {
      studentName = 'Student',
      dailyGoalMinutes = 30,
      completedLessonsCount = 0,
      weakTopics = [],
      studyRequest = '',
    } = req.body || {};

    const prompt = `Build a personalized daily learning schedule and actionable task list for ${String(studentName).slice(0, 60)}.
Daily budget: ${dailyGoalMinutes} minutes/day.
Completed lessons so far: ${completedLessonsCount}.
Tracked weak topics: ${Array.isArray(weakTopics) && weakTopics.length > 0 ? weakTopics.join(', ') : 'none yet'}.
Student request: "${String(studyRequest || 'Organize my next 5 days of learning across C++, Python, C, or Cybersecurity.').slice(0, 800)}"

Return structured guidance:
- coachGreeting: concise encouraging 2-sentence plan intro.
- recommendedDailyMinutes: integer between 15 and 180.
- schedule: 3 to 5 daily blocks (each with dayLabel, focusTrack, activityTitle, minutes, objective).
- suggestedTasks: 3 to 5 crisp checklist items the student can add directly to their study tracker.`;

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: 'You are an organized, encouraging AI Study Companion helping learners stay consistent without burnout.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              coachGreeting: { type: Type.STRING },
              recommendedDailyMinutes: { type: Type.INTEGER },
              schedule: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    dayLabel: { type: Type.STRING },
                    focusTrack: { type: Type.STRING },
                    activityTitle: { type: Type.STRING },
                    minutes: { type: Type.INTEGER },
                    objective: { type: Type.STRING },
                  },
                  required: ['dayLabel', 'focusTrack', 'activityTitle', 'minutes', 'objective'],
                },
              },
              suggestedTasks: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['coachGreeting', 'recommendedDailyMinutes', 'schedule', 'suggestedTasks'],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text || '{}').trim());
    return res.json(parsed);
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

// 12. AI Project Generator
app.post('/api/ai/generate-project', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  try {
    const {
      bookId = 'python',
      level = 'Beginner',
      completedLessonsCount = 0,
      weakTopics = [],
      interest = '',
    } = req.body || {};

    const runnableLang = bookId === 'cybersecurity' ? 'python' : bookId;
    const prompt = `Recommend and design 1 practical hands-on portfolio project for a ${level} student on THE FUTURE studying "${bookId}" (completed ${completedLessonsCount} lessons; weak topics: ${Array.isArray(weakTopics) && weakTopics.length ? weakTopics.join(', ') : 'fundamentals'}).
${interest ? `Student topic interest: ${String(interest).slice(0, 300)}` : ''}
Requirements:
- starterCode must be clean, runnable ${runnableLang} code using standard libraries only.
- Include 4 concrete build milestones and 3 verification criteria.
- For cybersecurity, strictly design ethical defensive tools (e.g., log analyzer, header validator, password entropy auditor).`;

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: 'You design practical, resume-worthy coding and defensive cybersecurity projects.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              difficulty: { type: Type.STRING },
              estimatedMinutes: { type: Type.INTEGER },
              whyThisFitsYou: { type: Type.STRING },
              overview: { type: Type.STRING },
              skillsPracticed: { type: Type.ARRAY, items: { type: Type.STRING } },
              milestones: { type: Type.ARRAY, items: { type: Type.STRING } },
              starterCode: { type: Type.STRING },
              verificationChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: [
              'title',
              'difficulty',
              'estimatedMinutes',
              'whyThisFitsYou',
              'overview',
              'skillsPracticed',
              'milestones',
              'starterCode',
              'verificationChecklist',
            ],
          },
        },
      })
    );

    const parsed = JSON.parse((response.text || '{}').trim());
    return res.json({ ...parsed, bookId, language: runnableLang });
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

// 13. AI Technical Interview Simulator
app.post('/api/ai/interview', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  try {
    const {
      action = 'start',
      track = 'C++ Systems Engineer',
      difficulty = 'Junior',
      roundType = 'Conceptual & Problem Solving',
      question = '',
      studentAnswer = '',
      turnNumber = 1,
    } = req.body || {};

    if (action === 'start') {
      const prompt = `Start a simulated technical interview for role: "${String(track).slice(0, 80)}", level: "${difficulty}", round: "${roundType}".
Ask Question #1 clearly, concisely, and realistically, plus provide what the interviewer is listening for (listeningFor) and a short topicTag.`;

      const response = await callGeminiWithRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction:
              'You are a senior technical interviewer conducting fair, realistic programming and defensive cybersecurity interviews.',
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                interviewerIntro: { type: Type.STRING },
                question: { type: Type.STRING },
                topicTag: { type: Type.STRING },
                listeningFor: { type: Type.STRING },
              },
              required: ['interviewerIntro', 'question', 'topicTag', 'listeningFor'],
            },
          },
        })
      );
      return res.json(JSON.parse((response.text || '{}').trim()));
    }

    if (!String(studentAnswer).trim()) {
      return res.status(400).json({ error: 'Please write your interview answer before submitting.' });
    }

    const evalPrompt = `Technical Interview Evaluation (Role: ${track}, Level: ${difficulty}, Round: ${roundType}, Turn ${turnNumber}/4).
Question asked: ${String(question).slice(0, 1200)}
Candidate answer:
${String(studentAnswer).slice(0, 4000)}

Evaluate honestly on a 0–10 scale:
- scoreOutOf10: integer 0..10
- verdict: "Strong Hire Signal" | "Solid Answer" | "Needs Depth" | "Fundamental Gap"
- strengths: 1-3 specific strengths
- gaps: 1-3 specific gaps or missed edge cases
- idealAnswerOutline: concise model answer showing what a great candidate says
- nextQuestion: the next deeper follow-up question (Question #${Number(turnNumber) + 1})
- nextTopicTag: 2-4 word topic tag for the next question.`;

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: evalPrompt,
        config: {
          systemInstruction:
            'You are a fair, constructive senior technical interviewer giving actionable feedback.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              scoreOutOf10: { type: Type.INTEGER },
              verdict: { type: Type.STRING },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              gaps: { type: Type.ARRAY, items: { type: Type.STRING } },
              idealAnswerOutline: { type: Type.STRING },
              nextQuestion: { type: Type.STRING },
              nextTopicTag: { type: Type.STRING },
            },
            required: ['scoreOutOf10', 'verdict', 'strengths', 'gaps', 'idealAnswerOutline', 'nextQuestion', 'nextTopicTag'],
          },
        },
      })
    );
    return res.json(JSON.parse((response.text || '{}').trim()));
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

// 14. AI Smart Revision Generator
app.post('/api/ai/smart-revision', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  try {
    const {
      completedLessons = [],
      weakTopics = [],
      examSummary = '',
      mistakeTopics = [],
    } = req.body || {};

    const prompt = `Create a Smart Revision session tailored to this student's real activity:
Completed lessons: ${Array.isArray(completedLessons) && completedLessons.length ? completedLessons.slice(0, 30).join(', ') : 'Beginner starting lessons'}
Weak topics: ${Array.isArray(weakTopics) && weakTopics.length ? weakTopics.join(', ') : 'None yet'}
Recent mistake topics: ${Array.isArray(mistakeTopics) && mistakeTopics.length ? mistakeTopics.slice(0, 10).join(', ') : 'None'}
Recent exam performance: ${String(examSummary || 'No exams taken yet').slice(0, 800)}

Produce:
- sessionTitle: crisp revision session title
- focusReason: why these topics were chosen for revision today
- recapCards: 3 concise key concept summaries (title, rule, miniExample)
- checkQuestions: 4 quick interactive check questions (prompt, options [4], correctIndex, explanation, topic).`;

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: 'You design high-retention spaced-repetition revision sessions for CS and defensive security students.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              sessionTitle: { type: Type.STRING },
              focusReason: { type: Type.STRING },
              recapCards: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    title: { type: Type.STRING },
                    rule: { type: Type.STRING },
                    miniExample: { type: Type.STRING },
                  },
                  required: ['title', 'rule', 'miniExample'],
                },
              },
              checkQuestions: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    prompt: { type: Type.STRING },
                    options: { type: Type.ARRAY, items: { type: Type.STRING } },
                    correctIndex: { type: Type.INTEGER },
                    explanation: { type: Type.STRING },
                    topic: { type: Type.STRING },
                  },
                  required: ['prompt', 'options', 'correctIndex', 'explanation', 'topic'],
                },
              },
            },
            required: ['sessionTitle', 'focusReason', 'recapCards', 'checkQuestions'],
          },
        },
      })
    );

    return res.json(JSON.parse((response.text || '{}').trim()));
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

// 15. AI Mind Map Tree Generator
app.post('/api/ai/mindmap', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  try {
    const { title = '', bookTitle = 'Computer Science', content = '' } = req.body || {};
    if (!String(title || content).trim()) {
      return res.status(400).json({ error: 'Provide a topic or lesson content to map.' });
    }

    const prompt = `Convert "${String(title).slice(0, 140)}" (${String(bookTitle).slice(0, 80)}) into a clear hierarchical Mind Map.
Context:
${String(content).slice(0, 3000)}

Structure:
- rootLabel: central concept (2-4 words)
- rootSummary: 1-sentence core idea
- branches: 4 main branches (each with label, summary, and 2-3 subNodes [{ label, detail }]).`;

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: 'You convert technical lessons into crystal-clear hierarchical concept mind maps.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              rootLabel: { type: Type.STRING },
              rootSummary: { type: Type.STRING },
              branches: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    label: { type: Type.STRING },
                    summary: { type: Type.STRING },
                    subNodes: {
                      type: Type.ARRAY,
                      items: {
                        type: Type.OBJECT,
                        properties: {
                          label: { type: Type.STRING },
                          detail: { type: Type.STRING },
                        },
                        required: ['label', 'detail'],
                      },
                    },
                  },
                  required: ['label', 'summary', 'subNodes'],
                },
              },
            },
            required: ['rootLabel', 'rootSummary', 'branches'],
          },
        },
      })
    );

    return res.json(JSON.parse((response.text || '{}').trim()));
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

// 16. AI Learning Analytics Report Generator
app.post('/api/ai/learning-analytics', async (req: Request, res: Response) => {
  const ai = getGeminiClient();
  if (!ai) {
    return res.status(503).json({
      error: 'Gemini API key is not configured. Add GEMINI_API_KEY in Settings > Secrets.',
    });
  }

  try {
    const {
      studentName = 'Student',
      completedLessonsCount = 0,
      totalLessonsCount = 73,
      xp = 0,
      streakDays = 0,
      studyMinutes = 0,
      trackBreakdown = [],
      examResults = [],
      weakTopics = [],
      projectsCount = 0,
      labsCount = 0,
    } = req.body || {};

    const prompt = `Generate a meaningful, data-honest AI Learning Analytics Report for ${String(studentName).slice(0, 60)}.
Real recorded metrics (NEVER invent fake accomplishments—if numbers are 0, state clearly that the student is starting out and guide their next step):
- Completed lessons: ${completedLessonsCount}/${totalLessonsCount}
- XP: ${xp}, Streak: ${streakDays} days, Study time: ${studyMinutes} minutes
- Projects completed: ${projectsCount}, Cyber Labs solved: ${labsCount}
- Track breakdown: ${JSON.stringify(trackBreakdown).slice(0, 800)}
- Recent exams: ${JSON.stringify((examResults || []).slice(0, 8)).slice(0, 1000)}
- Tracked weak topics: ${Array.isArray(weakTopics) && weakTopics.length ? weakTopics.join(', ') : 'None yet'}

Return:
- executiveSummary: 2-3 sentence honest evaluation based strictly on the numbers above.
- strengths: 2-3 verified strengths (or beginner readiness notes if 0).
- weaknesses: 2-3 concrete gaps or areas needing focus.
- improvementTrajectory: 2 sentences on pacing, consistency, and momentum.
- nextWeekPlan: 3 prioritized concrete actions.`;

    const response = await callGeminiWithRetry(() =>
      ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction: 'You are an educational data analyst producing accurate, encouraging progress reports grounded strictly in real telemetry.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              executiveSummary: { type: Type.STRING },
              strengths: { type: Type.ARRAY, items: { type: Type.STRING } },
              weaknesses: { type: Type.ARRAY, items: { type: Type.STRING } },
              improvementTrajectory: { type: Type.STRING },
              nextWeekPlan: { type: Type.ARRAY, items: { type: Type.STRING } },
            },
            required: ['executiveSummary', 'strengths', 'weaknesses', 'improvementTrajectory', 'nextWeekPlan'],
          },
        },
      })
    );

    return res.json(JSON.parse((response.text || '{}').trim()));
  } catch (err) {
    return handleGeminiError(res, err);
  }
});

async function startServer() {
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`THE FUTURE platform listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
