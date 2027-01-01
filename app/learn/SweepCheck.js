'use client'

import { useState } from 'react'
import Link from 'next/link'
import { trackEvent } from '@/lib/analytics'

function classify(values, sell) {
  const [level, high, low, close] = values.map(Number)
  if (values.some(v => !v.trim() || !Number.isFinite(Number(v)))) return 'Enter all four numbers.'
  if (low > high || close < low || close > high) return 'Check the range. The close must be between the low and high.'
  if (level < low || level > high) return 'Outside the candle. This bar did not trade at the reference level.'
  const extreme = sell ? low : high
  if (extreme === level) return 'Touch. The candle reached the level without crossing it.'
  if (close === level) return 'Boundary close. The candle crossed the level but closed exactly on it.'
  const back = sell ? close > level : close < level
  const distance = Number(Math.abs(close - level).toPrecision(10))
  return (back ? 'Sweep' : 'Breakout close') + ' under this rule. The close finished ' + distance + (close > level ? ' above' : ' below') + ' the reference.'
}

export default function SweepCheck() {
  const [sell, setSell] = useState(false)
  const [values, setValues] = useState(['100','102','97','99'])
  function sample(side) {
    setSell(side)
    setValues(side ? ['100','103','98','101'] : ['100','102','97','99'])
    trackEvent('sweep_example', {side:side ? 'sell':'buy'})
  }
  return <section id="sweep-check" className="my-8 scroll-mt-28 rounded-xl border border-[#584c2e] bg-[#121310] p-5">
    <h2 className="text-xl font-semibold">Liquidity sweep calculator</h2>
    <p className="my-3 text-gray-300">Mark a prior high for buy side liquidity or a prior low for sell side liquidity. Use a completed candle that started inside the prior range. A sweep here requires a move beyond the level and a close back inside.</p>
    <div className="flex flex-wrap gap-3">{['Buy side example','Sell side example'].map((name,i)=>
      <button type="button" key={name} aria-pressed={sell === Boolean(i)} onClick={()=>sample(Boolean(i))}
        className="rounded-lg border border-white/30 px-4 py-3 aria-pressed:bg-[#E8C547] aria-pressed:text-black">{name}</button>)}</div>
    <div className="my-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {[sell ? 'Prior low':'Prior high','Candle high','Candle low','Close'].map((name,i)=>
        <label key={name}>{name}<input className="mt-1 block w-full rounded-lg border border-white/30 bg-black p-3" type="number" step="any"
          value={values[i]} onChange={e=>setValues(values.map((v,j)=>i===j?e.target.value:v))}/></label>)}
    </div>
    <p role="status" className="text-[#efcf71]">{classify(values,sell)}</p>
    <p className="my-3 text-sm text-gray-300">A single candle cannot reveal actual stop orders or predict the next move. Try changing only the close and compare the labels.</p>
    <Link href="/learn/ict-killzones#session-clock" className="underline">Check the session time for your example</Link>
  </section>
}
