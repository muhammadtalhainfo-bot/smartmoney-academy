'use client'

import Link from 'next/link'
import { trackEvent } from '@/lib/analytics'
import { useState } from 'react'

const historyBars = [[95,98,94,97],[97,100,96,99],[99,99,95,96],[96,100,95,98],[98,99,96,97]]
const cases = [
  ['Sweep',102,99,'Price crossed 100 and closed one point below it.'],
  ['Breakout',102,101,'The high stayed at 102. The close now sits one point above 100.'],
  ['Touch',100,99,'The close matches the sweep example, but the wick only reached 100.'],
  ['Close at level',102,100,'The wick crossed 100. The close is on the boundary, so neither strict closing rule applies.'],
]
const sellNotes = [
  'The low crossed 94 but the close returned above it. Compare that with the buy-side sweep back below 100.',
  'The low reached 92 and the close stayed below 94. This labels one candle only.',
  'The wick touched 94 without crossing it. The same close as a sweep is insufficient.',
  'The low crossed 94 but the close landed exactly on 94. Neither strict closing rule applies.',
]
const y = price => 18 + (103-price)*16

export default function LiquidityReplay() {
  const [index,select] = useState(0)
  const [label,high,close,explanation] = cases[index]
  const [sell,setSell] = useState(false)
  const level = sell ? 94 : 100
  const side = sell ? 'sell' : 'buy'
  const bars = [...historyBars,[97,high,96,close]].map(([o,h,l,c]) =>
    sell ? [194-o,194-l,194-h,194-c] : [o,h,l,c])
  const [,lastHigh,lastLow,lastClose] = bars[5]
  return <section className="mb-9 rounded-2xl border border-[#574b31] bg-[#101416] p-5 text-gray-200">
    <p className="mb-2 text-xs tracking-widest text-[#E8C547]">SIMULATED CHART · {sell ? "SELL" : "BUY"}-SIDE LIQUIDITY</p>
    <h2 className="text-2xl font-semibold text-white">Buy-side vs sell-side liquidity: compare the same candle</h2>
    <p className="my-3 leading-7">Start with candles 2 and 4. The buy-side chart marks equal highs at 100. Flip to equal lows at 94 to see the sell-side version. Keep the outcome fixed and compare the direction of the close.</p>
    <div className="flex flex-wrap gap-2">{['Buy side · BSL','Sell side · SSL'].map((name,i) =>
      <button type="button" key={name} aria-pressed={sell===Boolean(i)}
        className={'rounded-lg px-3 py-2 border border-[#786847] '+(sell===Boolean(i)?'bg-[#E8C547] text-black':'text-white')}
        onClick={()=>{setSell(Boolean(i));trackEvent('liquidity_side_selected',{side:i?'sell':'buy'})}}>{name}</button>)}</div>
    <svg viewBox="0 0 360 216" role="img" aria-label={'Equal '+(sell?'lows':'highs')+' at '+level+' on candles 2 and 4. Candle 6 opens at 97, reaches '+lastHigh+', falls as low as '+lastLow+' and closes at '+lastClose+'.'} className="mx-auto my-4 w-full max-w-xl">
      <rect x="48" y={sell?y(level):8} width="255" height="58" fill="#e8c5470e"/>
      <rect x="248" y="8" width="42" height="187" rx="6" fill="#ffffff0b"/>
      {[92,94,96,98,100,102].map(n=><g key={n}>
        <path d={'M12 '+y(n)+' H304'} stroke={n===level?'#e8c547':'#ffffff20'} strokeDasharray={n===level?'5 3':undefined}/>
        <text x="312" y={y(n)+5} fontSize="14" fill={n===level?'#e8c547':'#bfcbd0'}>{n}</text>
      </g>)}
      {bars.map(([o,h,l,c],i)=><g key={i} transform={'translate('+(29+i*48)+' 0)'} fill={c>o?'#64dec2':'#ff988a'}>
        <rect x="-1" y={y(h)} width="2" height={y(l)-y(h)}/>
        <rect x="-10" y={y(Math.max(o,c))} width="20" height={Math.abs(y(c)-y(o))} rx="2"/>
        <text textAnchor="middle" y="210" fontSize="13" fill="#cbd5df">{i+1}</text>
      </g>)}
    </svg>
    <div className="flex flex-wrap gap-2">{cases.map(([name],i)=><button type="button" key={name} aria-pressed={index===i} onClick={()=>{select(i);trackEvent('liquidity_case_selected',{side,outcome:name})}} className={'rounded-lg border border-[#786847] px-3 py-2 '+(index===i?'bg-[#E8C547] text-black':'text-white')}>{name}</button>)}</div>
    <div aria-live="polite" className="my-4 leading-7">
      <strong className="text-[#E8C547]">{label} · {sell?'Low':'High'} {sell?lastLow:lastHigh} · Close {lastClose}</strong>
      <p>{sell?sellNotes[index]:explanation}</p>
    </div>
    <div className="mb-5 border-t border-white/15 pt-4 text-sm leading-6">
      <h3 className="font-semibold text-white">Your replay note</h3>
      <p>Reference {level} · {sell?'Low':'High'} {sell?lastLow:lastHigh} · Close {lastClose} · {label}. What would change this classification?</p>
      <Link className="mt-2 inline-block text-[#E8C547] underline" href="/pricing?from=liquidity#preview"
        onClick={()=>trackEvent('liquidity_plan_preview',{side,outcome:label})}>Preview the Pro liquidity plan and its review rules →</Link>
    </div>
    <a className="text-sm text-[#E8C547] underline" href="https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-15">How stock stop orders work · SEC Investor Bulletin</a>
  </section>
}
