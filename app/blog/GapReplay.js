'use client'

import Link from 'next/link'
import { useState } from 'react'

const cases = [
  ['Partial fill',102,104,'The low reaches the midpoint. Half of the four-point interval has been revisited.'],
  ['Full fill',100,103,'The low touches the far edge at 100. The candle closes back inside the gap.'],
  ['Wick through',98,103,'The wick extends two points below 100, but the close stays inside. The close rule has not been met.'],
  ['Close through',98,99,'The close at 99 is below 100. This qualifies as an inversion under the selected rule. A retest has yet to occur.'],
]
const y = n => 14 + (110-n)*10

export default function GapReplay() {
  const [index,select] = useState(0)
  const [label,low,close,reason] = cases[index]
  const bars = [[96,100,95,98],[98,108,97,106],[106,109,104,107],[107,108,low,close]]
  return <section className="my-8 rounded-2xl border border-[#564c32] bg-[#101417] p-5 leading-7 text-gray-200">
    <h2 className="text-2xl font-semibold text-white">Which candles define a fair value gap?</h2>
    <p className="mt-3">Compare the full ranges of candles 1 and 3, including their wicks. Here the first high is 100 and the third low is 104. The gold band marks a bullish fair value gap. Candle 2 traded across that band.</p>
    <svg viewBox="0 0 340 200" className="mx-auto my-3 w-full max-w-lg" role="img" aria-label={'Simulated four-candle chart. Bullish gap from 100 to 104. Fourth low '+low+', close '+close+'.'}>
      <rect x="17" y={y(104)} width="268" height="40" fill="#e8c54726"/>
      {[96,100,102,104,108].map(n=><g key={n}>
        <path d={'M17 '+y(n)+' H285'} stroke={n===100||n===104?'#e8c547':'#ffffff45'} strokeDasharray={n===102?'4 4':undefined}/>
        <text x="292" y={y(n)+5} fontSize="14" fill="#e1e5eb">{n}</text>
      </g>)}
      {bars.map(([o,h,l,c],i)=><g key={i} transform={'translate('+(45+70*i)+' 0)'} fill={c>o?'#64dec2':'#ff988a'}>
        <rect x="-1" y={y(h)} width="2" height={y(l)-y(h)}/>
        <rect x="-12" y={y(Math.max(o,c))} width="24" height={Math.abs(c-o)*10} rx="2"/>
        <text y="188" textAnchor="middle" fill="#cbd5df" fontSize="14">{i+1}</text>
      </g>)}
    </svg>
    <p className="mb-3">Change candle 4. For this exercise, only a close below 100 turns this bullish gap into an inverted fair value gap (IFVG).</p>
    <div className="flex flex-wrap gap-2">{cases.map(([name],i)=><button type="button" key={name} aria-pressed={i===index} onClick={()=>select(i)} className={'rounded-lg border border-[#79683e] px-3 py-2 '+(i===index?'bg-[#E8C547] text-black':'text-white')}>{name}</button>)}</div>
    <div className="my-4" aria-live="polite"><strong className="text-[#E8C547]">{label} · Low {low} · Close {close}</strong><p>{reason}</p></div>
    <Link className="text-[#E8C547] underline" href="/learn/fair-value-gap-trading">Practice finding the gap on an eight-candle chart →</Link>
  </section>
}
