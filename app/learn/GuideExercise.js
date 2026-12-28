'use client'

import Link from 'next/link'
import { trackEvent } from '@/lib/analytics'
import { useState } from 'react'

const field = 'mt-2 block w-full rounded-lg border border-[#786847] bg-black p-3 text-white'
const panel = 'my-8 rounded-2xl border border-[#615231] bg-[#121310] p-5 text-base leading-7 text-gray-200'
const fmt = n => Number(n.toPrecision(12)).toString()

function Divergence() {
  const [sample, choose] = useState(0)
  const cases = [
    ['A breaks first', 102, 249, 'Only A exceeds its own prior high. This meets the exercise definition of divergence.'],
    ['B catches up', 102, 251, 'Both clear their highs by the deadline. A snapshot taken one bar earlier would give a different answer.'],
    ['B ties its high', 102, 250, 'A crosses and B ties. A strict greater-than rule counts this as divergence. A touch rule would change the label.'],
    ['Neither breaks', 99, 248, 'Neither clears its high. Different distances from the highs alone do not qualify.'],
  ]
  const [,a,b,reason] = cases[sample]
  return <section id="exercise" className={panel}>
    <h2 className="text-2xl font-semibold text-white">SMT divergence test · two markets, one clock</h2>
    <p className="my-3">Assume two fictional markets usually move together. Compare the highest price each reaches during the same five minutes against its own previous high. Count only a strict break. What changes if the second market catches up?</p>
    <div className="flex flex-wrap gap-2">{cases.map(([name],i)=><button type="button" key={name} onClick={()=>choose(i)} aria-pressed={i===sample} className={'rounded-lg border border-[#786847] px-3 py-2 '+(i===sample?'bg-[#E8C547] text-black':'text-white')}>{name}</button>)}</div>
    <div aria-live="polite">
      <table className="my-5 w-full text-left text-sm tabular-nums"><thead><tr>{['Market','Prior high','Test high','Break?'].map(t=><th key={t} scope="col">{t}</th>)}</tr></thead>
      <tbody>{[['A',100,a],['B',250,b]].map(([name,prior,current])=><tr key={name} className="border-t border-gray-700"><th scope="row" className="py-2">{name}</th><td>{prior}</td><td>{current}</td><td>{current>prior?'Yes':'No'}</td></tr>)}</tbody></table>
      <p className="text-[#E8C547]">{reason}</p>
    </div>
    <p className="mt-3">If one feed stops updating, mark the comparison incomplete. A missing bar cannot establish that a market failed to break its high.</p>
  </section>
}

function Range({ote}) {
  const [inputs,set] = useState(['100','120','106'])
  const [up,direction] = useState(true)
  const [low,high,price] = inputs.map(Number)
  const span = high-low
  const valid = inputs.every(s=>s.trim() && Number.isFinite(Number(s)) && Math.abs(Number(s))<=1e10) && span>0
  const pct = valid ? 100*(price-low)/span : 0
  const depth = up ? 100-pct : pct
  const zone = n=>fmt(up?high-span*n:low+span*n)
  const outside = pct<0 || pct>100
  const side = outside?'Outside the selected range':Math.abs(pct-50)<1e-8?'Equilibrium':pct<50?'Discount':'Premium'
  return <section id="exercise" className={panel}>
    <h2 className="text-2xl font-semibold text-white">{ote?'OTE retracement calculator':'Premium and discount calculator'}</h2>
    <p className="my-3">{ote?'Use the same endpoints and reverse the swing. Retracement is measured from the end of the move.':'Change the high from 120 to 110. Watch how the same price moves from discount to premium.'}</p>
    <div className="grid gap-3 sm:grid-cols-3">{['Range low','Range high','Test price'].map((name,i)=><label className="min-w-0" key={name}>{name}
      <input className={field} type="number" step="any" value={inputs[i]} onChange={e=>set(inputs.map((v,j)=>i===j?e.target.value:v))}/></label>)}</div>
    {ote && <label className="mt-4 block">Swing direction<select className={field} value={up?'up':'down'} onChange={e=>direction(e.target.value==='up')}><option value="up">Low to high</option><option value="down">High to low</option></select></label>}
    <div className="mt-5" aria-live="polite">
      {!valid?<p>Enter three numbers within ±10 billion. The high must exceed the low.</p>:<>
        <p>Midpoint {fmt(low+span/2)} · {side}</p>
        {ote && <p>62% level {zone(.62)} · 79% level {zone(.79)}</p>}
        <div aria-hidden="true" className="relative mx-2 my-4 h-5 rounded bg-[#785856]">
          <div className="absolute h-full w-1/2 rounded-l bg-[#296962]" />
          {ote && <div className="absolute h-full bg-[#E8C547]" style={{left:up?'21%':'62%',width:'17%'}}/>}
          {!outside && <div className="absolute -top-1 h-7 w-1 -translate-x-1/2 bg-white shadow" style={{left:pct+'%'}}/>}
        </div>
        <p className="text-sm">Left half · discount / Right half · premium{ote?' / Gold · OTE':''}{outside?'':' / White · test price'}</p>
        {!outside && <p className="mt-3 font-semibold text-[#E8C547]">{ote?depth.toFixed(2)+'% retracement · '+(depth>=62-1e-8 && depth<=79+1e-8?'Inside':'Outside')+' the OTE zone':pct.toFixed(2)+'% of the range above the low'}</p>}
      </>}
    </div>
    <button type="button" className="mt-4 text-sm underline" onClick={()=>{set(['100','120','106']);direction(true)}}>Reset example</button>
    <p className="mt-3 text-sm">Illustrative arithmetic only. Percentages are rounded for display. A level by itself gives no forecast.</p>
  </section>
}

function gapResult(values, bearish) {
  if (values.some(v => !v.trim() || !Number.isFinite(Number(v)) || Math.abs(Number(v)) > 1e12)) return 'Enter three valid prices.'
  const [first,third,revisit] = values.map(Number)
  const width = bearish ? first-third : third-first
  if (width <= 0) return width === 0 ? 'No gap. The two boundaries touch.' : 'No gap in this direction. The selected boundaries overlap.'
  const depth = bearish ? revisit-third : third-revisit
  const label = depth < 0 ? 'No revisit' : depth === 0 ? 'Near edge touched' :
    depth >= width ? 'Full fill' : 'Partial fill'
  return label+' · Width '+fmt(width)+' · Midpoint '+fmt(first+(third-first)/2)
}

function GapLab() {
  const [bearish,setBearish] = useState(false)
  const [values,setValues] = useState(['100','104','103'])
  const labels = bearish ? ['Candle 1 low','Candle 3 high','Later high'] : ['Candle 1 high','Candle 3 low','Later low']
  return <section id="exercise" style={{scrollMarginTop:100}} className={panel}>
    <h2 className="text-2xl font-semibold text-white">Fair value gap calculator</h2>
    <p className="my-3">Choose a simulated example, then change the prices to test a touch, partial fill or full fill. Use the most extreme price reached after candle 3 during your review period.</p>
    <div className="flex flex-wrap gap-2">{['Bullish','Bearish'].map((name,i)=>
      <button type="button" key={name} aria-pressed={bearish===Boolean(i)}
        className={'rounded-lg border border-[#786847] px-4 py-2 '+(bearish===Boolean(i)?'bg-[#E8C547] text-black':'text-white')}
        onClick={()=>{setBearish(Boolean(i));setValues(i?['104','100','101']:['100','104','103']);trackEvent('fvg_example_selected',{direction:name})}}>
        {name} example
      </button>)}</div>
    <div className="my-4 grid gap-3 sm:grid-cols-3">{labels.map((label,i)=>
      <label key={label} className="min-w-0 text-sm">{label}
        <input className={field} type="number" step="any" value={values[i]}
          onChange={e=>setValues(values.map((v,j)=>j===i?e.target.value:v))}/>
      </label>)}</div>
    <output aria-live="polite" className="block font-semibold text-[#E8C547]">{gapResult(values,bearish)}</output>
    <p className="my-3 text-sm">This exercise counts a fill when price reaches or passes the far edge. It assumes continuous movement through the zone. If a candle skips the zone, check finer data before recording a fill.</p>
    <Link href="/pricing?from=fvg#preview" className="text-[#E8C547] underline"
      onClick={()=>trackEvent('fvg_plan_preview',{direction:bearish?'bearish':'bullish'})}>Preview the Pro trade review template →</Link>
  </section>
}

export default function GuideExercise({slug}) {
  if (slug==='fair-value-gap-trading') return <GapLab />
  if (slug==='ict-smt-divergence') return <Divergence />
  if (slug==='ict-ote' || slug==='ict-premium-discount') return <Range key={slug} ote={slug==='ict-ote'} />
  return null
}
