'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { trackEvent } from '@/lib/analytics'

const paths = [
  [
    "Order block boundaries",
    [
      [
        "lesson/4",
        "Order block lesson",
        "A candle opens at 52, closes at 50 and trades from 49 to 54. How wide are the two common zones?",
        "The body spans 2 points. The full range spans 5. A return to 53 touches only the wider zone."
      ],
      [
        "blog/understanding-order-blocks",
        "Choosing a zone definition",
        "A wick reaches your zone but closes outside it. Is that a visit?",
        "It counts under a touch rule. A close-inside rule would exclude it. Record which rule you chose before the replay."
      ],
      [
        "blog/ict-order-blocks-explained",
        "Finding candidate blocks",
        "Three down candles precede a rally. How can two reviewers mark the same candidate?",
        "Specify the last down candle before a defined break and agree on wick or body boundaries. Compare timestamps before comparing outcomes."
      ],
      [
        "blog/ict-bullish-order-block-complete",
        "Bullish block invalidation",
        "A bullish zone starts at 90. A bar dips to 89 and closes at 91. Has a close below the lower edge occurred?",
        "No. The low crossed 90, but the close stayed above it. Log the excursion separately."
      ],
      [
        "blog/ict-bearish-order-block-complete",
        "Bearish block invalidation",
        "A bearish zone ends at 115. A candle closes at 115. Does it close strictly above the zone?",
        "No. Equality only qualifies if your rule explicitly includes the boundary."
      ],
      [
        "blog/ict-single-candle-order-block-scob",
        "Single-candle examples",
        "Your single candle spans 8 to 11. The prior candle reaches 12. Does a return to 11.5 touch the single candle?",
        "No. Including the prior high would turn this into a different, multi-candle range."
      ]
    ]
  ],
  [
    "Gaps and price delivery",
    [
      [
        "learn/fair-value-gap-trading",
        "Fair value gap calculator",
        "A gap extends from 100 to 108. Price returns from above to 106. How much has it covered?",
        "Two of eight points, or 25%. The midpoint at 104 remains untouched."
      ],
      [
        "lesson/22",
        "Liquidity voids and gaps",
        "Two gaps span 10–12 and 14–15. Is their combined width five points?",
        "Their widths sum to three. Counting the full span includes the two points between them."
      ],
      [
        "blog/ict-rdrb-redelivered-rebalanced-price-range",
        "Redelivery and rebalancing",
        "Two marked ranges span 40–46 and 44–49. Which prices belong to both?",
        "Take the higher low and lower high. The shared interval is 44–46."
      ],
      [
        "blog/ict-institutional-order-flow-entry-drill",
        "Order flow entry drill",
        "A candle touches the level before your confirmation bar closes. Can you count a confirmed revisit?",
        "Only a subsequent touch qualifies if the rule requires confirmation first. Keep the earlier touch in a separate column."
      ],
      [
        "lesson/17",
        "Dealing ranges and PD arrays",
        "A range expands from 30–50 to 30–60. How does the classification of 42 change?",
        "The midpoint moves from 40 to 45. The same price moves from the upper half to the lower half."
      ]
    ]
  ],
  [
    "Market structure and narrative",
    [
      [
        "lesson/6",
        "Power of Three",
        "A range breaks downward and then closes back inside. Is a later rally already known?",
        "No. Record the return first and measure any later expansion separately."
      ],
      [
        "blog/ict-market-maker-buy-model-mmbm",
        "Market maker buy model",
        "Two lows form before a rally. Which low should you use to test a sweep?",
        "Use a reference visible before the sweep. Choosing the lowest point after the rally introduces hindsight."
      ],
      [
        "blog/ict-market-order-flow-explained",
        "Interpreting order flow",
        "Can a rising candle reveal how many distinct buyers participated?",
        "No. The same open and close can result from different transactions. Participant counts require other data."
      ],
      [
        "lesson/14",
        "Top-down analysis",
        "At 10:15, can you use the final high of the hour ending at 11:00?",
        "No. Use the last completed hour or label the current high as provisional."
      ],
      [
        "lesson/16",
        "Draw on liquidity",
        "Two reference levels are equally distant. How do you avoid picking the one reached first?",
        "Write a tie rule in advance or classify both as candidates and report ties separately."
      ],
      [
        "lesson/20",
        "Building a narrative",
        "What observation could challenge a claim that price will stay inside yesterday’s range?",
        "Define a close outside either boundary on a specified timeframe. Record the first such close even if price later returns."
      ]
    ]
  ],
  [
    "Time and session studies",
    [
      [
        "lesson/11",
        "IPDA and CRT",
        "A reference candle runs from 70 to 76. A later bar reaches 78 and closes at 75. Where did it finish?",
        "Inside the reference range, one point below the high. The excursion above the range was two points."
      ],
      [
        "blog/ict-ipda-interbank-price-delivery",
        "IPDA lookback comparisons",
        "Your oldest session contains the highest high. What happens when it drops out of a rolling window?",
        "The reference high may fall without any new low being made. Record window dates alongside the values."
      ],
      [
        "lesson/19",
        "Session timing",
        "One bar ends at 10:00 and another starts then. Which belongs to an hour starting at 10:00?",
        "Under a bar-open convention, include the second. Exclude bars opening at the next hour to avoid double counting."
      ],
      [
        "lesson/23",
        "Time and price theory",
        "A level is reached at 11:02. Does it qualify for a study ending at 11:00?",
        "No. Record the price condition as met and the time condition as missed."
      ],
      [
        "lesson/201",
        "NAS100 and US30 studies",
        "One index moves 100 points from 20,000 and another moves 100 from 40,000. Are these equal percentage moves?",
        "The first moves 0.5% and the second 0.25%. Compare identical time intervals and record the feed used."
      ]
    ]
  ],
  [
    "Risk and decision review",
    [
      [
        "lesson/101",
        "Risk management basics",
        "A simulated loss is 12 units plus 2 in fees. What belongs in the record?",
        "A net loss of 14 units. Keep fees in a separate column so the total can be checked."
      ],
      [
        "lesson/102",
        "Position sizing and portfolio heat",
        "Three simulated positions have planned losses of 4, 5 and 6 units. What is their combined planned exposure?",
        "The sum is 15 units. This simple total excludes slippage and does not establish a maximum possible loss."
      ],
      [
        "lesson/103",
        "Psychology of risk",
        "You followed the replay rules in eight of ten examples. Three of those eight lost. What was adherence?",
        "Eight out of ten, or 80%. Track the outcome separately so a loss does not automatically become a rule violation."
      ]
    ]
  ]
]

const exercises = paths.flatMap(([, items]) => items)
const prefix = 'ictflow:replay:v1:'

export default function ReplayPaths({ path }) {
  const [done, setDone] = useState([])
  const [unavailable, setUnavailable] = useState(false)
  useEffect(() => {
    function read() {
      try {
        setDone(exercises.filter(([url]) => localStorage.getItem(prefix + url) === '1').map(([url]) => url))
      } catch { setUnavailable(true) }
    }
    read()
    window.addEventListener('pageshow', read)
    window.addEventListener('storage', read)
    return () => {
      window.removeEventListener('pageshow', read)
      window.removeEventListener('storage', read)
    }
  }, [])
  function toggle() {
    const remove = done.includes(path)
    try {
      if (remove) localStorage.removeItem(prefix + path)
      else localStorage.setItem(prefix + path, '1')
    } catch { setUnavailable(true) }
    setDone(previous => remove ? previous.filter(item => item !== path) : [...previous, path])
    trackEvent('replay_progress', {content_path:path, completed:remove ? 0 : 1})
  }
  const topics = path ? paths.filter(([,items]) => items.some(([url]) => url === path)) : paths
  if (!topics.length) return null
  const remaining = ([url]) => url !== path && !done.includes(url)
  const next = topics.flatMap(([,items]) => items).find(remaining) || exercises.find(remaining)
  return <section id="replay" className="scroll-mt-28 mx-auto my-10 max-w-5xl rounded-xl border border-white/15 bg-[#101010] p-5 text-left text-white">
    <h2 className="text-xl font-semibold">{path ? 'Replay exercise' : 'Practice by topic'}</h2>
    <p role="status" className="mt-3 text-sm text-gray-300">
      {done.length} of {exercises.length} completed · {unavailable ? 'Progress may be lost when you leave' : 'On this browser'}
    </p>
    {(!path || done.includes(path)) && (next ?
      <Link className="mt-3 inline-block text-[#E8C547] underline" href={'/'+next[0]+'#replay'}
        onClick={() => trackEvent('replay_continue',{content_path:next[0]})}>Next exercise · {next[1]}</Link>
      : <Link className="mt-3 inline-block text-[#E8C547] underline" href="/practice">All exercises complete · Try the mixed quiz</Link>)}
    {topics.map(([topic,items]) => {
      const current = items.find(([url]) => url === path)
      return <div key={topic} className="mt-5">
        {current && <>
          <p className="mb-3 leading-relaxed">{current[2]}</p>
          <details onToggle={e => {
            if (e.currentTarget.open) trackEvent('replay_answer_view',{content_path:path})
          }}>
            <summary className="cursor-pointer py-2 text-[#E8C547]">Check your answer</summary>
            <p className="my-3 leading-relaxed">{current[3]}</p>
            {!path.startsWith('lesson/') && <Link href="/pricing?from=replay#preview"
              onClick={() => trackEvent('plan_preview_click',{source_page:'replay',content_path:path})}
              className="text-[#E8C547] underline">See how a Pro plan organizes a replay session</Link>}
            <button type="button" className="mt-4 block rounded-lg bg-[#E8C547] px-4 py-3 font-semibold text-black"
              onClick={toggle}>{done.includes(path) ? 'Undo completion' : 'Mark exercise complete'}</button>
          </details>
        </>}
        <h3 className="mt-4 font-semibold">{topic}</h3>
        <ul className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
          {items.filter(([url])=>url !== path).map(([url,label]) =>
            <li key={url}><Link prefetch={false} className="inline-block py-2 text-[#E8C547] underline underline-offset-4"
              href={'/'+url} onClick={()=>trackEvent('replay_topic_click',{content_path:url,source_page:path || 'directory'})}>{label}{done.includes(url) ? ' · Done' : ''}</Link></li>)}
        </ul>
      </div>
    })}
  </section>
}
