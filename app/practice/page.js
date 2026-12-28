import { QUESTIONS } from './questions';
import PracticeClient from './PracticeClient';
import { dayLabel, UTC_DAY_MS, utcDay } from '@/lib/practice-history.mjs';

export const dynamic = 'force-dynamic';

function getDailyQuestions(now) {
  const start = new Date(Date.UTC(now.getUTCFullYear(), 0, 0));
  const dayOfYear = Math.floor((now.getTime() - start.getTime()) / UTC_DAY_MS);
  const setCount = Math.max(1, Math.floor(QUESTIONS.length / 5));
  const setIndex = dayOfYear % setCount;
  return QUESTIONS.slice(setIndex * 5, setIndex * 5 + 5);
}

export default function PracticePage() {
  const now = new Date();
  const day = utcDay(now);
  return <PracticeClient key={day} initialQuestions={getDailyQuestions(now)} dateStr={dayLabel(now)} day={day} />;
}
