'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { trackEvent } from '@/lib/analytics'

const prefix = 'ictflow:recall:v1:'
const panel = 'my-6 rounded-xl border border-white/20 bg-[#111] p-5 text-white'
const link = 'text-[#E8C547] underline underline-offset-4'

export function Recall({slug, question}) {
  const [choice, choose] = useState(null)
  const [saved, save] = useState(false)
  if (!question) return null
  const [prompt, a, b, answer, explanation] = question
  const correct = choice === Number(answer)
  function respond(i) {
    const passed = i === Number(answer)
    choose(i)
    try {
      localStorage.setItem(prefix + slug, passed ? 'passed' : 'review')
      save(true)
    } catch { save(false) }
    trackEvent('guide_answer', { guide: slug, correct: Number(passed) })
  }
  return <section id="recall" className={panel + ' scroll-mt-28'}>
    <h2 className="text-xl font-bold">Check your understanding</h2>
    <p className="my-3">{prompt}</p>
    <div className="grid gap-3 sm:grid-cols-2">
      {[a,b].map((label,i) => <button type="button" key={label}
        disabled={choice !== null} onClick={() => respond(i)}
        className={'rounded-lg border p-3 text-left enabled:hover:border-yellow-400 ' +
          (choice === i ? 'border-yellow-400 bg-yellow-400/10' : 'border-white/30')}>
        {label}
      </button>)}
    </div>
    <div role="status">
      {choice !== null && <p className="mt-4"><strong>{correct ? 'Correct.' : 'Answer: ' + [a,b][Number(answer)] + '.'}</strong> {explanation}</p>}
    </div>
    {choice !== null && <>
      <p className="my-3 text-sm text-white/75">{saved ? (correct ? 'Completed in this browser.' : 'Saved for review in this browser.') : 'Progress could not be saved on this device.'}</p>
      <div className="flex flex-wrap gap-5">
        <button type="button" className={link} onClick={() => choose(null)}>Try again</button>
        <Link className={link} href="/learn#review">My guide progress</Link>
        {correct && <Link className={link} href="/pricing?from=recall#preview"
          onClick={() => trackEvent('guide_preview_click', {guide:slug})}>Explore the Pro plan examples</Link>}
      </div>
    </>}
  </section>
}

export function Review({guides}) {
  const [results, setResults] = useState({})
  useEffect(() => {
    function refresh() {
      try {
        setResults(Object.fromEntries(guides.map(({slug}) => [slug, localStorage.getItem(prefix + slug)])))
      } catch { setResults(null) }
    }
    refresh()
    window.addEventListener('pageshow', refresh)
    window.addEventListener('storage', refresh)
    return () => {
      window.removeEventListener('pageshow', refresh)
      window.removeEventListener('storage', refresh)
    }
  }, [guides])
  const missed = guides.filter(g => results?.[g.slug] === 'review')
  const passed = guides.filter(g => results?.[g.slug] === 'passed').length
  const next = guides.find(g => !results?.[g.slug])
  return <section id="review" className={panel + ' scroll-mt-28'}>
    <h2 className="text-xl font-bold">Guide practice</h2>
    <p className="my-3">{results ? passed + ' of ' + guides.length + ' correct in this browser' : 'Browser storage unavailable. You can still practice.'}</p>
    {missed.length > 0 && <><h3>Try these again</h3>
      <ul className="my-3 space-y-3">{missed.map(g => <li key={g.slug}>
        <Link prefetch={false} className={link} href={'/learn/'+g.slug+'#recall'}
          onClick={() => trackEvent('guide_review_return',{guide:g.slug})}>{g.title}</Link>
      </li>)}</ul></>}
    {next ? <Link className={link} href={'/learn/'+next.slug}>Next guide · {next.title}</Link>
      : <Link className={link} href="/practice">Take the mixed quiz</Link>}
  </section>
}
