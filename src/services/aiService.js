async function postJson(url, payload) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

export function askAiTutor(payload) {
  return postJson('/api/ai/tutor', payload);
}

export function diagnoseStudentWithAi(payload) {
  return postJson('/api/ai/diagnose-student', payload);
}

export function analyzeMistakeWithAi(payload) {
  return postJson('/api/ai/analyze-mistake', payload);
}

export function generatePersonalizedExercise(payload) {
  return postJson('/api/ai/generate-exercise', payload);
}

export function analyzeExamWithAi(payload) {
  return postJson('/api/ai/analyze-exam', payload);
}

export function gradeAssignmentWithAi(payload) {
  return postJson('/api/ai/grade-code', payload);
}

export function runCodeInSandbox(payload) {
  return postJson('/api/code/run', payload);
}

export function runCodeTests(payload) {
  return postJson('/api/code/test', payload);
}

export function askPdfAssistant(payload) {
  return postJson('/api/ai/pdf-assistant', payload);
}

export function generateFlashcardsWithAi(payload) {
  return postJson('/api/ai/flashcards', payload);
}

export function synthesizeSpeechWithAi(payload) {
  return postJson('/api/ai/tts', payload);
}

export function transcribeAudioWithAi(payload) {
  return postJson('/api/ai/transcribe', payload);
}

export function reviewCodeWithAi(payload) {
  return postJson('/api/ai/review-code', payload);
}

export function generatePlacementTestWithAi(payload) {
  return postJson('/api/ai/placement-test', payload);
}

export function evaluatePlacementTestWithAi(payload) {
  return postJson('/api/ai/evaluate-placement', payload);
}

export function askStudyCompanionWithAi(payload) {
  return postJson('/api/ai/study-companion', payload);
}

export function generateAiProject(payload) {
  return postJson('/api/ai/generate-project', payload);
}

export function runAiInterviewTurn(payload) {
  return postJson('/api/ai/interview', payload);
}

export function generateSmartRevisionWithAi(payload) {
  return postJson('/api/ai/smart-revision', payload);
}

export function generateMindMapWithAi(payload) {
  return postJson('/api/ai/mindmap', payload);
}

export function generateLearningAnalyticsWithAi(payload) {
  return postJson('/api/ai/learning-analytics', payload);
}
