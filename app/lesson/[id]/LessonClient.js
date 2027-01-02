'use client';
import ReplayPaths from '@/app/components/ReplayPaths';
import { useEffect, useMemo, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { trackEvent, trackLessonStart, trackLessonComplete, trackShare } from '@/lib/analytics';
import Link from 'next/link';
import Image from 'next/image';
import StudyLab from './StudyLab';
import AdSlot from '@/app/components/AdSlot';


// ─── Level badge styles ──────────────────────────────────────────
const LEVEL_STYLE = {
  Beginner: 'text-emerald-400 bg-emerald-400/10 border-emerald-400/20',
  Intermediate: 'text-amber-400 bg-amber-400/10 border-amber-400/20',
  Advanced: 'text-red-400 bg-red-400/10 border-red-400/20',
  SMC: 'text-orange-300 bg-orange-400/10 border-orange-400/20',
};

// ─── Section component ───────────────────────────────────────────
function Section({ section, index }) {
  const [open, setOpen] = useState(index === 0);


  return (
    <div className="border border-[rgba(212,168,67,0.1)] rounded-xl overflow-hidden mb-4">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls={`lesson-section-${index}`}
        className="w-full flex items-center justify-between p-5 text-left hover:bg-[rgba(212,168,67,0.03)] transition-colors"
      >
        <div className="flex items-center gap-3">
          <span style={{ fontFamily: "'DM Mono', monospace", fontSize: '11px', color: 'rgba(212,168,67,0.5)' }}>
            {String(index + 1).padStart(2, '0')}
          </span>
          <span className="font-semibold text-white">{section.title}</span>
        </div>
        <span className="text-[#D4A843] text-lg">{open ? '−' : '+'}</span>
      </button>
      <div id={`lesson-section-${index}`} hidden={!open} className="px-5 pb-6 border-t border-[rgba(212,168,67,0.1)]">
          <div className="pt-5 text-gray-300 leading-relaxed text-sm whitespace-pre-line mb-4" style={{ fontWeight: 300 }}>
            {section.content}
          </div>

          {section.highlight && (
            <div className="flex gap-3 p-4 rounded-xl border border-[rgba(212,168,67,0.2)] bg-[rgba(212,168,67,0.05)]">
              <div className="text-sm text-[#D4A843] leading-relaxed">{section.highlight}</div>
            </div>
          )}
      </div>
    </div>
  );
}

// ─── Quiz component ──────────────────────────────────────────────
function Quiz({ questions, lessonId }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [completionState, setCompletionState] = useState('idle');
  const [completionMessage, setCompletionMessage] = useState('');
  const draftKey = 'ictflow:quiz:' + lessonId;
  function rememberAttempt() {
    try {
      sessionStorage.setItem(draftKey, JSON.stringify({
        time: Date.now(), picks: questions.map((q, i) => [q.q, q.options[answers[i]]])
      }));
    } catch { /* Storage is optional. */ }
  }

  useEffect(() => {
    if (window.location.hash !== '#quiz') return;
    try {
      const draft = JSON.parse(sessionStorage.getItem(draftKey));
      if (!draft || Date.now() - draft.time > 1800000 || draft.picks.length !== questions.length) return;
      const choices = questions.map((q, i) => draft.picks[i][0] === q.q ? q.options.indexOf(draft.picks[i][1]) : -1);
      if (choices.includes(-1)) return;
      const frame = requestAnimationFrame(() => {
        sessionStorage.removeItem(draftKey);
        setAnswers({...choices});
        document.getElementById('quiz')?.scrollIntoView();
      });
      return () => cancelAnimationFrame(frame);
    } catch { /* Invalid or unavailable drafts leave a fresh quiz. */ }
  }, [draftKey, questions]);

  const score = useMemo(
    () => questions.filter((q, i) => answers[i] === q.answer).length,
    [answers, questions]
  );

  const required = Math.ceil(questions.length * 0.7);
  const answered = Object.keys(answers).length;

  const saveCompletion = async () => {
    setCompletionState('saving');
    setCompletionMessage('');

    try {
      const supabase = createClient();
      const { data: { session } } = await supabase.auth.getSession();

      if (!session?.user || !session.access_token) {
        setCompletionState('auth_required');
        setCompletionMessage('Sign in here, then resubmit your answers to save your progress.');
        return;
      }

      const lessonIdText = typeof lessonId === 'string' || typeof lessonId === 'number'
        ? String(lessonId).trim()
        : '';
      const normalizedLessonId = Number(lessonIdText);
      if (!/^\d+$/.test(lessonIdText) || !Number.isSafeInteger(normalizedLessonId) || normalizedLessonId <= 0 || String(normalizedLessonId) !== lessonIdText) {
        setCompletionState('error');
        setCompletionMessage('This lesson could not be saved. Please refresh and try again.');
        return;
      }

      const response = await fetch('/api/lesson-completion', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${session.access_token}`,
        },
        body: JSON.stringify({
          lessonId: normalizedLessonId,
          answers: questions.map((_, index) => answers[index]),
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (response.status === 401) {
        setCompletionState('auth_required');
        setCompletionMessage('Your session has expired. Sign in again in this tab, then resubmit your answers.');
        return;
      }

      if (response.status === 422 || data?.passed === false) {
        setCompletionState('quiz_failed');
        setCompletionMessage(`You scored ${data?.scorePercent ?? Math.round((score / questions.length) * 100)}%. A score of 70% is required to record this lesson.`);
        return;
      }

      if (!response.ok) {
        setCompletionState('error');
        setCompletionMessage(data?.error || 'We could not save your completion. Try again.');
        return;
      }

      if (data?.alreadyCompleted) {
        setCompletionState('already_completed');
        setCompletionMessage('This lesson was already recorded. No additional XP was awarded.');
      } else {
        trackLessonComplete(lessonId, document.title, score);
        setCompletionState('saved');
        setCompletionMessage(`Completion saved. +${data?.xpEarned || 0} XP earned.`);
      }
    } catch (error) {
      console.error('Lesson completion save error:', error);
      setCompletionState('error');
      setCompletionMessage('We could not reach the server. Check your connection and use Retry Save.');
    }
  };

  const submitQuiz = async () => {
    setSubmitted(true);

    if (score < required) {
      setCompletionState('quiz_failed');
      setCompletionMessage(`You scored ${Math.round((score / questions.length) * 100)}%. A score of 70% is required to record this lesson.`);
      return;
    }

    await saveCompletion();
  };

  const retryQuiz = () => {
    const retained = {};
    questions.forEach((question, index) => {
      if (answers[index] === question.answer) retained[index] = answers[index];
    });
    const missed = questions.findIndex((question, index) => answers[index] !== question.answer);
    setAnswers(retained);
    requestAnimationFrame(() => {
      document.getElementById(`question-${missed}`)?.focus();
    });
    setSubmitted(false);
    setCompletionState('idle');
    setCompletionMessage('');
  };

  return (
    <div className="rounded-2xl border border-[rgba(212,168,67,0.2)] bg-[rgba(212,168,67,0.03)] p-6">
      <div style={{ fontFamily: "'DM Mono', monospace", fontSize: '11px', color: '#D4A843', letterSpacing: '0.15em' }} className="mb-4">
        {'// KNOWLEDGE CHECK'}
      </div>
      <p className="text-sm text-gray-300 mb-3">Get {required} of {questions.length} correct to pass. Progress saves to your account when signed in.</p>
      <div className="mb-6" role="status">
        <p className="text-xs text-[#E8C547] mb-2">{answered} of {questions.length} answered</p>
        <div className="flex gap-2" aria-hidden="true">
          {questions.map((_, i) => <span key={i} className={`h-1 flex-1 rounded-full ${answers[i] == null ? 'bg-gray-700' : 'bg-[#E8C547]'}`} />)}
        </div>
      </div>
      {questions.map((q, qi) => (
        <div key={qi} id={`question-${qi}`} tabIndex={-1} className="mb-6 scroll-mt-24">
          <p className="text-white text-sm font-medium mb-3">{qi + 1}. {q.q}</p>
          <div className="space-y-2">
            {q.options.map((opt, oi) => {
              let style = 'border-[rgba(212,168,67,0.1)] bg-[#0F0F0F] text-gray-400 hover:border-[rgba(212,168,67,0.3)]';
              if (submitted) {
                if (oi === q.answer) style = 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300';
                else if (answers[qi] === oi) style = 'border-red-500/40 bg-red-500/10 text-red-300';
                else style = 'border-[rgba(212,168,67,0.1)] bg-[#0F0F0F] text-gray-600';
              } else if (answers[qi] === oi) {
                style = 'border-[rgba(212,168,67,0.5)] bg-[rgba(212,168,67,0.08)] text-[#D4A843]';
              }
              return (
                <button
                  key={oi}
                  type="button"
                  disabled={submitted}
                  aria-pressed={answers[qi] === oi}
                  onClick={() => setAnswers(prev => ({ ...prev, [qi]: oi }))}
                  className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-all ${style}`}
                >
                  {submitted && (oi === q.answer ? '✓ Correct answer · ' : answers[qi] === oi ? '✗ Your answer · ' : '')}{opt}
                </button>
              );
            })}
          </div>
        </div>
      ))}
      {!submitted ? (
        <button
          type="button"
          onClick={submitQuiz}
          disabled={Object.keys(answers).length < questions.length}
          className="w-full py-3 rounded-xl font-mono text-sm tracking-wider uppercase transition-all"
          style={{
            background: Object.keys(answers).length === questions.length
              ? 'linear-gradient(135deg, #D4A843, #F0C96A)'
              : 'rgba(212,168,67,0.1)',
            color: Object.keys(answers).length === questions.length ? '#080808' : '#E8C547',
            fontWeight: 700,
          }}
        >
          Submit Answers
        </button>
      ) : (
        <div className="text-center p-4 rounded-xl border border-[rgba(212,168,67,0.2)] bg-[rgba(212,168,67,0.05)]">
          <div style={{ fontFamily: "'Bebas Neue', sans-serif", fontSize: '36px', background: 'linear-gradient(135deg, #D4A843, #F0C96A)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            {score}/{questions.length}
          </div>
          <p className="text-gray-400 text-sm mt-1">
            {score === questions.length ? 'All answers correct!' : score >= required ? 'You passed. Review the answer you missed.' : 'Review the corrections above, then try the missed questions again.'}
          </p>

          {completionState === 'saving' && (
            <p role="status" className="text-[#D4A843] text-sm mt-3">Saving your completion…</p>
          )}
          {completionMessage && completionState !== 'saving' && (
            <p
              role={completionState === 'error' || completionState === 'auth_required' ? 'alert' : 'status'}
              className={`text-sm mt-3 ${
                completionState === 'saved' || completionState === 'already_completed'
                  ? 'text-emerald-300'
                  : completionState === 'quiz_failed'
                    ? 'text-amber-300'
                    : 'text-red-300'
              }`}
            >
              {completionMessage}
            </p>
          )}

          {(completionState === 'error' || completionState === 'auth_required' || completionState === 'already_completed') && (
            <div className="flex flex-col sm:flex-row gap-2 justify-center mt-4">
              {completionState === 'auth_required' ? (
                <Link
                  onClick={rememberAttempt}
                  href={`/auth?next=/lesson/${lessonId}%23quiz`}
                  className="px-4 py-2 rounded-lg font-mono text-xs uppercase tracking-wider"
                  style={{ background: 'linear-gradient(135deg,#D4A843,#F0C96A)', color: '#080808', fontWeight: 700, textDecoration: 'none' }}
                >
                  Sign In to Save
                </Link>
              ) : completionState !== 'already_completed' ? (
                <button
                  type="button"
                  onClick={saveCompletion}
                  className="px-4 py-2 rounded-lg font-mono text-xs uppercase tracking-wider"
                  style={{ background: 'linear-gradient(135deg,#D4A843,#F0C96A)', color: '#080808', fontWeight: 700 }}
                >
                  Retry Save
                </button>
              ) : null}
            </div>
          )}

          {(completionState === 'saved' || completionState === 'already_completed') && (
            <Link href="/dashboard" className="inline-block mt-4 underline text-[#E8C547]">View my progress →</Link>
          )}
          {completionState === 'quiz_failed' && (
            <button
              type="button"
              onClick={retryQuiz}
              className="mt-4 px-4 py-2 rounded-lg font-mono text-xs uppercase tracking-wider"
              style={{ border: '1px solid rgba(212,168,67,0.35)', background: 'transparent', color: '#E8C547', fontWeight: 700 }}
            >
              Retry missed questions
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Main page ───────────────────────────────────────────────────
export default function LessonClient({ guides = [], lesson, lessonId, moduleDiagramSrc, diagramAlt, diagramNote }) {
  const [shareMessage, setShareMessage] = useState('');

  // Lessons are fully public — no auth required for reading
  useEffect(() => {
    trackLessonStart(lessonId, lesson.title);
  }, [lessonId, lesson.title]);

  const handleShare = async (platform) => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    trackShare(platform, 'lesson', lessonId);
    const text = `Studying ICT on ICT Flow — ${lesson.title}. Structured lessons, quizzes and practice tools.`;
    if (!url) return;
    if (platform === 'twitter') {
      window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`, '_blank', 'noopener,noreferrer');
      return;
    }
    if (platform === 'whatsapp') {
      window.open(`https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`, '_blank', 'noopener,noreferrer');
      return;
    }
    if (platform === 'copy') {
      try {
        if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(url);
          setShareMessage('Link copied.');
        } else {
          setShareMessage('Copy is not supported in this browser.');
        }
      } catch {
        setShareMessage('Unable to copy the link.');
      }
    }
  };

  const page = (
    <div className="min-h-screen bg-[#080808] text-white" style={{ fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`

        :root { --gold: #D4A843; --gold-light: #F0C96A; --gold-dim: #8A6B28; --bg2: #0F0F0F; --bg3: #141414; --border: rgba(212,168,67,0.15); }
        .font-display { font-family: 'Bebas Neue', sans-serif; }
        .font-mono-custom { font-family: 'DM Mono', monospace; }
      `}</style>

      {/* ── Nav ── */}
      <nav className="sticky top-0 z-50 flex items-center justify-between px-6 py-4 border-b border-[var(--border)]" style={{ background: 'rgba(8,8,8,0.97)', backdropFilter: 'blur(20px)' }}>
        <Link href="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center font-display text-black text-sm" style={{ background: 'linear-gradient(135deg, #D4A843, #8A6B28)' }}>S</div>
          <span className="font-display text-base tracking-widest text-white group-hover:text-[var(--gold)] transition-colors">ICT FLOW</span>
        </Link>
        <div className="hidden md:flex items-center gap-6">
          {[['/', 'Home'], ['/foundations', 'Foundations'], ['/courses', 'Courses'], ['/mentorship', 'Mentorship']].map(([href, label]) => (
            <Link key={href} href={href} className="font-mono-custom text-xs text-gray-400 hover:text-[var(--gold)] transition-colors tracking-wider uppercase">{label}</Link>
          ))}
        </div>
      </nav>

      <div className="max-w-4xl mx-auto px-6 py-12">

        {/* ── Breadcrumb ── */}
        <div className="flex items-center gap-2 font-mono-custom text-xs text-gray-500 mb-8">
          <Link href="/courses" className="hover:text-[var(--gold)] transition-colors">Courses</Link>
          <span className="text-gray-700">›</span>
          <span className="text-[var(--gold)]">{lesson.title}</span>
        </div>

        {/* ── Header ── */}
        <div className="mb-10">
          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <span className={`px-3 py-1 rounded-lg text-xs font-mono-custom border ${LEVEL_STYLE[lesson.level]}`}>{lesson.level}</span>
            <span className="font-mono-custom text-xs text-gray-500">📖 {lesson.duration}</span>
            <span className="font-mono-custom text-xs text-gray-500">🏷 {lesson.category}</span>
          </div>
          <h1 className="font-display text-5xl md:text-7xl text-white mb-4 leading-none">{lesson.title.toUpperCase()}</h1>
          {/* Share Bar */}
          <div style={{ display:'flex', alignItems:'center', gap:'10px', marginTop:'16px', marginBottom:'8px', flexWrap:'wrap' }}>
            <span style={{ fontFamily:'DM Mono,monospace', fontSize:'10px', color:'#B9C1CC', letterSpacing:'0.12em' }}>SHARE FREE:</span>
            <button type="button" onClick={() => handleShare('twitter')} style={{ padding:'6px 14px', borderRadius:'8px', border:'1px solid rgba(29,161,242,0.3)', background:'rgba(29,161,242,0.08)', color:'#1DA1F2', fontFamily:'DM Mono,monospace', fontSize:'10px', cursor:'pointer', letterSpacing:'0.08em' }}>
              𝕏 Twitter
            </button>
            <button type="button" onClick={() => handleShare('whatsapp')} style={{ padding:'6px 14px', borderRadius:'8px', border:'1px solid rgba(37,211,102,0.3)', background:'rgba(37,211,102,0.08)', color:'#25D366', fontFamily:'DM Mono,monospace', fontSize:'10px', cursor:'pointer', letterSpacing:'0.08em' }}>
              WhatsApp
            </button>
            <button type="button" onClick={() => handleShare('copy')} style={{ padding:'6px 14px', borderRadius:'8px', border:'1px solid rgba(232,197,71,0.3)', background:'rgba(232,197,71,0.06)', color:'#E8C547', fontFamily:'DM Mono,monospace', fontSize:'10px', cursor:'pointer', letterSpacing:'0.08em' }}>
              Copy Link
            </button>
            {shareMessage && <span role="status" aria-live="polite" style={{ fontFamily:'DM Mono,monospace', fontSize:'10px', color:'#34D399' }}>{shareMessage}</span>}
          </div>
          <p className="text-gray-400 text-lg" style={{ fontWeight: 300 }}>{lesson.subtitle}</p>
        </div>

        {/* ── Editorial context ── */}
        <div className="mb-8 rounded-2xl border border-[rgba(212,168,67,0.14)] bg-[#0C0C0C] p-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-2">
            <span className="font-mono-custom text-[10px] tracking-widest uppercase text-[#D4A843]">ICT Flow Editorial</span>
            <span className="font-mono-custom text-[10px] text-gray-500">Independent educational resource</span>
          </div>
          <p className="text-gray-400 text-sm leading-relaxed" style={{ fontWeight: 300 }}>
            This lesson explains concepts commonly taught in ICT/SMC trading education and presents them as frameworks to study and test. Chart patterns cannot independently prove institutional intent, future price delivery, or profitability. Examples and rules are educational, not trading advice.
          </p>
          <Link href="/editorial-policy" className="inline-block mt-3 font-mono-custom text-[10px] tracking-wider uppercase text-[#E8C547] hover:underline">
            Read our editorial standards →
          </Link>
        </div>

        {/* ── Intro ── */}
        <div className="p-6 rounded-2xl border border-[var(--border)] bg-[var(--bg2)] mb-8">
          <p className="text-gray-300 leading-relaxed" style={{ fontWeight: 300 }}>{lesson.intro}</p>
          <a href="#quiz" className="inline-block mt-4 text-sm underline text-[#E8C547]">Jump to the quiz · {lesson.quiz.length} questions</a>
        </div>




        {/* ── Module Banner Image ── */}
        <div className="mb-8 rounded-2xl overflow-hidden border border-[var(--border)]" style={{ background: '#0F0F0F' }}>
          <Image
            src={moduleDiagramSrc}
            alt={diagramAlt || lesson.title + ' — ICT concept diagram'}
            width={diagramAlt ? 940 : 1200}
            height={diagramAlt ? 620 : 710}
            sizes="(max-width: 768px) 100vw, 896px"
            style={{ width: '100%', height: 'auto', objectFit: 'contain', objectPosition: 'center', display: 'block' }}
            onError={(e) => { e.currentTarget.parentElement.style.display = 'none'; }}
          />
          <div className="px-4 py-3 border-t border-[var(--border)]">
            <p className="font-mono-custom text-sm text-gray-300">{diagramNote || lesson.imageCaption}</p>
          </div>
        </div>

        <StudyLab key={lessonId} lessonId={lessonId} />
        <AdSlot key={lessonId} />

        {/* ── Content sections ── */}
        <div className="mb-10">
          <div className="font-mono-custom text-xs text-[var(--gold)] tracking-widest uppercase mb-5">{'// Lesson Content'}</div>
          {lesson.sections.map((section, i) => (
            <Section
              key={i}
              section={section}
              index={i}
            />
          ))}
        </div>

        {/* ── Quiz ── */}
        <div id="quiz" style={{scrollMarginTop:86}} className="mb-10">
          <div className="font-mono-custom text-xs text-[var(--gold)] tracking-widest uppercase mb-5">{'// Test Your Understanding'}</div>
          <Quiz questions={lesson.quiz} lessonId={lessonId} />
        </div>

        <aside aria-label="Practice plan" className="mb-10 rounded-2xl border border-[#51452a] bg-[#15140f] p-5 sm:p-7">
          <p className="font-mono-custom text-xs uppercase tracking-widest text-[#E8C547]">Replay exercise</p>
          <h2 className="mt-2 text-xl font-semibold text-white">What would change your mind?</h2>
          <p className="mt-2 text-sm leading-relaxed text-gray-300">Pause a historical chart. Write one observation about {lesson.title} and one thing that would contradict it. Reveal the next candle and compare it with your notes.</p>
          <p className="mt-3 text-sm text-gray-300">Use the free checklist or see how the seven-part Pro template organizes a practice session.</p>
          <div className="mt-5 flex flex-wrap items-center gap-4 text-sm">
            <Link href="/pricing?from=lesson#preview" onClick={() => trackEvent('plan_preview_click', { source_page: 'lesson', lesson_id: lessonId })}
              className="rounded-lg bg-[#E8C547] px-4 py-3 font-semibold text-black">Try a Pro plan example →</Link>
            <Link className="text-white underline" href="/tools">Free checklist</Link>
          </div>
        </aside>

        {lessonId === 2 && <aside className="my-6 rounded-xl border border-white/20 p-5 text-gray-200">
          <h2 className="text-xl font-semibold text-white">Can you distinguish a sweep from a breakout?</h2>
          <p className="my-3">Keep the prior high at 100 and candle high at 102. Compare closes of 99, 100 and 101. Write down which close returned below the level and which ended exactly on it.</p>
          <Link className="text-[#E8C547] underline" href="/learn/ict-liquidity#sweep-check"
            onClick={()=>trackEvent('lesson_tool_click',{lesson_id:2})}>Test the three closes in the sweep calculator</Link>
        </aside>}
        {[101,102,103].includes(lessonId) && <Link className="mb-6 block text-[#E8C547] underline" href="/tools#calculator">Calculate net reward and modeled loss for a replay →</Link>}
        <ReplayPaths path={'lesson/'+lessonId}/>
        {guides.length > 0 && (
          <nav aria-label="Related guides" className="mb-10">
            <h2 className="mb-3 text-lg font-semibold text-white">Related guides</h2>
            {guides.map(guide => (
              <Link key={guide.slug} href={`/learn/${guide.slug}`} className="block py-2 text-sm text-[#E8C547] underline">{guide.title}</Link>
            ))}
          </nav>
        )}

        {/* ── Navigation ── */}
        <div className="grid grid-cols-2 gap-4">
          {lesson.prevLesson ? (
            <Link href={`/lesson/${lesson.prevLesson.id}`}>
              <div className="p-5 rounded-xl border border-[var(--border)] bg-[var(--bg2)] hover:border-[rgba(212,168,67,0.35)] transition-all group">
                <div className="font-mono-custom text-xs text-gray-500 mb-1">← Previous</div>
                <div className="font-semibold text-white group-hover:text-[var(--gold)] transition-colors">{lesson.prevLesson.title}</div>
              </div>
            </Link>
          ) : <div />}
          {lesson.nextLesson && (
            <Link href={`/lesson/${lesson.nextLesson.id}`}>
              <div className="p-5 rounded-xl border border-[var(--border)] bg-[var(--bg2)] hover:border-[rgba(212,168,67,0.35)] transition-all group text-right">
                <div className="font-mono-custom text-xs text-gray-500 mb-1">Next →</div>
                <div className="font-semibold text-white group-hover:text-[var(--gold)] transition-colors">{lesson.nextLesson.title}</div>
              </div>
            </Link>
          )}
        </div>

      </div>

      {/* ── Next Step CTA ── */}
      <div className="border-t border-[var(--border)] px-6 py-8 mt-8">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <div className="font-mono-custom text-xs text-[var(--gold)] tracking-widest uppercase mb-1">{'// What to study next'}</div>
            <div className="text-white font-semibold">Continue your ICT journey</div>
          </div>
          <div className="flex flex-wrap gap-3">
            {lesson.nextLesson && (
              <Link href={`/lesson/${lesson.nextLesson.id}`} className="btn-gold px-6 py-3 rounded-xl font-mono-custom text-xs tracking-widest uppercase" style={{ background: 'linear-gradient(135deg,#D4A843,#F0C96A)', color: '#080808', textDecoration: 'none', fontWeight: 700 }}>
                Next: {lesson.nextLesson.title} →
              </Link>
            )}
            <Link href="/courses" style={{ padding: '12px 20px', borderRadius: '12px', border: '1px solid rgba(212,168,67,0.2)', color: '#C5CCD6', fontFamily: 'DM Mono,monospace', fontSize: '12px', textDecoration: 'none', letterSpacing: '0.08em' }}>
              All Modules
            </Link>
          </div>
        </div>
      </div>

      {/* ── Footer ── */}
      <footer className="border-t border-[var(--border)] px-8 py-6 mt-16">
        <div className="max-w-4xl mx-auto text-center font-mono-custom text-xs text-gray-600">
          ICT Flow  --  Educational content only. Not financial advice.
        </div>
      </footer>
    </div>
  );
  return page;
}
