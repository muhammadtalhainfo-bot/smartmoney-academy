const title = 'ICT Displacement Explained: Candle Body vs Range'
const description = 'Compare two candles with identical ranges, calculate body size against a 20-bar median and test whether a fair value gap formed in replay.'

export const displacementArticle = {
  title, description, metaTitle: title, metaDesc: description, readTime: '4 min read',
  content: [
  {
    "type": "intro",
    "text": "A long wick can make a candle look dramatic even when its open and close are almost identical. In ICT chart study, displacement describes a strong directional move. Here is a way to distinguish a large body from a wide range using only completed candles."
  },
  {
    "type": "heading",
    "text": "How to measure displacement on a chart"
  },
  {
    "type": "paragraph",
    "text": "Choose one instrument, session and timeframe. For each of the previous 20 completed candles, take the absolute difference between open and close. Sort those 20 body sizes and average the tenth and eleventh values to get the median. Leave the candle under review out of that calculation."
  },
  {
    "type": "paragraph",
    "text": "For this exercise, label a candle as displacement when its body is at least twice the median and it closes beyond the previous five candles’ range in the direction of the move. For a bullish candle, compare the close with the highest of the five highs. For a bearish candle, use the lowest low. If the median is zero or the history is incomplete, skip the comparison and record why."
  },
  {
    "type": "paragraph",
    "text": "The multiplier and lookback are examples for replay. Different definitions can produce different labels on the very same chart."
  },
  {
    "type": "heading",
    "text": "Two candles with the same high and low"
  },
  {
    "type": "paragraph",
    "text": "Suppose the median body is 4 points and the previous five bars top out at 108. Candle A opens at 100, reaches 112, trades as low as 99 and closes at 110. Its body measures 10 points, or 2.5 times the median. The close exceeds 108, so both conditions pass."
  },
  {
    "type": "paragraph",
    "text": "Now keep the high, low and open unchanged but move the close to 106. Candle B spans the same 13 points. Its body measures only 6 points, or 1.5 times the median, and it closes inside the prior range. A filter based on high minus low alone would miss that difference."
  },
  {
    "type": "heading",
    "text": "Does displacement always leave a fair value gap?"
  },
  {
    "type": "paragraph",
    "text": "The two tests use different information. You can measure the middle candle at its close. A bullish three-candle gap requires the third candle’s low to finish above the first candle’s high. Wait for the third bar to close before recording the gap."
  },
  {
    "type": "paragraph",
    "text": "If the first high is 108 and the third low is 109, the gap is one point wide. Change that low to 107 and the candles overlap. The middle candle still passes the same displacement test in both examples."
  },
  {
    "type": "heading",
    "text": "What can you infer about the participants?"
  },
  {
    "type": "paragraph",
    "text": "A candle summarizes prices over an interval. Its shape cannot identify who traded, how many orders were cancelled or why prices moved. Describe the measured move separately from any hypothesis about the participants."
  },
  {
    "type": "heading",
    "text": "A replay worksheet for your next session"
  },
  {
    "type": "paragraph",
    "text": "Record the timestamp, median body, current body, prior five-bar boundary and closing price. Mark the displacement result before revealing the next bar. Add a separate column for the gap once the third bar closes."
  },
  {
    "type": "paragraph",
    "text": "Keep four groups: both conditions present, displacement only, gap only and neither. Include quiet intervals as well as obvious moves. Compare counts across sessions using the same rules and record how often a qualifying candle closes back inside the prior range on the following bar."
  },
  {
    "type": "paragraph",
    "text": "A small sample can reveal inconsistent labeling. It cannot establish profitability. If you revise the threshold, test the new version on a separate period and keep the original results."
  }
]
}
