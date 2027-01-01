const title = 'BPR Trading Meaning: Balanced Price Range & FVG Calculator'
const description = 'A balanced price range is the overlap of opposing fair value gaps. Calculate the boundaries, width and midpoint, then test a retest with four examples.'

export const bprArticle = {
  title, description, metaTitle:title, metaDesc:description, readTime:'4 min read',
  content: [
    {type:'intro',text:'In ICT trading, BPR means balanced price range. It is the shared part of a bullish fair value gap and a bearish one. A chart can show the overlap. It cannot tell you which orders remain there.'},
    {type:'heading',text:'How to mark a BPR on a chart'},
    {type:'paragraph',text:'Use completed candles on one timeframe. For a bullish gap, the third low is above the first high. For a bearish gap, the third high is below the first low. Record each interval from its lower price to its higher price, regardless of direction.'},
    {type:'paragraph',text:'Suppose the bullish gap runs from 100 to 106 and a later bearish gap runs from 104 to 109. The shared area starts at 104 and ends at 106. Its width is 2 and the midpoint is 105. A price of 108 lies inside the bearish gap alone.'},
    {type:'heading',text:'BPR vs FVG vs inversion'},
    {type:'paragraph',text:'A fair value gap needs one three-candle sequence. A balanced range compares two gaps in opposite directions. An inversion study instead follows one gap after price crosses it and tests it from the other side. You can observe an inversion without finding a second gap.'},
    {type:'heading',text:'What if the gaps touch or one contains the other?'},
    {type:'paragraph',text:'If one interval ends at 106 and the next starts at 106, they share a boundary but no width. If the second interval spans 101 to 103 inside a 100 to 106 gap, the entire smaller interval is shared. Treating the wider zone as the overlap would count extra visits.'},
    {type:'heading',text:'Replay a retest without hindsight'},
    {type:'paragraph',text:'Start the clock when the second gap closes. Suppose price finishes below 104 and the next candle reaches 104.5 before closing at 103. A wick entered the zone, but neither the midpoint nor a close inside occurred. Write those three observations in separate columns.'},
    {type:'paragraph',text:'Choose a fixed observation window before replay, such as the next ten bars. Keep examples with no return. Compare them with single gaps from the same session and timeframe. A high revisit count alone cannot establish profitability.'},
  ],
}
