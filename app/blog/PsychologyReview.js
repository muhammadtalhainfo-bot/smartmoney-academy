'use client'

import { useState } from 'react'
import { trackEvent } from '@/lib/analytics'
import Link from 'next/link'

const checks = [
  ['Define what counts as late', 'Did you write down when the setup expired before starting replay?', 'For example, mark a setup as missed if the trigger arrives after the third candle. Keep the missed case in your notes even if price later moves in your favor.', 'Before revealing the next candle, write an expiry condition and mark any later trigger as missed.'],
  ['Give a loss a stopping point', 'Did you follow your planned pause after a loss?', 'For a practice session, try freezing the replay for two minutes. Record what happened before searching for another setup. The timer makes the pause observable.', 'After a simulated loss, stop replay, start a two-minute timer and describe the last decision before resuming.'],
  ['Check for a change in risk', 'Did your simulated risk match your written plan?', 'Compare the planned amount with the amount recorded when the simulation began. If they differ, note whether the change came after a win, a loss or a calculation error.', 'Record planned and simulated risk side by side and investigate any difference before the next example.'],
  ['Describe the impulse in plain words', 'Did you record what you felt before seeing the result?', '“I wanted to recover the last loss” tells you more than “bad discipline.” Add the time so you can match that thought to the chart later.', 'Pause at the decision point and finish the sentence “I feel tempted to … because …” before showing the outcome.'],
  ['Grade the decision separately', 'Did you assess the rule before checking the final result?', 'Hide the right side of the chart. Decide whether the written conditions were met. Reveal the outcome only after you have recorded that judgment.', 'Cover the result, write whether the rule was followed and then reveal the next candles.'],
]

function reviewNote(answers, habit) {
  return [
    'ICT Flow | Trading psychology replay journal',
    'Date: ' + new Date().toISOString().slice(0,10) + ' UTC',
    ...checks.map(([title],i) => title + ' — ' + answers[i]),
    '', 'Next replay', habit, '',
    'Chart and time:', 'Rule written before replay:', 'Action observed:',
    'Did I follow the rule before seeing the result?', 'What changed from last time?',
    '', 'Repeat the review at https://ictflow.com/blog/trading-psychology-complete-guide#replay-review',
  ].join('\n')
}

export default function PsychologyReview() {
  const [answers,setAnswers] = useState({})
  const done = Object.keys(answers).length
  const missed = checks.findIndex((_,i)=>answers[i]==='No')
  const habit = done<5?'Finish the review to choose one habit to test.':missed>=0?checks[missed][3]:Object.values(answers).includes('Skip')?'For the next replay, capture one missing observation or note why it did not apply.':'Repeat this review on the next consecutive example. A complete checklist cannot establish profitability.'
  function answer(i,option) {
    if (done === 4 && !answers[i]) trackEvent('psychology_review_complete')
    setAnswers(prev=>({...prev,[i]:option}))
  }
  return <section id="replay-review" style={{scrollMarginTop:90}} className="my-8 rounded-2xl border border-[#544629] bg-[#121410] p-5 text-gray-200 sm:p-7">
    <h2 className="text-2xl font-semibold text-white">Five trading psychology tips to try in replay</h2>
    <p className="my-3 leading-7">Pick one simulated decision. Answer from your notes. Choose Skip if a question does not apply or you lack evidence. Finish all five to download your free replay journal. Your answers stay on this page and clear when you reload.</p>
    {checks.map(([tip,question,example],i)=><fieldset key={tip} className="my-5 min-w-0">
      <legend className="text-lg font-semibold text-[#E8C547]">{i+1}. {tip}</legend>
      <p className="my-2 leading-7">{example}</p>
      <p className="mb-2 text-white">{question}</p>
      <div className="flex flex-wrap gap-2">{['Yes','No','Skip'].map(option=>
        <button type="button" key={option} aria-pressed={answers[i]===option} onClick={()=>answer(i,option)}
          className={'rounded-lg border border-[#79683e] px-5 py-2.5 '+(answers[i]===option?'bg-[#E8C547] text-black':'text-white')}>{option}</button>)}</div>
    </fieldset>)}
    <div aria-live="polite" className="rounded-xl bg-black/40 p-4 leading-7">
      <strong>{done} of 5 reviewed</strong>
      <p>{habit}</p>
    </div>
    {done===5 && <div className="mt-4 rounded-xl border border-[#544629] p-4">
      <h3 className="font-semibold text-white">Take one rule into your next replay</h3>
      <p className="my-2 text-sm leading-6">Save your five answers and a blank follow-up entry in a text file. Open it before your next session to compare decisions.</p>
      <a download="ict-flow-replay-journal.txt" href={'data:text/plain;charset=utf-8,'+encodeURIComponent(reviewNote(answers,habit))}
        onClick={()=>trackEvent('psychology_journal_download')}
        className="inline-block rounded-lg bg-[#E8C547] px-4 py-3 font-semibold text-black">Download free journal</a>
      <p className="mt-4 text-sm leading-6">Want to compare several sessions? See how the Pro template connects your setup, risk limits and review rule.</p>
      <Link className="mt-2 inline-block text-[#E8C547] underline" href="/pricing?from=psychology#preview"
        onClick={()=>trackEvent('psychology_plan_preview')}>Preview the Pro trade review example →</Link>
    </div>}
    <button type="button" onClick={()=>setAnswers({})} className="my-4 underline">Reset review</button>
    <h3 className="text-xl font-semibold text-white">Was it FOMO or revenge trading?</h3>
    <p className="my-3 leading-7">Ask what you were trying to avoid. “If I wait, I’ll miss the move” points to FOMO. “I need to get back to even” points to revenge trading. Both can lead to the same late click. If both thoughts appeared, record both and test one change at a time. For example, keep the pause fixed and check whether a written expiry time changes your next decision.</p>
    <h3 className="text-xl font-semibold text-white">Which trading psychology habit should I work on first?</h3>
    <p className="my-3">Review your last five practice decisions with the result hidden. Count late entries, skipped pauses and changes to the original rule. If three entries were late and one pause was skipped, test an expiry time first. Keep the pause rule unchanged so you can tell which habit improved.</p>
    <p className="my-3">Repeat with five new examples. If late entries fall from three to one, record the counts and repeat the exercise before drawing a conclusion. This measures consistency, not returns.</p>
    <h3 className="text-xl font-semibold text-white">A winning result can hide a missed rule</h3>
    <p className="my-3 leading-7">At 10:04 a simulated loss starts a planned two-minute pause. At 10:05 a new setup appears. The trader takes it and finishes ahead. The journal still says “pause missed by one minute.” In the next replay, hide the outcome and ask what would have been allowed at 10:05. The answer stays the same even if the second example loses.</p>
    <Link className="text-[#E8C547] underline" href="/lesson/28#study-lab">See how costs change a simulated backtest →</Link>
  </section>
}
