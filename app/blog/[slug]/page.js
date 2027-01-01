import { bprArticle } from '../bprArticle'
import RangeOverlap from '@/app/components/RangeOverlap'
import ReplayPaths from '@/app/components/ReplayPaths';
import { displacementArticle } from '../displacementArticle';
import StudyConnections from '@/app/components/StudyConnections'
import { gapArticle } from '../gapArticle';
import GapReplay from '../GapReplay';
import PsychologyReview from '../PsychologyReview';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/app/components/Navbar';
import Footer from '@/app/components/Footer';
import { getPublishedBlogPosts } from '@/lib/blog-data';
import { getRelatedBlogPosts } from '@/lib/related-blog-posts';
import { serializeJsonLd } from '@/lib/jsonld';
import { CURRICULUM_STATS } from '@/lib/curriculum';
import ReplayExample from '../ReplayExample';
import ArticlePractice from '../ArticlePractice';
import { getArticlePractice } from '@/lib/article-practice';
import AdSlot from '@/app/components/AdSlot';

import ChartStudy from '@/app/components/ChartStudy';
import SessionClock from '../SessionClock';

function articleForSearch(posts, slug) {
  const post = posts.find(item => item?.slug === slug);
  if (!post) return null;
  if (slug === 'ict-balanced-price-range-bpr') return { ...post, ...bprArticle }
  if (slug === 'ict-displacement-move-explained') return { ...post, ...displacementArticle };
  if (slug === 'ict-implied-fair-value-gap-ifvg') return { ...post, ...gapArticle };
  if (slug === 'trading-psychology-complete-guide') {
    const title = '5 Trading Psychology Tips + Free Replay Journal';
    const description = 'Compare FOMO and revenge trading with five practical checks. Review a simulated decision and download a free journal with one habit to test next time.';
    const content = Array.isArray(post.content) ? post.content.map(block => {
      if (block?.type !== 'heading') return block;
      if (block.text?.startsWith('Chapter 5:')) return { ...block, text: 'Chapter 5 — When discipline helps and where it falls short' };
      if (block.text?.startsWith('Chapter 6:')) return { ...block, text: 'Chapter 6 — Building confidence from a record' };
      return block;
    }) : post.content;
    return { ...post, title, description, metaTitle: title, metaDesc: description, content };
  }
  if (slug === 'ict-killzones-guide') {
    return { ...post, title: 'ICT Kill Zone Times and Local Time Converter',
      metaTitle: 'ICT Kill Zone Times | New York, London & Asia Converter',
      metaDesc: 'Convert ICT session times from New York to your time zone for any study date. Check the Asian range, London and New York AM with daylight saving.',
      description: 'The New York morning kill zone in this guide runs from 7 to 11 AM New York time. London runs from 2 to 5 AM, and the Asian reference range runs from 7 PM to midnight. Convert each window below.' };
  }
  if (slug === 'power-of-three-amd-model') {
    return { ...post, title: 'ICT Power of Three (AMD) Explained with a Chart',
      metaTitle: 'ICT Power of Three (AMD) Explained | 8-Candle Example',
      metaDesc: 'See accumulation, manipulation and distribution on an eight-candle chart. Test the ICT Power of Three pattern and learn when the labels break down.',
      description: 'The ICT Power of Three, or AMD, describes a range, a false break and an expansion in the other direction. The names refer to accumulation, manipulation and distribution. They describe a chart interpretation and cannot establish intent.' };
  }
  return post;
}

function renderContent(content) {
  if (typeof content === 'string') {
    return content.split(/\n\n+/).map((para, i) => (
      <p key={i} style={{ fontSize: '15px', color: 'rgba(255,255,255,0.65)', lineHeight: 1.8, fontWeight: 300, marginBottom: '20px' }}>{para.trim()}</p>
    ));
  }
  if (Array.isArray(content)) {
    return content.map((block, i) => {
      if (block.type === 'intro') return (
        <p key={i} style={{ fontSize: '17px', color: 'rgba(255,255,255,0.75)', lineHeight: 1.8, fontWeight: 300, marginBottom: '32px', borderLeft: '3px solid #E8C547', paddingLeft: '20px' }}>{block.text}</p>
      );
      if (block.type === 'heading') return (
        <h2 key={i} style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '28px', color: 'white', letterSpacing: '0.05em', marginTop: '40px', marginBottom: '16px' }}>{block.text}</h2>
      );
      if (block.type === 'paragraph') return (
        <p key={i} style={{ fontSize: '15px', color: 'rgba(255,255,255,0.65)', lineHeight: 1.8, fontWeight: 300, marginBottom: '20px' }}>{block.text}</p>
      );
      if (block.type === 'list') return (
        <ul key={i} style={{ marginBottom: '24px', paddingLeft: '0', listStyle: 'none' }}>
          {block.items.map((item, j) => (
            <li key={j} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', marginBottom: '12px', fontSize: '15px', color: 'rgba(255,255,255,0.65)', lineHeight: 1.7, fontWeight: 300 }}>
              <span aria-hidden="true" style={{ color: '#E8C547', flexShrink: 0, marginTop: '4px' }}>&bull;</span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      );
      if (block.type === 'highlight') return (
        <div key={i} style={{ background: 'rgba(212,168,67,0.06)', border: '1px solid rgba(232,197,71,0.95)', borderRadius: '12px', padding: '20px 24px', marginBottom: '24px' }}>
          <p style={{ fontSize: '15px', color: 'rgba(255,255,255,0.8)', lineHeight: 1.7, fontWeight: 400, margin: 0 }}>{block.text}</p>
        </div>
      );
      return null;
    });
  }
  return null;
}

function ArticleBody({ content }) {
  const blocks = renderContent(content)?.filter(Boolean) || [];
  if (blocks.length < 5) return <div>{blocks}</div>;
  const split = Math.floor(blocks.length / 2);
  return (
    <div>
      {blocks.slice(0, split)}
      <AdSlot />
      {blocks.slice(split)}
    </div>
  );
}

export const revalidate = 300;

function absoluteImageUrl(image) {
  const value = typeof image === 'string' ? image.trim() : '';
  if (!value) return 'https://ictflow.com/og-image.png';

  if (value.startsWith('/') && !value.startsWith('//')) {
    try {
      return new URL(value, 'https://ictflow.com').toString();
    } catch {
      return 'https://ictflow.com/og-image.png';
    }
  }

  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' ? parsed.toString() : 'https://ictflow.com/og-image.png';
  } catch {
    return 'https://ictflow.com/og-image.png';
  }
}

function safeIsoDate(value) {
  if (!value) return undefined;
  const timestamp = Date.parse(String(value));
  return Number.isFinite(timestamp) ? new Date(timestamp).toISOString() : undefined;
}

function isLocalImage(image) {
  return typeof image === 'string' && image.startsWith('/') && !image.startsWith('//');
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const posts = await getPublishedBlogPosts();
  const post = articleForSearch(posts, slug);

  if (!post) {
    return {
      title: 'Article Not Found | ICT Flow',
      robots: { index: false, follow: false },
    };
  }

  const canonical = `https://ictflow.com/blog/${post.slug}`;
  const title = post.metaTitle || `${post.title} | ICT Flow`;
  const description = post.metaDesc || post.description || 'ICT Flow trading education article.';
  const image = absoluteImageUrl(post.image);

  return {
    title: title.replace(/(?:\s*[|–—-]\s*ICT Flow)+$/i, ''),
    description,
    alternates: { canonical },
    openGraph: {
      title,
      description,
      url: canonical,
      siteName: 'ICT Flow',
      type: 'article',
      images: [{ url: image, alt: post.title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [image],
      creator: '@riskfirsttrad',
    },
  };
}

export default async function BlogPost({ params }) {
  const { slug } = await params;

  if (!slug) return <div style={{ minHeight: '100vh', background: '#080808' }} />;

  const posts = await getPublishedBlogPosts();
  const post = articleForSearch(posts, slug);

  if (!post) notFound();

  const canonical = `https://ictflow.com/blog/${post.slug}`;
  const coverImage = post.image || '/images/market-structure.png';
  const practice = getArticlePractice(post.slug);
  const relatedPosts = getRelatedBlogPosts(post, posts);
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.description || '',
    image: [absoluteImageUrl(post.image)],
    mainEntityOfPage: canonical,
    datePublished: safeIsoDate(post.date),
    author: { '@type': 'Organization', name: 'ICT Flow', url: 'https://ictflow.com' },
    publisher: { '@type': 'Organization', name: 'ICT Flow', url: 'https://ictflow.com' },
  };
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'ICT Flow', item: 'https://ictflow.com' },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: 'https://ictflow.com/blog' },
      { '@type': 'ListItem', position: 3, name: post.title, item: canonical },
    ],
  };

  return (
    <div style={{ minHeight: '100vh', background: '#080808', color: 'white', fontFamily: "'DM Sans', sans-serif" }}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(articleSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: serializeJsonLd(breadcrumbSchema) }} />
      <style>{`

      `}</style>

      <Navbar active="/blog" />

      <div style={{ height: '320px', overflow: 'hidden', position: 'relative', background: '#111111' }}>
        {isLocalImage(coverImage) ? (
          <Image
            src={coverImage}
            alt={post.title}
            fill
            sizes="100vw"
            priority
            style={{ objectFit: 'cover', opacity: 0.4 }}
          />
        ) : (
          <img
            src={coverImage}
            alt={post.title}
            width="1600"
            height="640"
            loading="eager"
            fetchPriority="high"
            style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.4 }}
          />
        )}
        <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(to bottom, transparent 30%, #080808)' }} />
      </div>

      <article style={{ maxWidth: '720px', margin: '-80px auto 0', padding: '0 24px 80px', position: 'relative' }}>
        <nav aria-label="Breadcrumb" style={{ marginBottom: '22px' }}>
          <ol style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px', listStyle: 'none', padding: 0, margin: 0, fontSize: '12px', lineHeight: 1.6 }}>
            <li><Link href="/" style={{ color: 'rgba(255,255,255,0.62)', textDecoration: 'none' }}>ICT Flow</Link></li>
            <li aria-hidden="true" style={{ color: 'rgba(255,255,255,0.35)' }}>/</li>
            <li><Link href="/blog" style={{ color: '#E8C547', textDecoration: 'none' }}>Blog</Link></li>
            <li aria-hidden="true" style={{ color: 'rgba(255,255,255,0.35)' }}>/</li>
            <li aria-current="page" style={{ color: 'rgba(255,255,255,0.8)' }}>{post.title}</li>
          </ol>
        </nav>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap' }}>
          <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '10px', color: '#E8C547', background: 'rgba(212,168,67,0.22)', padding: '4px 12px', borderRadius: '4px', letterSpacing: '0.1em' }}>{post.category}</span>
          <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '10px', color: 'rgba(255,255,255,0.65)' }}>{post.readTime}</span>
          {post.date && <span style={{ fontFamily: 'DM Mono, monospace', fontSize: '10px', color: 'rgba(255,255,255,0.65)' }}>{post.date}</span>}
        </div>

        <h1 style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: 'clamp(36px, 6vw, 56px)', color: 'white', lineHeight: 1.1, marginBottom: '32px', letterSpacing: '0.02em' }}>{post.title}</h1>

        {post.description && (
          <p style={{ fontSize: '17px', color: 'rgba(255,255,255,0.75)', lineHeight: 1.8, fontWeight: 300, marginBottom: '32px', borderLeft: '3px solid #E8C547', paddingLeft: '20px' }}>{post.description}</p>
        )}

        {slug === 'ict-implied-fair-value-gap-ifvg' && <GapReplay />}
        {slug === 'trading-psychology-complete-guide' && <PsychologyReview />}
        {slug === 'ict-killzones-guide' && (
          <>
            <SessionClock />
            <h2 className="mt-6 mb-3 text-2xl font-semibold">When does the New York kill zone start in UTC?</h2>
            <p className="mb-4 leading-relaxed text-gray-300">For the 7–11 AM New York window used here, a January replay runs from 12:00 to 16:00 UTC. In July the same local hours run from 11:00 to 15:00 UTC. A 15:30 UTC candle falls inside the January window and outside the July window. Set the converter to the chart date before labeling a candle.</p>
            <p className="mb-4 text-gray-300">Record the date, time zone and session boundary in your notes. <Link className="underline text-[#E8C547]" href="/pricing?from=sessions#preview">See how the Pro plan organizes a replay session</Link>.</p>
            <p className="mb-6 leading-relaxed text-gray-300">For a replay, compare the same time window on two dates. See <Link className="text-[#E8C547] underline" href="/lesson/19">session timing and market hours</Link> and <Link className="text-[#E8C547] underline" href="/lesson/25">how to identify a Judas swing</Link>.</p>
          </>
        )}
        {slug === 'power-of-three-amd-model' && (
          <section className="my-8">
            <h2 className="mb-3 text-2xl font-semibold">Can you identify the three phases?</h2>
            <p className="mb-4 leading-relaxed text-gray-300">Use candles 2 through 5 to fix the range. Read candle 6 before looking at 7 and 8. Mark the first wick outside the range and the first close beyond the opposite side.</p>
            <ChartStudy slug="ict-power-of-three" />
            <h2 className="mt-6 mb-3 text-2xl font-semibold">What would rule out the AMD label?</h2>
            <p className="mb-4 leading-relaxed text-gray-300">Suppose the range is 100–104. A low of 99 followed by a close at 101 records a sweep. If the next high is 105 but the close is 103, the opposite boundary still has no close beyond it. Under the close-based rule above, mark this example incomplete. A close at 105 would change that label. Score both cases before checking what happened next.</p>
            <p className="mb-4 text-gray-300">Use a <Link className="underline text-[#E8C547]" href="/pricing?from=amd#preview">filled Pro plan example</Link> to compare your rule with a written checklist.</p>
            <p className="leading-relaxed text-gray-300">If candles 7 and 8 had stayed inside, the chart would show a failed break without the final expansion. Keep that case in your sample. Compare <Link className="text-[#E8C547] underline" href="/lesson/9">market maker models</Link> or <Link className="text-[#E8C547] underline" href="/lesson/28">build a backtest</Link>.</p>
          </section>
        )}

        <div role="note" aria-label="ICT methodology note" style={{ background: '#101010', border: '1px solid rgba(232,197,71,0.22)', borderRadius: '10px', padding: '16px 18px', marginBottom: '24px' }}>
          <p style={{ fontSize: '13px', color: 'rgba(255,255,255,0.72)', lineHeight: 1.75, margin: 0 }}>
            <strong style={{ color: '#E8C547' }}>Framework note:</strong> ICT terms are interpretations of price action, not proof of institutional motives or a market algorithm’s intent. No setup is guaranteed. Test clearly defined rules, account for costs and slippage, and use risk limits before risking capital.{' '}
            <Link href="/editorial-policy" style={{ color: '#E8C547', textDecoration: 'underline' }}>Read our editorial policy.</Link>
          </p>
        </div>

        {slug === 'ict-balanced-price-range-bpr' && <RangeOverlap />}
        <ArticleBody key={post.slug} content={post.content} />
        <ReplayExample slug={post.slug} />
        <ReplayPaths path={'blog/'+slug}/>
        <StudyConnections path={'blog/'+slug} />
        {practice && <ArticlePractice key={post.slug} practice={practice} />}

        {relatedPosts.length > 0 && (
          <section aria-labelledby="related-reading-heading" style={{ marginTop: '56px', paddingTop: '28px', borderTop: '1px solid rgba(255,255,255,0.14)' }}>
            <h2 id="related-reading-heading" style={{ fontFamily: 'Bebas Neue, sans-serif', fontSize: '30px', color: 'white', letterSpacing: '0.04em', marginBottom: '8px' }}>
              RELATED READING
            </h2>
            <p style={{ color: 'rgba(255,255,255,0.62)', fontSize: '14px', lineHeight: 1.7, marginBottom: '20px' }}>
              Continue with guides selected for overlapping concepts and practical context.
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: '14px' }}>
              {relatedPosts.map((related) => (
                <Link
                  key={related.slug}
                  href={'/blog/' + related.slug}
                  style={{ display: 'block', padding: '18px', borderRadius: '10px', border: '1px solid rgba(232,197,71,0.22)', background: '#101010', textDecoration: 'none', minHeight: '150px' }}
                >
                  <span style={{ display: 'block', color: '#E8C547', fontFamily: 'DM Mono, monospace', fontSize: '10px', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: '10px' }}>
                    {related.category || 'Trading education'}{related.readTime ? ' · ' + related.readTime : ''}
                  </span>
                  <span style={{ display: 'block', color: 'white', fontSize: '16px', lineHeight: 1.45, fontWeight: 600, marginBottom: '8px' }}>
                    {related.title}
                  </span>
                  <span style={{ display: '-webkit-box', WebkitBoxOrient: 'vertical', WebkitLineClamp: 3, overflow: 'hidden', color: 'rgba(255,255,255,0.65)', fontSize: '13px', lineHeight: 1.6 }}>
                    {related.description || 'Explore this related ICT trading concept and its practical limits.'}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        )}

        {!practice && (
          <Link href="/courses" className="mt-10 inline-block text-[#E8C547] underline">
            Browse all {CURRICULUM_STATS.moduleCount} free modules →
          </Link>
        )}

        <div style={{ marginTop: '40px', paddingTop: '24px', borderTop: '1px solid rgba(255,255,255,0.15)' }}>
          <Link href="/blog" style={{ color: '#E8C547', textDecoration: 'none', fontFamily: 'DM Mono, monospace', fontSize: '11px', letterSpacing: '0.1em' }}>
            BACK TO BLOG
          </Link>
        </div>
      </article>

      <Footer />
    </div>
  );
}