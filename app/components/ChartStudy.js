import Link from 'next/link'

// Synthetic candles in SVG coordinates [open, high, low, close]. Smaller y = higher price.
const impulse = [[166,139,178,148],[148,135,161,152],[152,124,169,135],[135,125,177,162],[162,51,169,62],[62,31,79,40],[40,32,81,68],[68,57,102,91]]
const sweep = [[134,95,160,104],[104,65,112,75],[75,71,131,112],[112,99,146,129],[129,78,137,89],[89,27,118,106],[106,92,163,151],[151,128,185,172]]
const trend = [[178,121,188,136],[136,84,147,101],[101,94,146,126],[126,98,151,112],[112,66,124,75],[75,31,90,43],[43,38,94,81],[81,42,105,55]]
const studies = {
  'fair-value-gap-trading': [3, impulse, 125, 79, 3, 'Gap', 'Which two wicks define the gap?', 'Use candles 4 and 6. The high of 4 sits below the low of 6. Candle 5 crosses the entire shaded interval. A later visit is possible, never required.'],
  'ict-liquidity': [2, sweep, 65, 65, 1, 'Prior high', 'Did candle 6 close above the high?', 'No. Its wick extends above candle 2, but the body closes below that level. This shows a sweep of the high. The chart alone cannot tell us whose orders traded.'],
  'ict-market-structure': [1, trend, 84, 84, 1, 'Swing high', 'Which candle first closes above the swing high?', 'Candle 5. Compare its closing edge with the wick of candle 2. A rule that requires a close gives a different test from one that accepts a wick.'],
  'ict-order-block': [4, impulse, 162, 135, 3, 'Body', 'Which down candle came just before the expansion?', 'Candle 4. This example marks its body, from open to close. Some definitions use the full wick range. Choose one definition before reviewing other charts.'],
  'ict-displacement': [3, impulse, 125, 125, 3, 'Local high', 'What makes candle 5 stand out?', 'Its body is much larger than the preceding bodies and it closes above the high of candle 4. Write a measurable size rule before labeling more examples.'],
  'ict-premium-discount': [7, trend, 109.5, 109.5, 0, 'Midpoint', 'Where does candle 8 close relative to the range?', 'Above the midpoint, in the premium half. This range runs from the low of candle 1 to the high of candle 6. Change the endpoints and the midpoint changes.'],
  'ict-power-of-three': [6, sweep, 146, 65, 1, 'Range', 'Where does price first leave the marked range after candle 5?', 'Candle 6 moves above the range of candles 2–5, then closes back inside. Candle 7 closes below the range. This is one possible sequence, not a prediction.']
}

export default function ChartStudy({ slug, compact = false, onToggle }) {
  const study = studies[slug]
  if (!study) return null
  const [lesson, bars, bottom, top, start, label, question, answer] = study
  const x = i => 22 + i * 34
  const gold = '#f5d56d'
  return (
    <figure style={{margin:compact ? 0 : '0 0 36px',padding:'clamp(14px,3vw,26px)',border:'1px solid #454133',borderRadius:18,background:'linear-gradient(135deg,#171915,#0d1014)',textAlign:'left'}}>
      <div style={{color:gold,font:'12px DM Mono,monospace',letterSpacing:1.5}}>CHART STUDY · SIMULATED</div>
      <svg viewBox="0 0 406 224" width="100%" style={{display:'block',maxWidth:610,margin:'6px auto'}} role="img" aria-label={label + '. ' + question + ' ' + bars.map(([open, high, low, close], i) => 'Candle ' + (i + 1) + ' opens at ' + (200-open) + ', high ' + (200-high) + ', low ' + (200-low) + ', closes at ' + (200-close)).join('. ') + '. Marked level ' + (200-top) + (top === bottom ? '' : ' to ' + (200-bottom))}>
        {[30,70,110,150,190].map(y => <path key={y} d={`M6 ${y} H280`} stroke="#ffffff18"/>)}
        <rect x={x(start)-10} y={top} width={290-x(start)} height={bottom-top} fill="#e8c54724"/>
        {[...new Set([top,bottom])].map(y => <path key={y} d={`M${x(start)-10} ${y} H287`} stroke={gold} strokeDasharray="4 4"/>)}
        <text x="292" y={(top+bottom)/2+5} fill={gold} fontSize="18">{label}</text>
        {bars.map(([open,high,low,close], i) => (
          <g key={i} transform={`translate(${x(i)} 0)`} fill={close<open?'#60e4c2':'#ff9589'}>
            <rect x="-1" y={high} width="2" height={low-high}/>
            <rect x="-9" y={Math.min(open,close)} width="18" height={Math.abs(close-open)} rx="2"/>
            <text y="216" textAnchor="middle" fontSize="16" fill="#cbd5df">{i+1}</text>
          </g>
        ))}
      </svg>
      <figcaption style={{color:'#edf1f6',lineHeight:1.55,fontSize:16}}>
        <strong>{question}</strong>
        <details onToggle={onToggle} style={{marginTop:6}}>
          <summary style={{cursor:'pointer',color:gold,padding:'10px 0'}}>Check your answer</summary>
          <p style={{margin:'0 0 14px',color:'#cdd5de'}}>{answer}</p>
          <Link href={`/lesson/${lesson}`} style={{color:gold,textDecoration:'underline'}}>Practice in the free module →</Link>
        </details>
      </figcaption>
    </figure>
  )
}
