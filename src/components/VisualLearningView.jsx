import React, { useState, useEffect } from 'react';
import {
  Play,
  Pause,
  SkipForward,
  SkipBack,
  RotateCcw,
  Repeat,
  Grid,
  Cpu,
  Network,
  ArrowRight,
  ShieldCheck,
} from 'lucide-react';

const SIM_TABS = [
  { id: 'loops', label: 'Loops Execution', icon: Repeat },
  { id: 'arrays', label: 'Arrays & Indexing', icon: Grid },
  { id: 'pointers', label: 'Pointers & Memory', icon: Cpu },
  { id: 'networking', label: 'Networking & TLS', icon: Network },
];

export default function VisualLearningView({ onOpenBook }) {
  const [sim, setSim] = useState('loops');

  // 1. Loop Simulator State
  const [loopStart, setLoopStart] = useState(1);
  const [loopLimit, setLoopLimit] = useState(5);
  const [loopStep, setLoopStep] = useState(0); // current iteration index
  const [loopPlaying, setLoopPlaying] = useState(false);

  const totalLoopSteps = Math.max(1, loopLimit - loopStart + 2); // +1 for termination check
  const loopCurrentVal = loopStart + loopStep;
  const loopConditionTrue = loopCurrentVal <= loopLimit;
  const loopRunningSum = Array.from({ length: Math.min(loopStep + (loopConditionTrue ? 1 : 0), Math.max(0, loopLimit - loopStart + 1)) })
    .reduce((acc, _, idx) => acc + (loopStart + idx), 0);

  useEffect(() => {
    if (!loopPlaying || sim !== 'loops') return;
    const t = setInterval(() => {
      setLoopStep((prev) => {
        if (prev + 1 >= totalLoopSteps) {
          setLoopPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 950);
    return () => clearInterval(t);
  }, [loopPlaying, sim, totalLoopSteps]);

  // 2. Array Simulator State
  const [arrayValues, setArrayValues] = useState([14, 28, 7, 42, 19, 35]);
  const [arrayTarget, setArrayTarget] = useState(42);
  const [arrayIdx, setArrayIdx] = useState(0);
  const [arrayPlaying, setArrayPlaying] = useState(false);
  const [newValInput, setNewValInput] = useState('51');

  useEffect(() => {
    if (!arrayPlaying || sim !== 'arrays') return;
    const t = setInterval(() => {
      setArrayIdx((prev) => {
        if (arrayValues[prev] === arrayTarget || prev + 1 >= arrayValues.length) {
          setArrayPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, 850);
    return () => clearInterval(t);
  }, [arrayPlaying, sim, arrayValues, arrayTarget]);

  // 3. Pointers & Memory State
  const [ptrStage, setPtrStage] = useState(0);
  const [xInput, setXInput] = useState(42);
  const ptrStages = [
    {
      codeLine: `int x = ${xInput};`,
      xVal: xInput,
      ptrTarget: null,
      ptrAddr: 'uninitialized',
      note: `Allocates integer x at stack address 0x7FF0 and stores the value ${xInput}.`,
    },
    {
      codeLine: 'int* ptr = &x;',
      xVal: xInput,
      ptrTarget: '0x7FF0',
      ptrAddr: '0x7FF0',
      note: 'Address-of operator (&x) captures 0x7FF0 and stores that memory address inside ptr (at 0x7FE8).',
    },
    {
      codeLine: '*ptr = 99;',
      xVal: 99,
      ptrTarget: '0x7FF0',
      ptrAddr: '0x7FF0',
      note: 'Dereferencing *ptr follows 0x7FF0 and updates x in place from ' + xInput + ' to 99!',
    },
    {
      codeLine: 'int* next = ptr + 1;',
      xVal: 99,
      ptrTarget: '0x7FF4',
      ptrAddr: '0x7FF4',
      note: 'Pointer arithmetic advances by sizeof(int) = 4 bytes: 0x7FF0 + 4 = 0x7FF4.',
    },
  ];
  const curPtr = ptrStages[ptrStage] || ptrStages[0];

  // 4. Networking & TLS Simulator State
  const [netStep, setNetStep] = useState(0);
  const [httpsEnabled, setHttpsEnabled] = useState(true);
  const netSteps = [
    {
      title: '1. DNS Resolution',
      from: 'Client (192.168.1.12)',
      to: 'DNS Resolver (1.1.1.1)',
      packet: 'DNS Query: A record for academy.thefuture.edu',
      security: 'DNSSEC / DoH verifies domain IP authenticity (93.184.216.34) to resist DNS spoofing.',
    },
    {
      title: '2. TCP 3-Way Handshake (SYN → SYN-ACK → ACK)',
      from: 'Client Ephemeral :51422',
      to: `Edge Firewall → Server :${httpsEnabled ? '443' : '80'}`,
      packet: 'TCP [SYN seq=100] ⇄ [SYN-ACK ack=101] → [ACK]',
      security: `Firewall allows port ${httpsEnabled ? '443 (HTTPS)' : '80 (Plaintext HTTP — warning!)'} and drops unauthorized ports by default.`,
    },
    {
      title: httpsEnabled ? '3. TLS 1.3 Certificate & Key Exchange' : '3. Missing Encryption Layer',
      from: 'Client Browser',
      to: 'Application Server',
      packet: httpsEnabled
        ? 'ClientHello + ServerHello + X.509 Cert Verified + ECDHE Session Key'
        : 'Skipped — credentials sent in cleartext over wire!',
      security: httpsEnabled
        ? 'Authenticated encryption protects cookies, passwords, and API payloads in transit.'
        : 'Vulnerability: On-path observers on public Wi-Fi can read tokens. Always enforce HTTPS + HSTS.',
    },
    {
      title: '4. Encrypted HTTP Request & Response',
      from: 'Client',
      to: 'Backend API',
      packet: httpsEnabled
        ? 'AES-GCM Encrypted: GET /api/curriculum → 200 OK'
        : 'Plaintext: GET /api/curriculum → 200 OK',
      security: 'Response includes strict CSP, HSTS, and X-Content-Type-Options defensive headers.',
    },
  ];
  const curNet = netSteps[netStep] || netSteps[0];

  return (
    <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#2D6A4F] dark:text-[#E9C46A] font-semibold">
            Interactive Visual Learning Studio
          </p>
          <h1 className="font-display text-3xl font-bold text-slate-900 dark:text-white mt-1">
            Step-by-Step Visual Simulations
          </h1>
          <p className="text-sm text-slate-600 dark:text-emerald-100/70 mt-1">
            Watch how loops iterate, arrays occupy memory, pointers dereference addresses, and network packets traverse firewalls and TLS.
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5 p-1 rounded-xl border border-slate-900/10 dark:border-[#D4AF37]/30 bg-white dark:bg-[#121916]">
          {SIM_TABS.map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSim(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                  sim === t.id
                    ? 'bg-[#1B4332] text-white dark:bg-[#E6C56B] dark:text-[#080D18]'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#172136]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 1. LOOPS SIMULATOR */}
      {sim === 'loops' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 rounded-2xl border border-slate-900/10 dark:border-[#D4AF37]/30 bg-white dark:bg-[#121916] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                For-Loop Execution Stage
              </h2>
              <span className="text-xs font-mono tabular-nums text-[#2D6A4F] dark:text-[#E9C46A]">
                Step {loopStep + 1} / {totalLoopSteps}
              </span>
            </div>

            {/* Code Trace Box */}
            <div className="rounded-xl bg-[#090F1D] border border-[#D4AF37]/25 p-4 font-mono text-xs sm:text-sm space-y-1.5 text-slate-200">
              <div className="px-2 py-1 rounded text-slate-400">
                int sum = 0; // current sum = <span className="text-[#F5DFA0] font-bold">{loopRunningSum}</span>
              </div>
              <div
                className={`px-2 py-1 rounded ${
                  loopConditionTrue ? 'bg-[#E6C56B]/15 text-[#F5DFA0]' : 'bg-rose-500/15 text-rose-300'
                }`}
              >
                for (int i = {loopStart}; i &lt;= {loopLimit}; i++) {'//'} i = {loopCurrentVal} →{' '}
                {loopConditionTrue ? 'TRUE (enter body)' : 'FALSE (exit loop)'}
              </div>
              <div
                className={`px-2 py-1 rounded pl-6 ${
                  loopConditionTrue ? 'bg-emerald-500/15 text-emerald-300' : 'text-slate-500'
                }`}
              >
                sum += i;
              </div>
            </div>

            {/* Iteration Boxes */}
            <div className="space-y-2">
              <p className="text-xs font-semibold text-slate-500 dark:text-slate-300">
                Iteration Timeline
              </p>
              <div className="flex flex-wrap gap-2.5">
                {Array.from({ length: Math.max(0, loopLimit - loopStart + 1) }).map((_, idx) => {
                  const val = loopStart + idx;
                  const done = idx < loopStep;
                  const active = idx === loopStep && loopConditionTrue;
                  return (
                    <div
                      key={val}
                      className={`w-20 p-3 rounded-xl border text-center transition-all ${
                        active
                          ? 'border-[#E6C56B] bg-[#E6C56B]/15 scale-105 shadow-md'
                          : done
                          ? 'border-emerald-500/40 bg-emerald-500/10'
                          : 'border-slate-900/10 dark:border-[#D4AF37]/20 bg-slate-50 dark:bg-[#0D1311]'
                      }`}
                    >
                      <p className="text-[10px] font-mono text-slate-500 dark:text-slate-400">i = {val}</p>
                      <p className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
                        +{val}
                      </p>
                      <p className="text-[10px] text-emerald-700 dark:text-[#52B788] mt-0.5">
                        {active ? 'Running' : done ? 'Done' : 'Queued'}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Playback Controls */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setLoopPlaying((p) => !p)}
                className="px-4 py-2 rounded-lg bg-[#1B4332] dark:bg-[#E6C56B] text-white dark:text-[#080D18] text-xs font-semibold flex items-center gap-1.5"
              >
                {loopPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{loopPlaying ? 'Pause' : 'Play'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoopPlaying(false);
                  setLoopStep((s) => Math.max(0, s - 1));
                }}
                className="px-3 py-2 rounded-lg border border-slate-900/15 dark:border-[#D4AF37]/30 text-xs font-medium flex items-center gap-1"
              >
                <SkipBack className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoopPlaying(false);
                  setLoopStep((s) => Math.min(totalLoopSteps - 1, s + 1));
                }}
                className="px-3 py-2 rounded-lg border border-slate-900/15 dark:border-[#D4AF37]/30 text-xs font-medium flex items-center gap-1"
              >
                <span>Step</span>
                <SkipForward className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setLoopPlaying(false);
                  setLoopStep(0);
                }}
                className="px-3 py-2 rounded-lg border border-slate-900/15 dark:border-[#D4AF37]/30 text-xs font-medium flex items-center gap-1"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </div>

          <aside className="lg:col-span-4 rounded-2xl border border-slate-900/10 dark:border-[#D4AF37]/30 bg-white dark:bg-[#121916] p-6 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-[#F5DFA0]">
              Loop Parameters
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <div className="flex justify-between mb-1">
                  <span>Start Value (i)</span>
                  <span className="font-mono font-bold tabular-nums">{loopStart}</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={4}
                  value={loopStart}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setLoopStart(v);
                    if (v > loopLimit) setLoopLimit(v + 2);
                    setLoopStep(0);
                    setLoopPlaying(false);
                  }}
                  className="w-full accent-[#E6C56B]"
                />
              </div>
              <div>
                <div className="flex justify-between mb-1">
                  <span>Upper Limit (n)</span>
                  <span className="font-mono font-bold tabular-nums">{loopLimit}</span>
                </div>
                <input
                  type="range"
                  min={loopStart + 1}
                  max={9}
                  value={loopLimit}
                  onChange={(e) => {
                    setLoopLimit(Number(e.target.value));
                    setLoopStep(0);
                    setLoopPlaying(false);
                  }}
                  className="w-full accent-[#E6C56B]"
                />
              </div>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#0D1311] border border-slate-900/10 dark:border-[#D4AF37]/20 text-xs space-y-1.5">
              <p className="font-semibold text-slate-900 dark:text-white">How It Works</p>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                Before every iteration, the condition <code className="font-mono">i &lt;= {loopLimit}</code> is checked. Once <code className="font-mono">i</code> reaches {loopLimit + 1}, the condition becomes false and execution exits cleanly.
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenBook && onOpenBook('cpp')}
              className="w-full py-2 rounded-lg border border-[#D4AF37]/35 text-xs font-semibold text-[#1B4332] dark:text-[#F5DFA0] hover:bg-slate-50 dark:hover:bg-[#172136] flex items-center justify-center gap-1.5"
            >
              <span>Study Loops in C++ Volume</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </aside>
        </div>
      )}

      {/* 2. ARRAYS SIMULATOR */}
      {sim === 'arrays' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 rounded-2xl border border-slate-900/10 dark:border-[#D4AF37]/30 bg-white dark:bg-[#121916] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                Contiguous Array Memory &amp; Linear Search
              </h2>
              <span className="text-xs font-mono tabular-nums text-[#2D6A4F] dark:text-[#E9C46A]">
                Inspecting arr[{arrayIdx}] = {arrayValues[arrayIdx]}
              </span>
            </div>

            <div className="flex flex-wrap gap-3">
              {arrayValues.map((val, i) => {
                const isCur = i === arrayIdx;
                const isMatch = isCur && val === arrayTarget;
                const addr = `0x10${(i * 4).toString(16).toUpperCase().padStart(2, '0')}`;
                return (
                  <div
                    key={`${i}-${val}`}
                    onClick={() => setArrayIdx(i)}
                    className={`cursor-pointer w-24 rounded-xl border p-3 text-center transition-all ${
                      isMatch
                        ? 'border-emerald-500 bg-emerald-500/15 scale-105'
                        : isCur
                        ? 'border-[#E6C56B] bg-[#E6C56B]/15 scale-105'
                        : 'border-slate-900/10 dark:border-[#D4AF37]/25 bg-slate-50 dark:bg-[#0D1311]'
                    }`}
                  >
                    <p className="text-[10px] font-mono text-slate-400">{addr}</p>
                    <p className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white my-1">
                      {val}
                    </p>
                    <p className="text-[11px] font-mono text-[#2D6A4F] dark:text-[#E6C56B]">
                      arr[{i}]
                    </p>
                  </div>
                );
              })}
            </div>

            <div className="p-3.5 rounded-xl bg-[#090F1D] border border-[#D4AF37]/25 font-mono text-xs text-emerald-100">
              {arrayValues[arrayIdx] === arrayTarget
                ? `MATCH FOUND at index ${arrayIdx}: arr[${arrayIdx}] == ${arrayTarget} (address offset +${arrayIdx * 4} bytes)`
                : `Comparing arr[${arrayIdx}] (${arrayValues[arrayIdx]}) != target (${arrayTarget})`}
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  if (arrayIdx >= arrayValues.length - 1 || arrayValues[arrayIdx] === arrayTarget) {
                    setArrayIdx(0);
                  }
                  setArrayPlaying((p) => !p);
                }}
                className="px-4 py-2 rounded-lg bg-[#1B4332] dark:bg-[#E6C56B] text-white dark:text-[#080D18] text-xs font-semibold flex items-center gap-1.5"
              >
                {arrayPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{arrayPlaying ? 'Pause Search' : 'Animate Search'}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setArrayPlaying(false);
                  setArrayIdx((p) => (p + 1) % arrayValues.length);
                }}
                className="px-3 py-2 rounded-lg border border-slate-900/15 dark:border-[#D4AF37]/30 text-xs font-medium"
              >
                Next Index →
              </button>
              <button
                type="button"
                onClick={() => {
                  setArrayPlaying(false);
                  setArrayIdx(0);
                }}
                className="px-3 py-2 rounded-lg border border-slate-900/15 dark:border-[#D4AF37]/30 text-xs font-medium"
              >
                Reset
              </button>
            </div>
          </div>

          <aside className="lg:col-span-4 rounded-2xl border border-slate-900/10 dark:border-[#D4AF37]/30 bg-white dark:bg-[#121916] p-6 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-[#F5DFA0]">
              Modify Array &amp; Search Target
            </h3>
            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-medium mb-1">Target Value to Find</label>
                <select
                  value={arrayTarget}
                  onChange={(e) => {
                    setArrayTarget(Number(e.target.value));
                    setArrayIdx(0);
                    setArrayPlaying(false);
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-slate-900/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-slate-900 dark:text-white"
                >
                  {arrayValues.map((v, idx) => (
                    <option key={`${idx}-${v}`} value={v}>
                      {v} (at index {idx})
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="number"
                  value={newValInput}
                  onChange={(e) => setNewValInput(e.target.value)}
                  className="flex-1 px-3 py-2 rounded-lg border border-slate-900/15 dark:border-[#D4AF37]/30 bg-slate-50 dark:bg-[#0D1311] text-slate-900 dark:text-white"
                  placeholder="Append integer"
                />
                <button
                  type="button"
                  onClick={() => {
                    const n = Number(newValInput);
                    if (!Number.isNaN(n) && arrayValues.length < 9) {
                      setArrayValues((prev) => [...prev, n]);
                    }
                  }}
                  className="px-3 py-2 rounded-lg bg-[#1B4332] text-white font-semibold"
                >
                  Push
                </button>
              </div>
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Every 32-bit integer occupies 4 contiguous bytes. Accessing <code className="font-mono">arr[i]</code> computes <code className="font-mono">base + i * 4</code> in constant O(1) time.
            </p>
          </aside>
        </div>
      )}

      {/* 3. POINTERS & MEMORY SIMULATOR */}
      {sim === 'pointers' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 rounded-2xl border border-slate-900/10 dark:border-[#D4AF37]/30 bg-white dark:bg-[#121916] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                Stack Memory &amp; Pointer Indirection (C / C++)
              </h2>
              <span className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                Statement {ptrStage + 1} / {ptrStages.length}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
              <div className="rounded-xl border border-[#D4AF37]/40 bg-slate-50 dark:bg-[#0B1324] p-4 space-y-1">
                <p className="text-[10px] font-mono text-slate-400">Address: 0x7FE8</p>
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">int* ptr</p>
                <p className="text-xl font-bold font-mono text-[#1B4332] dark:text-[#F5DFA0]">
                  {curPtr.ptrAddr}
                </p>
              </div>

              <div className="hidden sm:flex flex-col items-center justify-center text-[#E6C56B]">
                <span className="text-[10px] font-mono">
                  {curPtr.ptrTarget ? 'points to →' : 'not bound'}
                </span>
                <ArrowRight className="w-6 h-6" />
              </div>

              <div
                className={`rounded-xl border p-4 space-y-1 transition-all ${
                  curPtr.ptrTarget === '0x7FF0'
                    ? 'border-emerald-500 bg-emerald-500/10'
                    : 'border-slate-900/10 dark:border-[#D4AF37]/25 bg-slate-50 dark:bg-[#0D1311]'
                }`}
              >
                <p className="text-[10px] font-mono text-slate-400">Address: 0x7FF0</p>
                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">int x</p>
                <p className="text-xl font-bold font-mono text-slate-900 dark:text-white">
                  {curPtr.xVal}
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-[#090F1D] border border-[#D4AF37]/25 p-4 space-y-2">
              <p className="font-mono text-sm text-[#F5DFA0] font-semibold">
                &gt; {curPtr.codeLine}
              </p>
              <p className="text-xs text-slate-200 leading-relaxed">{curPtr.note}</p>
            </div>

            <div className="flex flex-wrap gap-2">
              {ptrStages.map((st, idx) => (
                <button
                  key={st.codeLine}
                  type="button"
                  onClick={() => setPtrStage(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                    ptrStage === idx
                      ? 'bg-[#1B4332] text-white dark:bg-[#E6C56B] dark:text-[#080D18] font-semibold'
                      : 'border border-slate-900/15 dark:border-[#D4AF37]/30 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {idx + 1}. {st.codeLine}
                </button>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4 rounded-2xl border border-slate-900/10 dark:border-[#D4AF37]/30 bg-white dark:bg-[#121916] p-6 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-[#F5DFA0]">
              Initial Value of x
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span>int x =</span>
                <span className="font-mono font-bold">{xInput}</span>
              </div>
              <input
                type="range"
                min={1}
                max={90}
                value={xInput}
                onChange={(e) => {
                  setXInput(Number(e.target.value));
                  setPtrStage(0);
                }}
                className="w-full accent-[#E6C56B]"
              />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              Safety rule: never dereference an uninitialized pointer or step past allocated array memory (<code className="font-mono">0x7FF4</code> when only <code className="font-mono">0x7FF0</code> was allocated).
            </p>
          </aside>
        </div>
      )}

      {/* 4. NETWORKING & TLS SIMULATOR */}
      {sim === 'networking' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 rounded-2xl border border-slate-900/10 dark:border-[#D4AF37]/30 bg-white dark:bg-[#121916] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-white">
                Packet Journey: DNS → TCP Handshake → TLS
              </h2>
              <button
                type="button"
                onClick={() => setHttpsEnabled((v) => !v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
                  httpsEnabled
                    ? 'bg-emerald-500/15 text-emerald-700 dark:text-[#52B788] border border-emerald-500/35'
                    : 'bg-rose-500/15 text-rose-600 dark:text-rose-300 border border-rose-500/35'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{httpsEnabled ? 'TLS / HTTPS Enabled (:443)' : 'Insecure HTTP (:80)'}</span>
              </button>
            </div>

            <div className="rounded-xl border border-slate-900/10 dark:border-[#D4AF37]/25 bg-[#090F1D] p-5 space-y-4">
              <div className="flex items-center justify-between gap-4 text-xs font-mono text-slate-300">
                <div className="px-3 py-2 rounded-lg bg-[#142038] border border-[#D4AF37]/30 text-center">
                  {curNet.from}
                </div>
                <div className="flex-1 flex items-center gap-2">
                  <div className="h-[2px] flex-1 bg-gradient-to-r from-[#E6C56B] to-[#52B788]" />
                  <ArrowRight className="w-4 h-4 text-[#52B788] shrink-0" />
                </div>
                <div className="px-3 py-2 rounded-lg bg-[#142038] border border-[#52B788]/40 text-center">
                  {curNet.to}
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-sm font-semibold text-[#F5DFA0]">{curNet.title}</p>
                <p className="text-xs font-mono text-emerald-200">{curNet.packet}</p>
                <p className="text-xs text-slate-300 leading-relaxed pt-1">{curNet.security}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {netSteps.map((s, idx) => (
                <button
                  key={s.title}
                  type="button"
                  onClick={() => setNetStep(idx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    netStep === idx
                      ? 'bg-[#1B4332] text-white dark:bg-[#E6C56B] dark:text-[#080D18] font-semibold'
                      : 'border border-slate-900/15 dark:border-[#D4AF37]/30 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {s.title}
                </button>
              ))}
            </div>
          </div>

          <aside className="lg:col-span-4 rounded-2xl border border-slate-900/10 dark:border-[#D4AF37]/30 bg-white dark:bg-[#121916] p-6 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-[#F5DFA0]">
              Defensive Networking Takeaways
            </h3>
            <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              <li>• Always enforce TLS 1.3 (port 443) and redirect port 80 with HSTS headers.</li>
              <li>• Keep database ports (5432, 3306) isolated inside private subnets behind an edge firewall.</li>
              <li>• Toggle "Insecure HTTP" on the left to observe why plaintext traffic exposes session tokens.</li>
            </ul>
            <button
              type="button"
              onClick={() => onOpenBook && onOpenBook('cybersecurity')}
              className="w-full py-2 rounded-lg border border-[#D4AF37]/35 text-xs font-semibold text-[#1B4332] dark:text-[#F5DFA0] hover:bg-slate-50 dark:hover:bg-[#172136] flex items-center justify-center gap-1.5"
            >
              <span>Open Cybersecurity Volume</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </aside>
        </div>
      )}
    </div>
  );
}
