'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase';
import { trackEvent } from '@/lib/analytics';
import { PRO_ANNUAL_PRICE_USD, PRO_MONTHLY_PRICE_USD } from '@/lib/pricing';
import ChartStudy from './ChartStudy';

const studies = [
  ['ict-market-structure', 'Market structure'],
  ['ict-liquidity', 'Liquidity'],
  ['fair-value-gap-trading', 'Fair value gaps'],
  ['ict-order-block', 'Order blocks'],
  ['ict-displacement', 'Displacement'],
  ['ict-premium-discount', 'Premium and discount'],
  ['ict-power-of-three', 'Power of three'],
];

function getProgress(modules, rows) {
  const passed = new Set(rows.filter(row => Number(row.quiz_score) >= 70).map(row => Number(row.lesson_id)));
  const incomplete = modules.filter(item => !passed.has(item.id));
  return { count: modules.length - incomplete.length, next: incomplete[0] };
}

function useProgress(modules) {
  const [progress, setProgress] = useState(null);
  useEffect(() => {
    const client = createClient();
    let revision = 0;
    let active = true;
    let account;
    async function refresh(id) {
      if (!active) return;
      const request = ++revision;
      if (account !== id) setProgress(null);
      account = id;
      if (!id) return;
      try {
        const [results, profile] = await Promise.all([
          client.from('lesson_completions').select('lesson_id, quiz_score').eq('user_id', id),
          client.from('profiles').select('is_pro').eq('id', id).maybeSingle(),
        ]);
        if (!active || request !== revision) return;
        const saved = results.error ? null : getProgress(modules, results.data || []);
        setProgress({ saved, pro: profile.data?.is_pro === true });
      } catch {
        if (active && request === revision) setProgress({ saved: null });
      }
    }
    const { data: { subscription } } = client.auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION' || event === 'SIGNED_IN' || event === 'SIGNED_OUT' || event === 'USER_UPDATED') {
        // Start database queries outside the auth callback.
        setTimeout(() => refresh(session?.user?.id), 0);
      }
    });
    const onFocus = () => { if (account) refresh(account); };
    window.addEventListener('pageshow', onFocus);
    return () => {
      active = false;
      subscription.unsubscribe();
      window.removeEventListener('pageshow', onFocus);
    };
  }, [modules]);
  return progress;
}

const gold = 'text-[#E8C547]';
const action = 'inline-flex min-h-12 items-center justify-center rounded-xl px-5 py-3 text-sm font-semibold';
const outline = action + ' border border-[#635736] text-white hover:border-[#E8C547]';

export default function HomeStudy({ modules }) {
  const progress = useProgress(modules);
  const saved = progress?.saved;
  const pro = progress?.pro;
  const [today, setToday] = useState(0);
  const [selected, setSelected] = useState(null);
  useEffect(() => {
    const applyDay = () => setToday((new Date().getDay() + 6) % studies.length);
    const frame = requestAnimationFrame(applyDay);
    window.addEventListener('focus', applyDay);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('focus', applyDay);
    };
  }, []);
  const index = selected ?? today;
  const [slug, topic] = studies[index];
  const target = progress ? saved?.next : modules[0];
  const href = target ? `/lesson/${target.id}` : '/dashboard';
  const label = !target ? 'View my dashboard' : saved?.count ? 'Continue learning' : 'Start lesson 1 free';

  return (
    <div className="relative z-[1]">
      <section className="grid-bg border-b border-[#302b1e]">
        <div className="mx-auto grid max-w-[1200px] items-center gap-10 px-5 py-12 sm:px-8 lg:grid-cols-2 lg:gap-14 lg:py-20">
          <div className="min-w-0">
            <p className={gold + ' font-mono text-xs uppercase tracking-widest'}>ICT &amp; Smart Money Concepts</p>
            <h1 className="font-display mt-5 uppercase text-white" style={{fontSize:'clamp(52px,7vw,92px)',lineHeight:0.97}}>
              Learn ICT.<br/><span className="gold-text">Read the chart.</span>
            </h1>
            <p className="mt-5 max-w-md text-base leading-relaxed text-gray-300">
              Spot a liquidity sweep, mark a price gap and check your reasoning on simulated charts. All {modules.length} modules are free.
            </p>
            {saved && (
              <div className="mt-6 max-w-md" aria-live="polite">
                <div className="flex flex-wrap justify-between gap-2 text-sm">
                  <span>{saved.count} of {modules.length} modules complete</span>
                  <Link href="/dashboard" className={gold + ' underline'}>My progress</Link>
                </div>
                <div className="my-3 h-1.5 rounded-full bg-[#34342f]">
                  <div className="h-full rounded-full bg-[#E8C547]" style={{width: (100 * saved.count / modules.length) + '%'}} />
                </div>
                <strong>{target ? 'Up next · ' + target.title : 'All modules complete'}</strong>
              </div>
            )}
            <div className="mt-7 flex flex-wrap gap-3">
              <Link href={href} className={'btn-gold ' + action}
                onClick={() => trackEvent('home_learning_click', { destination: href })}>{label} →</Link>
              <Link href="/courses" className={outline}>Explore modules</Link>
            </div>
            <p className="mt-4 text-sm text-gray-400">{progress ? 'Pass a lesson quiz to record your progress.' : 'Try a chart without signing in. A different one opens each day.'}</p>
          </div>
          <section id="daily-practice" aria-label="Chart practice" className="min-w-0 scroll-mt-24">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-semibold" aria-live="polite">{topic}</h2>
              <span className={gold + ' font-mono text-xs'}>{index === today ? 'TODAY’S CHART' : 'PRACTICE'} · {index + 1} / 7</span>
            </div>
            <ChartStudy key={slug} slug={slug} compact onToggle={event => {
              if (event.currentTarget.open) trackEvent('home_chart_reveal', { topic: slug });
            }} />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-sm">
              <Link href={'/learn/' + slug} className="py-3 text-gray-200 underline underline-offset-4">Read the guide</Link>
              <button type="button" className={outline} onClick={() => {
                setSelected((index + 1) % studies.length);
                trackEvent('home_chart_next', { topic: slug });
              }}>Next chart →</button>
            </div>
          </section>
        </div>
      </section>
      <section aria-label="Practice tools" className="mx-auto max-w-[1200px] px-5 pt-10 sm:px-8">
        <div className="grid gap-6 rounded-2xl border border-[#54492e] bg-[#14130f] p-6 sm:p-8 lg:grid-cols-2 lg:items-center">
          <div>
            <p className={gold + ' font-mono text-xs uppercase tracking-widest'}>Practice routine</p>
            <h2 className="font-display my-3 text-4xl">Plan your next replay</h2>
            <p className="text-sm leading-relaxed text-gray-300">Before revealing the next candle, mark a level and write down what would change your mind. Use the free checklist to review your decision.</p>
            <Link className="mt-4 inline-block text-sm text-white underline underline-offset-4" href="/tools#checklist">Open free checklist →</Link>
            <Link className="mt-3 block text-sm text-[#E8C547] underline" href="/tools#calculator">Compare position sizes after costs →</Link>
          </div>
          <div className="rounded-xl border border-[#403a28] bg-[#0b0b0a] p-5">
            <h3 className="text-lg font-semibold">Pro · Seven-part trading plan</h3>
            <p className="my-3 text-sm leading-relaxed text-gray-300">{pro ? 'Open Tools and select the trading plan to review your rules.' : 'Explore three filled examples for market structure, liquidity and trade review. Pro includes the full template and ad-free study.'}</p>
            <Link href={pro ? '/tools' : '/pricing?from=home#preview'} className={gold + ' font-semibold underline underline-offset-4'}
              onClick={() => { if (!pro) trackEvent('plan_preview_click', { source_page: 'home' }); }}>
              {pro ? 'Open Pro tools' : 'Try the examples free'} →
            </Link>
            {!pro && <p className="mt-3 text-sm text-gray-300">Pro costs ${PRO_MONTHLY_PRICE_USD}/month or ${PRO_ANNUAL_PRICE_USD}/year.</p>}
          </div>
        </div>
        <nav aria-label="Continue studying" className="mt-5 flex flex-wrap gap-5 text-sm text-[#E8C547] underline underline-offset-4">
          <Link href="/courses#replay">Continue replay exercises</Link>
          <Link href="/learn#review">Review missed guide questions</Link>
        </nav>
      </section>
    </div>
  );
}
