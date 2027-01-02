import RangeOverlap from '@/app/components/RangeOverlap'
import SweepCheck from '../SweepCheck'
import SessionClock from '@/app/blog/SessionClock'
import ReplayPaths from '@/app/components/ReplayPaths';
import { Recall } from '../Recall'
import { questions } from '../questions'
import StudyConnections from '@/app/components/StudyConnections'
import LiquidityReplay from '../LiquidityReplay'
import GuideExercise from '../GuideExercise'
import ChartStudy from '@/app/components/ChartStudy'
import Link from 'next/link'
import Navbar from '@/app/components/Navbar'
import Footer from '@/app/components/Footer'
import { notFound } from 'next/navigation'
import { SEO_PAGES } from '../seo-data'
import { serializeJsonLd } from '@/lib/jsonld'
import { MODULES, CURRICULUM_STATS } from '@/lib/curriculum'

const pathways = {
  "what-is-ict-trading": [
    11,
    14
  ],
  "ict-market-structure": [
    18,
    20
  ],
  "ict-liquidity": [
    16,
    24
  ],
  "fair-value-gap-trading": [
    22,
    17
  ],
  "ict-order-block": [
    18
  ],
  "ict-silver-bullet": [
    19,
    23
  ],
  "how-to-backtest-ict": [
    21
  ],
  "ict-2022-model": [
    14,
    15
  ],
  "ict-vs-smc": [
    9,
    4
  ],
  "ict-trading-plan": [
    20,
    103
  ],
  "nas100-ict-strategy": [
    19
  ],
  "xauusd-ict-trading": [
    15
  ],
  "ict-risk-management": [
    101,
    102,
    103
  ],
  "ict-killzones": [
    19,
    23,
    25
  ],
  "ict-displacement": [
    18,
    22
  ],
  "ict-ote": [
    17,
    14
  ],
  "ict-smt-divergence": [
    201,
    301
  ],
  "ict-power-of-three": [
    25
  ],
  "ict-breaker-block": [
    17
  ],
  "ict-mitigation-block": [
    18
  ],
  "ict-premium-discount": [
    16,
    17
  ]
}
const reading = {
  "ict-killzones": [
    "ict-killzones-guide",
    "Convert session times to your time zone"
  ],
  "ict-power-of-three": [
    "power-of-three-amd-model",
    "Try the eight-candle AMD chart"
  ],
  "ict-order-block": [
    "understanding-order-blocks",
    "Study an order block example"
  ],
  "ict-breaker-block": [
    "ict-bearish-order-block-complete",
    "Compare a bearish order block"
  ],
  "ict-mitigation-block": [
    "ict-bullish-order-block-complete",
    "Compare a bullish order block"
  ],
  "ict-displacement": [
    "ict-displacement-move-explained",
    "Identify a displacement move"
  ],
  "ict-market-structure": [
    "ict-institutional-order-flow-entry-drill",
    "Practice reading order flow"
  ],
  "ict-vs-smc": [
    "ict-market-order-flow-explained",
    "Compare order flow terminology"
  ],
  "ict-premium-discount": [
    "ict-rdrb-redelivered-rebalanced-price-range",
    "Explore rebalanced ranges"
  ],
  "ict-2022-model": [
    "ict-single-candle-order-block-scob",
    "Study a single-candle order block"
  ],
  "ict-liquidity": [
    "ict-market-maker-buy-model-mmbm",
    "Explore the market maker buy model"
  ],
  "ict-ote": [
    "ict-hidden-order-block",
    "Compare hidden order blocks"
  ],
  "what-is-ict-trading": [
    "ict-ipda-interbank-price-delivery",
    "Read about IPDA terminology"
  ],
  "fair-value-gap-trading": [
    "ict-order-blocks-explained",
    "Compare fair value gaps and order blocks"
  ]
}

export function generateStaticParams() {
  return SEO_PAGES.map(({ slug }) => ({ slug }))
}

export async function generateMetadata({ params }) {
  const { slug } = await params
  const page = SEO_PAGES.find(p => p.slug === slug)
  if (!page) return { title: 'Guide Not Found' }
  return {
    title: page.title,
    description: page.meta,
    alternates: { canonical: `https://ictflow.com/learn/${page.slug}` },
    openGraph: {
      title: page.title,
      description: page.meta,
      url: `https://ictflow.com/learn/${page.slug}`,
      type: 'article',
      siteName: 'ICT Flow',
    },
    twitter: {
      card: 'summary_large_image',
      title: page.title,
      description: page.meta,
      images: ['https://ictflow.com/og-image.png'],
      creator: '@riskfirsttrad',
    },
  }
}

export default async function SEOGuide({ params }) {
  const { slug } = await params
  const page = SEO_PAGES.find(p => p.slug === slug)
  if (!page) notFound()
  const lesson = MODULES.find(entry => entry.id === page.lessonId)
  if (!lesson) notFound()

  const article = reading[slug]
  const followUps = (pathways[slug] || []).map(id => MODULES.find(entry => entry.id === id)).filter(Boolean)
  const schema = {
    '@context':'https://schema.org',
    '@type':'Article',
    headline:page.title,
    description:page.meta,
    url:`https://ictflow.com/learn/${page.slug}`,
    author:{'@type':'Organization',name:'ICT Flow',url:'https://ictflow.com'},
    publisher:{'@type':'Organization',name:'ICT Flow',url:'https://ictflow.com'},
    isPartOf:{'@type':'WebSite',name:'ICT Flow',url:'https://ictflow.com'},
  };

  const breadcrumbSchema = {
    '@context':'https://schema.org',
    '@type':'BreadcrumbList',
    itemListElement:[
      {'@type':'ListItem',position:1,name:'ICT Flow',item:'https://ictflow.com'},
      {'@type':'ListItem',position:2,name:'ICT Trading Guides',item:'https://ictflow.com/learn'},
      {'@type':'ListItem',position:3,name:page.title,item:`https://ictflow.com/learn/${page.slug}`},
    ],
  }

  return (
    <>
      <Navbar active="/learn" />
      <div style={{minHeight:'100vh',background:'#080808',color:'#fff',fontFamily:"'DM Sans',sans-serif",padding:'56px 24px 80px'}}>
      <article style={{maxWidth:820,margin:'0 auto'}}>
        <Link href="/learn" style={{color:'#E8C547',textDecoration:'none'}}>← All ICT guides</Link>
        <p style={{color:'#E8C547',fontFamily:'DM Mono,monospace',fontSize:11,letterSpacing:2,marginTop:42}}>{page.category}</p>
        <h1 style={{fontSize:'clamp(40px,7vw,68px)',lineHeight:1.04,margin:'12px 0 20px'}}>{page.title}</h1>
        <p style={{fontSize:19,lineHeight:1.7,color:'rgba(255,255,255,.72)',marginBottom:38}}>{page.intro}</p>

        <div style={{background:'#101010',border:'1px solid rgba(232,197,71,.2)',borderRadius:14,padding:'16px 18px',marginBottom:40,color:'rgba(255,255,255,.62)',lineHeight:1.6,fontSize:14}}>
          <strong style={{color:'#E8C547'}}>Educational note:</strong> ICT is a trading framework. Examples on this page are educational and do not guarantee a trading outcome. Test any rules before risking capital.
        </div>

        {slug === 'ict-liquidity' ? <LiquidityReplay /> : <ChartStudy slug={slug} />}
        {slug === 'ict-order-block' && (
          <section style={{lineHeight:1.7,margin:'28px 0'}}>
            <h2 style={{fontSize:28}}>Order block vs breaker block</h2>
            <p>Suppose you mark a bullish zone from 98 to 100 and require a close below 98 to invalidate it. A wick to 97 followed by a close at 99 leaves the zone intact under that rule. A close at 97 invalidates it. To study a possible breaker, wait for a return from below and record whether the old zone acts as resistance. Without that return, log only the failed block.</p>
            <p>Compare the <Link className="underline text-[#E8C547]" href="/blog/ict-bullish-order-block-complete">bullish example</Link> with the <Link className="underline text-[#E8C547]" href="/blog/ict-bearish-order-block-complete">bearish example</Link>, then test your labels on a <Link className="underline text-[#E8C547]" href="/blog/ict-single-candle-order-block-scob">single-candle block</Link>.</p>
            <p>For another comparison, study <Link className="underline text-[#E8C547]" href="/learn/ict-mitigation-block">mitigation blocks</Link> and the <Link className="underline text-[#E8C547]" href="/blog/ict-displacement-move-explained">displacement move</Link> that follows a zone.</p>
          </section>
        )}
        {slug === 'ict-killzones' && <SessionClock />}
        {['ict-liquidity','ict-power-of-three','ict-2022-model'].includes(slug) && <SweepCheck />}
        {['ict-risk-management','how-to-backtest-ict','ict-trading-plan'].includes(slug) &&
          <Link className="my-4 block text-[#E8C547] underline" href="/tools#calculator">Practice sizing with and without costs →</Link>}
        <GuideExercise slug={slug} />
        {slug === 'fair-value-gap-trading' && <>
          <RangeOverlap />
          <Link className="text-[#E8C547] underline" href="/blog/ict-balanced-price-range-bpr">Compare a BPR with a single gap and an inversion</Link>
        </>}
        <ReplayPaths path={'learn/'+slug}/>
        <StudyConnections path={'learn/'+slug} />
        <aside style={{borderLeft:'3px solid #E8C547',padding:'8px 18px',margin:'24px 0 36px'}}>
          <strong>Can you explain it without the chart?</strong>
          <p style={{lineHeight:1.65,margin:'8px 0'}}>Close the example and write down one observation that would change your answer. Then test your recall across five mixed topics.</p>
          <Link href="/practice" style={{color:'#E8C547',textDecoration:'underline'}}>Take the free daily ICT trading quiz →</Link>
          <Link className="mt-3 block text-[#E8C547] underline" href="/study-plan">Follow the 7-day study plan →</Link>
        </aside>
        {page.sections.map(([heading,body]) => (
          <section key={heading} style={{marginBottom:38}}>
            <h2 style={{fontSize:30,lineHeight:1.2,marginBottom:12}}>{heading}</h2>
            {body.split('\n').map((p,i)=><p key={i} style={{fontSize:17,lineHeight:1.8,color:'rgba(255,255,255,.76)',margin:'0 0 14px'}}>{p}</p>)}
          </section>
        ))}

        <Recall key={slug} slug={slug} question={questions[slug]} />
        <section style={{background:'linear-gradient(135deg,rgba(232,197,71,.10),rgba(232,197,71,.03))',border:'1px solid rgba(232,197,71,.24)',borderRadius:16,padding:'24px',marginTop:52}}>
          <p style={{fontFamily:'DM Mono,monospace',fontSize:11,letterSpacing:2,color:'#E8C547',marginBottom:8}}>FREE LEARNING PATH</p>
          <h2 style={{fontSize:28,lineHeight:1.2,margin:'0 0 10px'}}>Practice {lesson.title}</h2>
          <p style={{fontSize:15,lineHeight:1.7,color:'rgba(255,255,255,.68)',margin:'0 0 18px'}}>Open the free lesson and check your understanding with the quiz. Sign in to save your score and earn XP.</p>
          <div style={{display:'flex',flexWrap:'wrap',gap:10}}>
            <Link href={`/lesson/${lesson.id}`} style={{background:'linear-gradient(135deg,#E8C547,#F0C96A)',color:'#080808',padding:'11px 16px',borderRadius:9,textDecoration:'none',fontWeight:700,fontSize:13}}>Study {lesson.title} →</Link>
            <Link href={`/lesson/${lesson.id}#quiz`} style={{border:'1px solid rgba(232,197,71,.28)',color:'#E8C547',padding:'11px 16px',borderRadius:9,textDecoration:'none',fontSize:13}}>Take the quiz</Link>
          </div>
        </section>

        {['ict-trading-plan','ict-risk-management','how-to-backtest-ict','ict-2022-model'].includes(slug) && (
          <aside style={{lineHeight:1.7,marginTop:28,color:'#d5d7da'}}>
            <strong>Put one rule on paper.</strong> Write down what would make you skip a setup.
            {' '}<Link style={{color:'#E8C547'}} href="/tools">Try the free checklist</Link> or{' '}
            <Link style={{color:'#E8C547'}} href="/pricing?from=guide#preview">preview the seven-part Pro plan</Link>.
          </aside>
        )}
        <section style={{borderTop:'1px solid rgba(255,255,255,.12)',paddingTop:30,marginTop:48}}>
          <h2 style={{fontSize:26}}>Continue learning</h2>
          <ul className="my-5 space-y-3 text-sm text-gray-200">
            {slug === 'fair-value-gap-trading' && <li><Link href="/blog/ict-implied-fair-value-gap-ifvg" className="underline underline-offset-4">Compare a gap fill with an inversion →</Link></li>}
            {article && <li><Link href={'/blog/' + article[0]} className="underline underline-offset-4">{article[1]} →</Link></li>}
            {followUps.map(entry => <li key={entry.id}><Link href={'/lesson/' + entry.id} className="underline underline-offset-4">{entry.title} · Lesson and quiz →</Link></li>)}
          </ul>
          <div style={{display:'flex',flexWrap:'wrap',gap:10,marginTop:16}}>
            {page.related.map(slug => {
              const related=SEO_PAGES.find(p=>p.slug===slug)
              return related ? <Link key={slug} href={`/learn/${slug}`} style={{color:'#E8C547',border:'1px solid rgba(232,197,71,.25)',padding:'10px 14px',borderRadius:8,textDecoration:'none'}}>{related.title}</Link> : null
            })}
          </div>
          <div style={{display:'flex',flexWrap:'wrap',gap:10,marginTop:24}}>
            <Link href="/courses" style={{color:'#E8C547',border:'1px solid rgba(232,197,71,.3)',padding:'11px 15px',borderRadius:8,textDecoration:'none'}}>Explore {CURRICULUM_STATS.moduleCount} Modules →</Link>
            <Link href="/tools" style={{color:'#E8C547',border:'1px solid rgba(232,197,71,.3)',padding:'11px 15px',borderRadius:8,textDecoration:'none'}}>Free Trading Tools →</Link>
            <Link href="/glossary" style={{color:'#E8C547',border:'1px solid rgba(232,197,71,.3)',padding:'11px 15px',borderRadius:8,textDecoration:'none'}}>ICT Glossary →</Link>
          </div>
        </section>

        <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(schema)}} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html:serializeJsonLd(breadcrumbSchema)}} />
      </article>
    </div>
      <Footer />
    </>
  )
}
