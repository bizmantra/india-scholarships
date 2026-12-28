import {
  getRecentlyAddedScholarships,
  getClosingSoonScholarships,
  getTrendingScholarships,
  getScholarshipStats
} from '@/lib/db';
import { getFeaturedPillars } from '@/lib/pillars';
import HomeClient from './HomeClient';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  alternates: {
    canonical: 'https://www.indiascholarships.in',
    languages: {
      'x-default': 'https://www.indiascholarships.in',
      'en': 'https://www.indiascholarships.in',
    }
  }
};


export default async function Home() {
  const [recentlyAdded, closingSoon, trending, stats] = await Promise.all([
    getRecentlyAddedScholarships(6),
    getClosingSoonScholarships(6),
    getTrendingScholarships(6),
    getScholarshipStats()
  ]);
  const featuredPillars = getFeaturedPillars(6);

  const orgWebsiteSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://www.indiascholarships.in/#organization',
        name: 'IndiaScholarships',
        alternateName: 'IndiaScholarships.in',
        url: 'https://www.indiascholarships.in/',
        logo: {
          '@type': 'ImageObject',
          url: 'https://www.indiascholarships.in/icon.png',
        },
        description:
          'Scholarship database and plain-language portal guides for Indian students covering central, state, corporate CSR, private trust, and study-abroad funding.',
      },
      {
        '@type': 'WebSite',
        '@id': 'https://www.indiascholarships.in/#website',
        url: 'https://www.indiascholarships.in/',
        name: 'IndiaScholarships',
        publisher: {
          '@id': 'https://www.indiascholarships.in/#organization',
        },
        inLanguage: 'en-IN',
        potentialAction: {
          '@type': 'SearchAction',
          target: {
            '@type': 'EntryPoint',
            urlTemplate: 'https://www.indiascholarships.in/scholarships?q={search_term_string}',
          },
          'query-input': 'required name=search_term_string',
        },
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(orgWebsiteSchema) }}
      />
      <HomeClient
        recentlyAdded={recentlyAdded}
        closingSoon={closingSoon}
        trending={trending}
        totalStates={stats.stateCount}
        totalScholarships={Number(stats.total)}
        governmentCount={Number(stats.govCount)}
        privateCount={Number(stats.privateCount)}
        featuredPillars={featuredPillars.map((p) => ({ title: p.title, slug: p.slug }))}
      />
    </>
  );
}

