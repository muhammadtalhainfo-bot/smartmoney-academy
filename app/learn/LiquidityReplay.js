'use client'

import { useState } from 'react'

const historyBars = [[95,98,94,97],[97,100,96,99],[99,99,95,96],[96,100,95,98],[98,99,96,97]]
const cases = [
  ['Sweep',102,99,'Price crossed 100 and closed one point below it.'],
  ['Breakout',102,101,'The high stayed at 102. The close now sits one point above 100.'],
  ['Touch',100,99,'The close matches the sweep example, but the wick only reached 100.'],
  ['Close at level',102,100,'The wick crossed 100. The close is on the boundary, so neither strict closing rule applies.'],
]
const y = price => 18 + (103-price)*16

export default function LiquidityReplay() {
  const [index,select] = useState(0)
  const [label,high,close,explanation] = cases[index]
  return <section className="mb-9 rounded-2xl border border-[#574b31] bg-[#101416] p-5 text-gray-200">
    <p className="mb-2 text-xs tracking-widest text-[#E8C547]">SIMULATED CHART · BUY-SIDE LIQUIDITY</p>
    <h2 className="text-2xl font-semibold text-white">What changes when the candle closes?</h2>
    <p className="mt-3 leading-7">Candles 2 and 4 both reached 100. Switch the last candle to compare a wick above that level with a close above it.</p>
    <svg viewBox="0 0 360 196" role="img" aria-label={'Equal highs at 100 on candles 2 and 4. Candle 6 opens at 97, reaches '+high+', falls as low as 96 and closes at '+close+'.'} className="mx-auto my-4 w-full max-w-xl">
      <rect x="48" y="8" width="255" height="58" fill="#e8c5470e"/>
      <rect x="248" y="8" width="42" height="165" rx="6" fill="#ffffff0b"/>
      {[94,96,98,100,102].map(n=><g key={n}>
        <path d={'M12 '+y(n)+' H304'} stroke={n===100?'#e8c547':'#ffffff20'} strokeDasharray={n===100?'5 3':undefined}/>
        <text x="312" y={y(n)+5} fontSize="14" fill={n===100?'#e8c547':'#bfcbd0'}>{n}</text>
      </g>)}
      {[...historyBars,[97,high,96,close]].map(([o,h,l,c],i)=><g key={i} transform={'translate('+(29+i*48)+' 0)'} fill={c>o?'#64dec2':'#ff988a'}>
        <rect x="-1" y={y(h)} width="2" height={y(l)-y(h)}/>
        <rect x="-10" y={y(Math.max(o,c))} width="20" height={Math.abs(y(c)-y(o))} rx="2"/>
        <text textAnchor="middle" y="189" fontSize="13" fill="#cbd5df">{i+1}</text>
      </g>)}
    </svg>
    <div className="flex flex-wrap gap-2">{cases.map(([name],i)=><button type="button" key={name} aria-pressed={index===i} onClick={()=>select(i)} className={'rounded-lg border border-[#786847] px-3 py-2 '+(index===i?'bg-[#E8C547] text-black':'text-white')}>{name}</button>)}</div>
    <div aria-live="polite" className="my-4 leading-7">
      <strong className="text-[#E8C547]">{label} · High {high} · Close {close}</strong>
      <p>{explanation}</p>
    </div>
    <a className="text-sm text-[#E8C547] underline" href="https://www.investor.gov/introduction-investing/general-resources/news-alerts/alerts-bulletins/investor-bulletins-15">How stock stop orders work · SEC Investor Bulletin</a>
  </section>
}
