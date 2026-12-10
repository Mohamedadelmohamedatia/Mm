import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  MailWarning,
  Network,
  FileSearch,
  KeyRound,
  CheckCircle2,
  XCircle,
  Lock,
} from 'lucide-react';
import { CYBER_LAB_SCENARIOS } from '../data/cyberLabsAndChallenges.js';

export default function CyberLabView({ student, onCompleteLab }) {
  const [selectedLabId, setSelectedLabId] = useState(CYBER_LAB_SCENARIOS[0].id);
  const [phishingChoices, setPhishingChoices] = useState({});
  const [firewallChoices, setFirewallChoices] = useState({});
  const [logChoice, setLogChoice] = useState(null);
  const [submittedLab, setSubmittedLab] = useState(null);

  // Interactive Password Entropy & SHA-256 Defensive Lab
  const [testPassword, setTestPassword] = useState('');
  const [shaDigest, setShaDigest] = useState('');

  const completedLabs = student?.completedLabs || [];
  const activeLab = CYBER_LAB_SCENARIOS.find((l) => l.id === selectedLabId) || CYBER_LAB_SCENARIOS[0];

  useEffect(() => {
    setSubmittedLab(null);
  }, [selectedLabId]);

  useEffect(() => {
    let active = true;
    async function computeDigest() {
      if (!testPassword || typeof crypto === 'undefined' || !crypto.subtle) {
        setShaDigest('');
        return;
      }
      try {
        const data = new TextEncoder().encode(`the-future-salt:${testPassword}`);
        const buf = await crypto.subtle.digest('SHA-256', data);
        const hex = Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
        if (active) setShaDigest(hex);
      } catch {
        if (active) setShaDigest('');
      }
    }
    computeDigest();
    return () => {
      active = false;
    };
  }, [testPassword]);

  const computePasswordMetrics = (pwd) => {
    if (!pwd) return { bits: 0, pool: 0, tier: 'Empty', recommendations: ['Enter a test passphrase (never use a real personal password) to inspect entropy.'] };
    let pool = 0;
    if (/[a-z]/.test(pwd)) pool += 26;
    if (/[A-Z]/.test(pwd)) pool += 26;
    if (/[0-9]/.test(pwd)) pool += 10;
    if (/[^a-zA-Z0-9]/.test(pwd)) pool += 32;
    const bits = pool > 0 ? Math.round(pwd.length * Math.log2(pool)) : 0;
    const recs = [];
    if (pwd.length < 12) recs.push('Increase length to at least 12–16 characters (NIST favors length over forced symbols).');
    if (pool < 52) recs.push('Mix uppercase, lowercase, digits, or passphrase words.');
    if (/^(password|123456|qwerty|admin)/i.test(pwd)) recs.push('Avoid common dictionary/keyboard sequences susceptible to offline cracking.');
    if (recs.length === 0) recs.push('Strong defensive passphrase structure. Pair with MFA and per-user cryptographic salt.');
    const tier = bits >= 80 ? 'Strong Defense' : bits >= 55 ? 'Moderate' : 'Weak';
    return { bits, pool, tier, recommendations: recs };
  };

  const pwdMetrics = computePasswordMetrics(testPassword);

  const handleGradeLab = () => {
    let correct = 0;
    let total = 0;
    const feedback = [];

    if (activeLab.id === 'lab-phishing') {
      total = activeLab.items.length;
      activeLab.items.forEach((item) => {
        const chosen = phishingChoices[item.id]; // 'phishing' | 'safe'
        const isCorrect =
          (item.isPhishing && chosen === 'phishing') ||
          (!item.isPhishing && chosen === 'safe');
        if (isCorrect) correct += 1;
        feedback.push({ id: item.id, isCorrect, text: item.explanation });
      });
    } else if (activeLab.id === 'lab-firewall') {
      total = activeLab.rules.length;
      activeLab.rules.forEach((r) => {
        const chosen = firewallChoices[r.id]; // 'block' | 'allow'
        const isCorrect =
          (r.shouldBlock && chosen === 'block') || (!r.shouldBlock && chosen === 'allow');
        if (isCorrect) correct += 1;
        feedback.push({ id: r.id, isCorrect, text: r.explanation });
      });
    } else if (activeLab.id === 'lab-logs') {
      total = 1;
      const isCorrect = logChoice === activeLab.correctIndex;
      if (isCorrect) correct = 1;
      feedback.push({ id: activeLab.id, isCorrect, text: activeLab.explanation });
    }

    const passed = total > 0 && correct === total;
    setSubmittedLab({ correct, total, passed, feedback });

    if (passed && onCompleteLab) {
      onCompleteLab(activeLab);
    }
  };

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
            Ethical &amp; Defensive Cybersecurity Training
          </p>
          <h1 className="font-display text-3xl font-semibold text-slate-900 dark:text-white">
            Defensive Cyber Practice Lab
          </h1>
          <p className="text-sm text-slate-600 dark:text-emerald-100/70 mt-1">
            Train real defensive workflows: phishing inspection, default-deny firewall auditing, SIEM log triage, and password entropy analysis.
          </p>
        </div>

        <div className="px-4 py-2 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-white dark:bg-[#121916] text-xs font-mono tabular-nums text-[#1B4332] dark:text-[#E9C46A]">
          Labs Cleared: {completedLabs.length}/{CYBER_LAB_SCENARIOS.length}
        </div>
      </div>

      {/* Scenario Selector */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {CYBER_LAB_SCENARIOS.map((lab) => {
          const isSelected = lab.id === selectedLabId;
          const isDone = completedLabs.includes(lab.id);
          const Icon =
            lab.id === 'lab-phishing'
              ? MailWarning
              : lab.id === 'lab-firewall'
              ? Network
              : FileSearch;
          return (
            <button
              key={lab.id}
              type="button"
              onClick={() => setSelectedLabId(lab.id)}
              className={`rounded-2xl border p-5 text-left transition-all flex flex-col justify-between gap-3 ${
                isSelected
                  ? 'border-[#D4AF37] bg-[#1B4332] text-white shadow-lg'
                  : 'border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] hover:border-[#D4AF37]/60'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-mono opacity-85">
                  <Icon className="w-4 h-4 text-[#E9C46A]" />
                  {lab.category}
                </span>
                {isDone && (
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300">
                    Cleared
                  </span>
                )}
              </div>
              <div>
                <h2 className="font-display text-lg font-semibold">{lab.title}</h2>
                <p className={`text-xs mt-1 ${isSelected ? 'text-emerald-100/80' : 'text-slate-500 dark:text-emerald-100/65'}`}>
                  +{lab.xpReward} XP upon 100% pass
                </p>
              </div>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Interactive Defensive Lab */}
        <section className="lg:col-span-8 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-5">
          <div className="border-b border-emerald-950/10 dark:border-[#D4AF37]/20 pb-4">
            <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">{activeLab.category}</p>
            <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white mt-0.5">
              {activeLab.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-emerald-100/75 mt-1">{activeLab.description}</p>
          </div>

          {activeLab.id === 'lab-phishing' && (
            <div className="space-y-4">
              {activeLab.items.map((item) => {
                const chosen = phishingChoices[item.id];
                const fb = submittedLab?.feedback.find((f) => f.id === item.id);
                return (
                  <div
                    key={item.id}
                    className="rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-emerald-950/[0.02] dark:bg-[#0D1311] p-4 space-y-3"
                  >
                    <div className="space-y-1 text-xs">
                      <p className="text-slate-500 dark:text-emerald-100/60 font-mono">
                        From: <span className="text-slate-800 dark:text-emerald-100">{item.sender}</span>
                      </p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">{item.subject}</p>
                      <p className="font-mono text-amber-700 dark:text-[#E9C46A] break-all">URL: {item.link}</p>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => setPhishingChoices((p) => ({ ...p, [item.id]: 'phishing' }))}
                        className={`px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                          chosen === 'phishing'
                            ? 'bg-rose-600 border-rose-500 text-white'
                            : 'border-emerald-950/15 dark:border-[#D4AF37]/30 text-slate-700 dark:text-emerald-100/80'
                        }`}
                      >
                        Flag as Phishing
                      </button>
                      <button
                        type="button"
                        onClick={() => setPhishingChoices((p) => ({ ...p, [item.id]: 'safe' }))}
                        className={`px-3.5 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                          chosen === 'safe'
                            ? 'bg-[#1B4332] border-[#52B788] text-white'
                            : 'border-emerald-950/15 dark:border-[#D4AF37]/30 text-slate-700 dark:text-emerald-100/80'
                        }`}
                      >
                        Verify Safe
                      </button>
                    </div>
                    {fb && (
                      <p className={`text-xs flex items-start gap-2 ${fb.isCorrect ? 'text-emerald-500' : 'text-rose-400'}`}>
                        {fb.isCorrect ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                        <span>{fb.text}</span>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {activeLab.id === 'lab-firewall' && (
            <div className="space-y-3">
              {activeLab.rules.map((r) => {
                const chosen = firewallChoices[r.id];
                const fb = submittedLab?.feedback.find((f) => f.id === r.id);
                return (
                  <div
                    key={r.id}
                    className="rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-emerald-950/[0.02] dark:bg-[#0D1311] p-4 space-y-2.5"
                  >
                    <p className="font-mono text-xs sm:text-sm text-slate-900 dark:text-emerald-50">{r.rule}</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setFirewallChoices((p) => ({ ...p, [r.id]: 'allow' }))}
                        className={`px-3.5 py-1.5 rounded-lg border text-xs font-semibold ${
                          chosen === 'allow'
                            ? 'bg-[#1B4332] border-[#52B788] text-white'
                            : 'border-emerald-950/15 dark:border-[#D4AF37]/30 text-slate-700 dark:text-emerald-100/80'
                        }`}
                      >
                        Allow Rule
                      </button>
                      <button
                        type="button"
                        onClick={() => setFirewallChoices((p) => ({ ...p, [r.id]: 'block' }))}
                        className={`px-3.5 py-1.5 rounded-lg border text-xs font-semibold ${
                          chosen === 'block'
                            ? 'bg-rose-600 border-rose-500 text-white'
                            : 'border-emerald-950/15 dark:border-[#D4AF37]/30 text-slate-700 dark:text-emerald-100/80'
                        }`}
                      >
                        Block / Reject
                      </button>
                    </div>
                    {fb && (
                      <p className={`text-xs flex items-start gap-2 ${fb.isCorrect ? 'text-emerald-500' : 'text-rose-400'}`}>
                        {fb.isCorrect ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                        <span>{fb.text}</span>
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {activeLab.id === 'lab-logs' && (
            <div className="space-y-4">
              <pre className="rounded-xl bg-[#090D0B] border border-emerald-900/40 p-4 font-mono text-xs text-emerald-200 overflow-x-auto leading-6">
                {activeLab.logs.join('\n')}
              </pre>
              <p className="text-sm font-semibold text-slate-900 dark:text-white">{activeLab.question}</p>
              <div className="space-y-2">
                {activeLab.options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setLogChoice(idx)}
                    className={`w-full text-left px-4 py-3 rounded-xl border text-xs sm:text-sm transition-colors ${
                      logChoice === idx
                        ? 'bg-[#1B4332] border-[#52B788] text-white font-medium'
                        : 'border-emerald-950/15 dark:border-[#D4AF37]/25 text-slate-700 dark:text-emerald-100/80 hover:bg-emerald-950/5'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
              {submittedLab?.feedback?.[0] && (
                <p className={`text-xs flex items-start gap-2 ${submittedLab.passed ? 'text-emerald-500' : 'text-rose-400'}`}>
                  {submittedLab.passed ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" /> : <XCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                  <span>{submittedLab.feedback[0].text}</span>
                </p>
              )}
            </div>
          )}

          <div className="pt-3 flex flex-wrap items-center justify-between gap-3 border-t border-emerald-950/10 dark:border-[#D4AF37]/20">
            <button
              type="button"
              onClick={handleGradeLab}
              className="px-5 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold flex items-center gap-2 transition-colors"
            >
              <ShieldCheck className="w-4 h-4 text-[#E9C46A]" />
              <span>Verify Defensive Audit</span>
            </button>

            {submittedLab && (
              <span
                className={`text-xs font-mono font-semibold ${
                  submittedLab.passed ? 'text-emerald-500' : 'text-amber-500'
                }`}
              >
                {submittedLab.correct}/{submittedLab.total} correct ·{' '}
                {submittedLab.passed
                  ? completedLabs.includes(activeLab.id)
                    ? 'Lab Mastered!'
                    : `Passed (+${activeLab.xpReward} XP)`
                  : 'Review hints above and retry'}
              </span>
            )}
          </div>
        </section>

        {/* Right Column: Password Entropy & SHA-256 Hygiene Simulator */}
        <aside className="lg:col-span-4 rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
            <KeyRound className="w-4 h-4 text-[#D4AF37]" />
            <span>Password Entropy &amp; Hashing Lab</span>
          </div>
          <p className="text-xs text-slate-600 dark:text-emerald-100/70 leading-relaxed">
            Test synthetic passphrases locally in browser memory to inspect entropy bits and salted SHA-256 digest output.
          </p>

          <div className="relative">
            <input
              type="text"
              value={testPassword}
              onChange={(e) => setTestPassword(e.target.value)}
              placeholder="Try e.g. cedar-library-ember-92"
              className="w-full px-3.5 py-2.5 rounded-xl border border-emerald-950/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-xs font-mono text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#2D6A4F]"
            />
          </div>

          <div className="rounded-xl bg-emerald-950/[0.03] dark:bg-[#0D1311] border border-emerald-950/10 dark:border-[#D4AF37]/20 p-4 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-slate-500 dark:text-emerald-100/65">Estimated Entropy</span>
              <span className="font-mono font-bold text-[#1B4332] dark:text-[#E9C46A] tabular-nums">
                {pwdMetrics.bits} bits · {pwdMetrics.tier}
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 dark:bg-[#182236] overflow-hidden">
              <div
                className={`h-full transition-all ${
                  pwdMetrics.bits >= 80
                    ? 'bg-emerald-500'
                    : pwdMetrics.bits >= 55
                    ? 'bg-amber-400'
                    : 'bg-rose-500'
                }`}
                style={{ width: `${Math.min(100, Math.round((pwdMetrics.bits / 100) * 100))}%` }}
              />
            </div>
            <ul className="list-disc pl-4 space-y-1 text-slate-600 dark:text-emerald-100/75">
              {pwdMetrics.recommendations.map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>

          {shaDigest && (
            <div className="rounded-xl bg-[#090D0B] border border-emerald-900/40 p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#E9C46A]">
                <Lock className="w-3 h-3" />
                <span>Salted SHA-256 Digest (WebCrypto)</span>
              </div>
              <p className="font-mono text-[11px] text-emerald-300 break-all">{shaDigest}</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
