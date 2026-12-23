'use client';

import React, { useState } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { useWardrobe } from '@/lib/wardrobe/wardrobeContext';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  CheckCircle2,
  Clock,
  Shirt,
  Lightbulb,
  Check,
  X,
} from 'lucide-react';
import { StyleLesson } from '@/types';

export default function LearnPage() {
  const { lessons, completedLessonIds, toggleLessonComplete } = useWardrobe();
  const [selectedLesson, setSelectedLesson] = useState<StyleLesson>(
    lessons.find((l) => l.is_daily_pick) || lessons[0]
  );

  const [quizAnswer, setQuizAnswer] = useState<number | null>(null);
  const [showQuizResult, setShowQuizResult] = useState(false);

  const dailyLesson = lessons.find((l) => l.is_daily_pick) || lessons[0];
  const progressPct = lessons.length > 0 ? Math.round((completedLessonIds.length / lessons.length) * 100) : 0;

  const handleSelectLesson = (lesson: StyleLesson) => {
    setSelectedLesson(lesson);
    setQuizAnswer(null);
    setShowQuizResult(false);
  };

  const handleQuizSubmit = (optionIndex: number) => {
    setQuizAnswer(optionIndex);
    setShowQuizResult(true);
    if (optionIndex === selectedLesson.correct_option_index && !completedLessonIds.includes(selectedLesson.id)) {
      toggleLessonComplete(selectedLesson.id);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-8 animate-in fade-in">
        {/* Header */}
        <div className="pb-4 border-b border-stone-200/80">
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="editorial">Fashion Education</Badge>
            <span className="text-xs text-stone-400">Master the fundamentals of style</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-neutral-950 font-serif">
            Style Lessons & Theory
          </h1>
          <p className="text-sm text-stone-500 mt-1 max-w-2xl">
            True style isn&apos;t about copying runway trends—it&apos;s about understanding color harmony,
            fabric proportions, and timeless silhouette balancing.
          </p>
        </div>

        {/* TODAY'S FASHION LESSON (HERO FEATURE) */}
        {dailyLesson && (
          <section className="bg-gradient-to-br from-stone-900 to-neutral-950 rounded-3xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
              <div className="flex items-center gap-2">
                <span className="text-xs uppercase tracking-widest text-amber-300 font-bold font-mono">
                  TODAY&apos;S FASHION LESSON
                </span>
                <span className="text-stone-500">•</span>
                <span className="text-xs text-stone-300">{dailyLesson.category}</span>
              </div>
              <span className="text-xs text-stone-400 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" />
                {dailyLesson.read_time}
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold font-serif mb-3">
              {dailyLesson.title}
            </h2>

            <p className="text-sm text-stone-300 max-w-2xl leading-relaxed mb-6">
              {dailyLesson.concept}
            </p>

            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="primary"
                size="md"
                onClick={() => handleSelectLesson(dailyLesson)}
                className="bg-amber-400 text-neutral-950 hover:bg-amber-300 font-bold"
              >
                <span>Read Full Lesson & Challenge</span>
              </Button>
            </div>
          </section>
        )}

        {/* 2-COLUMN VIEW: LESSON LIST & ACTIVE LESSON VIEWER */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Lessons List (5 cols) */}
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center justify-between mb-1">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-stone-400">
                Curated Curriculum ({completedLessonIds.length}/{lessons.length} Done)
              </h3>
              <span className="text-xs font-bold text-neutral-900">{progressPct}%</span>
            </div>
            <div className="h-1.5 w-full bg-stone-200 rounded-full overflow-hidden mb-3">
              <div
                className="h-full bg-emerald-600 rounded-full transition-all duration-500"
                style={{ width: `${progressPct}%` }}
              />
            </div>

            {lessons.map((lesson) => {
              const isSelected = selectedLesson.id === lesson.id;
              const isCompleted = completedLessonIds.includes(lesson.id);
              return (
                <div
                  key={lesson.id}
                  onClick={() => handleSelectLesson(lesson)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-white border-neutral-950 shadow-md ring-1 ring-neutral-950'
                      : 'bg-white border-stone-200/80 hover:border-stone-400 shadow-2xs'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5">
                      {isCompleted && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                      {lesson.category}
                    </span>
                    <span className="text-[11px] text-stone-400">{lesson.read_time}</span>
                  </div>
                  <h4 className="text-sm font-bold text-neutral-950 font-serif mb-1">
                    {lesson.title}
                  </h4>
                  <p className="text-xs text-stone-500 line-clamp-2 leading-relaxed">
                    {lesson.simple_rule}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Active Lesson Reader (7 cols) */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-stone-200/90 p-6 sm:p-8 shadow-xs space-y-6">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Badge variant="secondary">{selectedLesson.category}</Badge>
                <span className="text-xs text-stone-400">{selectedLesson.read_time}</span>
              </div>
              <h2 className="text-2xl font-bold font-serif text-neutral-950">
                {selectedLesson.title}
              </h2>
            </div>

            {/* Concept */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                The Core Concept
              </h4>
              <p className="text-sm text-stone-700 leading-relaxed font-serif">
                {selectedLesson.concept}
              </p>
            </div>

            {/* User Wardrobe Examples */}
            <div className="p-4 rounded-2xl bg-stone-50 border border-stone-200/80">
              <div className="flex items-center gap-2 text-xs font-bold text-neutral-900 mb-2">
                <Shirt className="w-4 h-4 text-stone-600" />
                <span>Example from your own wardrobe:</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {selectedLesson.example_items.map((ex) => (
                  <span
                    key={ex}
                    className="text-xs font-semibold bg-white border border-stone-200 px-3 py-1 rounded-xl text-neutral-900 shadow-2xs"
                  >
                    {ex}
                  </span>
                ))}
              </div>
            </div>

            {/* Simple Golden Rule */}
            <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200/70">
              <div className="flex items-center gap-2 text-xs font-bold text-amber-900 mb-1">
                <Lightbulb className="w-4 h-4 text-amber-600" />
                <span>The Golden Rule:</span>
              </div>
              <p className="text-xs text-stone-800 leading-relaxed font-medium">
                {selectedLesson.simple_rule}
              </p>
            </div>

            {/* Practice Challenge */}
            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/70">
              <div className="flex items-center gap-2 text-xs font-bold text-emerald-900 mb-1">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Practice Challenge:</span>
              </div>
              <p className="text-xs text-stone-800 leading-relaxed font-medium">
                {selectedLesson.challenge}
              </p>
            </div>

            {/* Interactive Knowledge Quiz */}
            {selectedLesson.quiz_question && (
              <div className="pt-4 border-t border-stone-100">
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2.5">
                  Knowledge Check
                </h4>
                <p className="text-sm font-semibold text-neutral-900 mb-3">
                  {selectedLesson.quiz_question}
                </p>

                <div className="space-y-2">
                  {selectedLesson.quiz_options?.map((opt, idx) => {
                    const isSelected = quizAnswer === idx;
                    const isCorrect = idx === selectedLesson.correct_option_index;

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => handleQuizSubmit(idx)}
                        disabled={showQuizResult}
                        className={`w-full text-left p-3 rounded-xl border text-xs font-medium transition-all flex items-center justify-between ${
                          showQuizResult && isCorrect
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-bold'
                            : showQuizResult && isSelected && !isCorrect
                            ? 'bg-rose-50 border-rose-400 text-rose-900'
                            : isSelected
                            ? 'bg-neutral-950 text-white border-neutral-950'
                            : 'bg-white border-stone-200 hover:border-neutral-900'
                        }`}
                      >
                        <span>{opt}</span>
                        {showQuizResult && isCorrect && <Check className="w-4 h-4 text-emerald-600" />}
                        {showQuizResult && isSelected && !isCorrect && (
                          <X className="w-4 h-4 text-rose-600" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {showQuizResult && (
                  <div className="mt-4 p-4 rounded-2xl animate-in fade-in space-y-3 bg-stone-50 border border-stone-200">
                    <div className="flex items-start gap-2.5">
                      {quizAnswer === selectedLesson.correct_option_index ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <X className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                      )}
                      <div>
                        <h5 className="text-xs font-bold text-neutral-950">
                          {quizAnswer === selectedLesson.correct_option_index
                            ? 'Spot on! Correct answer.'
                            : `Not quite. The correct answer was "${
                                selectedLesson.quiz_options?.[
                                  selectedLesson.correct_option_index ?? 0
                                ]
                              }".`}
                        </h5>
                        <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                          {selectedLesson.simple_rule}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-stone-200 flex items-center justify-between">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setQuizAnswer(null);
                          setShowQuizResult(false);
                        }}
                        className="text-xs text-stone-600 hover:text-neutral-950"
                      >
                        Try Again
                      </Button>

                      {lessons.findIndex((l) => l.id === selectedLesson.id) < lessons.length - 1 && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            const nextIndex = lessons.findIndex((l) => l.id === selectedLesson.id) + 1;
                            if (lessons[nextIndex]) {
                              handleSelectLesson(lessons[nextIndex]);
                            }
                          }}
                          className="text-xs"
                        >
                          Next Lesson →
                        </Button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
