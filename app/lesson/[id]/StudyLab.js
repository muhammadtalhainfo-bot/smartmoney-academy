'use client';

import { useState } from 'react';
import Link from 'next/link';

function Expectancy() {
  const [wins, setWins] = useState(4);
  const [gain, setGain] = useState(2);
  const [cost, setCost] = useState(0.1);
  const gross = (wins * gain - (10 - wins)) / 10;
  const format = value => (Math.abs(value) < 0.0001 ? 0 : value).toFixed(2) + 'R';
  return (
    <>
      <h2 className="mt-2 text-2xl font-semibold">Backtest expectancy calculator</h2>
      <p className="my-3 text-sm leading-relaxed text-gray-300">Model ten simulated trades with no ties. Each loss is 1R, one unit of initial risk. Adjust the costs to find where the average reaches zero.</p>
      {[
        ['Wins out of 10', wins, setWins, 0, 10, 1],
        ['Average gain per win', gain, setGain, 0.25, 5, 0.25],
        ['Round-trip cost per trade', cost, setCost, 0, 0.5, 0.01],
      ].map(([label, value, change, min, max, step]) => (
        <label key={label} className="block py-2 text-sm">
          <span className="flex justify-between gap-2">{label}<strong>{step === 1 ? value : format(value)}</strong></span>
          <input type="range" className="w-full accent-[#e8c547]" aria-label={label} min={min} max={max} step={step} value={value} onChange={event => change(Number(event.target.value))} />
        </label>
      ))}
      <div aria-live="polite" className="my-3 rounded-lg bg-black p-4">
        <div className="text-sm text-gray-300">Gross average · {format(gross)} per trade</div>
        <div className="mt-1 text-xl font-semibold text-[#e8c547]">Net average · {format(gross - cost)} per trade</div>
        <div className="mt-2 text-sm">({wins} × {format(gain)} − {10 - wins} × 1R) ÷ 10 − {format(cost)}</div>
      </div>
      <p className="mb-4 text-sm text-gray-300">The order of wins and losses affects drawdown. This average cannot show that risk.</p>
      <a className="underline" href="https://www.cfainstitute.org/insights/professional-learning/refresher-readings/2026/backtesting-and-simulation">Further reading · CFA Institute on backtesting</a>
    </>
  );
}

function RangeTest({ model }) {
  const [variant, setVariant] = useState(0);
  const cases = model ? [
    ['Buy model', '97 low, 99 close', '101', '103', 'Price crossed the low and reclaimed the range. The close above 102 completes this simplified buy-model sequence.'],
    ['Sell model', '103 high, 101 close', '99', '97', 'Price crossed the high and returned inside. The close below 98 completes the mirror sequence.'],
    ['Neither', '103 high, 101 close', '99', '100', 'The final two closes remain inside. Calling this a completed sell model would add a move that never happened.'],
  ] : [
    ['Break and return', '103 high, 101 close', '99', '97', 'The first candle returned inside the range. The third closed below 98 within the two-candle limit.'],
    ['Boundary tie', '97 low, 99 close', '101', '102', 'The final close equals the high. A strict break requires a close above 102.'],
    ['Break holds', '103 high, 103 close', '104', '105', 'The first close remained above 102. The required return never happened.'],
  ];
  const row = cases[variant];
  return (
    <>
      <h2 className="my-3 text-2xl font-semibold">{model ? 'MMBM vs MMSM in three candles' : 'Judas swing or a breakout that holds?'}</h2>
      <p className="text-sm leading-relaxed text-gray-300">Fix the range at 98–102. Look for a move outside, a close back inside on that candle and a close beyond the opposite boundary within two more candles. This is one study rule.</p>
      <div className="my-4 flex flex-wrap gap-2">
        {cases.map(([name], i) => <button key={name} type="button" aria-pressed={variant === i} onClick={() => setVariant(i)}
          className={'rounded-lg border border-[#796832] px-3 py-3 text-sm ' + (variant === i ? 'bg-[#e8c547] text-black' : 'text-white')}>{name}</button>)}
      </div>
      <div aria-live="polite">
        <dl className="mb-4 grid gap-2 sm:grid-cols-3">{row.slice(1,4).map((value, i) => (
          <div key={i} className="rounded-lg bg-black p-3"><dt className="text-xs text-gray-300">{['First candle','Second close','Third close'][i]}</dt><dd className="mt-1 text-[#e8c547]">{value}</dd></div>
        ))}</dl>
        <p className="mb-4 text-sm leading-relaxed">{row[4]}</p>
      </div>
      <Link className="underline" href="/lesson/28#study-lab">Test how costs affect a simulated backtest →</Link>
    </>
  );
}

export default function StudyLab({ lessonId }) {
  if (![9,25,28].includes(lessonId)) return null;
  return (
    <section id="study-lab" className="mb-8 scroll-mt-24 rounded-2xl border border-[#594b2e] bg-[#13140f] p-5 text-white sm:p-7">
      <p className="font-mono text-xs uppercase tracking-widest text-[#e8c547]">Interactive exercise · Simulated</p>
      {lessonId === 28 ? <Expectancy /> : <RangeTest model={lessonId === 9} />}
    </section>
  );
}
