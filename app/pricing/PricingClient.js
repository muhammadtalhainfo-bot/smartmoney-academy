'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import EmailCapture from '@/app/components/EmailCapture';
import { useRouter } from 'next/navigation';
import Navbar from '@/app/components/Navbar';
import Footer from '@/app/components/Footer';
import { analyticsAllowed, trackEvent, trackCheckoutStart } from '@/lib/analytics';
import { PRO_ANNUAL_PRICE_USD, PRO_MONTHLY_PRICE_USD } from '@/lib/pricing';
import { CURRICULUM_STATS } from '@/lib/curriculum';

const sources = ['bpr', 'courses', 'sessions', 'amd', 'liquidity', 'fvg', 'psychology', 'study-week', 'practice', 'tools', 'dashboard', 'home', 'guide', 'lesson', 'mentorship', 'glossary', 'strategies', 'replay', 'recall']
function entryPoint() {
  const value = new URLSearchParams(window.location.search).get('from')
  return sources.includes(value) ? value : 'other'
}

function placement() {
  const via = new URLSearchParams(window.location.search).get('via')
  return entryPoint() === 'tools' && ['calculator','checklist','plan_tab'].includes(via) ? via : 'other'
}

const EXAMPLES = [
  {
    label: 'Market structure',
    setup: 'Mark the last lower high. Before revealing the next candle, write down whether a wick or a close above it would change your reading.',
    risk: 'Use replay only. Stop after two examples, even if neither breaks the level.',
    review: 'If I moved the level after seeing the result, I will flag the example and repeat it on a fresh chart.',
  },
  {
    label: 'Liquidity',
    setup: 'Mark two equal highs or lows. Record the first crossing candle’s extreme and close. Label a return inside as a sweep and a close beyond as a breakout. Keep closes on the boundary separate.',
    risk: 'Use historical data only. If the chart skips over the level, record it as unclear.',
    review: 'I will keep examples that contradict my expectation and count them separately.',
  },
  {
    label: 'Trade review',
    setup: 'Pick three past journal entries in date order. Hide the outcomes and check each entry against the rule written before the session.',
    risk: 'Review existing entries only. If the original rule is missing, mark the entry as unscored.',
    review: 'I will score rule adherence before revealing the outcome so a profitable mistake cannot change my grade.',
  },
];

const FREE_FEATURES = [
  { text: `All ${CURRICULUM_STATS.moduleCount} modules and ${CURRICULUM_STATS.lessonCount}+ lessons`, included: true },
  { text: 'ICT Glossary (89 terms)', included: true },
  { text: 'Daily practice challenges', included: true },
  { text: 'Trade Journal', included: true },
  { text: 'AI trade coaching in the journal', included: true },
  { text: 'Certificate of completion', included: false },
  { text: 'Professional trading-plan template', included: false },
];

const PRO_FEATURES = [
  { text: 'Everything in Free', included: true },
  { text: 'Certificate after completing all modules', included: true },
  { text: 'Professional trading-plan template', included: true },
  { text: 'Ad-free learning experience', included: true },
  { text: 'Cancel anytime', included: true },
];

const FAQS = [
  { q: 'Can I try before I pay?', a: `Yes — all ${CURRICULUM_STATS.moduleCount} modules are free with no credit card required. Sign up and start learning immediately.` },
  { q: 'What payment methods do you accept?', a: 'Payments are processed securely through Stripe. The checkout page shows the payment methods currently available for your region and plan.' },
  { q: 'Can I cancel anytime?', a: 'Absolutely. Open billing from your dashboard to manage your subscription. No questions asked, no cancellation fees.' },
  { q: 'Is this suitable for complete beginners?', a: 'Yes. The curriculum starts from zero — market structure basics — and progressively builds to advanced ICT models. No prior trading knowledge needed.' },
  { q: 'What is ICT / Smart Money Concepts?', a: "ICT (Inner Circle Trader) is a trading methodology associated with Michael Huddleston. It uses concepts such as market structure, liquidity, price imbalance and time-based market analysis." },
  { q: 'Do I get lifetime access?', a: 'Pro is a monthly or annual subscription. As long as your subscription is active, you get the premium tools and ad-free experience included in the plan.' },
];

function compareCost(months, monthly, annual) {
  const difference = monthly * months - annual
  if (!difference) return 'Both options cost the same for this period.'
  return (difference > 0 ? 'Annual' : 'Monthly') + ' costs $' + Math.abs(difference) + ' less for this period.'
}

export default function PricingClient({ available }) {
  const [example, setExample] = useState(0);
  const sample = EXAMPLES[example];
  const [paused, setPaused] = useState(!available);
  const router = useRouter();
  const [months, setMonths] = useState(12);
  const [annual, setAnnual] = useState(false);
  const [openFaq, setOpenFaq] = useState(null);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState('');

  useEffect(() => {
    const query = new URLSearchParams(window.location.search);
    const yearly = query.get('plan') === 'annual';
    const restorePlan = () => {
      setAnnual(new URLSearchParams(window.location.search).get('plan') === 'annual');
      setCheckoutLoading(false);
    };
    const frame = requestAnimationFrame(() => {
      restorePlan();
      if (['bpr', 'replay', 'recall', 'fvg', 'psychology', 'study-week', 'practice', 'tools', 'dashboard', 'mentorship', 'strategies'].includes(query.get('from'))) {
        setExample(Math.max(0, EXAMPLES.findIndex(item => item.label === 'Trade review')));
      } else if (query.get('from') === 'liquidity') {
        setExample(Math.max(0, EXAMPLES.findIndex(item => item.label === 'Liquidity')));
      }
    });
    window.addEventListener('popstate', restorePlan);
    window.addEventListener('pageshow', restorePlan);
    let recorded = false;
    function recordView() {
      if (recorded || !analyticsAllowed()) return;
      recorded = true;
      trackEvent('pricing_view', {
        page: 'pricing', plan: yearly ? 'annual' : 'monthly',
        entry_point: entryPoint(), placement: placement(),
        billing_available: available ? 1 : 0,
      });
    }
    recordView();
    window.addEventListener('ictflow-cookie-consent', recordView);
    return () => {
      window.removeEventListener('ictflow-cookie-consent', recordView);
      window.removeEventListener('popstate', restorePlan);
      window.removeEventListener('pageshow', restorePlan);
      cancelAnimationFrame(frame);
    };
  }, [available]);

  useEffect(() => {
    const preview = document.getElementById('preview');
    if (!preview || !window.IntersectionObserver) return;
    let visible = false;
    let recorded = false;
    function recordPreview() {
      if (recorded || !visible || !analyticsAllowed()) return;
      recorded = true;
      trackEvent('plan_example_view', { entry_point: entryPoint(), placement: placement(), page: 'pricing' });
      observer.disconnect();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      recordPreview();
    });
    observer.observe(preview);
    window.addEventListener('ictflow-cookie-consent', recordPreview);
    return () => {
      observer.disconnect();
      window.removeEventListener('ictflow-cookie-consent', recordPreview);
    };
  }, []);

  function selectPeriod(yearly) {
    const plan = yearly ? 'annual' : 'monthly';
    const url = new URL(window.location.href);
    url.searchParams.set('plan', plan);
    window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    setAnnual(yearly);
    setCheckoutError('');
    trackEvent('billing_period_selected', { entry_point: entryPoint(), placement: placement(), plan });
  }

  async function handleCheckout() {
    setCheckoutLoading(true);
    setCheckoutError('');
    try {
      const plan = annual ? 'annual' : 'monthly';
      trackEvent('pro_plan_selected', { entry_point: entryPoint(), placement: placement(), plan });
      const priceId = annual
        ? process.env.NEXT_PUBLIC_STRIPE_YEARLY_PRICE
        : process.env.NEXT_PUBLIC_STRIPE_MONTHLY_PRICE;

      if (!priceId) {
        setCheckoutError('Payment system is being configured. Please try again soon.');
        setCheckoutLoading(false);
        return;
      }

      const res = await fetch('/api/create-checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ priceId }),
      });

      if (res.status === 401) {
        trackEvent('checkout_login_required', { entry_point: entryPoint(), placement: placement(), plan });
        router.push('/auth?redirect=' + encodeURIComponent('/pricing?plan=' + plan + '&from=' + entryPoint() + '&via=' + placement() + '#pro-plan'));
        return;
      }

      const data = await res.json();
      if (data.code === 'billing_paused') {
        setPaused(true);
        trackEvent('checkout_unavailable', { entry_point: entryPoint(), placement: placement(), plan });
      } else if (res.ok && data.url) {
        trackCheckoutStart(plan);
        window.location.href = data.url;
      } else {
        setCheckoutError(data.error || 'Something went wrong. Please try again.');
      }
    } catch {
      setCheckoutError('Something went wrong. Please try again.');
    }
    setCheckoutLoading(false);
  }

  const monthlyPrice = PRO_MONTHLY_PRICE_USD;
  const annualPrice = PRO_ANNUAL_PRICE_USD;
  const annualMonthly = (annualPrice / 12).toFixed(2);
  const savings = Math.round(100 - (annualPrice / (monthlyPrice * 12)) * 100);

  return (
    <div style={{ minHeight: '100vh', background: '#080808', color: 'white', fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`

        :root { --gold: #E8C547; --border: rgba(212,168,67,0.22); }
        .font-display { font-family: 'Bebas Neue', sans-serif; }
        .font-mono-c { font-family: 'DM Mono', monospace; }
        .shine { background: linear-gradient(135deg, #8A6B28 0%, #E8C547 40%, #F0C96A 60%, #E8C547 80%, #8A6B28 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .card-pro { background: linear-gradient(135deg, rgba(212,168,67,0.06) 0%, rgba(212,168,67,0.02) 100%); border: 1px solid #E8C547; }
        .card-free { background: #111111; border: 1px solid rgba(255,255,255,0.18); }
        .toggle-pill { transition: all 0.25s; }
        .faq-item { border-bottom: 1px solid rgba(255,255,255,0.15); }
      `}</style>

      <Navbar active="/pricing" />

      {/* HERO */}
      <section style={{ padding: '80px 24px 60px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(ellipse 700px 400px at 50% 0%, rgba(212,168,67,0.05) 0%, transparent 70%)', pointerEvents: 'none' }} />
        <div style={{ maxWidth: '600px', margin: '0 auto', position: 'relative' }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '5px 14px', borderRadius: '100px', border: '1px solid var(--border)', background: 'rgba(212,168,67,0.04)', fontFamily: 'DM Mono, monospace', fontSize: '10px', letterSpacing: '0.15em', color: '#E8C547', marginBottom: '24px' }}>
            <span style={{ width: '5px', height: '5px', borderRadius: '50%', background: '#34D399', display: 'inline-block' }} />
            SIMPLE PRICING
          </div>
          <h1 className="font-display" style={{ fontSize: 'clamp(48px, 9vw, 88px)', lineHeight: 1, marginBottom: '16px' }}>
            <span className="shine">LEARN FOR FREE.</span><br />
            <span style={{ color: 'white' }}>PLAN WITH PRO.</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '16px', lineHeight: 1.7, fontWeight: 300, marginBottom: '40px' }}>
            Study all {CURRICULUM_STATS.moduleCount} modules for free. Pro adds a seven-part trading plan, ad-free study and a certificate after you complete every module.
            {' '}<a href="#preview" style={{color:'#E8C547',textDecoration:'underline'}}>Try three plan examples</a>
          </p>

          <div id="plans" style={{scrollMarginTop:90}} />
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', maxWidth: '100%', flexWrap: 'wrap', justifyContent: 'center', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.18)', borderRadius: '100px', padding: '6px 8px' }}>
            <button type="button" disabled={checkoutLoading} onClick={() => selectPeriod(false)} aria-pressed={!annual} style={{ padding: '8px 20px', borderRadius: '100px', border: 'none', cursor: 'pointer', fontFamily: 'DM Mono, monospace', fontSize: '11px', letterSpacing: '0.1em', transition: 'all 0.2s', background: !annual ? '#E8C547' : 'transparent', color: !annual ? 'black' : 'rgba(255,255,255,0.85)' }}>
              MONTHLY
            </button>
            <button type="button" disabled={checkoutLoading} onClick={() => selectPeriod(true)} aria-pressed={annual} style={{ padding: '8px 20px', borderRadius: '100px', border: 'none', cursor: 'pointer', fontFamily: 'DM Mono, monospace', fontSize: '11px', letterSpacing: '0.1em', transition: 'all 0.2s', background: annual ? '#E8C547' : 'transparent', color: annual ? 'black' : 'rgba(255,255,255,0.85)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              ANNUAL
              <span style={{ background: annual ? 'rgba(0,0,0,0.2)' : 'rgba(52,211,153,0.15)', color: annual ? 'black' : '#34D399', fontSize: '9px', padding: '2px 7px', borderRadius: '100px', fontWeight: 600 }}>SAVE {savings}%</span>
            </button>
          </div>
          <p aria-live="polite" className="mt-4 text-sm text-gray-200">
            {annual
              ? <>Pro costs ${annualPrice} per year. Save ${monthlyPrice * 12 - annualPrice} compared with 12 monthly payments.</>
              : <>Pro costs ${monthlyPrice} per month. Twelve monthly payments total ${monthlyPrice * 12}.</>}
          </p>
          <details className="mx-auto mt-4 max-w-lg rounded-xl border border-white/20 bg-[#111] p-4 text-left text-sm text-gray-200"
            onToggle={e=>{if(e.currentTarget.open) trackEvent('pro_cost_open',{entry_point:entryPoint()})}}>
            <summary className="cursor-pointer font-semibold text-[#E8C547]">Which Pro plan costs less for my study schedule?</summary>
            <label className="mt-4 block">Months of access
              <select className="ml-3 rounded-lg border border-white/30 bg-black p-2 text-white" value={months}
                onChange={e=>setMonths(Number(e.target.value))}>
                {Array.from({length:12},(_,i)=><option key={i} value={i+1}>{i+1}</option>)}
              </select>
            </label>
            <p role="status" className="my-3 leading-relaxed">Monthly × {months} = ${months*monthlyPrice}. Annual = ${annualPrice} upfront for 12 months. {compareCost(months,monthlyPrice,annualPrice)}</p>
            <p>Both include the same Pro features. This estimate assumes you stop monthly payments after the selected period. All modules remain free.</p>
            {!paused && <a className="mt-4 inline-block text-[#E8C547] underline" href="#pro-plan"
              onClick={()=>{selectPeriod(months*monthlyPrice > annualPrice);trackEvent('pro_cost_review',{entry_point:entryPoint(),months})}}>
              Review {months*monthlyPrice > annualPrice ? 'annual' : 'monthly'} pricing</a>}
          </details>
          <a href="#pro-plan" className="inline-block mt-3 text-sm text-[#E8C547] underline">
            Review {annual ? 'annual' : 'monthly'} Pro benefits ↓
          </a>
        </div>
      </section>

      {/* PRICING CARDS */}
      <section style={{ scrollMarginTop: 90, maxWidth: '900px', margin: '0 auto', padding: '0 24px 80px', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '24px', alignItems: 'start' }}>

        {/* FREE */}
        <div className="card-free" style={{ borderRadius: '20px', padding: '36px' }}>
          <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '11px', letterSpacing: '0.2em', color: 'rgba(255,255,255,0.7)', marginBottom: '16px' }}>FREE FOREVER</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', marginBottom: '8px' }}>
            <span className="font-display" style={{ fontSize: '64px', lineHeight: 1, color: 'white' }}>$0</span>
          </div>
          <p style={{ color: 'rgba(255,255,255,0.65)', fontSize: '13px', marginBottom: '28px', lineHeight: 1.6 }}>
            Start your ICT journey with the fundamentals. No credit card required.
          </p>
          <Link href="/auth?mode=signup" style={{ display: 'block', textAlign: 'center', padding: '14px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.12)', background: 'transparent', color: 'rgba(255,255,255,0.7)', textDecoration: 'none', fontFamily: 'DM Mono, monospace', fontSize: '12px', letterSpacing: '0.12em', marginBottom: '28px', transition: 'all 0.2s' }}
            onMouseOver={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.6)'; e.currentTarget.style.color = 'white'; }}
            onMouseOut={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.12)'; e.currentTarget.style.color = 'rgba(255,255,255,0.7)'; }}>
            GET STARTED FREE →
          </Link>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {FREE_FEATURES.map((f, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', opacity: f.included ? 1 : 0.8 }}>
                <span style={{ fontSize: '14px', color: f.included ? '#34D399' : 'rgba(255,255,255,0.85)', flexShrink: 0 }}>{f.included ? '✓' : '✗'}</span>
                <span style={{ fontSize: '13px', color: f.included ? 'rgba(255,255,255,0.7)' : 'rgba(255,255,255,0.6)', textDecoration: f.included ? 'none' : 'none' }}>{f.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* PRO */}
        <div id="pro-plan" className="card-pro" style={{ scrollMarginTop: 90, borderRadius: '20px', padding: '36px', position: 'relative', overflow: 'hidden' }}>
          <div style={{ position: 'absolute', top: 0, right: 0, width: '250px', height: '250px', background: 'radial-gradient(circle, rgba(212,168,67,0.22) 0%, transparent 70%)', pointerEvents: 'none' }} />

          {/* POPULAR BADGE */}
          <div style={{ position: 'absolute', top: '20px', right: '20px', background: 'linear-gradient(135deg,#E8C547,#8A6B28)', borderRadius: '6px', padding: '4px 12px', fontFamily: 'DM Mono, monospace', fontSize: '10px', color: 'black', fontWeight: 600, letterSpacing: '0.1em' }}>POPULAR</div>

          <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '11px', letterSpacing: '0.2em', color: '#E8C547', marginBottom: '16px' }}>PRO ACCESS</div>
          <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', marginBottom: '4px' }}>
            <span className="font-display" style={{ fontSize: '64px', lineHeight: 1, color: 'white' }}>
              ${annual ? annualMonthly : monthlyPrice}
            </span>
            <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '12px', color: 'rgba(255,255,255,0.7)', paddingBottom: '12px' }}>/month</span>
          </div>
          {annual && (
            <div style={{ fontFamily: 'DM Mono, monospace', fontSize: '11px', color: 'rgba(255,255,255,0.7)', marginBottom: '4px' }}>
              Billed as <span style={{ color: '#E8C547' }}>${annualPrice}/year</span>
            </div>
          )}
          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '13px', marginBottom: '28px', lineHeight: 1.6 }}>
            Define your setup, risk limits and reasons to skip a trade. Review the same rules after each session.
          </p>

          {paused ? (
            <div role="status" style={{padding:18,background:'#191916',borderRadius:12,marginBottom:22,lineHeight:1.6}}>
              <strong>New subscriptions are paused.</strong>
              <p style={{color:'#d2d5da',margin:'8px 0 14px'}}>You can still use the free checklist and study every module.</p>
              <Link href="/tools#checklist" style={{color:'#E8C547',textDecoration:'underline'}}>Open the free checklist →</Link>
              <a href="#updates" style={{display:'block',color:'white',marginTop:12,textDecoration:'underline'}}>Get ICT Flow updates</a>
            </div>
          ) : (
          <button type="button" style={{ display: 'block', width: '100%', textAlign: 'center', padding: '15px', borderRadius: '10px', border: 'none', background: 'linear-gradient(135deg,#E8C547,#8A6B28)', color: 'black', fontFamily: 'DM Mono, monospace', fontSize: '12px', letterSpacing: '0.12em', fontWeight: 600, cursor: 'pointer', marginBottom: '28px', transition: 'opacity 0.2s' }}
            onClick={handleCheckout} disabled={checkoutLoading}
            onMouseOver={e => e.currentTarget.style.opacity = '0.9'}
            onMouseOut={e => e.currentTarget.style.opacity = '1'}>
            {checkoutLoading ? 'LOADING...' : annual ? `START FOR $${annualPrice}/YEAR →` : `START FOR $${monthlyPrice}/MONTH →`}
          </button>

          )}
          {checkoutError && (
            <div role="alert" aria-live="assertive" style={{ color: '#FCA5A5', fontSize: '12px', lineHeight: 1.5, marginTop: '-16px', marginBottom: '20px' }}>
              {checkoutError}
            </div>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {PRO_FEATURES.map((f, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '14px', color: '#E8C547', flexShrink: 0 }}>✓</span>
                <span style={{ fontSize: '13px', color: 'rgba(255,255,255,0.75)' }}>{f.text}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="preview" aria-labelledby="preview-heading" style={{maxWidth:900,scrollMarginTop:90,margin:'0 auto 32px',padding:'0 24px'}}>
        <div style={{padding:'clamp(18px,4vw,36px)',border:'1px solid #484336',borderRadius:18,background:'#111'}}>
          <p style={{color:'#E8C547',font:'12px DM Mono,monospace',letterSpacing:1.5}}>PRO TEMPLATE · FILLED EXAMPLE</p>
          <h2 id="preview-heading" className="font-display" style={{fontSize:40,lineHeight:1.1,margin:'14px 0'}}>Try a trading plan example</h2>
          <p style={{lineHeight:1.65,color:'#cbd2db'}}>Choose a practice goal to see three sections of the Pro template. The full plan also covers your profile, markets, schedule and goals.</p>
          <div role="group" aria-label="Practice goal" style={{display:'flex',flexWrap:'wrap',gap:8,marginTop:20}}>
            {EXAMPLES.map((item, index) => (
              <button key={item.label} type="button" aria-pressed={example === index}
                onClick={() => {
                  setExample(index);
                  trackEvent('plan_example_selected', { entry_point: entryPoint(), placement: placement(), example: item.label });
                }}
                style={{padding:'11px 15px',borderRadius:10,border:'1px solid #796936',cursor:'pointer',
                  background:example === index ? '#E8C547' : 'transparent',color:example === index ? '#111' : '#eee'}}>
                {item.label}
              </button>
            ))}
          </div>
          <dl aria-live="polite" style={{margin:'20px 0'}}>
            {[
              ['03','Setup',sample.setup],
              ['04','Risk',sample.risk],
              ['06','Psychology',sample.review],
            ].map(([id,label,value]) => <div key={id} style={{padding:'14px 0',borderTop:'1px solid #343434'}}>
              <dt style={{color:'#E8C547',fontWeight:600}}>{id} · {label}</dt>
              <dd style={{margin:'5px 0 0',lineHeight:1.6,color:'#e2e6ea'}}>{value}</dd>
            </div>)}
          </dl>
          <div style={{display:'flex',gap:22,flexWrap:'wrap'}}>
            {!paused && <a href="#pro-plan" className="rounded-lg bg-[#E8C547] px-4 py-3 font-bold text-black"
              onClick={() => trackEvent('plan_example_review_pro', { entry_point: entryPoint(), placement: placement(), example: sample.label, plan: annual ? 'annual' : 'monthly' })}>
              Review Pro · {annual ? <>${annualPrice}/year</> : <>${monthlyPrice}/month</>}
            </a>}
            <a href="#plans" onClick={() => trackEvent('plan_example_compare', { entry_point: entryPoint(), placement: placement(), example: sample.label })}
              style={{color:'#E8C547',fontWeight:700}}>Compare Pro options · ${monthlyPrice}/month or ${annualPrice}/year →</a>
            <Link href="/tools#checklist" style={{color:'white',textDecoration:'underline'}}>Try the free checklist</Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section style={{ maxWidth: '700px', margin: '0 auto', padding: '80px 24px' }}>
        <h2 className="font-display" style={{ fontSize: '48px', color: 'white', textAlign: 'center', marginBottom: '48px' }}>
          COMMON <span className="shine">QUESTIONS</span>
        </h2>
        {FAQS.map((faq, i) => (
          <div key={i} className="faq-item" style={{ padding: '20px 0' }}>
            <button
              type="button"
              aria-expanded={openFaq === i}
              aria-controls={`faq-answer-${i}`}
              onClick={() => setOpenFaq(openFaq === i ? null : i)}
              style={{ display: 'flex', width: '100%', alignItems: 'center', justifyContent: 'space-between', gap: '16px', padding: 0, border: 'none', background: 'transparent', color: 'inherit', cursor: 'pointer', textAlign: 'left' }}
            >
              <span style={{ fontSize: '15px', color: 'rgba(255,255,255,0.85)', fontWeight: 500 }}>{faq.q}</span>
              <span aria-hidden="true" style={{ color: '#E8C547', fontSize: '18px', flexShrink: 0, transition: 'transform 0.2s', transform: openFaq === i ? 'rotate(45deg)' : 'none' }}>+</span>
            </button>
            {openFaq === i && (
              <p id={`faq-answer-${i}`} style={{ color: 'rgba(255,255,255,0.75)', fontSize: '14px', lineHeight: 1.7, margin: '12px 0 0', fontWeight: 300 }}>{faq.a}</p>
            )}
          </div>
        ))}
      </section>

      {/* BOTTOM CTA */}
      <section style={{ padding: '0 24px 80px', textAlign: 'center' }}>
        <div style={{ maxWidth: '500px', margin: '0 auto', padding: '48px', background: 'rgba(212,168,67,0.04)', border: '1px solid rgba(232,197,71,0.95)', borderRadius: '20px' }}>
          <div className="font-display shine" style={{ fontSize: '40px', marginBottom: '12px' }}>START FREE TODAY</div>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px', marginBottom: '24px', fontWeight: 300 }}>No credit card. No commitment. Just ICT education.</p>
          <Link href="/auth?mode=signup" style={{ display: 'inline-block', padding: '14px 36px', background: 'linear-gradient(135deg,#E8C547,#8A6B28)', borderRadius: '10px', color: 'black', textDecoration: 'none', fontFamily: 'DM Mono, monospace', fontSize: '12px', letterSpacing: '0.12em', fontWeight: 600 }}>
            CREATE FREE ACCOUNT →
          </Link>
        </div>
      </section>

      {paused && <div id="updates" style={{scrollMarginTop:72}}><EmailCapture /></div>}
      <Footer />
    </div>
  );
}
