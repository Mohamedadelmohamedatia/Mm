import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BOOKS } from '../data/curriculum.js';

function BookFoilArt({ bookId }) {
  if (bookId === 'cpp') {
    // Faceted diagonal gold foil beams matching Book 1 in reference
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 240 320"
        className="absolute inset-0 w-full h-full text-[#EED07A] pointer-events-none"
        fill="none"
      >
        <line x1="0" y1="88" x2="210" y2="0" stroke="currentColor" strokeWidth="1.6" opacity="0.78" />
        <line x1="0" y1="226" x2="240" y2="82" stroke="currentColor" strokeWidth="1.5" opacity="0.72" />
        <line x1="40" y1="320" x2="240" y2="196" stroke="currentColor" strokeWidth="1.4" opacity="0.68" />
        <line x1="128" y1="0" x2="240" y2="264" stroke="currentColor" strokeWidth="1.2" opacity="0.58" />
        <line x1="0" y1="36" x2="178" y2="320" stroke="currentColor" strokeWidth="1.1" opacity="0.5" />
        <polygon points="0,145 140,80 95,210" fill="currentColor" opacity="0.06" />
        <polygon points="145,25 240,120 185,220" fill="currentColor" opacity="0.07" />
        <rect x="10" y="10" width="220" height="300" rx="3" stroke="currentColor" strokeWidth="1.3" opacity="0.65" />
      </svg>
    );
  }

  if (bookId === 'python') {
    // Diagonal faceted geometric lattice matching Book 2 in reference
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 240 320"
        className="absolute inset-0 w-full h-full text-[#EED07A] pointer-events-none"
        fill="none"
      >
        <polygon points="120,10 232,120 120,230 8,120" stroke="currentColor" strokeWidth="1.4" opacity="0.68" />
        <polygon points="120,92 232,202 120,312 8,202" stroke="currentColor" strokeWidth="1.3" opacity="0.58" />
        <line x1="0" y1="74" x2="240" y2="74" stroke="currentColor" strokeWidth="0.9" opacity="0.45" />
        <line x1="0" y1="248" x2="240" y2="248" stroke="currentColor" strokeWidth="0.9" opacity="0.45" />
        <polygon points="120,10 232,120 120,120" fill="currentColor" opacity="0.05" />
        <rect x="10" y="10" width="220" height="300" rx="3" stroke="currentColor" strokeWidth="1.4" opacity="0.72" />
      </svg>
    );
  }

  if (bookId === 'c') {
    // Classical filigree double frame with corner flourishes matching Book 3 in reference
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 240 320"
        className="absolute inset-0 w-full h-full text-[#EED07A] pointer-events-none"
        fill="none"
      >
        <rect x="11" y="11" width="218" height="298" rx="3" stroke="currentColor" strokeWidth="1.7" opacity="0.82" />
        <rect x="19" y="19" width="202" height="282" rx="2" stroke="currentColor" strokeWidth="0.9" opacity="0.55" />
        <path
          d="M19 52 Q52 52 52 19 M188 19 Q188 52 221 52 M19 268 Q52 268 52 301 M188 301 Q188 268 221 268"
          stroke="currentColor"
          strokeWidth="1.5"
          opacity="0.82"
        />
        <path d="M84 56 Q120 34 156 56" stroke="currentColor" strokeWidth="1.3" opacity="0.75" />
        <path d="M84 264 Q120 286 156 264" stroke="currentColor" strokeWidth="1.3" opacity="0.75" />
      </svg>
    );
  }

  // Cybersecurity: Ornate circular shield crest above title matching Book 4 in reference
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 320"
      className="absolute inset-0 w-full h-full text-[#EED07A] pointer-events-none"
      fill="none"
    >
      <rect x="11" y="11" width="218" height="298" rx="3" stroke="currentColor" strokeWidth="1.7" opacity="0.8" />
      <rect x="18" y="18" width="204" height="284" rx="2" stroke="currentColor" strokeWidth="0.9" opacity="0.52" />
      <circle cx="120" cy="96" r="34" stroke="currentColor" strokeWidth="1.5" opacity="0.85" />
      <circle cx="120" cy="96" r="26" stroke="currentColor" strokeWidth="1" strokeDasharray="3 2" opacity="0.7" />
      <path
        d="M84 96 C84 74 96 58 106 54 M156 96 C156 74 144 58 134 54"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        opacity="0.8"
      />
      <path
        d="M120 77 L134 84 V98 C134 107 120 115 120 115 C120 115 106 107 106 98 V84 Z"
        stroke="currentColor"
        strokeWidth="1.5"
        opacity="0.92"
      />
    </svg>
  );
}

const COVER_COPY = {
  cpp: { heading: 'C++ PROGRAMMING', sub: 'Syntax · OOP · STL' },
  python: { heading: 'PYTHON PROGRAMMING', sub: 'Data · Automation · AI' },
  c: { heading: 'C PROGRAMMING', sub: 'Pointers · Memory · OS' },
  cybersecurity: { heading: 'CYBERSECURITY', sub: 'Defense · Crypto · Audits' },
};

export default function FloatingLibraryBooks({
  completedLessons = [],
  onSelectBook,
  compact = false,
}) {
  const [hoveredId, setHoveredId] = useState(null);

  return (
    <div className="relative py-1">
      {/* Warm Atmospheric Shelf Reflection beneath the 4 Floating Books */}
      <div
        aria-hidden="true"
        className="hidden dark:block pointer-events-none absolute inset-x-4 bottom-0 h-16 bg-[radial-gradient(ellipse_75%_60%_at_50%_90%,_rgba(230,197,107,0.16),_transparent_75%)]"
      />

      <div className="relative grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5 lg:gap-6 px-1 sm:px-3 items-center justify-items-center">
        {BOOKS.map((book, index) => {
          const totalLessons = book.chapters.reduce((acc, ch) => acc + ch.lessons.length, 0);
          const doneCount = book.chapters.reduce(
            (acc, ch) => acc + ch.lessons.filter((l) => completedLessons.includes(l.id)).length,
            0
          );
          const pct = totalLessons > 0 ? Math.round((doneCount / totalLessons) * 100) : 0;
          const isHovered = hoveredId === book.id;
          const copy = COVER_COPY[book.id] || { heading: book.title, sub: book.subtitle };

          return (
            <motion.div
              key={book.id}
              initial={{ opacity: 0, y: 14 }}
              animate={{
                opacity: 1,
                y: [0, index % 2 === 0 ? -4 : -2, 0],
              }}
              transition={{
                opacity: { duration: 0.35, delay: index * 0.07 },
                y: {
                  duration: 5.5 + index * 0.5,
                  repeat: Infinity,
                  ease: 'easeInOut',
                },
              }}
              onMouseEnter={() => setHoveredId(book.id)}
              onMouseLeave={() => setHoveredId(null)}
              className="book-perspective group flex flex-col items-center w-full"
            >
              <button
                type="button"
                onClick={() => onSelectBook(book.id)}
                className={`book-3d book-3d-pos-${index} relative w-full max-w-[162px] lg:max-w-[174px] aspect-[3/4] rounded-r-md rounded-l-sm text-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#E6C56B]`}
                style={{
                  boxShadow: isHovered
                    ? '12px 24px 36px -10px rgba(0, 0, 0, 0.92), 0 0 28px -4px rgba(235, 200, 108, 0.42)'
                    : '8px 18px 26px -10px rgba(0, 0, 0, 0.85), 0 0 18px -8px rgba(212, 175, 55, 0.2)',
                }}
              >
                {/* Left Hardcover Spine */}
                <div
                  aria-hidden="true"
                  className="book-spine-left absolute top-0 left-0 w-7 h-full bg-gradient-to-r from-[#040710] via-[#101C34] to-[#08101E] border-y border-l border-[#D4AF37]/55 flex items-center justify-center"
                >
                  <span className="-rotate-90 text-[8px] tracking-[0.2em] uppercase text-[#F5DFA0]/90 font-display whitespace-nowrap">
                    {book.shortTitle}
                  </span>
                </div>

                {/* Right Cream Page Block Edge */}
                <div
                  aria-hidden="true"
                  className="book-pages-edge absolute top-1.5 -right-2 w-2 h-[calc(100%-12px)] rounded-r-sm opacity-95 shadow-inner"
                />

                {/* Front Navy & Embossed Gold Foil Cover */}
                <div className="relative w-full h-full rounded-r-md rounded-l-sm overflow-hidden border border-[#D4AF37]/70 bg-gradient-to-b from-[#0E1831] via-[#091122] to-[#050A14]">
                  <img
                    src={book.coverImage}
                    alt={`${book.title} hardcover edition`}
                    referrerPolicy="no-referrer"
                    className="absolute inset-0 w-full h-full object-cover opacity-18 mix-blend-luminosity transition-transform duration-700 group-hover:scale-105"
                  />

                  {/* Warm Top Gold Foil Light */}
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_center,_rgba(238,202,110,0.2),_transparent_62%)] pointer-events-none" />

                  <BookFoilArt bookId={book.id} />

                  {/* Clean Embossed Typography matching Reference Book Covers */}
                  <div
                    className={`relative h-full px-4 py-5 flex flex-col items-center ${
                      book.id === 'cybersecurity' ? 'justify-end pb-7' : 'justify-center'
                    }`}
                  >
                    <h3 className="font-display text-[17px] sm:text-[18px] lg:text-[19px] font-semibold tracking-wider uppercase text-[#FAF2DA] leading-tight drop-shadow">
                      {copy.heading}
                    </h3>
                    <p className="mt-1.5 text-[9px] sm:text-[10px] tracking-wide text-[#E6C56B]/90 leading-snug">
                      {copy.sub}
                    </p>
                  </div>
                </div>
              </button>

              {!compact && (
                <div className="mt-2 flex items-center gap-1.5 text-[10px] font-mono tabular-nums text-slate-500 dark:text-[#CBB682]/75 group-hover:text-[#1B4332] dark:group-hover:text-[#F5DFA0] transition-colors">
                  <span>
                    {doneCount}/{totalLessons}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#B8922A] dark:text-[#E6C56B]">{pct}%</span>
                </div>
              )}
            </motion.div>
          );
        })}
      </div>
    </div>
  );
}
