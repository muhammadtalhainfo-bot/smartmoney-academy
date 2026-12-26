import { CURRICULUM_STATS } from '@/lib/curriculum';

export const metadata = {
  title: 'Free vs Pro Pricing and Trading Plan Examples',
  description: `Study all ${CURRICULUM_STATS.moduleCount} modules free. Try a sample trading plan, compare monthly and annual Pro prices and see what ad-free study includes.`,
  alternates: { canonical: 'https://ictflow.com/pricing' },
  openGraph: {
    title: 'ICT Flow Pricing — Free Curriculum & Pro Tools',
    description: `The full ${CURRICULUM_STATS.moduleCount}-module curriculum is free; Pro adds optional premium tools and an ad-free experience.`,
    url: 'https://ictflow.com/pricing',
    siteName: 'ICT Flow',
    images: [{ url: 'https://ictflow.com/og-image.png', width: 1200, height: 630, alt: 'ICT Flow Pro Pricing' }],
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ICT Flow Pricing — Free + Pro',
    description: 'All core lessons are free, with optional Pro tools for learners who want them.',
    images: ['https://ictflow.com/og-image.png'],
    creator: '@riskfirsttrad',
  },
};
export default function Layout({ children }) { return children; }
