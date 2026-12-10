import React, { useState } from 'react';
import { GitBranch, Sparkles, ChevronRight } from 'lucide-react';

export default function MindMapCanvas({ mindMap }) {
  const [selectedBranchIdx, setSelectedBranchIdx] = useState(0);
  const [selectedSubIdx, setSelectedSubIdx] = useState(null);

  if (!mindMap || !mindMap.rootLabel) return null;

  const branches = Array.isArray(mindMap.branches) ? mindMap.branches : [];
  const activeBranch = branches[selectedBranchIdx] || branches[0];
  const branchColors = [
    { ring: 'border-[#E6C56B] text-[#E6C56B]', dot: 'bg-[#E6C56B]', line: '#E6C56B' },
    { ring: 'border-[#52B788] text-[#52B788]', dot: 'bg-[#52B788]', line: '#52B788' },
    { ring: 'border-sky-400 text-sky-400', dot: 'bg-sky-400', line: '#38BDF8' },
    { ring: 'border-amber-400 text-amber-400', dot: 'bg-amber-400', line: '#FBBF24' },
  ];

  return (
    <div className="space-y-4">
      {/* Interactive SVG Hub-and-Spoke Overview */}
      <div className="rounded-2xl border border-slate-900/10 dark:border-[#D4AF37]/30 bg-slate-900/[0.03] dark:bg-[#070D19] p-4 sm:p-5 overflow-x-auto">
        <svg viewBox="0 0 760 320" className="w-full min-w-[560px] h-auto select-none">
          {/* Connecting curved splines from center (380, 160) to 4 quadrant branch nodes */}
          {branches.slice(0, 4).map((b, i) => {
            const coords = [
              { x: 145, y: 72 },
              { x: 615, y: 72 },
              { x: 145, y: 248 },
              { x: 615, y: 248 },
            ][i];
            const palette = branchColors[i % branchColors.length];
            const isSel = selectedBranchIdx === i;
            return (
              <g key={b.label || i}>
                <path
                  d={`M 380 160 C ${i % 2 === 0 ? 270 : 490} 160, ${i % 2 === 0 ? 260 : 500} ${coords.y}, ${coords.x} ${coords.y}`}
                  fill="none"
                  stroke={palette.line}
                  strokeWidth={isSel ? 3 : 1.5}
                  strokeOpacity={isSel ? 0.95 : 0.4}
                />
                <g
                  onClick={() => {
                    setSelectedBranchIdx(i);
                    setSelectedSubIdx(null);
                  }}
                  className="cursor-pointer"
                >
                  <rect
                    x={coords.x - 115}
                    y={coords.y - 28}
                    width={230}
                    height={56}
                    rx={12}
                    fill={isSel ? '#111E36' : '#0B1323'}
                    stroke={palette.line}
                    strokeWidth={isSel ? 2.2 : 1}
                  />
                  <text
                    x={coords.x}
                    y={coords.y - 4}
                    textAnchor="middle"
                    fill="#F8FAFC"
                    fontSize="12.5"
                    fontWeight="700"
                  >
                    {String(b.label || `Branch ${i + 1}`).slice(0, 28)}
                  </text>
                  <text
                    x={coords.x}
                    y={coords.y + 15}
                    textAnchor="middle"
                    fill="#94A3B8"
                    fontSize="10.5"
                  >
                    {(b.subNodes || []).length} sub-concepts · click to inspect
                  </text>
                </g>
              </g>
            );
          })}

          {/* Central Root Node */}
          <g>
            <rect
              x={275}
              y={122}
              width={210}
              height={76}
              rx={16}
              fill="#13223D"
              stroke="#E6C56B"
              strokeWidth={2.5}
            />
            <text
              x={380}
              y={155}
              textAnchor="middle"
              fill="#F5DFA0"
              fontSize="14"
              fontWeight="700"
            >
              {String(mindMap.rootLabel).slice(0, 26)}
            </text>
            <text x={380} y={176} textAnchor="middle" fill="#CBD5E1" fontSize="10.5">
              Core Topic Map
            </text>
          </g>
        </svg>
      </div>

      {/* Central Summary */}
      <div className="rounded-xl border border-slate-900/10 dark:border-[#D4AF37]/25 bg-white dark:bg-[#0D1311] p-4 space-y-1">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#2D6A4F] dark:text-[#E6C56B]">
          <Sparkles className="w-4 h-4" />
          <span>Central Concept: {mindMap.rootLabel}</span>
        </div>
        <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-200">{mindMap.rootSummary}</p>
      </div>

      {/* Selected Branch & Interactive Sub-Nodes */}
      {activeBranch && (
        <div className="rounded-xl border border-slate-900/10 dark:border-[#D4AF37]/30 bg-white dark:bg-[#121916] p-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <GitBranch className="w-4 h-4 text-[#2D6A4F] dark:text-[#E6C56B]" />
              <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
                {activeBranch.label}
              </h4>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {branches.map((br, idx) => (
                <button
                  key={br.label || idx}
                  type="button"
                  onClick={() => {
                    setSelectedBranchIdx(idx);
                    setSelectedSubIdx(null);
                  }}
                  className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    selectedBranchIdx === idx
                      ? 'bg-[#1B4332] text-white dark:bg-[#E6C56B] dark:text-[#080D18]'
                      : 'bg-slate-100 dark:bg-[#0B1324] text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {idx + 1}. {br.label}
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300">{activeBranch.summary}</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-1">
            {(activeBranch.subNodes || []).map((sub, sIdx) => {
              const expanded = selectedSubIdx === sIdx;
              return (
                <button
                  key={sub.label || sIdx}
                  type="button"
                  onClick={() => setSelectedSubIdx(expanded ? null : sIdx)}
                  className={`text-left p-3.5 rounded-xl border transition-colors ${
                    expanded
                      ? 'border-[#2D6A4F] dark:border-[#E6C56B] bg-emerald-950/5 dark:bg-[#142038]'
                      : 'border-slate-900/10 dark:border-[#D4AF37]/20 bg-slate-50 dark:bg-[#0D1311] hover:border-[#D4AF37]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-white">
                      {sub.label}
                    </span>
                    <ChevronRight
                      className={`w-3.5 h-3.5 text-slate-400 transition-transform ${
                        expanded ? 'rotate-90 text-[#E6C56B]' : ''
                      }`}
                    />
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed">
                    {sub.detail}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
