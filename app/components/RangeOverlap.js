'use client'
import Link from 'next/link'
import { useState } from 'react'
import { trackEvent } from '@/lib/analytics'

const samples = [
  ['Partial overlap', [100,106,104,109]],
  ['Nested gaps', [100,106,101,103]],
  ['Touching', [100,106,106,109]],
  ['Separate', [100,106,107,109]],
]

function overlap(fields) {
  const [a,b,c,d] = fields.map(Number)
  if (fields.some(v=>!v.trim() || !Number.isFinite(+v))) return 'Enter four finite prices.'
  if (a >= b || c >= d) return 'Each low must be below its own high.'
  const lo = Math.max(a,c), hi = Math.min(b,d)
  if (lo > hi) return 'No overlap. The gaps are separate.'
  if (lo === hi) return 'Touch at ' + lo + '. Zero shared width, so no BPR under this rule.'
  const fmt = x => Number(x.toPrecision(12))
  return 'BPR from '+lo+' to '+hi+' · Width '+fmt(hi-lo)+' · Midpoint '+fmt(lo/2+hi/2)
}

export default function RangeOverlap() {
  const [fields,set] = useState(samples[0][1].map(String))
  return <section id="bpr" className="my-8 scroll-mt-24 rounded-xl border border-[#584c2e] bg-[#121310] p-5 text-gray-200">
    <h2 className="text-xl font-semibold text-white">Balanced price range calculator</h2>
    <p className="my-3">Enter the boundaries of two opposing fair value gaps from the same chart. Try a preset or change one boundary at a time.</p>
    <div className="flex flex-wrap gap-2">{samples.map(([label,values])=>
      <button type="button" key={label} className="rounded-lg border border-white/30 px-3 py-2 hover:border-yellow-400" onClick={()=>{
        set(values.map(String))
        trackEvent('bpr_example',{example:label})
      }}>{label}</button>)}</div>
    <div className="my-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {['Bullish low','Bullish high','Bearish low','Bearish high'].map((name,i)=>
        <label key={name}>{name}<input type="number" step="any" className="mt-1 block w-full rounded-lg border border-white/30 bg-black p-2"
          value={fields[i]} onChange={e=>set(fields.map((v,j)=>i===j?e.target.value:v))}/></label>)}
    </div>
    <p className="text-[#efcf71]" role="status">{overlap(fields)}</p>
    <p className="my-3 text-sm">Use the higher low and the lower high. Only a positive width counts here. The midpoint describes the overlap and says nothing about the next candle.</p>
    <div className="flex flex-wrap gap-4 underline">
      <Link href="/learn/fair-value-gap-trading#exercise">Check a single gap</Link>
      <Link href="/pricing?from=bpr#preview" onClick={()=>trackEvent('plan_preview_click',{source_page:'bpr'})}>See a Pro replay plan example</Link>
    </div>
  </section>
}
