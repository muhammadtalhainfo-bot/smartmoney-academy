import { MODULES } from './curriculum';

// Keep editorial matches explicit. New posts use the catalog until paired.
const lessonIds = new Map(Object.entries({
  "how-to-trade-fair-value-gaps": 3,
  "understanding-order-blocks": 4,
  "ict-market-structure-complete-guide": 1,
  "liquidity-in-ict-trading": 2,
  "ict-killzones-guide": 5,
  "power-of-three-amd-model": 6,
  "ict-premium-discount-zones": 7,
  "smt-divergence-ict-explained": 10,
  "how-to-pass-ftmo-ict-strategy": 29,
  "daily-bias-ict-how-to-determine": 15,
  "draw-on-liquidity-ict": 16,
  "ict-breaker-block-explained": 4,
  "ict-turtle-soup-pattern-guide": 24,
  "ict-silver-bullet-strategy-complete": 5,
  "ict-optimal-trade-entry-ote": 8,
  "ict-pd-array-matrix-explained": 17,
  "ict-macro-times-explained": 5,
  "ict-cisd-change-in-state-of-delivery": 18,
  "ict-unicorn-model-explained": 8,
  "ict-candle-range-theory-crt": 11,
  "ict-smt-divergence-complete-guide": 10,
  "ict-institutional-order-flow-entry-drill": 18,
  "ict-intraday-profiles-london": 19,
  "ict-nwog-ndog-opening-gaps": 22,
  "ict-mitigation-block-guide": 4,
  "ict-central-bank-dealers-range": 17,
  "ict-power-of-three-amd-complete": 6,
  "ict-venom-model-2025": 12,
  "ict-suspension-block-2025": 17,
  "ict-reversal-patterns-guide": 1,
  "ict-valid-fair-value-gap": 3,
  "ict-hidden-order-block": 4,
  "ict-rdrb-redelivered-rebalanced-price-range": 17,
  "ict-1st-presented-fvg-opening-range": 3,
  "ict-seek-and-destroy-friday": 9,
  "ict-scalping-strategy": 27,
  "ict-top-down-analysis-complete": 14,
  "ict-qml-quasimodo-pattern": 12,
  "ict-implied-fair-value-gap-ifvg": 3,
  "ict-stl-itl-ltl-market-structure": 1,
  "ict-asian-range-trading-strategy": 19,
  "ict-inducement-after-bos": 2,
  "ict-hrlr-lrlr-liquidity-run": 16,
  "ict-daily-bias-trick": 15,
  "ict-mss-vs-choch-explained": 1,
  "ict-liquidity-sweep-vs-run": 2,
  "ict-weekly-profiles-range-expansion": 9,
  "ict-one-shot-one-kill-model": 8,
  "ict-balanced-price-range-bpr": 26,
  "ict-internal-external-range-liquidity": 16,
  "ict-displacement-move-explained": 3,
  "ict-bos-vs-choch-complete": 1,
  "ict-propulsion-block-guide": 12,
  "ict-liquidity-void-explained": 22,
  "ict-market-order-flow-explained": 18,
  "ict-premium-discount-zone-identification": 7,
  "ict-fibonacci-levels-settings": 7,
  "ict-swing-high-swing-low-explained": 1,
  "ict-reclaimed-order-block": 4,
  "ict-bearish-order-block-complete": 4,
  "ict-bullish-order-block-complete": 4,
  "ict-complete-2022-trading-strategy": 8,
  "ict-liquidity-forex-trading": 2,
  "ict-ipda-interbank-price-delivery": 11,
  "ict-consequent-encroachment-explained": 3,
  "ict-single-candle-order-block-scob": 12,
  "ict-sibi-bisi-explained": 3,
  "ict-market-maker-buy-model-mmbm": 9,
  "ict-market-maker-sell-model-mmsm": 9,
  "ict-tgif-setup-explained": 9,
  "ict-valid-pullback-guide": 1,
  "ict-rejection-block-explained": 4,
  "ict-judas-swing-complete": 25,
  "ict-market-structure-shift-complete": 1,
  "ict-inducement-forex-explained": 2,
  "ict-supply-demand-forex": 13,
  "ict-vs-smc-difference": 13,
  "trading-psychology-complete-guide": 103,
  "common-ict-mistakes": 31,
  "backtest-ict-strategies": 28,
  "what-is-ict-trading": 1,
  "liquidity-sweeps-stop-hunts": 24,
  "fair-value-gap-ict-explained": 3,
  "ict-order-blocks-explained": 4,
  "ict-killzones-explained": 5,
  "smart-money-concepts-vs-ict": 13,
  "how-to-trade-nas100-ict": 201,
  "ict-silver-bullet-strategy": 5,
  "liquidity-in-trading-ict": 2,
  "how-to-pass-ftmo-ict": 29,
  "ict-2026-mentorship-concepts": 12,
  "ict-premium-discount-explained": 7
}));

const exercises = {
  "1": {
    "question": "A swing high is 105. The next candle reaches 107 and closes at 104. Did it close above the swing high?",
    "options": [
      "Yes",
      "No"
    ],
    "correct": 1,
    "why": "The wick reached 107, but the close was one point below 105. A close-based rule would still be waiting."
  },
  "2": {
    "question": "Two highs sit at 50. Price trades at 51 and closes at 49. Where did it finish?",
    "options": [
      "Below both highs",
      "Above both highs"
    ],
    "correct": 0,
    "why": "The close returned below the highs. This describes a sweep pattern without predicting the next move."
  },
  "3": {
    "question": "Candle one has a high of 102. Candle three has a low of 105. How wide is the gap between those wicks?",
    "options": [
      "2 points",
      "3 points"
    ],
    "correct": 1,
    "why": "Subtract the first high from the third low. The interval runs from 102 to 105."
  },
  "4": {
    "question": "A candidate order block spans 70 to 74. A later candle ranges from 73 to 77. Did it revisit the zone?",
    "options": [
      "Yes",
      "No"
    ],
    "correct": 0,
    "why": "The ranges overlap from 73 to 74. A revisit alone tells you nothing about the next candle."
  },
  "5": {
    "question": "Your study window is 10 to 11 a.m. New York time. Does a 9:55 a.m. New York candle open inside it?",
    "options": [
      "Yes",
      "No"
    ],
    "correct": 1,
    "why": "It opens five minutes early. Keep the same time zone and boundary rule across samples."
  },
  "6": {
    "question": "A range forms, price briefly dips below it, then moves through the upper boundary. Which part is the possible false break?",
    "options": [
      "The initial range",
      "The dip below the range"
    ],
    "correct": 1,
    "why": "The dip left the range and failed to hold. The sequence alone cannot establish intent."
  },
  "7": {
    "question": "The range runs from 80 to 120. Where is 95 relative to its midpoint?",
    "options": [
      "Below it",
      "Above it"
    ],
    "correct": 0,
    "why": "The midpoint is 100. In this framework the lower half is called discount."
  },
  "8": {
    "question": "Your replay rule requires a retracement and a confirming close. Only the retracement appears. Is the rule satisfied?",
    "options": [
      "Yes",
      "No"
    ],
    "correct": 1,
    "why": "Both observations were required. Mark this example incomplete before revealing the outcome."
  },
  "9": {
    "question": "An intraday model uses the morning range. Which range can you mark at noon without using future data?",
    "options": [
      "The completed morning range",
      "The full day’s final range"
    ],
    "correct": 0,
    "why": "The final range becomes known later. Using it at noon introduces look-ahead bias."
  },
  "10": {
    "question": "At matching timestamps, one index exceeds yesterday’s high and the second stays below its own. Did both confirm a new high?",
    "options": [
      "Yes",
      "No"
    ],
    "correct": 1,
    "why": "Only the first exceeded its prior high. That difference is observable, but the next move remains unknown."
  },
  "11": {
    "question": "A study uses the last 20 completed daily candles. Should today’s unfinished candle count?",
    "options": [
      "No",
      "Yes"
    ],
    "correct": 0,
    "why": "An unfinished candle can still change. Use the same completed-bar convention for every sample."
  },
  "12": {
    "question": "Two examples use different definitions of a valid pattern. What should you do before comparing their results?",
    "options": [
      "Pool them immediately",
      "Label the definitions separately"
    ],
    "correct": 1,
    "why": "Separate rule versions make it possible to see which definition produced each observation."
  },
  "13": {
    "question": "Two educators use the same label for a zone but draw different boundaries. What makes a comparison reproducible?",
    "options": [
      "Write down the boundary rule",
      "Keep only the label"
    ],
    "correct": 0,
    "why": "A reader needs to know which candles and prices define the edges."
  },
  "14": {
    "question": "At 10 a.m. you want the last confirmed daily close. Which value is available?",
    "options": [
      "Today’s final close",
      "The previous completed day’s close"
    ],
    "correct": 1,
    "why": "Today’s final close is still unknown. A replay must use information available at the time."
  },
  "15": {
    "question": "When should you record a daily bias if you want to test it fairly?",
    "options": [
      "Before revealing the session",
      "After seeing the close"
    ],
    "correct": 0,
    "why": "A timestamped prediction lets you compare your original view with what happened."
  },
  "16": {
    "question": "Your marked level is 125. Price reaches 124.75 and turns. Did it touch the exact level?",
    "options": [
      "Yes",
      "No"
    ],
    "correct": 1,
    "why": "The high fell short by 0.25. Define any tolerance before starting the exercise."
  },
  "17": {
    "question": "A dealing range runs from 30 to 50. Where is equilibrium?",
    "options": [
      "40",
      "45"
    ],
    "correct": 0,
    "why": "The midpoint is the average of the two boundaries, which is 40."
  },
  "18": {
    "question": "A chart shows a long upward candle. Does the candle alone identify who placed the orders?",
    "options": [
      "Yes",
      "No"
    ],
    "correct": 1,
    "why": "The candle summarizes price movement. Identifying participants would require separate evidence."
  },
  "19": {
    "question": "One session starts at 8 a.m. and another at 9 a.m. in the same time zone. How far apart are the starts?",
    "options": [
      "One hour",
      "Two hours"
    ],
    "correct": 0,
    "why": "Subtract the start times after putting both sessions in the same time zone."
  },
  "22": {
    "question": "The previous close is 100 and the new open is 103. How large is the opening gap?",
    "options": [
      "1 point",
      "3 points"
    ],
    "correct": 1,
    "why": "The open is three points above the prior close. This says nothing about whether the gap will fill."
  },
  "24": {
    "question": "Price crosses a previous low of 60 and closes at 61. Which observation is correct?",
    "options": [
      "It closed back above 60",
      "It closed below 60"
    ],
    "correct": 0,
    "why": "The close recovered the level. Whether the recovery persists is a separate question."
  },
  "25": {
    "question": "Price moves above a session high and stays above it into the close. Has it returned inside the range?",
    "options": [
      "Yes",
      "No"
    ],
    "correct": 1,
    "why": "A return inside the range requires price to come back through the boundary."
  },
  "26": {
    "question": "Two zones cover 10 to 15 and 13 to 18. Which interval is shared?",
    "options": [
      "13 to 15",
      "10 to 18"
    ],
    "correct": 0,
    "why": "The overlap begins at the higher lower bound and ends at the lower upper bound."
  },
  "27": {
    "question": "A simulated fill is 101.5 against a reference of 101. What is the absolute difference?",
    "options": [
      "1.5 points",
      "0.5 points"
    ],
    "correct": 1,
    "why": "Subtract the reference price from the fill and take the absolute value."
  },
  "28": {
    "question": "You changed a rule after reviewing 50 examples. Where should you evaluate the revised rule next?",
    "options": [
      "On unseen examples",
      "Only on the best prior examples"
    ],
    "correct": 0,
    "why": "A separate sample helps reveal whether the rule was fitted to the original observations."
  },
  "29": {
    "question": "A simulated account falls from 100 to 90. What is the drawdown from that peak?",
    "options": [
      "9%",
      "10%"
    ],
    "correct": 1,
    "why": "The decline is 10 divided by the original peak of 100."
  },
  "31": {
    "question": "A replay broke your written rule but ended profitably. How should you score rule adherence?",
    "options": [
      "Rule broken",
      "Rule followed"
    ],
    "correct": 0,
    "why": "Score the decision against the original rule and record the outcome separately."
  },
  "103": {
    "question": "You remember your last two wins most clearly. Which review is less vulnerable to selective recall?",
    "options": [
      "Review just the wins",
      "Review every entry in a fixed date range"
    ],
    "correct": 1,
    "why": "Choosing the date range first includes the less memorable outcomes too."
  },
  "201": {
    "question": "An index moves from 19,000 to 19,025. What does the chart alone tell you?",
    "options": [
      "It moved 25 index points",
      "Every trader earned $25"
    ],
    "correct": 0,
    "why": "The difference is 25 points. Cash outcomes depend on the instrument, size and direction."
  }
};

export function getArticlePractice(slug) {
  const id = lessonIds.get(slug);
  const lesson = MODULES.find(entry => entry.id === id);
  if (!lesson || !exercises[id]) return null;
  return { id, title: lesson.title, ...exercises[id] };
}
