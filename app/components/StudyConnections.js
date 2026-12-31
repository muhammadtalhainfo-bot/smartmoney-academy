import Link from 'next/link'

// Each comparison links a guide to contrasting examples. Only show other
// readings in the same group, never the page the reader is already on.
const groups = [
  ['Where should I start with ICT?', [
    ['learn/what-is-ict-trading','Beginner guide'],
    ['blog/what-is-ict-trading','ICT vocabulary in context'],
    ['blog/ict-2026-mentorship-concepts','Mentorship concepts'],
    ['learn/ict-trading-plan','Write a study plan'],
  ]],
  ['How does ICT compare with SMC?', [
    ['learn/ict-vs-smc','Compare the frameworks'],
    ['blog/ict-vs-smc-difference','How the terminology differs'],
    ['blog/smart-money-concepts-vs-ict','Where the two approaches overlap'],
    ['learn/ict-market-structure','Practice with swing labels'],
  ]],
  ['What changes when you switch timeframes?', [
    ['learn/ict-market-structure','Swing structure'],
    ['blog/ict-top-down-analysis-complete','Top-down chart review'],
    ['blog/ict-valid-pullback-guide','Pullback criteria'],
    ['blog/ict-qml-quasimodo-pattern','Quasimodo reversal pattern'],
  ]],
  ['How do you compare two markets?', [
    ['learn/ict-smt-divergence','SMT chart exercise'],
    ['blog/smt-divergence-ict-explained','Divergence terminology'],
    ['blog/ict-smt-divergence-complete-guide','SMT comparison walkthrough'],
  ]],
  ['How do you classify a move through a level?', [
    ['learn/ict-liquidity','Buy-side and sell-side replay'],
    ['blog/ict-turtle-soup-pattern-guide','Turtle Soup example'],
    ['blog/ict-hrlr-lrlr-liquidity-run','High and low resistance runs'],
    ['blog/ict-inducement-forex-explained','Interpreting inducement'],
  ]],
  ['Which session are you reviewing?', [
    ['learn/ict-killzones','Session guide'],
    ['blog/ict-central-bank-dealers-range','CBDR boundaries'],
    ['blog/ict-judas-swing-complete','Judas swing example'],
    ['blog/ict-killzones-explained','Kill zone definitions'],
  ]],
  ['How does timing affect the pattern?', [
    ['learn/ict-power-of-three','Three-phase exercise'],
    ['blog/ict-power-of-three-amd-complete','Accumulation, manipulation and distribution'],
    ['blog/ict-seek-and-destroy-friday','Two-sided Friday ranges'],
    ['blog/ict-tgif-setup-explained','The TGIF model'],
  ]],
  ['Which zone did price revisit?', [
    ['learn/ict-order-block','Order blocks and invalidation'],
    ['blog/ict-suspension-block-2025','Suspension blocks'],
    ['blog/ict-propulsion-block-guide','Propulsion blocks'],
    ['blog/ict-rejection-block-explained','Rejection blocks'],
  ]],
  ['What distinguishes these chart areas?', [
    ['learn/ict-breaker-block','Breaker blocks'],
    ['blog/ict-unicorn-model-explained','Breaker and gap overlap'],
    ['blog/ict-pd-array-matrix-explained','PD array classification'],
    ['blog/ict-displacement-move-explained','Compare two candles with the same range'],
    ['learn/ict-displacement','Displacement criteria'],
  ]],
  ['How do you measure the interval?', [
    ['learn/fair-value-gap-trading','Fair value gap calculator'],
    ['blog/ict-consequent-encroachment-explained','Midpoint of a gap'],
    ['blog/ict-sibi-bisi-explained','SIBI vs BISI'],
    ['blog/ict-nwog-ndog-opening-gaps','Weekly and daily opening gaps'],
  ]],
  ['Which reference range are you using?', [
    ['learn/ict-ote','OTE calculator'],
    ['learn/ict-premium-discount','Premium and discount calculator'],
    ['learn/ict-2022-model','2022 model checklist'],
  ]],
  ['How would you compare two replay samples?', [
    ['learn/nas100-ict-strategy','NAS100 study guide'],
    ['blog/how-to-trade-nas100-ict','NAS100 chart review'],
    ['learn/xauusd-ict-trading','Gold chart review'],
    ['learn/how-to-backtest-ict','Backtesting checklist'],
  ]],
  ['How can you review a decision?', [
    ['learn/ict-risk-management','Check risk assumptions'],
    ['blog/trading-psychology-complete-guide','Download a replay journal'],
    ['learn/ict-trading-plan','Write a repeatable rule'],
  ]],
]

export default function StudyConnections({ path }) {
  const group = groups.find(([,links]) => links.some(([url]) => url === path))
  if (!group) return null
  const [heading,links] = group
  return <nav aria-label="Compare related examples" className="my-8 rounded-xl border border-white/15 bg-[#111] p-5">
    <h2 className="mb-3 text-xl font-semibold text-white">{heading}</h2>
    <ul className="flex flex-wrap gap-x-6 gap-y-2">
      {links.filter(([url]) => url !== path).map(([url,label]) =>
        <li key={url}><Link prefetch={false} href={'/'+url} className="inline-block py-2 text-[#E8C547] underline underline-offset-4">{label}</Link></li>)}
    </ul>
  </nav>
}
