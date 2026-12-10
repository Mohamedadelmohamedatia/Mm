import React, { useState, useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import TopNav from './components/TopNav.jsx';
import DashboardView from './components/DashboardView.jsx';
import LibraryOverviewView from './components/LibraryOverviewView.jsx';
import BookReaderView from './components/BookReaderView.jsx';
import ExamCenterView from './components/ExamCenterView.jsx';
import CodeLabView from './components/CodeLabView.jsx';
import AiTeacherView from './components/AiTeacherView.jsx';
import ProfileCertificatesView from './components/ProfileCertificatesView.jsx';
import LeaderboardCommunityView from './components/LeaderboardCommunityView.jsx';
import CyberLabView from './components/CyberLabView.jsx';
import ProjectsCareerView from './components/ProjectsCareerView.jsx';
import StudyToolsView from './components/StudyToolsView.jsx';
import AdminDashboardView from './components/AdminDashboardView.jsx';
import VisualLearningView from './components/VisualLearningView.jsx';
import InterviewSimulatorView from './components/InterviewSimulatorView.jsx';
import AuthModal from './components/AuthModal.jsx';
import FloatingAiWidget from './components/FloatingAiWidget.jsx';
import { SearchModal, NotificationsModal } from './components/SearchNotificationsModals.jsx';
import { getBookById } from './data/curriculum.js';
import { auth, onAuthStateChanged } from './services/firebase.js';
import {
  DEFAULT_LOCAL_STATE,
  loadLocalState,
  saveLocalState,
  signInWithGoogle,
  signOutStudent,
  checkIsAdminRemote,
  fetchOrCreateUserProfile,
  updateUserProfileRemote,
  syncLeaderboardEntry,
  fetchUserSubcollections,
  recordExamResultRemote,
  recordAssignmentRemote,
  recordHistoryRemote,
  fetchLeaderboardRemote,
  fetchDiscussionsRemote,
  createDiscussionRemote,
  fetchAnnouncementsRemote,
  createAnnouncementRemote,
  deleteAnnouncementRemote,
  fetchCustomLessonsRemote,
  createCustomLessonRemote,
  deleteCustomLessonRemote,
  fetchCompetitionsRemote,
  createCompetitionRemote,
  deleteCompetitionRemote,
  recordMistakeRemote,
  fetchUserMistakesRemote,
  resolveMistakeRemote,
} from './services/studentStore.js';

export default function App() {
  const [localState, setLocalState] = useState(() => loadLocalState());
  const [firebaseUser, setFirebaseUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState('');
  const [isAdmin, setIsAdmin] = useState(false);

  const [activeView, setActiveView] = useState('dashboard');
  const [activeBookId, setActiveBookId] = useState('cpp');
  const [activeLessonId, setActiveLessonId] = useState('cpp-1-1');
  const [examTarget, setExamTarget] = useState(null);
  const [codeLabDraft, setCodeLabDraft] = useState(null);

  const [remoteLeaderboard, setRemoteLeaderboard] = useState([]);
  const [remoteDiscussions, setRemoteDiscussions] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [customCourses, setCustomCourses] = useState([]);
  const [customCompetitions, setCustomCompetitions] = useState([]);

  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);

  const theme = localState.profile?.themePreference === 'light' ? 'light' : 'dark';

  // Sync Tailwind .dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  // Persist local state changes
  useEffect(() => {
    saveLocalState(localState);
  }, [localState]);

  // Load public platform content (announcements, custom course modules, competitions, leaderboard, forum)
  useEffect(() => {
    let active = true;
    async function loadPublicContent() {
      const [annRes, modRes, compRes, boardRes, discRes] = await Promise.allSettled([
        fetchAnnouncementsRemote(),
        fetchCustomLessonsRemote(),
        fetchCompetitionsRemote(),
        fetchLeaderboardRemote(),
        fetchDiscussionsRemote(),
      ]);
      if (!active) return;
      if (annRes.status === 'fulfilled') setAnnouncements(annRes.value || []);
      if (modRes.status === 'fulfilled') setCustomCourses(modRes.value || []);
      if (compRes.status === 'fulfilled') setCustomCompetitions(compRes.value || []);
      if (boardRes.status === 'fulfilled' && Array.isArray(boardRes.value) && boardRes.value.length > 0) {
        setRemoteLeaderboard(boardRes.value);
      }
      if (discRes.status === 'fulfilled' && Array.isArray(discRes.value) && discRes.value.length > 0) {
        setRemoteDiscussions(discRes.value);
      }
    }
    loadPublicContent();
    return () => {
      active = false;
    };
  }, []);

  // Firebase Auth Readiness Gate + RBAC Admin check
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      setAuthReady(true);

      if (!user) {
        setIsAdmin(false);
        return;
      }

      try {
        const [adminFlag, profile, sub, mistakes, board, posts, anns, mods, comps] = await Promise.all([
          checkIsAdminRemote(user),
          fetchOrCreateUserProfile(user, localState.profile),
          fetchUserSubcollections(user.uid),
          fetchUserMistakesRemote(user.uid).catch(() => []),
          fetchLeaderboardRemote().catch(() => []),
          fetchDiscussionsRemote().catch(() => []),
          fetchAnnouncementsRemote().catch(() => []),
          fetchCustomLessonsRemote().catch(() => []),
          fetchCompetitionsRemote().catch(() => []),
        ]);

        setIsAdmin(Boolean(adminFlag));
        setLocalState((prev) => ({
          ...prev,
          profile: {
            ...prev.profile,
            ...profile,
            isLocalGuest: false,
          },
          examResults: profile.isNewUser && prev.examResults.length > 0 ? prev.examResults : sub.examResults,
          assignments: profile.isNewUser && prev.assignments.length > 0 ? prev.assignments : sub.assignments,
          history: profile.isNewUser && prev.history.length > 0 ? prev.history : sub.history,
          mistakeHistory:
            Array.isArray(mistakes) && mistakes.length > 0 ? mistakes : prev.mistakeHistory || [],
        }));
        if (board.length > 0) setRemoteLeaderboard(board);
        if (posts.length > 0) setRemoteDiscussions(posts);
        setAnnouncements(anns);
        setCustomCourses(mods);
        setCustomCompetitions(comps);
      } catch (err) {
        console.error('Failed syncing cloud profile:', err);
      }
    });
    return unsubscribe;
  }, []);

  const student = localState.profile;
  const isSignedIn = Boolean(authReady && firebaseUser);

  // Merge real Firestore leaderboard entries with the current student (no fake seed peers)
  const leaderboard = useMemo(() => {
    const map = new Map();
    for (const row of remoteLeaderboard) {
      if (row?.uid && !String(row.uid).startsWith('peer-')) {
        map.set(row.uid, row);
      }
    }
    const passedExams = localState.examResults.filter((r) => r.passed).length;
    map.set(student.uid, {
      uid: student.uid,
      displayName: student.displayName || 'New Student',
      trackFocus: student.trackFocus || 'all',
      xp: student.xp ?? 0,
      rating: student.rating ?? 0,
      streakDays: student.streakDays ?? 0,
      completedLessonsCount: (student.completedLessons || []).length,
      examsPassedCount: passedExams,
      isPublic: true,
    });
    return Array.from(map.values()).sort((a, b) => (b.xp || 0) - (a.xp || 0));
  }, [remoteLeaderboard, student, localState.examResults]);

  const computeNextStreak = (profile) => {
    const today = new Date().toISOString().slice(0, 10);
    const yesterdayDate = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (!profile?.lastActiveDate) {
      return { streakDays: 1, lastActiveDate: today };
    }
    if (profile.lastActiveDate === today) {
      return {
        streakDays: Math.max(1, profile.streakDays || 1),
        lastActiveDate: today,
      };
    }
    if (profile.lastActiveDate === yesterdayDate) {
      return {
        streakDays: (profile.streakDays || 0) + 1,
        lastActiveDate: today,
      };
    }
    return { streakDays: 1, lastActiveDate: today };
  };

  const discussions = useMemo(() => {
    const map = new Map();
    for (const p of localState.discussions || []) map.set(p.id, p);
    for (const p of remoteDiscussions) map.set(p.id, p);
    return Array.from(map.values()).sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [localState.discussions, remoteDiscussions]);

  const pushNotification = (title, message) => {
    setLocalState((prev) => ({
      ...prev,
      notifications: [
        {
          id: `n-${Date.now()}`,
          title,
          message,
          time: 'Just now',
          read: false,
        },
        ...(prev.notifications || []).slice(0, 19),
      ],
    }));
  };

  const handleToggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    setLocalState((prev) => ({
      ...prev,
      profile: { ...prev.profile, themePreference: nextTheme },
    }));
    if (isSignedIn) {
      updateUserProfileRemote(firebaseUser.uid, { themePreference: nextTheme }).catch(() => {});
    }
  };

  const handleOpenBook = (bookId) => {
    const book = getBookById(bookId);
    const firstLesson = book.chapters[0]?.lessons[0];
    setActiveBookId(book.id);
    if (firstLesson) setActiveLessonId(firstLesson.id);
    setActiveView('book-reader');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenLesson = (bookId, lessonId) => {
    setActiveBookId(bookId);
    setActiveLessonId(lessonId);
    setActiveView('book-reader');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleStartExam = (bookId, targetId) => {
    setActiveBookId(bookId);
    setExamTarget({ bookId, targetId, ts: Date.now() });
    setActiveView('exams');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteLesson = async (lesson) => {
    const alreadyDone = (student.completedLessons || []).includes(lesson.id);
    if (alreadyDone) return;

    const updatedCompleted = [...(student.completedLessons || []), lesson.id];
    const nextXp = (student.xp || 0) + 50;
    const nextRating = (student.rating || 0) + 15;
    const { streakDays: nextStreak, lastActiveDate: nextActiveDate } = computeNextStreak(student);

    setLocalState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        completedLessons: updatedCompleted,
        xp: nextXp,
        rating: nextRating,
        streakDays: nextStreak,
        lastActiveDate: nextActiveDate,
      },
      history: [
        {
          id: `hist-${Date.now()}`,
          type: 'lesson',
          bookId: activeBookId,
          title: lesson.title,
          detail: `Completed lesson in ${getBookById(activeBookId).title}`,
          xpEarned: 50,
          createdAt: new Date().toISOString(),
        },
        ...(prev.history || []),
      ],
    }));

    pushNotification('Lesson Completed (+50 XP)', `Finished "${lesson.title}". Keep your streak going!`);

    if (isSignedIn) {
      const uid = firebaseUser.uid;
      await Promise.allSettled([
        updateUserProfileRemote(uid, {
          completedLessons: updatedCompleted,
          xp: nextXp,
          rating: nextRating,
          streakDays: nextStreak,
          lastActiveDate: nextActiveDate,
        }),
        recordHistoryRemote(uid, {
          type: 'lesson',
          bookId: activeBookId,
          title: lesson.title,
          detail: `Completed lesson in ${getBookById(activeBookId).title}`,
          xpEarned: 50,
        }),
        syncLeaderboardEntry(uid, {
          ...student,
          xp: nextXp,
          rating: nextRating,
          streakDays: nextStreak,
          completedLessonsCount: updatedCompleted.length,
          examsPassedCount: localState.examResults.filter((r) => r.passed).length,
        }),
      ]);
    }
  };

  const handleSaveExamResult = async (result) => {
    const xpGain = result.passed ? (result.examType === 'final_exam' ? 200 : 90) : 25;
    const ratingDelta = result.passed ? Math.max(12, Math.round(result.percentage / 3)) : 5;
    const nextXp = (student.xp || 0) + xpGain;
    const nextRating = Math.max(0, (student.rating || 0) + ratingDelta);
    const { streakDays: nextStreak, lastActiveDate: nextActiveDate } = computeNextStreak(student);

    // Merge newly detected weak topics with existing ones
    const weakSet = new Set(student.weakTopics || []);
    if (result.passed) {
      // Remove topics from weak list if scored >= 85%
      if (result.percentage >= 85) {
        (result.weakTopics || []).forEach((t) => weakSet.delete(t));
      }
    } else {
      (result.weakTopics || []).forEach((t) => weakSet.add(t));
    }
    const nextWeak = Array.from(weakSet).slice(0, 20);

    const record = {
      id: `exam-${Date.now()}`,
      ...result,
      createdAt: new Date().toISOString(),
    };

    const rawMistakes = Array.isArray(result.mistakes) ? result.mistakes.slice(0, 15) : [];
    const safeBookId = ['cpp', 'python', 'c', 'cybersecurity'].includes(result.bookId)
      ? result.bookId
      : 'cpp';
    const createdMistakes = rawMistakes.map((m, idx) => ({
      id: `mistake-${Date.now()}-${idx}`,
      bookId: safeBookId,
      topic: String(m.topic || result.examTitle || 'General').slice(0, 120),
      questionPrompt: String(m.question || 'Exam question').slice(0, 800),
      selectedAnswer: String(m.selectedOption || 'No answer selected').slice(0, 400),
      correctAnswer: String(m.correctOption || 'Review explanation').slice(0, 400),
      explanation: String(m.explanation || '').slice(0, 1200),
      resolved: false,
      createdAt: new Date().toISOString(),
    }));

    setLocalState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        xp: nextXp,
        rating: nextRating,
        streakDays: nextStreak,
        lastActiveDate: nextActiveDate,
        weakTopics: nextWeak,
      },
      examResults: [record, ...(prev.examResults || [])],
      mistakeHistory: [...createdMistakes, ...(prev.mistakeHistory || [])].slice(0, 100),
      history: [
        {
          id: `hist-${Date.now()}`,
          type: result.examType === 'final_exam' ? 'exam' : 'quiz',
          bookId: safeBookId,
          title: result.examTitle,
          detail: `Scored ${result.percentage}% (${result.score}/${result.totalQuestions})`,
          xpEarned: xpGain,
          createdAt: new Date().toISOString(),
        },
        ...(prev.history || []),
      ],
    }));

    pushNotification(
      result.passed ? `Exam Passed (${result.percentage}%)` : `Exam Completed (${result.percentage}%)`,
      result.passed
        ? `Earned +${xpGain} XP on ${result.examTitle}.`
        : `Review weak topics and Mistake History to boost your score.`
    );

    if (isSignedIn) {
      const uid = firebaseUser.uid;
      const passedCount = [record, ...localState.examResults].filter((r) => r.passed).length;
      const mistakeSyncs = createdMistakes.slice(0, 10).map((m) =>
        recordMistakeRemote(uid, m).then((remoteId) => ({ localId: m.id, remoteId }))
      );
      const settled = await Promise.allSettled([
        recordExamResultRemote(uid, { ...result, bookId: safeBookId }),
        updateUserProfileRemote(uid, {
          xp: nextXp,
          rating: nextRating,
          streakDays: nextStreak,
          lastActiveDate: nextActiveDate,
          weakTopics: nextWeak,
        }),
        recordHistoryRemote(uid, {
          type: result.examType === 'final_exam' ? 'exam' : 'quiz',
          bookId: safeBookId,
          title: result.examTitle,
          detail: `Scored ${result.percentage}%`,
          xpEarned: xpGain,
        }),
        syncLeaderboardEntry(uid, {
          ...student,
          xp: nextXp,
          rating: nextRating,
          streakDays: nextStreak,
          completedLessonsCount: (student.completedLessons || []).length,
          examsPassedCount: passedCount,
        }),
        ...mistakeSyncs,
      ]);
      const idMap = new Map();
      settled.slice(4).forEach((s) => {
        if (s.status === 'fulfilled' && s.value?.remoteId) {
          idMap.set(s.value.localId, s.value.remoteId);
        }
      });
      if (idMap.size > 0) {
        setLocalState((prev) => ({
          ...prev,
          mistakeHistory: (prev.mistakeHistory || []).map((m) =>
            idMap.has(m.id) ? { ...m, id: idMap.get(m.id) } : m
          ),
        }));
      }
    }
  };

  const handleSaveAssignment = async (assign) => {
    const xpGain = assign.score >= 70 ? 75 : 20;
    const nextXp = (student.xp || 0) + xpGain;
    const nextRating = (student.rating || 0) + (assign.score >= 70 ? 10 : 2);
    const { streakDays: nextStreak, lastActiveDate: nextActiveDate } = computeNextStreak(student);
    const weakSet = new Set(student.weakTopics || []);
    if (assign.score < 70 && assign.weakTopic) {
      weakSet.add(assign.weakTopic);
    }
    const nextWeak = Array.from(weakSet).slice(0, 20);

    const record = {
      id: `assign-${Date.now()}`,
      ...assign,
      submittedAt: new Date().toISOString(),
    };

    setLocalState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        xp: nextXp,
        rating: nextRating,
        streakDays: nextStreak,
        lastActiveDate: nextActiveDate,
        weakTopics: nextWeak,
      },
      assignments: [record, ...(prev.assignments || [])],
      history: [
        {
          id: `hist-${Date.now()}`,
          type: 'assignment',
          bookId: assign.bookId,
          title: assign.title,
          detail: `AI Graded: ${assign.score}/100`,
          xpEarned: xpGain,
          createdAt: new Date().toISOString(),
        },
        ...(prev.history || []),
      ],
    }));

    pushNotification('Assignment Graded', `${assign.title}: ${assign.score}/100 (+${xpGain} XP)`);

    if (isSignedIn) {
      const uid = firebaseUser.uid;
      await Promise.allSettled([
        recordAssignmentRemote(uid, assign),
        updateUserProfileRemote(uid, {
          xp: nextXp,
          rating: nextRating,
          streakDays: nextStreak,
          lastActiveDate: nextActiveDate,
          weakTopics: nextWeak,
        }),
        recordHistoryRemote(uid, {
          type: 'assignment',
          bookId: assign.bookId,
          title: assign.title,
          detail: `AI Graded: ${assign.score}/100`,
          xpEarned: xpGain,
        }),
        syncLeaderboardEntry(uid, {
          ...student,
          xp: nextXp,
          rating: nextRating,
          streakDays: nextStreak,
          completedLessonsCount: (student.completedLessons || []).length,
          examsPassedCount: localState.examResults.filter((r) => r.passed).length,
        }),
      ]);
    }
  };

  const handleUpdateProfile = async (updates) => {
    setLocalState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...updates },
    }));
    if (isSignedIn) {
      const uid = firebaseUser.uid;
      await Promise.allSettled([
        updateUserProfileRemote(uid, updates),
        syncLeaderboardEntry(uid, {
          ...student,
          ...updates,
          completedLessonsCount: (student.completedLessons || []).length,
          examsPassedCount: localState.examResults.filter((r) => r.passed).length,
        }),
      ]);
    }
  };

  const handleSyncWeakTopics = async (newTopics = []) => {
    if (!Array.isArray(newTopics) || newTopics.length === 0) return;
    const merged = Array.from(new Set([...(student.weakTopics || []), ...newTopics])).slice(0, 20);
    setLocalState((prev) => ({
      ...prev,
      profile: { ...prev.profile, weakTopics: merged },
    }));
    if (isSignedIn) {
      updateUserProfileRemote(firebaseUser.uid, { weakTopics: merged }).catch(() => {});
    }
  };

  const handleResolveWeakTopic = async (topicToRemove) => {
    if (!topicToRemove) return;
    const filtered = (student.weakTopics || []).filter(
      (t) => t.toLowerCase() !== topicToRemove.toLowerCase()
    );
    if (filtered.length === (student.weakTopics || []).length) return;
    setLocalState((prev) => ({
      ...prev,
      profile: { ...prev.profile, weakTopics: filtered },
    }));
    pushNotification('Weak Topic Reinforced', `Cleared "${topicToRemove}" through personalized practice!`);
    if (isSignedIn) {
      updateUserProfileRemote(firebaseUser.uid, { weakTopics: filtered }).catch(() => {});
    }
  };

  const handleCreatePost = async (post) => {
    const newPost = {
      id: `disc-${Date.now()}`,
      authorId: student.uid,
      authorName: student.displayName,
      bookId: post.bookId,
      title: post.title,
      body: post.body,
      helpfulCount: 0,
      createdAt: new Date().toISOString(),
    };

    setLocalState((prev) => ({
      ...prev,
      discussions: [newPost, ...(prev.discussions || [])],
    }));

    if (isSignedIn) {
      try {
        await createDiscussionRemote(firebaseUser.uid, student.displayName, post);
      } catch (err) {
        console.error('Discussion post sync failed:', err);
      }
    }
  };

  const handleCompleteProject = async (proj) => {
    const existing = student.completedProjects || [];
    if (existing.includes(proj.id)) return;
    const updated = [...existing, proj.id];
    const xpGain = proj.xpReward || 120;
    const nextXp = (student.xp || 0) + xpGain;
    const nextRating = (student.rating || 0) + 12;
    const { streakDays: nextStreak, lastActiveDate: nextActiveDate } = computeNextStreak(student);

    setLocalState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        completedProjects: updated,
        xp: nextXp,
        rating: nextRating,
        streakDays: nextStreak,
        lastActiveDate: nextActiveDate,
      },
      history: [
        {
          id: `hist-${Date.now()}`,
          type: 'project',
          bookId: proj.bookId || 'cpp',
          title: proj.title,
          detail: `Completed ${proj.difficulty} portfolio project`,
          xpEarned: xpGain,
          createdAt: new Date().toISOString(),
        },
        ...(prev.history || []),
      ],
    }));

    pushNotification(`Project Completed (+${xpGain} XP)`, `Finished "${proj.title}".`);

    if (isSignedIn) {
      const uid = firebaseUser.uid;
      await Promise.allSettled([
        updateUserProfileRemote(uid, {
          completedProjects: updated,
          xp: nextXp,
          rating: nextRating,
          streakDays: nextStreak,
          lastActiveDate: nextActiveDate,
        }),
        recordHistoryRemote(uid, {
          type: 'project',
          bookId: proj.bookId || 'cpp',
          title: proj.title,
          detail: `Completed ${proj.difficulty} project`,
          xpEarned: xpGain,
        }),
        syncLeaderboardEntry(uid, {
          ...student,
          xp: nextXp,
          rating: nextRating,
          streakDays: nextStreak,
          completedLessonsCount: (student.completedLessons || []).length,
          examsPassedCount: localState.examResults.filter((r) => r.passed).length,
        }),
      ]);
    }
  };

  const handleCompleteLab = async (lab) => {
    const existing = student.completedLabs || [];
    if (existing.includes(lab.id)) return;
    const updated = [...existing, lab.id];
    const xpGain = lab.xpReward || 120;
    const nextXp = (student.xp || 0) + xpGain;
    const nextRating = (student.rating || 0) + 10;
    const { streakDays: nextStreak, lastActiveDate: nextActiveDate } = computeNextStreak(student);

    setLocalState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        completedLabs: updated,
        xp: nextXp,
        rating: nextRating,
        streakDays: nextStreak,
        lastActiveDate: nextActiveDate,
      },
      history: [
        {
          id: `hist-${Date.now()}`,
          type: 'cyber_lab',
          bookId: 'cybersecurity',
          title: lab.title,
          detail: `Solved ${lab.category} defensive drill`,
          xpEarned: xpGain,
          createdAt: new Date().toISOString(),
        },
        ...(prev.history || []),
      ],
    }));

    pushNotification(`Cyber Lab Solved (+${xpGain} XP)`, `Verified "${lab.title}".`);

    if (isSignedIn) {
      const uid = firebaseUser.uid;
      await Promise.allSettled([
        updateUserProfileRemote(uid, {
          completedLabs: updated,
          xp: nextXp,
          rating: nextRating,
          streakDays: nextStreak,
          lastActiveDate: nextActiveDate,
        }),
        recordHistoryRemote(uid, {
          type: 'cyber_lab',
          bookId: 'cybersecurity',
          title: lab.title,
          detail: `Solved ${lab.category} defensive drill`,
          xpEarned: xpGain,
        }),
        syncLeaderboardEntry(uid, {
          ...student,
          xp: nextXp,
          rating: nextRating,
          streakDays: nextStreak,
          completedLessonsCount: (student.completedLessons || []).length,
          examsPassedCount: localState.examResults.filter((r) => r.passed).length,
        }),
      ]);
    }
  };

  const handleCompleteCompetition = async (comp) => {
    const existing = student.completedCompetitions || [];
    if (existing.includes(comp.id)) return;
    const updated = [...existing, comp.id];
    const xpGain = comp.xpReward || 150;
    const nextXp = (student.xp || 0) + xpGain;
    const nextRating = (student.rating || 0) + 20;
    const { streakDays: nextStreak, lastActiveDate: nextActiveDate } = computeNextStreak(student);

    setLocalState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        completedCompetitions: updated,
        xp: nextXp,
        rating: nextRating,
        streakDays: nextStreak,
        lastActiveDate: nextActiveDate,
      },
      history: [
        {
          id: `hist-${Date.now()}`,
          type: 'competition',
          bookId: comp.language === 'security' ? 'cybersecurity' : comp.language || 'cpp',
          title: comp.title,
          detail: `Passed all arena test cases`,
          xpEarned: xpGain,
          createdAt: new Date().toISOString(),
        },
        ...(prev.history || []),
      ],
    }));

    pushNotification(`Arena Challenge Cleared (+${xpGain} XP)`, `Passed all tests for "${comp.title}".`);

    if (isSignedIn) {
      const uid = firebaseUser.uid;
      await Promise.allSettled([
        updateUserProfileRemote(uid, {
          completedCompetitions: updated,
          xp: nextXp,
          rating: nextRating,
          streakDays: nextStreak,
          lastActiveDate: nextActiveDate,
        }),
        recordHistoryRemote(uid, {
          type: 'competition',
          bookId: comp.language === 'security' ? 'cybersecurity' : comp.language || 'cpp',
          title: comp.title,
          detail: 'Passed all arena test cases',
          xpEarned: xpGain,
        }),
        syncLeaderboardEntry(uid, {
          ...student,
          xp: nextXp,
          rating: nextRating,
          streakDays: nextStreak,
          completedLessonsCount: (student.completedLessons || []).length,
          examsPassedCount: localState.examResults.filter((r) => r.passed).length,
        }),
      ]);
    }
  };

  const handleResolveMistake = async (mistakeId) => {
    if (!mistakeId) return;
    setLocalState((prev) => ({
      ...prev,
      mistakeHistory: (prev.mistakeHistory || []).map((m) =>
        m.id === mistakeId ? { ...m, resolved: true } : m
      ),
    }));
    pushNotification('Mistake Mastered', 'Marked mistake item as resolved after remediation practice.');
    if (isSignedIn && !String(mistakeId).startsWith('mistake-')) {
      resolveMistakeRemote(firebaseUser.uid, mistakeId, true).catch(() => {});
    }
  };

  const handleSavePlacementResult = async (evalRes) => {
    if (!evalRes) return;
    const safeBookId = ['cpp', 'python', 'c', 'cybersecurity'].includes(evalRes.recommendedBookId)
      ? evalRes.recommendedBookId
      : 'cpp';
    const nextLevel = String(evalRes.recommendedLevel || 'Beginner').slice(0, 64);
    const xpGain = 40;
    const nextXp = (student.xp || 0) + xpGain;
    const { streakDays: nextStreak, lastActiveDate: nextActiveDate } = computeNextStreak(student);

    setLocalState((prev) => ({
      ...prev,
      placementResult: evalRes,
      profile: {
        ...prev.profile,
        recommendedLevel: nextLevel,
        xp: nextXp,
        streakDays: nextStreak,
        lastActiveDate: nextActiveDate,
      },
      history: [
        {
          id: `hist-${Date.now()}`,
          type: 'placement',
          bookId: safeBookId,
          title: `AI Level Test: ${nextLevel}`,
          detail: `Score ${evalRes.score || 0}/${evalRes.totalQuestions || 8} · Start at ${evalRes.startingChapterHint || 'Lesson 1'}`,
          xpEarned: xpGain,
          createdAt: new Date().toISOString(),
        },
        ...(prev.history || []),
      ],
    }));

    pushNotification('AI Level Test Completed', `Recommended starting level: ${nextLevel} (+${xpGain} XP).`);

    if (isSignedIn) {
      const uid = firebaseUser.uid;
      await Promise.allSettled([
        updateUserProfileRemote(uid, {
          recommendedLevel: nextLevel,
          xp: nextXp,
          streakDays: nextStreak,
          lastActiveDate: nextActiveDate,
        }),
        recordHistoryRemote(uid, {
          type: 'placement',
          bookId: safeBookId,
          title: `AI Level Test: ${nextLevel}`,
          detail: `Recommended path: ${evalRes.startingChapterHint || 'Chapter 1'}`,
          xpEarned: xpGain,
        }),
        syncLeaderboardEntry(uid, {
          ...student,
          xp: nextXp,
          streakDays: nextStreak,
          completedLessonsCount: (student.completedLessons || []).length,
          examsPassedCount: localState.examResults.filter((r) => r.passed).length,
        }),
      ]);
    }
  };

  const handleCompleteDailyChallenge = async (daily) => {
    if (!daily?.dateKey) return;
    const existingDates = student.completedDailyDates || [];
    if (existingDates.includes(daily.dateKey)) return;

    const updatedDates = [daily.dateKey, ...existingDates].slice(0, 400);
    const xpGain = daily.xpReward || 120;
    const nextXp = (student.xp || 0) + xpGain;
    const nextRating = (student.rating || 0) + 15;
    const { streakDays: nextStreak, lastActiveDate: nextActiveDate } = computeNextStreak(student);
    const safeBookId = ['cpp', 'python', 'c', 'cybersecurity'].includes(daily.bookId)
      ? daily.bookId
      : daily.language === 'security'
      ? 'cybersecurity'
      : ['cpp', 'python', 'c'].includes(daily.language)
      ? daily.language
      : 'python';

    setLocalState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        completedDailyDates: updatedDates,
        xp: nextXp,
        rating: nextRating,
        streakDays: nextStreak,
        lastActiveDate: nextActiveDate,
      },
      history: [
        {
          id: `hist-${Date.now()}`,
          type: 'daily_challenge',
          bookId: safeBookId,
          title: `Daily Challenge: ${daily.title}`,
          detail: `Completed Challenge of the Day (${daily.dateKey})`,
          xpEarned: xpGain,
          createdAt: new Date().toISOString(),
        },
        ...(prev.history || []),
      ],
    }));

    pushNotification(`Challenge of the Day Solved (+${xpGain} XP)`, `"${daily.title}" verified!`);

    if (isSignedIn) {
      const uid = firebaseUser.uid;
      await Promise.allSettled([
        updateUserProfileRemote(uid, {
          completedDailyDates: updatedDates,
          xp: nextXp,
          rating: nextRating,
          streakDays: nextStreak,
          lastActiveDate: nextActiveDate,
        }),
        recordHistoryRemote(uid, {
          type: 'daily_challenge',
          bookId: safeBookId,
          title: `Daily Challenge: ${daily.title}`,
          detail: `Completed on ${daily.dateKey}`,
          xpEarned: xpGain,
        }),
        syncLeaderboardEntry(uid, {
          ...student,
          xp: nextXp,
          rating: nextRating,
          streakDays: nextStreak,
          completedLessonsCount: (student.completedLessons || []).length,
          examsPassedCount: localState.examResults.filter((r) => r.passed).length,
        }),
      ]);
    }
  };

  const handleCompleteInterview = async (summary) => {
    const xpGain = 100;
    const nextXp = (student.xp || 0) + xpGain;
    const nextRating = (student.rating || 0) + 10;
    const { streakDays: nextStreak, lastActiveDate: nextActiveDate } = computeNextStreak(student);
    const safeBookId = ['cpp', 'python', 'c', 'cybersecurity'].includes(summary?.bookId)
      ? summary.bookId
      : 'cpp';

    setLocalState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        xp: nextXp,
        rating: nextRating,
        streakDays: nextStreak,
        lastActiveDate: nextActiveDate,
      },
      history: [
        {
          id: `hist-${Date.now()}`,
          type: 'interview',
          bookId: safeBookId,
          title: `Mock Interview · ${summary?.trackTitle || safeBookId.toUpperCase()}`,
          detail: `Average Score: ${summary?.averageScore ?? 0}/10`,
          xpEarned: xpGain,
          createdAt: new Date().toISOString(),
        },
        ...(prev.history || []),
      ],
    }));

    pushNotification('Technical Interview Completed (+100 XP)', `Scored ${summary?.averageScore ?? 0}/10 overall.`);

    if (isSignedIn) {
      const uid = firebaseUser.uid;
      await Promise.allSettled([
        updateUserProfileRemote(uid, {
          xp: nextXp,
          rating: nextRating,
          streakDays: nextStreak,
          lastActiveDate: nextActiveDate,
        }),
        recordHistoryRemote(uid, {
          type: 'interview',
          bookId: safeBookId,
          title: `Mock Interview · ${summary?.trackTitle || safeBookId.toUpperCase()}`,
          detail: `Average Score: ${summary?.averageScore ?? 0}/10`,
          xpEarned: xpGain,
        }),
        syncLeaderboardEntry(uid, {
          ...student,
          xp: nextXp,
          rating: nextRating,
          streakDays: nextStreak,
          completedLessonsCount: (student.completedLessons || []).length,
          examsPassedCount: localState.examResults.filter((r) => r.passed).length,
        }),
      ]);
    }
  };

  const handleRecordRevisionHistory = async (info) => {
    const xpGain = 35;
    const nextXp = (student.xp || 0) + xpGain;
    const { streakDays: nextStreak, lastActiveDate: nextActiveDate } = computeNextStreak(student);
    const safeBookId = ['cpp', 'python', 'c', 'cybersecurity'].includes(student.trackFocus)
      ? student.trackFocus
      : 'cpp';

    setLocalState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        xp: nextXp,
        streakDays: nextStreak,
        lastActiveDate: nextActiveDate,
      },
      history: [
        {
          id: `hist-${Date.now()}`,
          type: 'revision',
          bookId: safeBookId,
          title: info?.title || 'Smart Revision Session',
          detail: info?.detail || 'Completed spaced-repetition drill',
          xpEarned: xpGain,
          createdAt: new Date().toISOString(),
        },
        ...(prev.history || []),
      ],
    }));

    pushNotification('Smart Revision Completed (+35 XP)', info?.title || 'Spaced-repetition recall verified.');

    if (isSignedIn) {
      const uid = firebaseUser.uid;
      await Promise.allSettled([
        updateUserProfileRemote(uid, {
          xp: nextXp,
          streakDays: nextStreak,
          lastActiveDate: nextActiveDate,
        }),
        recordHistoryRemote(uid, {
          type: 'revision',
          bookId: safeBookId,
          title: info?.title || 'Smart Revision Session',
          detail: info?.detail || 'Completed spaced-repetition drill',
          xpEarned: xpGain,
        }),
      ]);
    }
  };

  const handleOpenCodeLabDraft = (language, code, title) => {
    setCodeLabDraft({ language, code, title, ts: Date.now() });
    setActiveView('codelab');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleSavedLesson = (lessonId) => {
    if (!lessonId) return;
    setLocalState((prev) => {
      const existing = prev.savedLessons || [];
      const next = existing.includes(lessonId)
        ? existing.filter((id) => id !== lessonId)
        : [lessonId, ...existing];
      return { ...prev, savedLessons: next };
    });
  };

  const handleAddStudyMinutes = (mins) => {
    const safeMins = Math.max(1, Math.round(Number(mins) || 0));
    const todayKey = new Date().toISOString().slice(0, 10);
    const nextTotal = (student.studyMinutes || 0) + safeMins;
    setLocalState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        studyMinutes: nextTotal,
      },
      weeklyActivity: {
        ...(prev.weeklyActivity || {}),
        [todayKey]: ((prev.weeklyActivity || {})[todayKey] || 0) + safeMins,
      },
    }));
    if (isSignedIn) {
      updateUserProfileRemote(firebaseUser.uid, { studyMinutes: nextTotal }).catch(() => {});
    }
  };

  const handleUpdateDailyGoal = (mins) => {
    const safeGoal = Math.max(5, Math.min(720, Math.round(Number(mins) || 30)));
    setLocalState((prev) => ({
      ...prev,
      profile: {
        ...prev.profile,
        dailyGoalMinutes: safeGoal,
      },
    }));
    if (isSignedIn) {
      updateUserProfileRemote(firebaseUser.uid, { dailyGoalMinutes: safeGoal }).catch(() => {});
    }
  };

  const handleSaveNote = (note) => {
    if (!note?.title?.trim() && !note?.content?.trim()) return;
    const item = {
      id: `note-${Date.now()}`,
      title: String(note.title || 'Lesson Note').trim(),
      content: String(note.content || '').trim(),
      bookId: note.bookId || activeBookId || 'cpp',
      createdAt: new Date().toISOString(),
    };
    setLocalState((prev) => ({
      ...prev,
      notes: [item, ...(prev.notes || [])],
    }));
  };

  const handleDeleteNote = (id) => {
    setLocalState((prev) => ({
      ...prev,
      notes: (prev.notes || []).filter((n) => n.id !== id),
    }));
  };

  const handleSaveDeck = (deck) => {
    const item = {
      id: deck.id || `deck-${Date.now()}`,
      title: deck.title || 'AI Flashcard Deck',
      bookId: deck.bookId || 'cpp',
      cards: deck.cards || [],
      createdAt: new Date().toISOString(),
    };
    setLocalState((prev) => ({
      ...prev,
      flashcardDecks: [item, ...(prev.flashcardDecks || [])],
    }));
  };

  const handleAddTask = (title) => {
    if (!title?.trim()) return;
    setLocalState((prev) => ({
      ...prev,
      studyTasks: [
        { id: `task-${Date.now()}`, title: title.trim(), done: false },
        ...(prev.studyTasks || []),
      ],
    }));
  };

  const handleToggleTask = (id) => {
    setLocalState((prev) => ({
      ...prev,
      studyTasks: (prev.studyTasks || []).map((t) =>
        t.id === id ? { ...t, done: !t.done } : t
      ),
    }));
  };

  const handleDeleteTask = (id) => {
    setLocalState((prev) => ({
      ...prev,
      studyTasks: (prev.studyTasks || []).filter((t) => t.id !== id),
    }));
  };

  // Admin RBAC handlers
  const handleCreateAnnouncement = async (item) => {
    if (!isSignedIn || !isAdmin) return;
    await createAnnouncementRemote(firebaseUser.uid, item);
    const refreshed = await fetchAnnouncementsRemote();
    setAnnouncements(refreshed);
    pushNotification('Announcement Published', item.title);
  };

  const handleDeleteAnnouncement = async (id) => {
    if (!isSignedIn || !isAdmin) return;
    await deleteAnnouncementRemote(id);
    setAnnouncements((prev) => prev.filter((a) => a.id !== id));
  };

  const handleCreateCustomLesson = async (item) => {
    if (!isSignedIn || !isAdmin) return;
    await createCustomLessonRemote(firebaseUser.uid, item);
    const refreshed = await fetchCustomLessonsRemote();
    setCustomCourses(refreshed);
  };

  const handleDeleteCustomLesson = async (id) => {
    if (!isSignedIn || !isAdmin) return;
    await deleteCustomLessonRemote(id);
    setCustomCourses((prev) => prev.filter((m) => m.id !== id));
  };

  const handleCreateCompetition = async (item) => {
    if (!isSignedIn || !isAdmin) return;
    await createCompetitionRemote(firebaseUser.uid, item);
    const refreshed = await fetchCompetitionsRemote();
    setCustomCompetitions(refreshed);
  };

  const handleDeleteCompetition = async (id) => {
    if (!isSignedIn || !isAdmin) return;
    await deleteCompetitionRemote(id);
    setCustomCompetitions((prev) => prev.filter((c) => c.id !== id));
  };

  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    setAuthError('');
    try {
      await signInWithGoogle();
      setAuthModalOpen(false);
    } catch (err) {
      setAuthError(err?.message || 'Google Sign-In could not be completed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutStudent();
      setIsAdmin(false);
      setLocalState((prev) => ({
        ...structuredClone(DEFAULT_LOCAL_STATE),
        profile: {
          ...DEFAULT_LOCAL_STATE.profile,
          themePreference: prev.profile?.themePreference || 'dark',
        },
      }));
    } catch (err) {
      console.error('Sign out failed:', err);
    }
  };

  const unreadCount = (localState.notifications || []).filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-[#F4F7F5] text-[#111916] dark:bg-[#050811] dark:text-[#EEF2F7] transition-colors duration-200">
      <TopNav
        activeView={activeView}
        onNavigate={(view) => {
          if (view === 'exams') setExamTarget(null);
          setActiveView(view);
        }}
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenNotifications={() => setNotificationsOpen(true)}
        unreadCount={unreadCount}
        student={student}
        isSignedIn={isSignedIn}
        isAdmin={isAdmin}
        onOpenAuth={() => setAuthModalOpen(true)}
        onSignOut={handleSignOut}
      />

      <AnimatePresence mode="wait">
        <motion.div
          key={activeView}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
        >
          {activeView === 'dashboard' && (
            <DashboardView
              student={student}
              examResults={localState.examResults}
              assignments={localState.assignments}
              leaderboard={leaderboard}
              onOpenBook={handleOpenBook}
              onOpenLesson={handleOpenLesson}
              onNavigate={(v) => setActiveView(v)}
              onStartExam={handleStartExam}
            />
          )}

          {activeView === 'library' && (
            <LibraryOverviewView
              completedLessons={student.completedLessons || []}
              onOpenBook={handleOpenBook}
              onOpenLesson={handleOpenLesson}
              onStartExam={handleStartExam}
            />
          )}

          {activeView === 'book-reader' && (
            <BookReaderView
              bookId={activeBookId}
              selectedLessonId={activeLessonId}
              completedLessons={student.completedLessons || []}
              savedLessons={localState.savedLessons || []}
              customCourses={customCourses}
              student={student}
              onSelectBook={handleOpenBook}
              onSelectLesson={handleOpenLesson}
              onCompleteLesson={handleCompleteLesson}
              onToggleSavedLesson={handleToggleSavedLesson}
              onSaveNote={handleSaveNote}
              onSaveAssignment={handleSaveAssignment}
              onStartExam={handleStartExam}
              onNavigate={(v) => setActiveView(v)}
              onBackDashboard={() => setActiveView('dashboard')}
            />
          )}

          {activeView === 'exams' && (
            <ExamCenterView
              initialBookId={examTarget?.bookId || activeBookId}
              initialTarget={examTarget?.targetId || null}
              examResults={localState.examResults}
              assignments={localState.assignments}
              mistakeHistory={localState.mistakeHistory || []}
              placementResult={localState.placementResult || null}
              onSaveExamResult={handleSaveExamResult}
              onResolveMistake={handleResolveMistake}
              onSavePlacementResult={handleSavePlacementResult}
              onOpenCodeLab={handleOpenCodeLabDraft}
              onOpenLesson={handleOpenLesson}
              onNavigate={(v) => setActiveView(v)}
            />
          )}

          {activeView === 'codelab' && (
            <CodeLabView student={student} initialDraft={codeLabDraft} />
          )}

          {activeView === 'ai-teacher' && (
            <AiTeacherView
              student={student}
              examResults={localState.examResults}
              assignments={localState.assignments}
              activeBookId={activeBookId}
              onSyncWeakTopics={handleSyncWeakTopics}
              onResolveWeakTopic={handleResolveWeakTopic}
              onSaveAssignment={handleSaveAssignment}
              onNavigate={(v) => setActiveView(v)}
            />
          )}

          {activeView === 'visual-learning' && (
            <VisualLearningView onOpenBook={handleOpenBook} />
          )}

          {activeView === 'interview' && (
            <InterviewSimulatorView
              student={student}
              onCompleteInterview={handleCompleteInterview}
            />
          )}

          {activeView === 'cyber-lab' && (
            <CyberLabView
              student={student}
              onCompleteLab={handleCompleteLab}
            />
          )}

          {activeView === 'projects' && (
            <ProjectsCareerView
              student={student}
              onCompleteProject={handleCompleteProject}
              onOpenCodeLab={handleOpenCodeLabDraft}
              onOpenBook={handleOpenBook}
            />
          )}

          {activeView === 'study-tools' && (
            <StudyToolsView
              student={student}
              savedLessons={localState.savedLessons || []}
              notes={localState.notes || []}
              flashcardDecks={localState.flashcardDecks || []}
              studyTasks={localState.studyTasks || []}
              weeklyActivity={localState.weeklyActivity || {}}
              examResults={localState.examResults}
              mistakeHistory={localState.mistakeHistory || []}
              onAddStudyMinutes={handleAddStudyMinutes}
              onSaveNote={handleSaveNote}
              onDeleteNote={handleDeleteNote}
              onSaveDeck={handleSaveDeck}
              onAddTask={handleAddTask}
              onToggleTask={handleToggleTask}
              onDeleteTask={handleDeleteTask}
              onUpdateDailyGoal={handleUpdateDailyGoal}
              onResolveWeakTopic={handleResolveWeakTopic}
              onRecordRevisionHistory={handleRecordRevisionHistory}
              onOpenLesson={handleOpenLesson}
            />
          )}

          {activeView === 'profile' && (
            <ProfileCertificatesView
              student={student}
              examResults={localState.examResults}
              assignments={localState.assignments}
              history={localState.history}
              savedLessons={localState.savedLessons || []}
              mistakeHistory={localState.mistakeHistory || []}
              weeklyActivity={localState.weeklyActivity || {}}
              onUpdateProfile={handleUpdateProfile}
              onOpenAuth={() => setAuthModalOpen(true)}
              onOpenLesson={handleOpenLesson}
              isSignedIn={isSignedIn}
            />
          )}

          {activeView === 'community' && (
            <LeaderboardCommunityView
              leaderboard={leaderboard}
              discussions={discussions}
              examResults={localState.examResults}
              customCompetitions={customCompetitions}
              student={student}
              isSignedIn={isSignedIn}
              onCreatePost={handleCreatePost}
              onCompleteCompetition={handleCompleteCompetition}
              onCompleteDailyChallenge={handleCompleteDailyChallenge}
              onOpenCodeLab={handleOpenCodeLabDraft}
              onOpenAuth={() => setAuthModalOpen(true)}
            />
          )}

          {activeView === 'admin' && (
            <AdminDashboardView
              student={student}
              isAdmin={isAdmin}
              isSignedIn={isSignedIn}
              leaderboard={leaderboard}
              discussions={discussions}
              announcements={announcements}
              customCourses={customCourses}
              competitions={customCompetitions}
              onCreateAnnouncement={handleCreateAnnouncement}
              onDeleteAnnouncement={handleDeleteAnnouncement}
              onCreateCustomLesson={handleCreateCustomLesson}
              onDeleteCustomLesson={handleDeleteCustomLesson}
              onCreateCompetition={handleCreateCompetition}
              onDeleteCompetition={handleDeleteCompetition}
              onOpenAuth={() => setAuthModalOpen(true)}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {activeView !== 'ai-teacher' && (
        <FloatingAiWidget
          student={student}
          currentBookTitle={getBookById(activeBookId).title}
          onExpandFull={() => setActiveView('ai-teacher')}
        />
      )}

      <SearchModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectLesson={handleOpenLesson}
        onNavigate={(v) => setActiveView(v)}
      />

      <NotificationsModal
        open={notificationsOpen}
        onClose={() => setNotificationsOpen(false)}
        notifications={localState.notifications || []}
        announcements={announcements}
        onMarkAllRead={() =>
          setLocalState((prev) => ({
            ...prev,
            notifications: (prev.notifications || []).map((n) => ({ ...n, read: true })),
          }))
        }
        onNavigate={(v) => setActiveView(v)}
      />

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onGoogleSignIn={handleGoogleSignIn}
        onSaveLocalProfile={handleUpdateProfile}
        student={student}
        isSignedIn={isSignedIn}
        authLoading={authLoading}
        authError={authError}
      />
    </div>
  );
}
