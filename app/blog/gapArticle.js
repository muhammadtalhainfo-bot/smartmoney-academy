const title = 'Fair Value Gap Explained: FVG vs IFVG with Chart Examples'
const description = 'A fair value gap (FVG) is the space between the wicks of the first and third candles in a three-candle move. Compare a partial fill, a full fill and an inversion.'

export const gapArticle = {
  title, description, metaTitle: title, metaDesc: description, readTime: '4 min read',
  content: [
    { type: 'heading', text: 'How to identify bullish and bearish gaps' },
    { type: 'paragraph', text: 'Wait for the third candle to finish. A bullish gap exists when its low is above the first high. A bearish gap exists when its high is below the first low. If the outer wicks meet exactly, the width is zero. A large middle candle alone cannot establish either pattern.' },
    { type: 'paragraph', text: 'The word gap can be misleading. The middle candle may have traded at every price in the zone. The pattern compares two outer candles on a chosen timeframe. It cannot establish which orders were filled or who placed them.' },
    { type: 'heading', text: 'What is the difference between a fill and an IFVG?' },
    { type: 'paragraph', text: 'A fill describes how far price traveled back into the zone. In this guide, inversion requires a candle to finish beyond the opposite edge. A close exactly on the edge counts as a full fill only. Some chart tools use a wick instead. Check that setting before comparing your labels with an indicator.' },
    { type: 'heading', text: 'Worked hypothetical example' },
    { type: 'paragraph', text: 'Reverse the chart above. Suppose candle 1 has a low of 104 and candle 3 has a high of 100. The bearish gap spans four points. Its midpoint, sometimes called consequent encroachment, is (104 + 100) ÷ 2 = 102. A later high of 105 with a close of 103 crosses the whole zone without meeting the inversion rule. Move only the close to 105 and the classification changes.' },
    { type: 'heading', text: 'What counts as a retest?' },
    { type: 'paragraph', text: 'Return to the bullish example. After the close at 99, start counting from the next candle. A move from 99 up to 101 revisits the zone from below. If that candle finishes at 98, it returned below the band. If it finishes at 101, it stayed inside. Both touched the zone. Only the first closed back below it.' },
    { type: 'heading', text: 'Failure case and what to test' },
    { type: 'paragraph', text: 'Imagine that price closes below 100 and stays below it for the next ten candles. The inversion occurred, but a ten-candle study would record no retest. Leaving such cases out changes the question you are answering.' },
    { type: 'paragraph', text: 'For example, suppose 8 of 20 simulated inversions retest within ten candles and 3 of those close back below the band on the retest candle. The retest rate is 8/20, or 40%. The return below the band occurs in 3/8 retests, or 37.5%, and in 3/20 total inversions, or 15%. These invented counts illustrate denominators. They provide no estimate of future performance.' },
    { type: 'heading', text: 'Test checklist' },
    { type: 'list', items: [
      'Fix the timeframe and mark both outer wick prices before revealing later candles.',
      'Record the first touch, full fill and qualifying close separately.',
      'Choose an observation window and include gaps that never receive a retest.',
      'Keep incomplete chart histories separate from completed windows with no retest.',
    ]},
  ],
}
