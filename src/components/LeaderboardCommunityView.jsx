import React, { useState } from 'react';
import {
  Trophy,
  MessageSquare,
  Send,
  Flame,
  Award,
  Zap,
  Timer,
  CheckCircle2,
  XCircle,
  Loader2,
  Swords,
  Users,
  CalendarCheck,
  Plus,
} from 'lucide-react';
import { BOOKS } from '../data/curriculum.js';
import {
  ACHIEVEMENT_BADGES,
  DAILY_WEEKLY_CHALLENGES,
  TIMED_COMPETITIONS,
  CODE_BATTLE_PRESETS,
  getChallengeOfTheDay,
} from '../data/cyberLabsAndChallenges.js';
import { runCodeTests } from '../services/aiService.js';
import {
  fetchBattleSubmissionsRemote,
  submitBattleEntryRemote,
  fetchStudyGroupsRemote,
  createStudyGroupRemote,
  fetchGroupMembersRemote,
  joinStudyGroupRemote,
  leaveStudyGroupRemote,
  subscribeGroupMessagesRemote,
  sendGroupMessageRemote,
} from '../services/studentStore.js';

export default function LeaderboardCommunityView({
  leaderboard = [],
  discussions = [],
  examResults = [],
  customCompetitions = [],
  student,
  isSignedIn = false,
  onCreatePost,
  onCompleteCompetition,
  onCompleteDailyChallenge,
  onOpenCodeLab,
  onOpenAuth,
}) {
  const [tab, setTab] = useState('arena'); // 'arena' | 'battles' | 'groups' | 'standings' | 'badges'
  const [trackFilter, setTrackFilter] = useState('all');
  const [postBook, setPostBook] = useState('cpp');
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');

  const dailyChallenge = getChallengeOfTheDay();
  const dailyDone = (student?.completedDailyDates || []).includes(dailyChallenge.dateKey);

  // Active Challenge / Competition Runner state
  const [activeChallengeId, setActiveChallengeId] = useState(dailyChallenge.id);
  const [challengeCode, setChallengeCode] = useState(dailyChallenge.starterCode);
  const [testingChallenge, setTestingChallenge] = useState(false);
  const [challengeResult, setChallengeResult] = useState(null);

  // Fair Code Battle state
  const [activeBattleId, setActiveBattleId] = useState(CODE_BATTLE_PRESETS[0].id);
  const [battleCode, setBattleCode] = useState(CODE_BATTLE_PRESETS[0].starterCode);
  const [battleRunning, setBattleRunning] = useState(false);
  const [battleTestRes, setBattleTestRes] = useState(null);
  const [battleStandings, setBattleStandings] = useState([]);
  const [battleNotice, setBattleNotice] = useState('');

  // Learning Groups state
  const [groups, setGroups] = useState([]);
  const [groupsLoading, setGroupsLoading] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState('');
  const [groupMembers, setGroupMembers] = useState([]);
  const [groupMessages, setGroupMessages] = useState([]);
  const [groupMsgInput, setGroupMsgInput] = useState('');
  const [groupMsgKind, setGroupMsgKind] = useState('chat');
  const [newGroupName, setNewGroupName] = useState('');
  const [newGroupTrack, setNewGroupTrack] = useState('cpp');
  const [newGroupGoal, setNewGroupGoal] = useState('');
  const [newGroupDesc, setNewGroupDesc] = useState('');
  const [groupError, setGroupError] = useState('');

  const allRunnableChallenges = [dailyChallenge, ...DAILY_WEEKLY_CHALLENGES, ...TIMED_COMPETITIONS];
  const activeChallenge =
    allRunnableChallenges.find((c) => c.id === activeChallengeId) || dailyChallenge;
  const activeBattle =
    CODE_BATTLE_PRESETS.find((b) => b.id === activeBattleId) || CODE_BATTLE_PRESETS[0];

  const completedCompetitions = student?.completedCompetitions || [];
  const xp = student?.xp || 0;
  const studentLevel = Math.floor(xp / 250) + 1;
  const levelProgressPct = Math.round(((xp % 250) / 250) * 100);

  const unlockedBadges = ACHIEVEMENT_BADGES.filter((b) => b.criteria(student || {}, examResults));

  const filteredBoard =
    trackFilter === 'all'
      ? leaderboard
      : leaderboard.filter((e) => e.trackFocus === trackFilter);

  React.useEffect(() => {
    if (tab !== 'battles') return;
    let active = true;
    fetchBattleSubmissionsRemote(activeBattleId).then((rows) => {
      if (active) setBattleStandings(rows || []);
    });
    return () => {
      active = false;
    };
  }, [tab, activeBattleId]);

  React.useEffect(() => {
    if (tab !== 'groups') return;
    let active = true;
    setGroupsLoading(true);
    fetchStudyGroupsRemote()
      .then((list) => {
        if (!active) return;
        setGroups(list || []);
        if (list?.length && !selectedGroupId) {
          setSelectedGroupId(list[0].id);
        }
      })
      .finally(() => {
        if (active) setGroupsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [tab]);

  React.useEffect(() => {
    if (tab !== 'groups' || !selectedGroupId) return undefined;
    let active = true;
    fetchGroupMembersRemote(selectedGroupId).then((m) => {
      if (active) setGroupMembers(m || []);
    });
    const isMember = isSignedIn;
    if (!isMember) {
      setGroupMessages([]);
      return undefined;
    }
    const unsub = subscribeGroupMessagesRemote(
      selectedGroupId,
      (msgs) => {
        if (active) setGroupMessages(msgs || []);
      },
      () => {
        if (active) setGroupMessages([]);
      }
    );
    return () => {
      active = false;
      if (unsub) unsub();
    };
  }, [tab, selectedGroupId, isSignedIn]);

  const handleSelectChallenge = (item) => {
    setActiveChallengeId(item.id);
    setChallengeCode(item.starterCode);
    setChallengeResult(null);
  };

  const handleSubmitChallenge = async () => {
    if (!activeChallenge?.tests?.length) return;
    setTestingChallenge(true);
    setChallengeResult(null);
    try {
      const res = await runCodeTests({
        language: activeChallenge.language,
        code: challengeCode,
        tests: activeChallenge.tests,
      });
      const passedAll = res.allPassed || (res.totalCount > 0 && res.passedCount === res.totalCount);
      setChallengeResult({ ...res, allPassed: passedAll });
      if (passedAll) {
        if (activeChallenge.id === dailyChallenge.id && onCompleteDailyChallenge) {
          onCompleteDailyChallenge(dailyChallenge);
        } else if (onCompleteCompetition) {
          onCompleteCompetition(activeChallenge);
        }
      }
    } catch (err) {
      setChallengeResult({ error: err.message });
    } finally {
      setTestingChallenge(false);
    }
  };

  const handleSubmitBattle = async () => {
    if (!activeBattle?.tests?.length) return;
    setBattleRunning(true);
    setBattleTestRes(null);
    setBattleNotice('');
    try {
      const res = await runCodeTests({
        language: activeBattle.language,
        code: battleCode,
        tests: activeBattle.tests,
      });
      const passedAll = res.allPassed || (res.totalCount > 0 && res.passedCount === res.totalCount);
      const earnedPts = Math.round((res.passedCount / Math.max(1, res.totalCount)) * activeBattle.xpReward);
      setBattleTestRes({ ...res, allPassed: passedAll, earnedPts });

      if (passedAll && onCompleteCompetition) {
        onCompleteCompetition({
          id: activeBattle.id,
          title: activeBattle.title,
          language: activeBattle.language,
          xpReward: activeBattle.xpReward,
        });
      }
      if (isSignedIn && student?.uid) {
        await submitBattleEntryRemote(student.uid, student.displayName, {
          battleId: activeBattle.id,
          language: activeBattle.language,
          passedCount: res.passedCount,
          totalCount: res.totalCount,
          score: earnedPts,
        });
        const refreshed = await fetchBattleSubmissionsRemote(activeBattle.id);
        setBattleStandings(refreshed || []);
        setBattleNotice(`Score (${earnedPts} pts) synced to live Battle Standings!`);
      } else {
        setBattleNotice('Evaluated locally! Sign in with Google to post your score to the global Battle Standings.');
      }
    } catch (err) {
      setBattleTestRes({ error: err.message });
    } finally {
      setBattleRunning(false);
    }
  };

  const handleCreateGroup = async (e) => {
    e.preventDefault();
    setGroupError('');
    if (!isSignedIn) {
      if (onOpenAuth) onOpenAuth();
      return;
    }
    if (!newGroupName.trim() || !newGroupGoal.trim()) return;
    try {
      const gid = await createStudyGroupRemote(student.uid, student.displayName, {
        name: newGroupName.trim(),
        track: newGroupTrack,
        projectGoal: newGroupGoal.trim(),
        description: newGroupDesc.trim(),
      });
      setNewGroupName('');
      setNewGroupGoal('');
      setNewGroupDesc('');
      const refreshed = await fetchStudyGroupsRemote();
      setGroups(refreshed || []);
      if (gid) setSelectedGroupId(gid);
    } catch (err) {
      setGroupError(err.message || 'Could not create study group.');
    }
  };

  const handleJoinOrLeaveGroup = async (groupId, currentlyMember) => {
    setGroupError('');
    if (!isSignedIn) {
      if (onOpenAuth) onOpenAuth();
      return;
    }
    try {
      if (currentlyMember) {
        await leaveStudyGroupRemote(groupId, student.uid);
      } else {
        await joinStudyGroupRemote(groupId, student.uid, student.displayName);
      }
      const [m, gList] = await Promise.all([
        fetchGroupMembersRemote(groupId),
        fetchStudyGroupsRemote(),
      ]);
      setGroupMembers(m || []);
      setGroups(gList || []);
    } catch (err) {
      setGroupError(err.message || 'Could not update group membership.');
    }
  };

  const handleSendGroupMessage = async (e) => {
    e.preventDefault();
    if (!groupMsgInput.trim() || !selectedGroupId || !isSignedIn) return;
    setGroupError('');
    try {
      await sendGroupMessageRemote(
        selectedGroupId,
        student.uid,
        student.displayName,
        groupMsgInput.trim(),
        groupMsgKind
      );
      setGroupMsgInput('');
    } catch (err) {
      setGroupError(err.message || 'Join this group before posting messages.');
    }
  };

  const handlePostSubmit = (e) => {
    e.preventDefault();
    if (postTitle.trim().length < 3 || postBody.trim().length < 5) return;
    onCreatePost({
      bookId: postBook,
      title: postTitle.trim(),
      body: postBody.trim(),
    });
    setPostTitle('');
    setPostBody('');
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
            Levels, Badges, Coding Challenges &amp; Community Forum
          </p>
          <h1 className="font-display text-3xl font-semibold text-slate-900 dark:text-white">
            Arena, Leaderboard &amp; Community
          </h1>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl bg-emerald-950/5 dark:bg-[#131A17] border border-emerald-950/10 dark:border-[#D4AF37]/25 w-fit">
          {[
            { id: 'arena', label: 'Daily Challenge & Arena', icon: Zap },
            { id: 'battles', label: 'Code Battles', icon: Swords },
            { id: 'groups', label: 'Learning Groups', icon: Users },
            { id: 'standings', label: 'Leaderboard & Forum', icon: Trophy },
            { id: 'badges', label: `Level ${studentLevel} · Badges (${unlockedBadges.length}/${ACHIEVEMENT_BADGES.length})`, icon: Award },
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

      {/* TAB 1: CHALLENGE OF THE DAY & TIMED COMPETITIONS */}
      {tab === 'arena' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-4">
            {/* Challenge of the Day Spotlight */}
            <div className="rounded-2xl border border-[#D4AF37]/45 bg-gradient-to-br from-[#122019] to-[#0B1218] p-5 text-white space-y-2.5">
              <div className="flex items-center justify-between text-[11px] font-mono text-[#E9C46A]">
                <span className="flex items-center gap-1.5">
                  <CalendarCheck className="w-3.5 h-3.5" />
                  <span>Challenge of the Day · {dailyChallenge.dateKey}</span>
                </span>
                <span>{dailyDone ? 'Completed Today' : `+${dailyChallenge.xpReward} XP`}</span>
              </div>
              <h2 className="font-display text-lg font-semibold">{dailyChallenge.title}</h2>
              <p className="text-xs text-emerald-100/80">{dailyChallenge.description}</p>
              <button
                type="button"
                onClick={() => handleSelectChallenge(dailyChallenge)}
                className="w-full py-2 rounded-xl bg-gradient-to-r from-[#E6C56B] to-[#C29635] text-[#080D18] text-xs font-bold"
              >
                {activeChallenge.id === dailyChallenge.id ? 'Loaded in Runner →' : 'Solve Today’s Challenge'}
              </button>
            </div>

            <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-5 space-y-3">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#D4AF37]" />
                <span>Practice &amp; Weekly Challenges</span>
              </h2>
              {DAILY_WEEKLY_CHALLENGES.map((ch) => {
                const isDone = completedCompetitions.includes(ch.id);
                const selected = activeChallenge.id === ch.id;
                return (
                  <button
                    key={ch.id}
                    type="button"
                    onClick={() => handleSelectChallenge(ch)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all space-y-1 ${
                      selected
                        ? 'border-[#D4AF37] bg-[#1B4332] text-white'
                        : 'border-emerald-950/10 dark:border-[#D4AF37]/25 bg-emerald-950/[0.02] dark:bg-[#0D1311]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className={selected ? 'text-[#F5DFA0]' : 'text-[#2D6A4F] dark:text-[#E9C46A]'}>
                        {ch.cadence} · +{ch.xpReward} XP
                      </span>
                      {isDone && <span className="text-emerald-400">Solved</span>}
                    </div>
                    <p className="text-sm font-semibold">{ch.title}</p>
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-5 space-y-3">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Timer className="w-4 h-4 text-[#52B788]" />
                <span>Timed Coding Competitions</span>
              </h2>
              {TIMED_COMPETITIONS.map((comp) => {
                const isDone = completedCompetitions.includes(comp.id);
                const selected = activeChallenge.id === comp.id;
                return (
                  <button
                    key={comp.id}
                    type="button"
                    onClick={() => handleSelectChallenge(comp)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all space-y-1 ${
                      selected
                        ? 'border-[#D4AF37] bg-[#1B4332] text-white'
                        : 'border-emerald-950/10 dark:border-[#D4AF37]/25 bg-emerald-950/[0.02] dark:bg-[#0D1311]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className={selected ? 'text-[#F5DFA0]' : 'text-[#2D6A4F] dark:text-[#E9C46A]'}>
                        {comp.durationMinutes}m Sprint · +{comp.xpReward} XP
                      </span>
                      {isDone && <span className="text-emerald-400">Cleared</span>}
                    </div>
                    <p className="text-sm font-semibold">{comp.title}</p>
                  </button>
                );
              })}

              {customCompetitions.map((cc) => (
                <div
                  key={cc.id}
                  className="p-3.5 rounded-xl border border-[#D4AF37]/30 bg-emerald-950/[0.03] dark:bg-[#0E182B] space-y-1"
                >
                  <div className="flex items-center justify-between text-[11px] font-mono text-[#E9C46A]">
                    <span>{cc.language?.toUpperCase()} · {cc.durationMinutes}m</span>
                    <span>+{cc.xpReward} XP</span>
                  </div>
                  <p className="text-sm font-semibold text-slate-900 dark:text-white">{cc.title}</p>
                  <p className="text-xs text-slate-600 dark:text-emerald-100/75">{cc.description}</p>
                  {onOpenCodeLab && (
                    <button
                      type="button"
                      onClick={() => onOpenCodeLab(cc.language, '', cc.title)}
                      className="text-xs font-semibold text-[#52B788] hover:underline pt-1"
                    >
                      Practice in Code Lab →
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4">
            <div className="space-y-1 border-b border-emerald-950/10 dark:border-[#D4AF37]/20 pb-4">
              <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                {activeChallenge.language.toUpperCase()} · +{activeChallenge.xpReward} XP · Automated Verification
              </p>
              <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
                {activeChallenge.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-emerald-100/75">
                {activeChallenge.description}
              </p>
            </div>

            <textarea
              rows={11}
              value={challengeCode}
              onChange={(e) => setChallengeCode(e.target.value)}
              spellCheck={false}
              className="w-full p-4 rounded-xl border border-emerald-950/20 dark:border-[#D4AF37]/30 bg-[#0B100E] font-mono text-xs sm:text-sm text-emerald-50 focus:outline-none leading-6"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={testingChallenge}
                onClick={handleSubmitChallenge}
                className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] disabled:opacity-50 text-white text-xs font-semibold flex items-center gap-2"
              >
                {testingChallenge ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <CheckCircle2 className="w-4 h-4 text-[#E9C46A]" />
                )}
                <span>
                  {testingChallenge
                    ? 'Evaluating Test Cases...'
                    : `Submit & Run ${activeChallenge.tests.length} Tests`}
                </span>
              </button>

              {completedCompetitions.includes(activeChallenge.id) && (
                <span className="text-xs font-mono text-emerald-500 font-semibold">
                  Challenge XP Claimed!
                </span>
              )}
            </div>

            {challengeResult && (
              <div className="space-y-2 pt-2">
                {challengeResult.error ? (
                  <p className="text-xs text-rose-500">{challengeResult.error}</p>
                ) : (
                  <>
                    <p
                      className={`text-xs font-mono font-bold ${
                        challengeResult.allPassed ? 'text-emerald-500' : 'text-amber-500'
                      }`}
                    >
                      {challengeResult.passedCount}/{challengeResult.totalCount} Test Cases Passed
                      {challengeResult.allPassed ? ` — Earned +${activeChallenge.xpReward} XP!` : ''}
                    </p>
                    {challengeResult.results?.map((r, i) => (
                      <div
                        key={i}
                        className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
                          r.passed
                            ? 'border-emerald-500/30 bg-emerald-500/10'
                            : 'border-rose-500/30 bg-rose-500/10'
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          {r.passed ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          ) : (
                            <XCircle className="w-3.5 h-3.5 text-rose-500" />
                          )}
                          <span>{r.name}</span>
                        </span>
                        <span className="font-mono">
                          {r.passed
                            ? 'PASS'
                            : `Expected "${r.expectedStdout ?? r.expected}", got "${r.actualStdout ?? r.actual ?? r.stderr}"`}
                        </span>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: FAIR CODE BATTLES */}
      {tab === 'battles' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-4">
            <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-5 space-y-3">
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Swords className="w-4 h-4 text-[#E9C46A]" />
                <span>Active Code Battles</span>
              </h2>
              <p className="text-xs text-slate-600 dark:text-emerald-100/70">
                Every participant solves the exact same prompt and automated test suite. Scores rank fairly by test cases passed.
              </p>
              {CODE_BATTLE_PRESETS.map((b) => {
                const selected = activeBattle.id === b.id;
                const won = completedCompetitions.includes(b.id);
                return (
                  <button
                    key={b.id}
                    type="button"
                    onClick={() => {
                      setActiveBattleId(b.id);
                      setBattleCode(b.starterCode);
                      setBattleTestRes(null);
                      setBattleNotice('');
                    }}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all space-y-1 ${
                      selected
                        ? 'border-[#D4AF37] bg-[#1B4332] text-white'
                        : 'border-emerald-950/10 dark:border-[#D4AF37]/25 bg-emerald-950/[0.02] dark:bg-[#0D1311]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[11px] font-mono">
                      <span className={selected ? 'text-[#F5DFA0]' : 'text-[#2D6A4F] dark:text-[#E9C46A]'}>
                        {b.language.toUpperCase()} · {b.xpReward} pts
                      </span>
                      {won && <span className="text-emerald-400">Cleared</span>}
                    </div>
                    <p className="text-sm font-semibold">{b.title}</p>
                    <p className="text-[11px] opacity-75">{b.difficulty}</p>
                  </button>
                );
              })}
            </div>

            <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-5 space-y-3">
              <h3 className="font-display text-base font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Trophy className="w-4 h-4 text-[#D4AF37]" />
                <span>Battle Standings</span>
              </h3>
              {battleStandings.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-emerald-100/65">
                  No submissions recorded yet for this battle. Be the first to submit!
                </p>
              ) : (
                <div className="divide-y divide-emerald-950/10 dark:divide-emerald-900/40 text-xs">
                  {battleStandings.map((row, idx) => (
                    <div key={row.id || idx} className="py-2.5 flex items-center justify-between">
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-white">
                          #{idx + 1} {row.displayName}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-emerald-100/60">
                          {row.passedCount}/{row.totalCount} tests
                        </p>
                      </div>
                      <span className="font-mono font-bold text-[#2D6A4F] dark:text-[#E9C46A] tabular-nums">
                        {row.score} pts
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-8 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4">
            <div className="border-b border-emerald-950/10 dark:border-[#D4AF37]/20 pb-4 space-y-1">
              <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                {activeBattle.language.toUpperCase()} · {activeBattle.tests.length} Official Test Cases · Max {activeBattle.xpReward} pts
              </p>
              <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
                {activeBattle.title}
              </h2>
              <p className="text-sm text-slate-600 dark:text-emerald-100/80">
                {activeBattle.description}
              </p>
            </div>

            <textarea
              rows={12}
              value={battleCode}
              onChange={(e) => setBattleCode(e.target.value)}
              spellCheck={false}
              className="w-full p-4 rounded-xl border border-emerald-950/20 dark:border-[#D4AF37]/30 bg-[#0B100E] font-mono text-xs sm:text-sm text-emerald-50 focus:outline-none leading-6"
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                disabled={battleRunning}
                onClick={handleSubmitBattle}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#D4AF37] to-[#B8922A] text-[#080D18] text-xs font-bold flex items-center gap-2 disabled:opacity-50"
              >
                {battleRunning ? <Loader2 className="w-4 h-4 animate-spin" /> : <Swords className="w-4 h-4" />}
                <span>{battleRunning ? 'Judging Submission...' : 'Submit Battle Solution'}</span>
              </button>
              {battleNotice && (
                <span className="text-xs font-mono text-emerald-500">{battleNotice}</span>
              )}
            </div>

            {battleTestRes && (
              <div className="space-y-2 pt-2">
                {battleTestRes.error ? (
                  <p className="text-xs text-rose-500">{battleTestRes.error}</p>
                ) : (
                  <>
                    <p
                      className={`text-xs font-mono font-bold ${
                        battleTestRes.allPassed ? 'text-emerald-500' : 'text-amber-500'
                      }`}
                    >
                      {battleTestRes.passedCount}/{battleTestRes.totalCount} Tests Passed · Scored {battleTestRes.earnedPts} pts
                    </p>
                    {battleTestRes.results?.map((r, idx) => (
                      <div
                        key={idx}
                        className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
                          r.passed ? 'border-emerald-500/30 bg-emerald-500/10' : 'border-rose-500/30 bg-rose-500/10'
                        }`}
                      >
                        <span>{r.name}</span>
                        <span className="font-mono">
                          {r.passed
                            ? 'PASS'
                            : `Expected "${r.expectedStdout ?? r.expected}", got "${r.actualStdout ?? r.actual ?? r.stderr}"`}
                        </span>
                      </div>
                    ))}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB: COLLABORATIVE LEARNING GROUPS */}
      {tab === 'groups' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-5">
            <form
              onSubmit={handleCreateGroup}
              className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-5 space-y-3"
            >
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#D4AF37]" />
                <span>Create a Study Group</span>
              </h2>
              {!isSignedIn && (
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/25 text-xs text-amber-700 dark:text-amber-300 flex items-center justify-between gap-2">
                  <span>Sign in with Google to create or join study groups.</span>
                  {onOpenAuth && (
                    <button
                      type="button"
                      onClick={onOpenAuth}
                      className="px-2.5 py-1 rounded-lg bg-[#1B4332] text-white font-semibold shrink-0"
                    >
                      Sign In
                    </button>
                  )}
                </div>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={newGroupTrack}
                  onChange={(e) => setNewGroupTrack(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs text-slate-900 dark:text-white"
                >
                  <option value="all">All Tracks</option>
                  {BOOKS.map((b) => (
                    <option key={b.id} value={b.id}>{b.shortTitle}</option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  placeholder="Group name..."
                  className="sm:col-span-2 px-3 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs text-slate-900 dark:text-white"
                />
              </div>
              <input
                type="text"
                required
                value={newGroupGoal}
                onChange={(e) => setNewGroupGoal(e.target.value)}
                placeholder="Shared project goal (e.g., Build a C++ CLI Allocator)..."
                className="w-full px-3 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs text-slate-900 dark:text-white"
              />
              <textarea
                rows={2}
                value={newGroupDesc}
                onChange={(e) => setNewGroupDesc(e.target.value)}
                placeholder="Study schedule or group description..."
                className="w-full px-3 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                className="w-full py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold"
              >
                Create Study Group
              </button>
              {groupError && <p className="text-xs text-rose-500">{groupError}</p>}
            </form>

            <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-5 space-y-3">
              <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-white">
                Active Study Groups ({groups.length})
              </h3>
              {groupsLoading ? (
                <p className="text-xs text-slate-400">Loading groups...</p>
              ) : groups.length === 0 ? (
                <p className="text-xs text-slate-500 dark:text-emerald-100/65">
                  No study groups created yet. Launch the first study circle above!
                </p>
              ) : (
                <div className="space-y-2.5">
                  {groups.map((g) => {
                    const selected = g.id === selectedGroupId;
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => setSelectedGroupId(g.id)}
                        className={`w-full text-left p-3.5 rounded-xl border transition-colors space-y-1 ${
                          selected
                            ? 'border-[#D4AF37] bg-[#1B4332] text-white'
                            : 'border-emerald-950/10 dark:border-[#D4AF37]/20 bg-emerald-950/[0.02] dark:bg-[#0D1311]'
                        }`}
                      >
                        <div className="flex items-center justify-between text-[11px] font-mono">
                          <span className={selected ? 'text-[#F5DFA0]' : 'text-[#2D6A4F] dark:text-[#E9C46A]'}>
                            {g.track?.toUpperCase()} · {g.memberCount || 1} members
                          </span>
                          <span>by {g.creatorName}</span>
                        </div>
                        <p className="text-sm font-semibold">{g.name}</p>
                        <p className="text-xs opacity-75 truncate">{g.projectGoal}</p>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="lg:col-span-7 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-5">
            {(() => {
              const activeGroup = groups.find((g) => g.id === selectedGroupId);
              if (!activeGroup) {
                return (
                  <p className="text-sm text-slate-500 dark:text-emerald-100/65 py-12 text-center">
                    Select a study group on the left or create a new one to collaborate on projects.
                  </p>
                );
              }
              const amMember = isSignedIn && groupMembers.some((m) => m.uid === student?.uid);
              return (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-emerald-950/10 dark:border-[#D4AF37]/20 pb-4">
                    <div>
                      <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                        {activeGroup.track?.toUpperCase()} · Project: {activeGroup.projectGoal}
                      </p>
                      <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
                        {activeGroup.name}
                      </h2>
                      {activeGroup.description && (
                        <p className="text-xs text-slate-600 dark:text-emerald-100/75 mt-1">
                          {activeGroup.description}
                        </p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => handleJoinOrLeaveGroup(activeGroup.id, amMember)}
                      className={`px-4 py-2 rounded-xl text-xs font-semibold ${
                        amMember
                          ? 'border border-rose-500/40 text-rose-400 hover:bg-rose-500/10'
                          : 'bg-[#1B4332] hover:bg-[#2D6A4F] text-white'
                      }`}
                    >
                      {amMember ? 'Leave Group' : 'Join Group'}
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-700 dark:text-emerald-100">Members:</span>
                    {groupMembers.length === 0 ? (
                      <span className="text-slate-400">{activeGroup.creatorName}</span>
                    ) : (
                      groupMembers.map((m) => (
                        <span
                          key={m.uid}
                          className="px-2.5 py-1 rounded-lg bg-emerald-950/5 dark:bg-[#0D1311] border border-emerald-950/10 dark:border-[#D4AF37]/25 text-slate-700 dark:text-emerald-100"
                        >
                          {m.displayName} {m.role === 'creator' ? '(Lead)' : ''}
                        </span>
                      ))
                    )}
                  </div>

                  {!isSignedIn || !amMember ? (
                    <div className="p-5 rounded-xl bg-emerald-950/[0.03] dark:bg-[#0D1311] border border-emerald-950/10 dark:border-[#D4AF37]/20 text-xs text-slate-600 dark:text-emerald-100/75 text-center">
                      {isSignedIn
                        ? 'Click "Join Group" above to view real-time collaboration messages and post project updates.'
                        : 'Sign in with Google and join this study group to unlock real-time collaboration chat.'}
                    </div>
                  ) : (
                    <>
                      <div className="h-[260px] overflow-y-auto space-y-2.5 p-3 rounded-xl bg-emerald-950/[0.02] dark:bg-[#0B100E] border border-emerald-950/10 dark:border-[#D4AF37]/20">
                        {groupMessages.length === 0 ? (
                          <p className="text-xs text-slate-400 text-center py-8">
                            No messages yet. Share your first milestone or question!
                          </p>
                        ) : (
                          groupMessages.map((msg) => (
                            <div
                              key={msg.id}
                              className={`p-3 rounded-xl text-xs space-y-1 ${
                                msg.kind === 'milestone'
                                  ? 'bg-[#D4AF37]/15 border border-[#D4AF37]/35'
                                  : 'bg-white dark:bg-[#121916] border border-emerald-950/10 dark:border-[#D4AF37]/15'
                              }`}
                            >
                              <div className="flex items-center justify-between text-[11px]">
                                <span className="font-semibold text-[#2D6A4F] dark:text-[#E9C46A]">
                                  {msg.authorName} {msg.kind === 'milestone' ? '· Milestone Update' : ''}
                                </span>
                                <span className="text-slate-400">
                                  {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                              <p className="text-slate-800 dark:text-emerald-50">{msg.body}</p>
                            </div>
                          ))
                        )}
                      </div>

                      <form onSubmit={handleSendGroupMessage} className="flex flex-wrap gap-2">
                        <select
                          value={groupMsgKind}
                          onChange={(e) => setGroupMsgKind(e.target.value)}
                          className="px-2.5 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs text-slate-900 dark:text-white"
                        >
                          <option value="chat">Message</option>
                          <option value="milestone">Milestone</option>
                        </select>
                        <input
                          type="text"
                          value={groupMsgInput}
                          onChange={(e) => setGroupMsgInput(e.target.value)}
                          placeholder="Share progress, ask teammates, or post a milestone..."
                          className="flex-1 min-w-[200px] px-3.5 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs text-slate-900 dark:text-white"
                        />
                        <button
                          type="submit"
                          className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold flex items-center gap-1.5"
                        >
                          <Send className="w-3.5 h-3.5" />
                          <span>Send</span>
                        </button>
                      </form>
                    </>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      )}

      {/* TAB 2: LEADERBOARD & DISCUSSIONS */}
      {tab === 'standings' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <section className="lg:col-span-6 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Trophy className="w-5 h-5 text-[#D4AF37]" />
                <span>Scholar Standings</span>
              </h2>

              <select
                value={trackFilter}
                onChange={(e) => setTrackFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs text-slate-800 dark:text-white"
              >
                <option value="all">All Tracks</option>
                {BOOKS.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.shortTitle}
                  </option>
                ))}
              </select>
            </div>

            <div className="divide-y divide-emerald-950/10 dark:divide-emerald-900/40">
              {filteredBoard.map((entry, idx) => {
                const isSelf = entry.uid === student?.uid;
                return (
                  <div
                    key={entry.uid || idx}
                    className={`py-3 px-2 rounded-lg flex items-center justify-between gap-3 ${
                      isSelf ? 'bg-emerald-500/10' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-6 text-xs font-mono tabular-nums text-slate-400">
                        #{idx + 1}
                      </span>
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                          {entry.displayName} {isSelf ? '(You)' : ''}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-emerald-100/60">
                          {entry.completedLessonsCount || 0} lessons · Rating {entry.rating ?? 0}
                        </p>
                      </div>
                    </div>
                    <div className="text-right shrink-0 space-y-0.5">
                      <p className="font-mono text-sm font-semibold tabular-nums text-[#1B4332] dark:text-[#E9C46A]">
                        {entry.xp || 0} XP
                      </p>
                      <p className="text-[11px] text-slate-500 flex items-center justify-end gap-1 tabular-nums">
                        <Flame className="w-3 h-3 text-amber-500" />
                        {entry.streakDays ?? 0}d
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <section className="lg:col-span-6 space-y-5">
            <form
              onSubmit={handlePostSubmit}
              className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-3"
            >
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-[#2D6A4F] dark:text-[#52B788]" />
                <span>Share a Study Question or Insight</span>
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <select
                  value={postBook}
                  onChange={(e) => setPostBook(e.target.value)}
                  className="px-3 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs text-slate-900 dark:text-white"
                >
                  <option value="cpp">C++</option>
                  <option value="python">Python</option>
                  <option value="c">C Language</option>
                  <option value="cybersecurity">Cybersecurity</option>
                  <option value="general">General</option>
                </select>
                <input
                  type="text"
                  required
                  minLength={3}
                  maxLength={140}
                  value={postTitle}
                  onChange={(e) => setPostTitle(e.target.value)}
                  placeholder="Topic title..."
                  className="sm:col-span-2 px-3.5 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
                />
              </div>
              <textarea
                rows={2}
                required
                minLength={5}
                maxLength={2000}
                value={postBody}
                onChange={(e) => setPostBody(e.target.value)}
                placeholder="Ask a question or summarize what clicked for you..."
                className="w-full px-3.5 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs sm:text-sm text-slate-900 dark:text-white"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold flex items-center gap-2 transition-colors"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Post Discussion</span>
              </button>
            </form>

            <div className="space-y-3">
              {discussions.length === 0 ? (
                <div className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 text-center text-sm text-slate-500 dark:text-slate-300/75">
                  No study discussions posted yet. Share a question or insight above to start the conversation.
                </div>
              ) : (
                discussions.map((post) => (
                  <article
                    key={post.id}
                    className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-5 space-y-2"
                  >
                    <div className="flex items-center justify-between text-xs text-slate-500 dark:text-emerald-100/60">
                      <span>
                        {post.authorName} · {post.bookId?.toUpperCase()}
                      </span>
                      <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                      {post.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-600 dark:text-emerald-100/75 leading-relaxed">
                      {post.body}
                    </p>
                  </article>
                ))
              )}
            </div>
          </section>
        </div>
      )}

      {/* TAB 3: LEVEL PROGRESSION & ACHIEVEMENT BADGES */}
      {tab === 'badges' && (
        <div className="space-y-6">
          <div className="rounded-2xl border border-[#D4AF37]/35 bg-white dark:bg-[#121916] p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                  Scholar Progression
                </p>
                <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
                  Level {studentLevel} · {xp} Total XP
                </h2>
              </div>
              <span className="text-xs font-mono text-slate-500 dark:text-emerald-100/70 tabular-nums">
                {250 - (xp % 250)} XP to Level {studentLevel + 1}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-200 dark:bg-[#182236] overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#2D6A4F] to-[#D4AF37] transition-all"
                style={{ width: `${levelProgressPct}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {ACHIEVEMENT_BADGES.map((badge) => {
              const unlocked = badge.criteria(student || {}, examResults);
              return (
                <div
                  key={badge.id}
                  className={`rounded-2xl border p-5 space-y-2.5 transition-all ${
                    unlocked
                      ? 'border-[#D4AF37] bg-gradient-to-br from-[#122019] to-[#0B1218] text-white shadow-lg'
                      : 'border-emerald-950/15 dark:border-[#D4AF37]/20 bg-white dark:bg-[#121916] opacity-65'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Award className={`w-6 h-6 ${unlocked ? 'text-[#F5DFA0]' : 'text-slate-400'}`} />
                    <span className="text-[11px] font-mono uppercase">
                      {unlocked ? 'Unlocked' : 'Locked'}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-semibold">{badge.title}</h3>
                  <p className={`text-xs ${unlocked ? 'text-emerald-100/80' : 'text-slate-500 dark:text-emerald-100/60'}`}>
                    {badge.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
