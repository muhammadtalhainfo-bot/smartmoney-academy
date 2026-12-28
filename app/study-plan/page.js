import Navbar from '@/app/components/Navbar'
import Footer from '@/app/components/Footer'
import StudyWeek from './StudyWeek'

export const metadata = {
  title: 'Free 7-Day ICT Trading Study Plan for Beginners',
  description: 'Practice market structure, liquidity, fair value gaps and session timing with seven short chart exercises. Save your progress and download a free replay worksheet.',
  alternates: { canonical: 'https://ictflow.com/study-plan' },
}

export default function StudyPlan() {
  return <>
    <Navbar active="/study-plan" />
    <main className="mx-auto max-w-3xl px-5 py-12 text-gray-200">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#E8C547]">Free course companion · No account required</p>
      <h1 className="my-5 text-4xl font-bold leading-tight text-white sm:text-5xl">7-day ICT trading study plan for beginners</h1>
      <p className="leading-7">Use a historical chart with the right edge hidden. Spend about 15 minutes on one exercise each day. Write down what you see before revealing the next candle. You can repeat any day without losing progress.</p>
      <StudyWeek />
      <h2 className="mt-10 text-2xl font-bold text-white">How to review your week</h2>
      <p className="my-3 leading-7">Pick two examples where the same rule produced different outcomes. For each, underline the facts that were visible at the decision point. Cross out anything you learned later. Could someone else reproduce your label using only the underlined facts?</p>
      <p className="leading-7">If your notes say “strong move,” replace that phrase with the exact level crossed and whether the candle closed beyond it. Repeat the exercise on a fresh sample. The goal is consistent observation. Seven examples cannot establish profitability.</p>
    </main>
    <Footer />
  </>
}
