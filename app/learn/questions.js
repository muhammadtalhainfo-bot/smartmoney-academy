export const questions = {
  "what-is-ict-trading": [
    "A chart looks clear after the session. How can you test whether you recognized the setup in real time?",
    "Hide future candles and record the rule first",
    "Collect the clearest finished charts",
    "0",
    "Reveal one bar at a time. Keep the rejected examples so you can check how consistently you applied the rule."
  ],
  "ict-market-structure": [
    "Your rule requires a close above 105. The high reaches 106 and the close is 104. Did the break qualify?",
    "Yes, the high crossed 105",
    "No, the close fell short",
    "1",
    "The wick records an excursion. Changing the rule to accept wicks would create a different sample."
  ],
  "ict-liquidity": [
    "Two highs sit at 80. Price trades to 81 and closes at 79. What can the chart establish?",
    "The level was crossed and reclaimed",
    "The exact number of stops triggered",
    "0",
    "Candles show traded prices. Counting stop orders would require additional order data."
  ],
  "fair-value-gap-trading": [
    "The first candle tops at 42 and the third bottoms at 45. Which prices bound the bullish three-candle gap?",
    "The middle candle’s open and close",
    "42 and 45",
    "1",
    "Use the outer candles’ wick extremes. A later trade at 44 enters the interval but leaves part untouched."
  ],
  "ict-order-block": [
    "You mark the last down candle before a rally. Your definition also requires a break of the prior swing. Price stalls below it. What goes in the journal?",
    "Confirmed block",
    "Candidate only",
    "1",
    "Keep the missing break visible in your notes. A strong candle alone does not satisfy both conditions."
  ],
  "ict-silver-bullet": [
    "A pattern starts at 9:58 and finishes at 10:03 New York time. Your 10–11 study requires every step inside the hour. Include it?",
    "Exclude it",
    "Include it because it finished inside",
    "0",
    "The start falls outside the window. A completion-only test needs its own results."
  ],
  "how-to-backtest-ict": [
    "You chose a rule after reviewing all 100 charts. Where can you test it on unseen examples?",
    "The best 20 of those charts",
    "A separate untouched period",
    "1",
    "All 100 examples influenced the rule. Freeze it before opening the next sample."
  ],
  "ict-2022-model": [
    "Your checklist specifies sweep, shift, then retracement. The only shift happened before the sweep. Does this qualify?",
    "No, the order matters",
    "Yes, all three appeared",
    "0",
    "Write down timestamps for each event. A prior shift cannot serve as evidence of a reaction to a later sweep."
  ],
  "ict-vs-smc": [
    "Two educators use different names for the same chart move. What makes their examples comparable?",
    "Matching their labels",
    "Using the same swing and close rules",
    "1",
    "Translate each term into observable conditions, then apply both definitions to the same bars."
  ],
  "ict-trading-plan": [
    "Your plan says skip a session if the range is unclear. You skip it and price rallies. How should you score adherence?",
    "Rule followed",
    "Rule broken",
    "0",
    "Score the decision against the information available at the time. Record the later move separately."
  ],
  "nas100-ict-strategy": [
    "Two NAS100 feeds show different opening highs. What should you check first?",
    "Which high fits the outcome",
    "Feed, session boundaries and time zone",
    "1",
    "Compare the same instrument and interval before treating the discrepancy as a signal."
  ],
  "xauusd-ict-trading": [
    "One gold chart shows 2340.10 and another 2340.100. What is the numerical price difference?",
    "Zero",
    "0.09",
    "0",
    "A trailing zero changes display precision. Check contract specifications separately when interpreting ticks."
  ],
  "ict-risk-management": [
    "A simulated loss is 20 units before fees. Total costs are 3 units. What loss belongs in the net results?",
    "17 units",
    "23 units",
    "1",
    "The signed result is −20 minus 3. Count the round-trip cost once."
  ],
  "ict-killzones": [
    "Your study uses 10 a.m. New York throughout the year. Which clock preserves that local hour?",
    "America/New_York",
    "Fixed UTC−5",
    "0",
    "New York changes its UTC offset seasonally. A fixed offset shifts part of the sample by an hour."
  ],
  "ict-displacement": [
    "Your displacement rule needs a body at least twice the median body of 4 points. A candle spans 12 points with a 6-point body. Does it pass?",
    "Yes, the range exceeds 8",
    "No, the body is below 8",
    "1",
    "The rule measures open to close. Wick length contributes to total range only."
  ],
  "ict-ote": [
    "A move rises from 100 to 120. Where is a 70% retracement from the high?",
    "106",
    "114",
    "0",
    "The leg spans 20. Subtract 14 from 120 to measure the pullback."
  ],
  "ict-smt-divergence": [
    "One market prints a new high while the comparison feed is missing that hour. Can you classify divergence?",
    "Yes, the second high is absent",
    "No, the interval is incomplete",
    "1",
    "An absent observation tells you nothing about whether the second market exceeded its prior high."
  ],
  "ict-power-of-three": [
    "A range forms and price briefly dips below it. Can you already document an upside expansion?",
    "No, that phase remains unobserved",
    "Yes, the dip confirms it",
    "0",
    "Label the range and excursion separately. Leave expansion blank until the chart shows it."
  ],
  "ict-breaker-block": [
    "A zone fails and price never returns. Your breaker study measures reactions on retest. How should you label it?",
    "Successful retest",
    "No retest",
    "1",
    "Keep failures without a return in a separate count so they do not inflate reaction rates."
  ],
  "ict-mitigation-block": [
    "Your study uses only the first return to a zone. Price touches it Monday and again Tuesday. Which visit counts?",
    "Monday",
    "Tuesday if the reaction is clearer",
    "0",
    "Fix the touch boundary in advance. Choosing the stronger response after both visits biases the comparison."
  ],
  "ict-premium-discount": [
    "A range runs from 40 to 60. Where does 48 sit relative to equilibrium?",
    "Above the midpoint",
    "Below the midpoint",
    "1",
    "The midpoint is 50. If you move either endpoint, recalculate it before classifying the same price."
  ]
}
