import React from 'react';
import { BookOpen, Clock, ClipboardCheck, ArrowRight } from 'lucide-react';
import FloatingLibraryBooks from './FloatingLibraryBooks.jsx';
import { BOOKS, PLATFORM_MEDIA } from '../data/curriculum.js';

export default function LibraryOverviewView({
  completedLessons = [],
  onOpenBook,
  onOpenLesson,
  onStartExam,
}) {
  return (
    <div className="max-w-[1400px] mx-auto px-4 sm:px-6 py-8 space-y-10">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-full border border-[#D4AF37]/70 overflow-hidden bg-[#08101F] shadow-lg shrink-0">
          <img
            src={PLATFORM_MEDIA.greekScholar}
            alt="Classical Greek Scholar Statue"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="space-y-1">
          <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
            Four Complete Volumes · Beginner to Advanced
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-white">
            The Educational Library
          </h1>
          <p className="text-sm text-slate-600 dark:text-emerald-100/75 max-w-2xl">
            Every volume includes structured chapters, annotated examples, interactive coding assignments, chapter quizzes, and a timed final examination.
          </p>
        </div>
      </div>

      {/* Interactive 3D Books Row */}
      <FloatingLibraryBooks
        completedLessons={completedLessons}
        onSelectBook={(bookId) => onOpenBook(bookId)}
      />

      {/* Detailed Chapter Roadmaps */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {BOOKS.map((book) => {
          const allLessons = book.chapters.flatMap((c) => c.lessons);
          const done = allLessons.filter((l) => completedLessons.includes(l.id)).length;
          return (
            <div
              key={book.id}
              className="rounded-2xl border border-emerald-950/15 dark:border-[#D4AF37]/25 bg-white dark:bg-[#121916] p-6 space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-mono text-[#2D6A4F] dark:text-[#E9C46A]">
                    {book.volume} · {book.levelRange}
                  </p>
                  <h2 className="font-display text-2xl font-semibold text-slate-900 dark:text-white">
                    {book.title}
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-emerald-100/65 mt-1">
                    {book.description}
                  </p>
                </div>
                <div className="text-right text-xs text-slate-500 dark:text-emerald-100/65 shrink-0 tabular-nums">
                  <p className="flex items-center justify-end gap-1">
                    <Clock className="w-3.5 h-3.5" />
                    {book.estimatedHours}h
                  </p>
                  <p className="mt-1 font-mono text-[#1B4332] dark:text-[#52B788]">
                    {done}/{allLessons.length} done
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {book.chapters.map((ch) => (
                  <div
                    key={ch.id}
                    className="p-3.5 rounded-xl bg-emerald-950/[0.03] dark:bg-[#0D1311] border border-emerald-950/10 dark:border-[#D4AF37]/25 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                        {ch.number}. {ch.title}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-emerald-100/60 truncate">
                        {ch.level} · {ch.lessons.length} lessons · {ch.quiz.length} quiz Qs
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => onOpenLesson(book.id, ch.lessons[0].id)}
                        className="px-2.5 py-1.5 rounded-lg bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-[11px] font-medium"
                      >
                        Study
                      </button>
                      <button
                        type="button"
                        onClick={() => onStartExam(book.id, ch.id)}
                        className="px-2.5 py-1.5 rounded-lg border border-emerald-950/15 dark:border-[#D4AF37]/30 text-[11px] font-medium text-slate-700 dark:text-emerald-100 hover:bg-emerald-950/5"
                      >
                        Quiz
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={() => onStartExam(book.id, 'final')}
                  className="text-xs font-semibold text-[#B8922A] dark:text-[#E9C46A] hover:underline flex items-center gap-1.5"
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  <span>Final Examination</span>
                </button>
                <button
                  type="button"
                  onClick={() => onOpenBook(book.id)}
                  className="px-4 py-2 rounded-xl bg-[#1B4332] hover:bg-[#2D6A4F] text-white text-xs font-semibold flex items-center gap-1.5"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Open Book</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
