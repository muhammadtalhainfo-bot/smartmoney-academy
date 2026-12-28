'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { trackEvent } from '@/lib/analytics'

const days = [
  ['Mark market structure', '/learn/ict-market-structure', 'Hide the last five bars. Mark the most recent confirmed swing high and low. Write down which close would change your label.', 'Would a wick alone change the answer under your rule?'],
  ['Compare buy-side and sell-side liquidity', '/learn/ict-liquidity', 'Switch the example from a sweep to a breakout. Keep the high fixed at 102 and record what changed. Repeat below the equal lows.', 'Which two closing prices gave different labels?'],
  ['Measure a fair value gap', '/learn/fair-value-gap-trading#exercise', 'Set the boundaries to 100 and 104. Change the later low from 103 to 102 to 100. Record the portion of the interval covered each time.', 'Can you explain why a midpoint touch differs from a full fill?'],
  ['Check New York session times', '/blog/ict-killzones-guide', 'Choose January and July dates in the converter. Record the New York morning window in your local time for each date.', 'Which date and time zone belong in your replay notes?'],
  ['Test an order block', '/learn/ict-order-block', 'Mark a candidate zone before revealing the return. For a lower edge of 98, compare a wick to 97 with a close at 97.', 'Which observation invalidates the zone under your written rule?'],
  ['Audit one decision', '/blog/trading-psychology-complete-guide#replay-review', 'Choose one replay where you changed a rule. Complete the five checks and save the journal. Keep the outcome hidden until you finish.', 'What one habit will you test next time?'],
  ['Review and repeat', '/practice', 'Take the daily quiz before reading your notes. Pick one missed question, or the answer you felt least sure about. Explain it with your own chart.', 'Which lesson should you repeat next week?'],
]
const key = 'ictflow.study-week.v1'
const full = (1 << days.length) - 1
const worksheet = ['ICT Flow | Seven-day replay worksheet', 'https://ictflow.com/study-plan',
  ...days.map(([name,path,task,question],i) =>
    ['','Day '+(i+1)+' — '+name,'https://ictflow.com'+path,task,question,'Date and chart:','Before reveal:','After reveal:','Next test:'].join('\n'))].join('\n')

export default function StudyWeek() {
  const [mask,setMask] = useState(0)
  const [status,setStatus] = useState('loading')
  useEffect(()=>{
    function read() {
      try {
        const saved = Number(localStorage.getItem(key))
        setMask(Number.isInteger(saved) && saved >= 0 && saved <= full ? saved : 0)
        setStatus('ready')
      } catch { setStatus('temporary') }
    }
    const sync = event => { if (event.key === key || event.key === null) read() }
    read()
    window.addEventListener('storage',sync)
    return ()=>window.removeEventListener('storage',sync)
  },[])
  const completed = days.filter((_,i)=>mask & (1<<i)).length
  const next = days.findIndex((_,i)=>!(mask & (1<<i)))
  function toggle(i) {
    const updated = mask ^ (1<<i)
    setMask(updated)
    try {
      if (updated) localStorage.setItem(key,String(updated))
      else localStorage.removeItem(key)
      setStatus('ready')
    } catch { setStatus('temporary') }
    if (updated & (1<<i)) trackEvent('study_day_complete',{day_number:i+1})
    if (updated === full) trackEvent('study_week_complete')
  }
  return <>
    <section className="my-7 rounded-2xl border border-[#615231] bg-[#141510] p-5">
      <p role="status" className="font-semibold text-white">{completed} of 7 days complete</p>
      <progress className="my-3 block h-2 w-full accent-[#E8C547]" aria-label="Study progress" max={7} value={completed} />
      {next>=0 ? <a className="block py-2 text-[#E8C547] underline" href={'#day-'+(next+1)}>Continue with day {next+1} · {days[next][0]} →</a> : <p>Week complete. Compare two examples below and choose your next drill.</p>}
      <p className="my-2 text-sm text-gray-300">{status==='temporary'?'Storage unavailable. Progress lasts for this visit only.':'Check off a day to save progress in this browser. Uncheck all days to clear it.'}</p>
      <a className="inline-block py-2 font-semibold text-white underline" href={'data:text/plain;charset=utf-8,'+encodeURIComponent(worksheet)} download="ict-flow-study-week.txt" onClick={()=>trackEvent('study_worksheet_click')}>Download the free worksheet</a>
    </section>
    {days.map(([title,path,task,question],i)=>
      <section key={path} id={'day-'+(i+1)} style={{scrollMarginTop:100}} className="mb-4 rounded-2xl border border-white/15 bg-[#101214] p-5">
        <p className="text-xs uppercase tracking-widest text-[#E8C547]">Day {i+1}</p>
        <h2 className="my-2 text-2xl font-semibold text-white">{title}</h2>
        <p className="leading-7">{task}</p>
        <p className="my-3 text-sm leading-6 text-gray-300">{question}</p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link prefetch={false} href={path} className="py-3 font-semibold text-[#E8C547] underline" onClick={()=>trackEvent('study_exercise_open',{day_number:i+1})}>Open day {i+1} exercise →</Link>
          <label className="flex cursor-pointer items-center gap-3 py-3"><input className="h-5 w-5 accent-[#E8C547]" type="checkbox" disabled={status==='loading'} checked={Boolean(mask & (1<<i))} onChange={()=>toggle(i)} />Day {i+1} complete</label>
        </div>
      </section>)}
    <aside className="my-7 border-l-2 border-[#E8C547] pl-5 leading-7">
      <h2 className="text-xl font-semibold text-white">Turn a week of notes into one review rule</h2>
      <p className="my-2">Use the free worksheet to compare three entries. For a reusable seven-part plan, see how Pro connects setup, risk and psychology.</p>
      <Link href="/pricing?from=study-week#preview" className="text-[#E8C547] underline" onClick={()=>trackEvent('study_plan_preview',{days_completed:completed})}>Preview a filled Pro review →</Link>
    </aside>
  </>
}
