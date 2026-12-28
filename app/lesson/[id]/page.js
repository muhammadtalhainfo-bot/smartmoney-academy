import { notFound } from 'next/navigation';
import { MODULES, LEARNING_ORDER } from '@/lib/curriculum';
import { ALL_LESSONS } from './lesson-data';
import { LESSONS_EXTRA as LEGACY_LESSONS } from './lessons-data';
import { SEO_PAGES } from '@/app/learn/seo-data';
import LessonClient from './LessonClient';

export function generateStaticParams() {
  return MODULES.map((module) => ({ id: String(module.id) }));
}

// Keep both lesson links in the published module order.
function lessonLink(index) {
  const entry = LEARNING_ORDER[index];
  if (!entry) return null;
  const target = ALL_LESSONS[entry.id] || LEGACY_LESSONS[entry.id];
  return target ? { id: entry.id, title: target.title } : null;
}

export default async function LessonPage({ params }) {
  const { id } = await params;
  if (!/^\d+$/.test(id)) notFound();

  const lessonId = Number.parseInt(id, 10);
  if (!Number.isSafeInteger(lessonId) || String(lessonId) !== id) notFound();

  const lesson = ALL_LESSONS[lessonId] || LEGACY_LESSONS[lessonId];
  if (!lesson) notFound();

  const index = LEARNING_ORDER.findIndex((entry) => entry.id === lessonId);
  const curriculumModule = LEARNING_ORDER[index];
  const linkedLesson = curriculumModule ? {
    ...lesson,
    prevLesson: lessonLink(index - 1),
    nextLesson: lessonLink(index + 1),
  } : lesson;
  const moduleDiagramSrc = curriculumModule?.image || lesson.image || '/images/market-structure.webp';

  return (
    <LessonClient
      guides={SEO_PAGES.filter(guide => guide.lessonId === lessonId).map(({ slug, title }) => ({ slug, title }))}
      lesson={linkedLesson}
      lessonId={lessonId}
      moduleDiagramSrc={moduleDiagramSrc}
      diagramAlt={curriculumModule?.imageAlt}
      diagramNote={curriculumModule?.imageNote}
    />
  );
}
