'use client'

import Link from 'next/link'
import { useState } from 'react'
import { trackEvent } from '@/lib/analytics'

const examples = [
  ['No costs', ['100','5','10','0']],
  ['Include costs', ['100','5','10','0.50']],
  ['Below one unit', ['4','5','10','0.50']],
]
const labels = ['Loss budget', 'Loss per unit', 'Gain per unit', 'Cost per unit']
const money = cents => (cents / 100).toFixed(2)

function calculate(fields) {
  if (!fields.every(v => /^(?:\d{1,7}(?:\.\d{1,2})?|\.\d{1,2})$/.test(v)))
    return {error:'Enter nonnegative amounts below 10 million with up to two decimals.'}
  const [budget,loss,gain,cost] = fields.map(v => Math.round(Number(v)*100))
  if (!budget || !loss || !gain) return {error:'Budget, loss and gain must be greater than zero.'}
  const downside = loss + cost
  const upside = gain - cost
  const units = Math.floor(budget/downside)
  if (!Number.isSafeInteger(units*upside)) return {error:'Use smaller values for this example.'}
  return {units,downside,upside,total:units*downside,unused:budget-units*downside,
    net:units*upside,ratio:upside/downside}
}

export default function ReplayMath({showPreview}) {
  const [fields,setFields] = useState(examples[0][1])
  const r = calculate(fields)
  return <section id="calculator" className="mx-auto max-w-[1000px] scroll-mt-24 px-6 pb-8 text-gray-200">
    <div className="rounded-2xl border border-[#584c2e] bg-[#101010] p-5 sm:p-7">
      <h2 className="text-2xl font-semibold text-white">Position size and risk-to-reward calculator</h2>
      <p className="my-3 leading-relaxed">Compare two hypothetical outcomes in one currency. Use gross loss and gain for one whole unit, then enter the total round-trip cost per unit. Try the same example with and without costs.</p>
      <div className="flex flex-wrap gap-3">{examples.map(([label,values],i)=>
        <button key={label} type="button" className="rounded-lg border border-white/25 px-3 py-2 hover:border-yellow-400"
          onClick={()=>{setFields(values);trackEvent('sizing_example',{example:i})}}>{label}</button>)}</div>
      <div className="my-5 grid grid-cols-2 gap-4 md:grid-cols-4">{labels.map((label,i)=>
        <label key={label} className="text-sm">{label}
          <input inputMode="decimal" className="mt-2 block w-full rounded-lg border border-white/30 bg-black p-3 text-base"
            value={fields[i]} onChange={e=>setFields(fields.map((v,j)=>j===i?e.target.value:v))}/>
        </label>)}</div>
      <div role="status" className="rounded-lg bg-black p-4 leading-relaxed">
        {r.error || <>
          <p className="text-lg text-[#E8C547]">{r.units} whole units · {r.upside > 0 ? 'Risk to reward 1 : '+Number(r.ratio.toPrecision(4)) : 'Costs absorb the entire gain'}</p>
          <p>Loss including costs per unit · {money(r.downside)}. Net gain per unit · {money(r.upside)}.</p>
          {r.units ? <p>Modeled loss · {money(r.total)}. Unused budget · {money(r.unused)}. Net result in the gain scenario · {money(r.net)}.</p>
            : <p>The budget is smaller than the modeled loss on one unit.</p>}
        </>}
      </div>
      <details className="my-4">
        <summary className="cursor-pointer py-2 text-[#E8C547]">How do costs change the position size?</summary>
        <p>Divide the budget by the gross loss plus costs per unit and round down. A budget of 100 divided by 5 gives 20 units. Add 0.50 per unit and only 18 fit. The modeled loss is 99 and the gain after costs is 18 × 9.50 = 171.</p>
        <p className="mt-2">The ratio divides net gain by loss including costs. This simplified replay excludes slippage, financing, margin and contract conversions. Actual losses can exceed the example budget.</p>
      </details>
      <div className="flex flex-wrap gap-5 underline underline-offset-4">
        <Link href="/lesson/102#replay">Practice combined exposure</Link>
        <Link href="/learn/ict-risk-management">Review risk assumptions</Link>
        {showPreview && <Link className="text-[#E8C547]" href="/pricing?from=tools&via=calculator#preview"
          onClick={()=>trackEvent('plan_preview_click',{source_page:'tools',placement:'calculator'})}>See a worked Pro review plan</Link>}
      </div>
    </div>
    <nav aria-label="More ICT calculators" className="mt-5 flex flex-wrap gap-5 text-[#E8C547] underline">
      <Link href="/learn/ict-liquidity#sweep-check">Liquidity sweep</Link>
      <Link href="/learn/fair-value-gap-trading#exercise">Fair value gap</Link>
      <Link href="/blog/ict-balanced-price-range-bpr#bpr">Balanced price range</Link>
      <Link href="/learn/ict-ote#exercise">OTE retracement</Link>
      <Link href="/learn/ict-killzones#session-clock">Session time converter</Link>
    </nav>
  </section>
}
