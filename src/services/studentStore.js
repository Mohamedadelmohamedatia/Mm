import {
  auth,
  db,
  googleProvider,
  signInWithPopup,
  signOut,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  addDoc,
  deleteDoc,
  collection,
  query,
  where,
  orderBy,
  limit,
  getDocs,
  onSnapshot,
  serverTimestamp,
  increment,
  OperationType,
  handleFirestoreError,
} from './firebase.js';

const LEGACY_STORAGE_KEY = 'the_future_student_state_v1';
const LOCAL_STORAGE_KEY = 'the_future_student_state_v2';

export const ADMIN_EMAIL = 'mohhamada885@gmail.com';

export const DEFAULT_LOCAL_STATE = {
  profile: {
    uid: 'local-student',
    displayName: 'New Student',
    email: '',
    bio: 'Starting from absolute beginner level across C++, Python, C, and Cybersecurity.',
    trackFocus: 'all',
    xp: 0,
    rating: 0,
    streakDays: 0,
    lastActiveDate: null,
    studyMinutes: 0,
    dailyGoalMinutes: 30,
    completedLessons: [],
    completedProjects: [],
    completedLabs: [],
    completedCompetitions: [],
    completedDailyDates: [],
    recommendedLevel: null,
    weakTopics: [],
    themePreference: 'dark',
    isLocalGuest: true,
  },
  examResults: [],
  assignments: [],
  history: [],
  mistakeHistory: [],
  placementResult: null,
  savedLessons: [],
  notes: [],
  flashcardDecks: [],
  studyTasks: [],
  weeklyActivity: {},
  notifications: [
    {
      id: 'notif-welcome',
      title: 'Welcome to THE FUTURE',
      message: 'Start your learning journey from Lesson 1 in C++, Python, C, or Cybersecurity.',
      time: 'Just now',
      read: false,
    },
  ],
  discussions: [],
};

export function loadLocalState() {
  try {
    if (localStorage.getItem(LEGACY_STORAGE_KEY)) {
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    }

    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return structuredClone(DEFAULT_LOCAL_STATE);
    const parsed = JSON.parse(raw);
    return {
      ...structuredClone(DEFAULT_LOCAL_STATE),
      ...parsed,
      profile: {
        ...DEFAULT_LOCAL_STATE.profile,
        ...(parsed.profile || {}),
      },
    };
  } catch {
    return structuredClone(DEFAULT_LOCAL_STATE);
  }
}

export function saveLocalState(state) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export async function signInWithGoogle() {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function signOutStudent() {
  await signOut(auth);
}

export async function checkIsAdminRemote(firebaseUser) {
  if (!firebaseUser) return false;
  if (
    firebaseUser.emailVerified &&
    String(firebaseUser.email || '').toLowerCase() === ADMIN_EMAIL
  ) {
    return true;
  }
  try {
    const snap = await getDoc(doc(db, 'admins', firebaseUser.uid));
    return snap.exists() && snap.data()?.role === 'admin';
  } catch {
    return false;
  }
}

export async function fetchOrCreateUserProfile(firebaseUser, fallbackProfile) {
  const uid = firebaseUser.uid;
  const userRef = doc(db, 'users', uid);
  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, `users/${uid}`);
  }

  if (snap.exists()) {
    return { ...snap.data(), isNewUser: false };
  }

  const initialCompleted = Array.isArray(fallbackProfile?.completedLessons)
    ? fallbackProfile.completedLessons.slice(0, 200)
    : [];
  const initialProjects = Array.isArray(fallbackProfile?.completedProjects)
    ? fallbackProfile.completedProjects.slice(0, 100)
    : [];
  const initialLabs = Array.isArray(fallbackProfile?.completedLabs)
    ? fallbackProfile.completedLabs.slice(0, 100)
    : [];
  const initialComps = Array.isArray(fallbackProfile?.completedCompetitions)
    ? fallbackProfile.completedCompetitions.slice(0, 100)
    : [];
  const initialWeak = Array.isArray(fallbackProfile?.weakTopics)
    ? fallbackProfile.weakTopics.slice(0, 30)
    : [];

  const newProfile = {
    uid,
    displayName: (firebaseUser.displayName || 'New Student').slice(0, 80),
    email: (firebaseUser.email || '').slice(0, 160),
    bio: (
      fallbackProfile?.bio ||
      'Starting from absolute beginner level across C++, Python, C, and Cybersecurity.'
    ).slice(0, 300),
    trackFocus: ['cpp', 'python', 'c', 'cybersecurity', 'all'].includes(fallbackProfile?.trackFocus)
      ? fallbackProfile.trackFocus
      : 'all',
    xp: Math.max(0, Math.round(Number(fallbackProfile?.xp) || 0)),
    rating: Math.max(0, Math.round(Number(fallbackProfile?.rating) || 0)),
    streakDays: Math.max(0, Math.round(Number(fallbackProfile?.streakDays) || 0)),
    lastActiveDate: fallbackProfile?.lastActiveDate ? String(fallbackProfile.lastActiveDate).slice(0, 32) : null,
    studyMinutes: Math.max(0, Math.round(Number(fallbackProfile?.studyMinutes) || 0)),
    dailyGoalMinutes: Math.max(5, Math.min(720, Math.round(Number(fallbackProfile?.dailyGoalMinutes) || 30))),
    completedLessons: initialCompleted,
    completedProjects: initialProjects,
    completedLabs: initialLabs,
    completedCompetitions: initialComps,
    completedDailyDates: Array.isArray(fallbackProfile?.completedDailyDates)
      ? fallbackProfile.completedDailyDates.slice(0, 400)
      : [],
    recommendedLevel: fallbackProfile?.recommendedLevel
      ? String(fallbackProfile.recommendedLevel).slice(0, 64)
      : null,
    weakTopics: initialWeak,
    themePreference: fallbackProfile?.themePreference === 'light' ? 'light' : 'dark',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(userRef, newProfile);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `users/${uid}`);
  }

  await syncLeaderboardEntry(uid, {
    displayName: newProfile.displayName,
    trackFocus: newProfile.trackFocus,
    xp: newProfile.xp,
    rating: newProfile.rating,
    streakDays: newProfile.streakDays,
    completedLessonsCount: initialCompleted.length,
    examsPassedCount: 0,
  });

  return {
    ...newProfile,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isNewUser: true,
  };
}

export async function updateUserProfileRemote(uid, updates) {
  const userRef = doc(db, 'users', uid);
  const safePayload = {
    updatedAt: serverTimestamp(),
  };
  if (typeof updates.displayName === 'string') {
    safePayload.displayName = updates.displayName.trim().slice(0, 80) || 'New Student';
  }
  if (typeof updates.bio === 'string') safePayload.bio = updates.bio.trim().slice(0, 300);
  if (['cpp', 'python', 'c', 'cybersecurity', 'all'].includes(updates.trackFocus)) {
    safePayload.trackFocus = updates.trackFocus;
  }
  if (typeof updates.xp === 'number') safePayload.xp = Math.max(0, Math.min(1000000, Math.round(updates.xp)));
  if (typeof updates.rating === 'number') safePayload.rating = Math.max(0, Math.min(10000, Math.round(updates.rating)));
  if (typeof updates.streakDays === 'number') {
    safePayload.streakDays = Math.max(0, Math.min(3650, Math.round(updates.streakDays)));
  }
  if (typeof updates.studyMinutes === 'number') {
    safePayload.studyMinutes = Math.max(0, Math.min(1000000, Math.round(updates.studyMinutes)));
  }
  if (typeof updates.dailyGoalMinutes === 'number') {
    safePayload.dailyGoalMinutes = Math.max(5, Math.min(720, Math.round(updates.dailyGoalMinutes)));
  }
  if (typeof updates.lastActiveDate === 'string' || updates.lastActiveDate === null) {
    safePayload.lastActiveDate = updates.lastActiveDate === null ? null : updates.lastActiveDate.slice(0, 32);
  }
  if (Array.isArray(updates.completedLessons)) safePayload.completedLessons = updates.completedLessons.slice(0, 200);
  if (Array.isArray(updates.completedProjects)) safePayload.completedProjects = updates.completedProjects.slice(0, 100);
  if (Array.isArray(updates.completedLabs)) safePayload.completedLabs = updates.completedLabs.slice(0, 100);
  if (Array.isArray(updates.completedCompetitions)) {
    safePayload.completedCompetitions = updates.completedCompetitions.slice(0, 100);
  }
  if (Array.isArray(updates.completedDailyDates)) {
    safePayload.completedDailyDates = updates.completedDailyDates.slice(0, 400);
  }
  if (typeof updates.recommendedLevel === 'string' || updates.recommendedLevel === null) {
    safePayload.recommendedLevel =
      updates.recommendedLevel === null ? null : updates.recommendedLevel.slice(0, 64);
  }
  if (Array.isArray(updates.weakTopics)) safePayload.weakTopics = updates.weakTopics.slice(0, 30);
  if (updates.themePreference === 'dark' || updates.themePreference === 'light') {
    safePayload.themePreference = updates.themePreference;
  }

  try {
    await updateDoc(userRef, safePayload);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function syncLeaderboardEntry(uid, entry) {
  const ref = doc(db, 'leaderboard', uid);
  const payload = {
    uid,
    displayName: String(entry.displayName || 'New Student').slice(0, 80),
    trackFocus: ['cpp', 'python', 'c', 'cybersecurity', 'all'].includes(entry.trackFocus) ? entry.trackFocus : 'all',
    xp: Math.max(0, Math.min(1000000, Math.round(entry.xp || 0))),
    rating: Math.max(0, Math.min(10000, Math.round(entry.rating || 0))),
    streakDays: Math.max(0, Math.min(3650, Math.round(entry.streakDays || 0))),
    completedLessonsCount: Math.max(0, Math.min(500, Math.round(entry.completedLessonsCount || 0))),
    examsPassedCount: Math.max(0, Math.min(500, Math.round(entry.examsPassedCount || 0))),
    isPublic: true,
    updatedAt: serverTimestamp(),
  };

  try {
    await setDoc(ref, payload);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `leaderboard/${uid}`);
  }
}

export async function fetchUserSubcollections(uid) {
  try {
    const examQ = query(
      collection(db, `users/${uid}/examResults`),
      where('uid', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const assignQ = query(
      collection(db, `users/${uid}/assignments`),
      where('uid', '==', uid),
      orderBy('submittedAt', 'desc'),
      limit(30)
    );
    const histQ = query(
      collection(db, `users/${uid}/history`),
      where('uid', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(40)
    );

    const [examSnap, assignSnap, histSnap] = await Promise.all([
      getDocs(examQ),
      getDocs(assignQ),
      getDocs(histQ),
    ]);

    const formatDoc = (d) => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
        submittedAt: data.submittedAt?.toDate ? data.submittedAt.toDate().toISOString() : undefined,
      };
    };

    return {
      examResults: examSnap.docs.map(formatDoc),
      assignments: assignSnap.docs.map(formatDoc),
      history: histSnap.docs.map(formatDoc),
    };
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `users/${uid}/subcollections`);
  }
}

export async function recordExamResultRemote(uid, examData) {
  const path = `users/${uid}/examResults`;
  try {
    const docRef = await addDoc(collection(db, path), {
      uid,
      bookId: examData.bookId,
      chapterId: String(examData.chapterId).slice(0, 64),
      examTitle: String(examData.examTitle).slice(0, 140),
      examType: examData.examType === 'final_exam' ? 'final_exam' : 'chapter_quiz',
      score: Math.round(examData.score),
      totalQuestions: Math.round(examData.totalQuestions),
      percentage: Math.round(examData.percentage),
      passed: Boolean(examData.passed),
      timeSpentSeconds: Math.round(examData.timeSpentSeconds || 0),
      weakTopics: (examData.weakTopics || []).slice(0, 20),
      aiAnalysis: String(examData.aiAnalysis || '').slice(0, 4000),
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function recordAssignmentRemote(uid, assignData) {
  const path = `users/${uid}/assignments`;
  try {
    const docRef = await addDoc(collection(db, path), {
      uid,
      bookId: assignData.bookId,
      chapterId: String(assignData.chapterId).slice(0, 64),
      lessonId: String(assignData.lessonId).slice(0, 64),
      title: String(assignData.title).slice(0, 140),
      language: assignData.language,
      code: String(assignData.code).slice(0, 15000),
      status: assignData.status === 'graded' ? 'graded' : 'submitted',
      score: Math.round(assignData.score || 0),
      aiFeedback: String(assignData.aiFeedback || '').slice(0, 4000),
      submittedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function recordHistoryRemote(uid, entry) {
  const path = `users/${uid}/history`;
  try {
    const docRef = await addDoc(collection(db, path), {
      uid,
      type: entry.type,
      bookId: entry.bookId,
      title: String(entry.title).slice(0, 140),
      detail: String(entry.detail || '').slice(0, 300),
      xpEarned: Math.max(0, Math.round(entry.xpEarned || 0)),
      createdAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchLeaderboardRemote() {
  try {
    const q = query(
      collection(db, 'leaderboard'),
      where('isPublic', '==', true),
      orderBy('xp', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data());
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'leaderboard');
  }
}

export async function fetchDiscussionsRemote() {
  try {
    const q = query(
      collection(db, 'discussions'),
      where('bookId', 'in', ['cpp', 'python', 'c', 'cybersecurity', 'general']),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, 'discussions');
  }
}

export async function createDiscussionRemote(uid, authorName, post) {
  try {
    const docRef = await addDoc(collection(db, 'discussions'), {
      authorId: uid,
      authorName: String(authorName).slice(0, 80),
      bookId: ['cpp', 'python', 'c', 'cybersecurity', 'general'].includes(post.bookId) ? post.bookId : 'general',
      title: String(post.title).trim().slice(0, 140),
      body: String(post.body).trim().slice(0, 2000),
      helpfulCount: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return docRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'discussions');
  }
}

// =========================================================================
// ADMIN RBAC CONTENT & ANNOUNCEMENT MANAGEMENT
// =========================================================================
export async function fetchAnnouncementsRemote() {
  try {
    const q = query(
      collection(db, 'announcements'),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
  } catch {
    return [];
  }
}

export async function createAnnouncementRemote(uid, item) {
  try {
    const ref = await addDoc(collection(db, 'announcements'), {
      authorId: uid,
      title: String(item.title || '').trim().slice(0, 140),
      message: String(item.message || '').trim().slice(0, 1000),
      priority: ['info', 'important', 'deadline'].includes(item.priority) ? item.priority : 'info',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'announcements');
  }
}

export async function deleteAnnouncementRemote(id) {
  try {
    await deleteDoc(doc(db, 'announcements', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `announcements/${id}`);
  }
}

export async function fetchCustomLessonsRemote() {
  try {
    const q = query(
      collection(db, 'customCourses'),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
  } catch {
    return [];
  }
}

export async function createCustomLessonRemote(uid, item) {
  try {
    const ref = await addDoc(collection(db, 'customCourses'), {
      authorId: uid,
      bookId: ['cpp', 'python', 'c', 'cybersecurity'].includes(item.bookId) ? item.bookId : 'cpp',
      title: String(item.title || '').trim().slice(0, 140),
      level: ['Beginner', 'Intermediate', 'Advanced'].includes(item.level) ? item.level : 'Beginner',
      summary: String(item.summary || '').trim().slice(0, 300),
      body: String(item.body || '').trim().slice(0, 4000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'customCourses');
  }
}

export async function deleteCustomLessonRemote(id) {
  try {
    await deleteDoc(doc(db, 'customCourses', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `customCourses/${id}`);
  }
}

export async function fetchCompetitionsRemote() {
  try {
    const q = query(
      collection(db, 'competitions'),
      orderBy('createdAt', 'desc'),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
  } catch {
    return [];
  }
}

export async function createCompetitionRemote(uid, item) {
  try {
    const ref = await addDoc(collection(db, 'competitions'), {
      authorId: uid,
      title: String(item.title || '').trim().slice(0, 140),
      language: ['cpp', 'python', 'c', 'security'].includes(item.language) ? item.language : 'python',
      xpReward: Math.max(20, Math.min(1000, Math.round(Number(item.xpReward) || 100))),
      durationMinutes: Math.max(5, Math.min(120, Math.round(Number(item.durationMinutes) || 15))),
      description: String(item.description || '').trim().slice(0, 1000),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'competitions');
  }
}

export async function deleteCompetitionRemote(id) {
  try {
    await deleteDoc(doc(db, 'competitions', id));
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `competitions/${id}`);
  }
}

// =========================================================================
// MISTAKE HISTORY PERSISTENCE
// =========================================================================
export async function recordMistakeRemote(uid, item) {
  const path = `users/${uid}/mistakes`;
  try {
    const ref = await addDoc(collection(db, path), {
      uid,
      bookId: ['cpp', 'python', 'c', 'cybersecurity'].includes(item.bookId) ? item.bookId : 'cpp',
      topic: String(item.topic || 'General').slice(0, 120),
      questionPrompt: String(item.questionPrompt || '').slice(0, 800),
      selectedAnswer: String(item.selectedAnswer || '').slice(0, 400),
      correctAnswer: String(item.correctAnswer || 'N/A').slice(0, 400),
      explanation: String(item.explanation || '').slice(0, 1200),
      resolved: Boolean(item.resolved),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchUserMistakesRemote(uid) {
  try {
    const q = query(
      collection(db, `users/${uid}/mistakes`),
      where('uid', '==', uid),
      orderBy('createdAt', 'desc'),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
  } catch {
    return [];
  }
}

export async function resolveMistakeRemote(uid, mistakeId, resolved = true) {
  try {
    await updateDoc(doc(db, `users/${uid}/mistakes/${mistakeId}`), {
      resolved: Boolean(resolved),
      updatedAt: serverTimestamp(),
    });
  } catch {
    // ignore if local-only mistake id
  }
}

// =========================================================================
// FAIR CODE BATTLE SUBMISSIONS & STANDINGS
// =========================================================================
export async function fetchBattleSubmissionsRemote(battleId) {
  try {
    const q = query(
      collection(db, 'battleSubmissions'),
      where('isPublic', '==', true),
      orderBy('score', 'desc'),
      limit(50)
    );
    const snap = await getDocs(q);
    const rows = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        submittedAt: data.submittedAt?.toDate ? data.submittedAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
    return battleId ? rows.filter((r) => r.battleId === battleId) : rows;
  } catch {
    return [];
  }
}

export async function submitBattleEntryRemote(uid, displayName, entry) {
  const entryId = `${entry.battleId}_${uid}`;
  const ref = doc(db, 'battleSubmissions', entryId);
  try {
    await setDoc(ref, {
      battleId: String(entry.battleId).slice(0, 128),
      uid,
      displayName: String(displayName || 'Student').slice(0, 80),
      language: ['cpp', 'python', 'c', 'security'].includes(entry.language) ? entry.language : 'python',
      passedCount: Math.max(0, Math.round(Number(entry.passedCount) || 0)),
      totalCount: Math.max(1, Math.round(Number(entry.totalCount) || 1)),
      score: Math.max(0, Math.min(500, Math.round(Number(entry.score) || 0))),
      isPublic: true,
      submittedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `battleSubmissions/${entryId}`);
  }
}

// =========================================================================
// COLLABORATIVE LEARNING GROUPS
// =========================================================================
export async function fetchStudyGroupsRemote() {
  try {
    const q = query(
      collection(db, 'studyGroups'),
      where('track', 'in', ['cpp', 'python', 'c', 'cybersecurity', 'all']),
      orderBy('createdAt', 'desc'),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        ...data,
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
      };
    });
  } catch {
    return [];
  }
}

export async function createStudyGroupRemote(uid, displayName, item) {
  try {
    const groupRef = await addDoc(collection(db, 'studyGroups'), {
      creatorId: uid,
      creatorName: String(displayName || 'Student').slice(0, 80),
      name: String(item.name || '').trim().slice(0, 100),
      track: ['cpp', 'python', 'c', 'cybersecurity', 'all'].includes(item.track) ? item.track : 'all',
      projectGoal: String(item.projectGoal || '').trim().slice(0, 200),
      description: String(item.description || '').trim().slice(0, 600),
      memberCount: 1,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    await setDoc(doc(db, `studyGroups/${groupRef.id}/members/${uid}`), {
      groupId: groupRef.id,
      uid,
      displayName: String(displayName || 'Student').slice(0, 80),
      role: 'creator',
      joinedAt: serverTimestamp(),
    });
    return groupRef.id;
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, 'studyGroups');
  }
}

export async function fetchGroupMembersRemote(groupId) {
  try {
    const q = query(
      collection(db, `studyGroups/${groupId}/members`),
      where('groupId', '==', groupId),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs.map((d) => d.data());
  } catch {
    return [];
  }
}

export async function joinStudyGroupRemote(groupId, uid, displayName) {
  try {
    const memberRef = doc(db, `studyGroups/${groupId}/members/${uid}`);
    const existingSnap = await getDoc(memberRef);
    if (existingSnap.exists()) return;
    await setDoc(memberRef, {
      groupId,
      uid,
      displayName: String(displayName || 'Student').slice(0, 80),
      role: 'member',
      joinedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'studyGroups', groupId), {
      memberCount: increment(1),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `studyGroups/${groupId}/members/${uid}`);
  }
}

export async function leaveStudyGroupRemote(groupId, uid) {
  try {
    await deleteDoc(doc(db, `studyGroups/${groupId}/members/${uid}`));
    await updateDoc(doc(db, 'studyGroups', groupId), {
      memberCount: increment(-1),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.DELETE, `studyGroups/${groupId}/members/${uid}`);
  }
}

export function subscribeGroupMessagesRemote(groupId, onMessages, onErr) {
  const q = query(
    collection(db, `studyGroups/${groupId}/messages`),
    where('groupId', '==', groupId),
    orderBy('createdAt', 'asc'),
    limit(50)
  );
  return onSnapshot(
    q,
    (snap) => {
      const list = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          ...data,
          createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : new Date().toISOString(),
        };
      });
      onMessages(list);
    },
    (err) => {
      if (onErr) onErr(err);
    }
  );
}

export async function sendGroupMessageRemote(groupId, uid, displayName, body, kind = 'chat') {
  try {
    await addDoc(collection(db, `studyGroups/${groupId}/messages`), {
      groupId,
      authorId: uid,
      authorName: String(displayName || 'Student').slice(0, 80),
      body: String(body || '').trim().slice(0, 1500),
      kind: kind === 'milestone' ? 'milestone' : 'chat',
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, `studyGroups/${groupId}/messages`);
  }
}
