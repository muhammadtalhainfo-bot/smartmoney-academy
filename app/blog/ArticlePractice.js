'use client';

import Link from 'next/link';
import { useState } from 'react';
import { trackEvent } from '@/lib/analytics';

export default function ArticlePractice({ practice }) {
  const [choice, setChoice] = useState(null);
  const { id, title, question, options, correct, why } = practice;
  const answered = choice !== null;
  const matched = choice === correct;
  const event = { source_page: 'blog', lesson_id: id };

  return (
    <section aria-labelledby="practice-heading" className="my-10 rounded-2xl border border-[#574a29] bg-[#14130f] p-5 sm:p-7">
      <p className="font-mono text-xs uppercase tracking-widest text-[#E8C547]">Quick practice · No sign-in needed</p>
      <h2 id="practice-heading" className="mt-3 text-xl font-semibold leading-snug text-white">{question}</h2>
      <div className="mt-5 grid gap-3 sm:grid-cols-2" role="group" aria-labelledby="practice-heading">
        {options.map((option, i) => (
          <button key={option} type="button" aria-pressed={choice === i}
            className={`rounded-xl border px-4 py-3 text-left text-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white ${choice === i ? 'border-[#E8C547] bg-[#E8C547] text-black' : 'border-[#655a40] bg-[#111] text-white hover:border-[#E8C547]'}`}
            onClick={() => {
              setChoice(i);
              if (!answered) trackEvent('article_practice_answer', { ...event, correct: i === correct });
            }}>
            {option}
          </button>
        ))}
      </div>
      <div role="status" aria-live="polite" aria-atomic="true">
        {answered && (
          <div className="mt-4 rounded-xl bg-[#0c0c0b] p-4 text-sm leading-relaxed text-gray-200">
            <strong className={matched ? 'text-emerald-300' : 'text-amber-200'}>{matched ? 'Correct.' : 'Correct answer — ' + options[correct] + '.'}</strong>{' '}{why}
          </div>
        )}
      </div>
      <div className="mt-6 border-t border-[#413b2d] pt-5">
        <Link className="inline-block font-semibold text-[#E8C547] underline underline-offset-4"
          href={`/lesson/${id}`} onClick={() => trackEvent('article_lesson_click', { ...event, answered })}>
          Free lesson · {title} →
        </Link>
        <p className="mt-3 text-sm leading-relaxed text-gray-300">
          Want to plan a replay session?{' '}
          <Link className="text-white underline" href="/pricing#preview"
            onClick={() => trackEvent('plan_preview_click', { ...event, answered })}>Try a Pro trading plan example</Link> for free.
        </p>
      </div>
    </section>
  );
}
