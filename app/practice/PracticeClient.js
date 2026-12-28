'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import Navbar from '@/app/components/Navbar';
import Footer from '@/app/components/Footer';

import { trackEvent } from '@/lib/analytics';

const drills = {
  'Market Structure': ['ict-market-structure', 'Circle the last confirmed swing. Would a wick alone count under your rule, or do you require a close?'],
  'Liquidity': ['ict-liquidity', 'Mark two equal highs. Compare a move that closes back below them with one that holds above. What evidence separates the two?'],
  'Fair Value Gaps': ['fair-value-gap-trading', 'Hide the middle candle. Compare the first high with the third low, then check the opposite pair for a bearish gap.'],
  'Order Blocks': ['ict-order-block', 'Mark the candidate candle and the swing the next move broke. Without a break, what evidence is missing?'],
  'Killzones & Sessions': ['ict-killzones', 'Convert one session from New York time to your local clock for January and July. Check the dates for daylight saving changes.'],
  'Power of Three / AMD': ['ict-power-of-three', 'Box the opening range and mark the first move outside it. Stop the replay there. Which phase can you only label in hindsight?'],
  'Premium & Discount': ['ict-premium-discount', 'A range runs from 80 to 120. Its midpoint is 100. Move the low to 90 and check how the label for 103 changes.'],
  'ICT Entry Models': ['ict-2022-model', 'List the model conditions in order. Pause after the first condition and name the evidence still missing.'],
  'SMT Divergence': ['ict-smt-divergence', 'Align two charts to the same minute and compare corresponding swing highs. Repeat with mismatched timestamps to see why timing matters.'],
  'IPDA & CRT': ['how-to-backtest-ict', 'Write down the reference period and the candle boundaries before revealing the next bar. Keep the same definition across samples.'],
  'Risk Management': ['ict-risk-management', 'Compare a 10% drop from 100 with a 10% rise from 90. The different starting values explain why the result is 99.'],
  'Silver Bullet': ['ict-silver-bullet', 'Mark the time window before looking for a pattern. Include one session where the setup never formed.'],
  'General ICT': ['what-is-ict-trading', 'Explain the term in your own words and give a counterexample. Separate what you can see on the chart from what you infer.'],
};

function ReviewLink({ topic }) {
  const [slug] = drills[topic] || drills['General ICT'];
  return <Link className="inline-block mt-2 text-sm text-[#E8C547] underline" href={'/learn/' + slug}
    onClick={() => trackEvent('practice_review_open', { topic })}>Study {topic} →</Link>;
}

function readScores(day) {
  const scores = JSON.parse(localStorage.getItem('ictflow.practice.v1') || '{}');
  return Object.fromEntries(Object.entries(scores || {}).filter(([d,score]) =>
    Number.isInteger(Number(d)) && Number(d) >= day - 89 && Number(d) <= day &&
    Number.isInteger(score) && score >= 0 && score <= 5));
}

export default function PracticeClient({ initialQuestions, dateStr }) {
  const questions = Array.isArray(initialQuestions) ? initialQuestions : [];
  const [current, setCurrent] = useState(0);
  const [selected, setSelected] = useState(null);
  const [revealed, setRevealed] = useState(false);
  const [history, setHistory] = useState('');
  const [retry, setRetry] = useState({});
  const day = Math.floor(Date.parse(dateStr + ' 00:00 UTC') / 86400000);
  const [saved,setSaved] = useState({});
  useEffect(() => {
    function refresh() {
      try { setSaved(readScores(day)); } catch { setSaved({}); }
    }
    refresh();
    window.addEventListener('storage', refresh);
    return () => window.removeEventListener('storage', refresh);
  }, [day]);
  const week = Array.from({length:7}, (_,i) => saved[day - 6 + i]);
  function saveScore() {
    try {
      const key = 'ictflow.practice.v1';
      const recent = readScores(day);
      recent[day] = Math.max(recent[day] ?? 0, finalScore);
      localStorage.setItem(key, JSON.stringify(recent));
      setSaved(recent);
      let streak = 1;
      while (recent[day - streak] !== undefined) streak++;
      setHistory('Best today: ' + recent[day] + '/5 · ' + streak + (streak === 1 ? ' day' : ' consecutive days') + ' saved on this browser');
      trackEvent('practice_score_saved', { streak });
    } catch {
      setHistory('Storage unavailable. Your score is still visible below.');
    }
  }
  const [answers, setAnswers] = useState([]);
  const [done, setDone] = useState(false);

  const q = questions[current];
  const progress = questions.length
    ? ((current + (revealed ? 1 : 0)) / questions.length) * 100
    : 0;

  function handleSelect(i) {
    if (revealed) return;
    setSelected(i);
  }

  function handleReveal() {
    if (selected === null) return;
    setRevealed(true);
    const correct = selected === q.answer;
    if (current === 0) trackEvent('practice_start', { topic: q.topic });
    setAnswers(prev => [...prev, { correct, selected, answer: q.answer }]);
  }

  function handleNext() {
    if (current + 1 >= questions.length) {
      setDone(true);
      trackEvent('practice_complete', { score: finalScore });
    } else {
      setCurrent(c => c + 1);
      setSelected(null);
      setRevealed(false);
    }
  }

  const finalScore = answers.filter(a => a.correct).length;

  if (!questions.length) {
    return (
      <div className="min-h-screen bg-[#080808] text-white" style={{ fontFamily: "'DM Sans', sans-serif" }}>
        <Navbar active="/practice" />
        <main className="max-w-2xl mx-auto px-4 py-16 text-center">
          <h1 className="font-display text-4xl md:text-6xl text-white mb-4">Practice</h1>
          <p className="text-gray-200">No practice questions are available right now. Please try again later.</p>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#080808] text-white" style={{ fontFamily: "'DM Sans', sans-serif" }}>

      <style>{`

        .font-display { font-family: 'Bebas Neue', sans-serif; }
        .font-mono-custom { font-family: 'DM Mono', monospace; }
        @keyframes fadeUp { from { opacity:0; transform:translateY(16px);} to { opacity:1; transform:translateY(0);} }
        .fade-up { animation: fadeUp 0.35s ease forwards; }
        @keyframes pop { 0%{transform:scale(0.95)} 50%{transform:scale(1.03)} 100%{transform:scale(1)} }
        .pop { animation: pop 0.25s ease; }
      `}</style>

      {/* ── Nav ── */}
      <Navbar active="/practice" />

      <div className="max-w-2xl mx-auto px-4 py-8">

        <h1 className="font-display text-4xl text-white mb-3">Daily ICT &amp; SMC trading quiz</h1>
        <p className="text-gray-300 text-sm mb-5">Five free questions a day. Check each answer, revisit missed concepts and compare scores on this browser. New set at 00:00 UTC.</p>
        {week.some(value=>value !== undefined) && (
          <section aria-label="Saved quiz scores" className="mb-6 rounded-xl border border-white/15 p-3">
            <h2 className="text-sm font-semibold text-white">Your best scores · Last 7 days (UTC)</h2>
            <ol className="my-3 grid grid-cols-7 gap-1 text-center">
              {week.map((value,i)=><li className="rounded bg-white/5 py-2" key={i}>
                <div className="text-xs text-gray-300">{i===6?'Today':new Date((day-6+i)*86400000).toLocaleDateString('en-US',{weekday:'short',timeZone:'UTC'})}</div>
                <span className="text-sm text-[#E8C547]">{value===undefined?'—':value+'/5'}</span>
              </li>)}
            </ol>
            <p className="text-xs text-gray-300">A dash means no score saved on this browser. <Link className="underline" href="/study-plan">Pick your next exercise</Link></p>
          </section>
        )}
        {!done ? (
          <>
            {/* ── Header ── */}
            <div className="mb-8 fade-up">
              <div className="flex items-center justify-between mb-2">
                <div>
                  <div className="font-mono-custom text-xs text-[#E8C547] tracking-widest uppercase mb-1">{'// Daily Challenge'}</div>
                  <div className="font-mono-custom text-xs text-gray-200">{dateStr}</div>
                </div>
                <div className="text-right">
                  <div className="font-display text-3xl" style={{ background: 'linear-gradient(135deg, #E8C547, #F0C96A)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    {current + 1}/{questions.length}
                  </div>
                  <div className="font-mono-custom text-xs text-gray-200">questions</div>
                </div>
              </div>

              {/* Progress bar */}
              <div
                className="h-1.5 bg-[#1A1A1A] rounded-full overflow-hidden"
                role="progressbar"
                aria-label="Daily challenge progress"
                aria-valuemin={0}
                aria-valuemax={questions.length}
                aria-valuenow={current}
              >
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{ width: `${progress}%`, background: 'linear-gradient(90deg, #E8C547, #F0C96A)' }}
                />
              </div>
            </div>

            {/* ── Question Card ── */}
            <div key={current} className="fade-up">
              {/* Topic tag */}
              <div className="flex items-center gap-2 mb-4">
                <span className="font-mono-custom text-xs px-3 py-1 rounded-lg border border-[#E8C547] text-[#E8C547] bg-[rgba(212,168,67,0.05)]">
                  {q.topic}
                </span>
                <span className={`font-mono-custom text-xs px-3 py-1 rounded-lg border ${
                  q.difficulty === 'easy' ? 'border-emerald-500/20 text-emerald-400 bg-emerald-500/5' :
                  q.difficulty === 'medium' ? 'border-amber-500/20 text-amber-400 bg-amber-500/5' :
                  'border-red-500/20 text-red-400 bg-red-500/5'
                }`}>{q.difficulty}</span>
              </div>

              {/* Question */}
              <div className="p-6 rounded-2xl border border-[rgba(232,197,71,0.95)] bg-[#0F0F0F] mb-5">
                <p className="text-white text-lg font-medium leading-relaxed">{q.q}</p>
              </div>

              {/* Options */}
              <div className="space-y-3 mb-6">
                {q.options.map((opt, i) => {
                  let borderColor = 'rgba(232,197,71,0.95)';
                  let bg = '#0F0F0F';
                  let textColor = 'text-gray-200';
                  let icon = null;

                  if (!revealed) {
                    if (selected === i) {
                      borderColor = '#E8C547';
                      bg = 'rgba(212,168,67,0.22)';
                      textColor = 'text-[#E8C547]';
                    }
                  } else {
                    if (i === q.answer) {
                      borderColor = 'rgba(52,211,153,0.4)';
                      bg = 'rgba(52,211,153,0.08)';
                      textColor = 'text-emerald-300';
                      icon = '✓';
                    } else if (selected === i && i !== q.answer) {
                      borderColor = 'rgba(239,68,68,0.4)';
                      bg = 'rgba(239,68,68,0.08)';
                      textColor = 'text-red-300';
                      icon = '✗';
                    } else {
                      textColor = 'text-gray-200';
                    }
                  }

                  return (
                    <button
                      type="button"
                      key={i}
                      aria-pressed={selected === i}
                      onClick={() => handleSelect(i)}
                      disabled={revealed}
                      className={`w-full text-left px-5 py-4 rounded-xl border transition-all flex items-center justify-between gap-3 ${revealed ? '' : 'hover:border-[#E8C547] cursor-pointer'} ${textColor}`}
                      style={{ borderColor, background: bg }}
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono-custom text-xs opacity-50 shrink-0">
                          {String.fromCharCode(65 + i)}
                        </span>
                        <span className="text-sm leading-relaxed">{opt}</span>
                      </div>
                      {icon && <span className="text-base shrink-0 font-bold">{icon}</span>}
                    </button>
                  );
                })}
              </div>

              {/* Explanation (revealed) */}
              {revealed && (
                <div className="fade-up p-5 rounded-xl border border-[#E8C547] bg-[rgba(212,168,67,0.04)] mb-5">
                  <div className="font-mono-custom text-xs text-[#E8C547] mb-2">{'// Answer & study drill'}</div>
                  <p className="text-gray-200 text-sm leading-relaxed"><strong>{q.options[q.answer]}</strong></p>
                  <p className="mt-2 text-sm text-gray-200">{(drills[q.topic] || drills['General ICT'])[1]}</p>
                  <ReviewLink topic={q.topic} />
                </div>
              )}

              {/* Action button */}
              {!revealed ? (
                <button
                  type="button"
                  onClick={handleReveal}
                  disabled={selected === null}
                  className="w-full py-4 rounded-xl font-mono-custom text-sm tracking-wider uppercase font-bold transition-all"
                  style={{
                    background: selected !== null ? 'linear-gradient(135deg, #E8C547, #F0C96A)' : 'rgba(232,197,71,0.95)',
                    color: '#080808',
                  }}
                >
                  {selected === null ? 'Select an answer' : 'Check Answer'}
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-full py-4 rounded-xl font-mono-custom text-sm tracking-wider uppercase font-bold transition-all pop"
                  style={{ background: 'linear-gradient(135deg, #E8C547, #F0C96A)', color: '#080808' }}
                >
                  {current + 1 >= questions.length ? 'See Results →' : 'Next Question →'}
                </button>
              )}
            </div>

            {/* Score tracker */}
            <div className="mt-6 flex justify-center gap-2">
              {questions.map((_, i) => (
                <div key={i} className={`w-2 h-2 rounded-full transition-all ${
                  i < answers.length
                    ? answers[i].correct ? 'bg-emerald-400' : 'bg-red-400'
                    : i === current ? 'bg-[#E8C547]' : 'bg-[#2A2A2A]'
                }`} />
              ))}
            </div>
          </>
        ) : (
          /* ── Results Screen ── */
          <div className="fade-up text-center">
            <div className="font-mono-custom text-xs text-[#E8C547] tracking-widest uppercase mb-6">{'// Challenge Complete'}</div>

            {/* Score circle */}
            <div className="w-40 h-40 rounded-full mx-auto mb-6 flex flex-col items-center justify-center border-2"
              style={{
                borderColor: finalScore >= 4 ? '#34D399' : finalScore >= 3 ? '#E8C547' : '#EF4444',
                background: finalScore >= 4 ? 'rgba(52,211,153,0.08)' : finalScore >= 3 ? 'rgba(212,168,67,0.22)' : 'rgba(239,68,68,0.08)',
              }}>
              <div className="font-display text-6xl" style={{
                background: finalScore >= 4 ? 'linear-gradient(135deg,#34D399,#6EE7B7)' : finalScore >= 3 ? 'linear-gradient(135deg,#E8C547,#F0C96A)' : 'linear-gradient(135deg,#EF4444,#FCA5A5)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent'
              }}>
                {finalScore}/{questions.length}
              </div>
              <div className="font-mono-custom text-xs text-gray-200 mt-1">correct</div>
            </div>


            {/* Performance message */}
            <div className="p-5 rounded-xl border border-[rgba(232,197,71,0.95)] bg-[#0F0F0F] mb-6 text-left">
              <p className="text-white font-semibold mb-1">
                {finalScore === 5 ? '🎯 Perfect Score! Elite level.' :
                 finalScore === 4 ? '💪 Strong performance. One missed — review it.' :
                 finalScore === 3 ? '📈 Solid. Two gaps to close — check the lessons.' :
                 finalScore <= 2 ? '📖 Go back to the lessons. Fundamentals first.' : ''}
              </p>
              <p className="text-gray-200 text-sm">Come back tomorrow for a new challenge. Consistency builds the edge.</p>
            </div>

            {/* Question review */}
            <div className="text-left mb-8">
              <div className="font-mono-custom text-xs text-[#E8C547] tracking-widest uppercase mb-3">{'// Review'}</div>
              {questions.map((question, i) => {
                const ans = answers[i];
                if (!ans) return null;
                return (
                  <div key={i} className={`flex items-start gap-3 p-4 rounded-xl border mb-2 ${ans.correct ? 'border-emerald-500/20 bg-emerald-500/5' : 'border-red-500/20 bg-red-500/5'}`}>
                    <span className={`text-base shrink-0 mt-0.5 ${ans.correct ? 'text-emerald-400' : 'text-red-400'}`}>{ans.correct ? '✓' : '✗'}</span>
                    <div>
                      <p className={`text-sm font-medium ${ans.correct ? 'text-emerald-300' : 'text-red-300'}`}>{question.topic}</p>
                      <p className="text-gray-200 text-xs mt-0.5 leading-relaxed">{question.q}</p>
                      {!ans.correct && <div className="mt-2">
                        <p className="text-sm">You chose {question.options[ans.selected]}</p>
                        {retry[i] === undefined ? <button type="button" className="text-sm underline py-2" onClick={() => setRetry(prev => ({...prev, [i]: -1}))}>Try this question again</button>
                          : retry[i] === -1 ? question.options.map((option, index) => <button key={index} type="button" className="block text-left text-sm p-2 rounded border border-gray-600 my-2" onClick={() => {
                            setRetry(prev => ({...prev, [i]: index}));
                            trackEvent('practice_retry', { correct: index === question.answer });
                          }}>{option}</button>) : <p role="status" className="text-sm mt-2">{retry[i] === question.answer ? 'Correct! ' : 'Review this answer: '}{question.options[question.answer]}</p>}
                        <ReviewLink topic={question.topic} />
                      </div>}
                    </div>
                  </div>
                );
              })}
            </div>

            <section className="my-6 p-5 text-left rounded-xl border border-gray-700">
              <h2 className="font-bold text-lg">Keep your daily streak</h2>
              <p className="text-sm text-gray-300 mt-2">Save your best score here for up to 90 practice days. Return tomorrow and try to explain one answer before looking at the choices.</p>
              {history ? <p role="status" className="text-emerald-300 mt-3">{history}</p> : <button type="button" className="mt-3 text-[#E8C547] underline" onClick={saveScore}>Save today’s score on this browser</button>}
            </section>
            {/* Action buttons */}
            <div className="grid grid-cols-2 gap-3">
              <Link href="/courses">
                <div className="py-4 rounded-xl border border-[#E8C547] bg-[#0F0F0F] hover:border-[rgba(232,197,71,0.95)] transition-all text-center">
                  <div className="font-mono-custom text-xs text-[#E8C547] tracking-wider uppercase">Study</div>
                  <div className="text-xs text-gray-200 mt-1">Review lessons</div>
                </div>
              </Link>
              <Link href="/dashboard">
                <div className="py-4 rounded-xl text-center transition-all" style={{ background: 'linear-gradient(135deg, #E8C547, #F0C96A)' }}>
                  <div className="font-mono-custom text-xs text-black font-bold tracking-wider uppercase">Dashboard</div>
                  <div className="text-xs text-black/60 mt-1">See your progress</div>
                </div>
              </Link>
            </div>

            <section className="text-left border-t border-gray-700 mt-6 pt-5">
              <h2 className="font-bold text-lg">Turn a quiz answer into a rule</h2>
              <p className="text-gray-300 text-sm mt-2">Try this free prompt for {questions[answers.findIndex(a => !a.correct)]?.topic || q.topic}: “I will mark ___ before I look at the next candle. My idea fails if ___.”</p>
              <p className="text-gray-300 text-sm mt-2">Pro organizes your rules into a seven-part trading plan. The daily quiz stays free.</p>
              <Link href="/pricing?from=practice#preview" onClick={() => trackEvent('practice_pro_preview', { score: finalScore })} className="inline-block mt-3 text-[#E8C547] underline">Explore three example plans →</Link>
            </section>
          </div>
        )}
      </div>
    <Footer />
    </div>
  );
}
