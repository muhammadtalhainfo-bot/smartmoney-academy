const examples = new Map(Object.entries({
  "liquidity-sweeps-stop-hunts": [
    "Two candles, two interpretations",
    "An earlier high is 104. The next candle reaches 105 and closes at 103. A second candle closes at 106. A wick-based rule records a break on the first candle. A closing-price rule records it on the second.",
    "Cover the second candle and label only what you know at the first close. Record the return below 104 separately from the later break. Neither observation identifies whose stops traded."
  ],
  "fair-value-gap-ict-explained": [
    "How much of the gap was revisited?",
    "The first candle has a high of 40 and the third a low of 44. A later candle falls to 43 before rebounding. It entered the four-point interval by one point, or 25%. The midpoint at 42 was untouched.",
    "Keep separate columns for first touch, midpoint and full traversal. Counting all three as a fill would hide the difference between a shallow revisit and a move through the entire interval."
  ],
  "ict-order-blocks-explained": [
    "Compare two ways to draw the same zone",
    "A down candle opens at 81, closes at 79 and has a high of 83 and a low of 78. A later pullback stops at 82. It reaches the full candle range but misses the body by one point.",
    "Draw both versions before the pullback. Score the next ten examples using both definitions side by side. A disagreement means the boundary choice changed the result, even though the underlying prices were identical."
  ],
  "ict-killzones-explained": [
    "Which bar belongs to the window?",
    "Suppose a study uses candle opening times from 09:00 inclusive to 10:00 exclusive. On a 15-minute chart the eligible bars start at 09:00, 09:15, 09:30 and 09:45. The candle opening at 10:00 belongs to the next window.",
    "Write the chart time zone alongside the interval. If two platforms disagree, compare the timestamps for a single candle before relabeling the full sample."
  ],
  "smart-money-concepts-vs-ict": [
    "Translate labels into observable rules",
    "Both readers mark a prior high of 58. One calls a move to 59 a structure break. The other requires a close above 58. A candle that reaches 59 but closes at 57 produces opposite labels from the same data.",
    "Create a two-column glossary for your own notes. Put the term on the left and a yes-or-no test on the right. Compare wick and close rules before comparing labels across frameworks."
  ],
  "how-to-trade-nas100-ict": [
    "Separate index points from execution",
    "A simulated index chart moves from 18,510 to 18,534. That is 24 points. If the recorded entry is 18,512 and the recorded exit is 18,533, the distance between fills is only 21 points.",
    "Use two journal fields for chart distance and fill distance. The three-point gap here is a measurement difference. Neither figure establishes a cash result without the contract terms, size and costs."
  ],
  "ict-silver-bullet-strategy": [
    "Test the clock and the pattern separately",
    "A replay rule requires a three-candle formation to finish before 11:00. One example starts at 10:50 but finishes at 11:05. A second ends at 10:55. Only the second qualifies under this definition.",
    "Keep the first example in a separate row marked outside window. Switching from completion time to start time after seeing the result changes the experiment."
  ],
  "liquidity-in-trading-ict": [
    "Count tests of a level without double counting",
    "A chart shows two highs near 200, followed by three consecutive candles that touch 200. If one test ends only after a full candle moves away, those three candles form one visit. A candle-by-candle count would give three.",
    "Choose a reset condition before replay. Count visits again with a stricter condition and see whether the apparent cluster survives. Touches alone do not reveal the number of orders at a price."
  ],
  "how-to-pass-ftmo-ict": [
    "Reconstruct a simulated drawdown",
    "A fictional evaluation starts at 10,000 units. Its balance stays at 10,000 while an open position takes equity down to 9,650. A balance-only log shows no decline. An equity log records a 350-unit dip, or 3.5% of the start.",
    "This example uses invented rules. For a named evaluation, check its current official definitions, reset time and treatment of open positions before comparing any journal numbers with its limits."
  ],
  "ict-2026-mentorship-concepts": [
    "Build a dated concept log",
    "Imagine two notes about the same chart. The first says a level must be broken. The second specifies a five-minute close above the prior high. Only the second gives another reader enough information to repeat the test.",
    "Save the observation date, chart interval, exact definition and a counterexample. Keep your own interpretation separate from any statement attributed to a mentor. A year in a lesson title does not verify the source of a rule."
  ],
  "ict-premium-discount-explained": [
    "Why the midpoint can move",
    "A price of 108 sits above the midpoint of a 90–110 range. Extend the upper boundary to 130 while holding the lower boundary at 90 and the midpoint moves from 100 to 110. The same 108 now falls below it.",
    "Mark the range endpoints and the time you selected them. Preserve the original classification when a later candle extends the range, then record the updated classification separately."
  ]
}));

export default function ReplayExample({ slug }) {
  const example = examples.get(slug);
  if (!example) return null;
  const [title, scenario, exercise] = example;
  return (
    <section className="my-10 border-l-2 border-[#E8C547] bg-[#151510] px-5 py-6">
      <p className="font-mono text-xs uppercase tracking-widest text-[#E8C547]">Worked example · Simulated</p>
      <h2 className="mt-3 text-2xl font-semibold text-white">{title}</h2>
      <p className="mt-4 leading-relaxed text-gray-200">{scenario}</p>
      <p className="mt-4 leading-relaxed text-gray-300">{exercise}</p>
    </section>
  );
}
