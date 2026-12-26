import { MetadataRoute } from 'next';
import {
    getAllScholarships,
    getAllStates,
    getAllCategories,
    getIncomeRanges,
    getMajorCourses,
    getScholarshipsByState,
    getScholarshipsByLevelAndCountry
} from '@/lib/db';
import { slugify, CANONICAL_LEVELS, MIN_INDEXABLE_HUB_RESULTS } from '@/lib/utils';
import { UNIVERSITIES } from '@/lib/universities';

import { getAllArticles } from '@/lib/articles';
import { getAllNews } from '@/lib/news';
import { getAllPillars } from '@/lib/pillars';
import { studyAbroadSitemap } from '@/lib/study-abroad/sitemap';
import { scholarshipLastModified } from '@/lib/sitemap-dates';

// These sitemaps are prerendered at build time, which froze them at the database as it was at deploy.
// Scholarships published after the deploy were missing until the next one. Regenerate in the background at
// most once an hour (the first request after that serves the old copy and triggers the rebuild at runtime,
// where the live Turso database is read). lib/command-center/revalidate.ts also refreshes the
// scholarships and study-abroad sitemaps the moment an Inbox approval publishes something.
export const revalidate = 3600;

export async function generateSitemaps() {
    return [
        { id: 'core' },
        { id: 'scholarships' },
        { id: 'states' },
        { id: 'taxonomies' },
        { id: 'study-abroad' },
    ];
}

export default async function sitemap({ id }: { id: string }): Promise<MetadataRoute.Sitemap> {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://www.indiascholarships.in';

    const subpageKeys = [
        'eligibility',
        'income-limit',
        'documents-required',
        'last-date',
        'selection-process',
        'apply-online',
        'renewal-process'
    ];

    if (id === 'study-abroad') {
        return studyAbroadSitemap(baseUrl);
    }

    if (id === 'core') {
        const articles = getAllArticles();
        const articleRoutes = articles.map(art => `/guides/${art.slug}`);

        const news = getAllNews();
        const newsRoutes = news.map(n => `/news/${n.slug}`);

        const pillars = getAllPillars();
        const pillarRoutes = pillars.map(p => `/guides/${p.slug}`);

        const staticRoutes = [
            '',
            ...pillarRoutes,
            '/scholarships',
            '/scholarships/deadlines',
            '/scholarships/recently-added',
            '/scholarships/trending',
            '/state-scholarships',
            '/scholarships-by-category',
            '/scholarships-by-education',
            '/scholarships-by-income',
            '/government-scholarships',
            '/private-scholarships',
            '/corporate-scholarships',
            '/eligibility-checker',
            ...articleRoutes,
            '/news',
            ...newsRoutes,
            '/guides',
            '/guides/ssp-karnataka',
            '/guides/ssp-karnataka/status-check',
            '/guides/ssp-karnataka/student-login',
            '/guides/ssp-karnataka/documents-list',
            '/guides/ssp-karnataka/scholarships-list',
            '/guides/e-kalyan-jharkhand',
            '/guides/e-kalyan-jharkhand/status-check',
            '/guides/e-kalyan-jharkhand/student-login',
            '/guides/e-kalyan-jharkhand/documents-list',
            '/guides/e-kalyan-jharkhand/scholarships-list',
            '/guides/digital-gujarat-mysy',
            '/guides/digital-gujarat-mysy/status-check',
            '/guides/digital-gujarat-mysy/student-login',
            '/guides/digital-gujarat-mysy/documents-list',
            '/guides/digital-gujarat-mysy/scholarships-list',
            '/guides/aikyashree-west-bengal',
            '/guides/aikyashree-west-bengal/status-check',
            '/guides/aikyashree-west-bengal/student-login',
            '/guides/aikyashree-west-bengal/documents-list',
            '/guides/aikyashree-west-bengal/scholarships-list',
            '/guides/talliki-vandanam-ap',
            '/guides/talliki-vandanam-ap/status-check',
            '/guides/talliki-vandanam-ap/student-login',
            '/guides/talliki-vandanam-ap/documents-list',
            '/guides/talliki-vandanam-ap/scholarships-list',
            '/guides/mptaas-mmvy-mp',
            '/guides/mptaas-mmvy-mp/status-check',
            '/guides/mptaas-mmvy-mp/student-login',
            '/guides/mptaas-mmvy-mp/documents-list',
            '/guides/mptaas-mmvy-mp/scholarships-list',
            '/guides/e-grantz-kerala',
            '/guides/e-grantz-kerala/status-check',
            '/guides/e-grantz-kerala/student-login',
            '/guides/e-grantz-kerala/documents-list',
            '/guides/e-grantz-kerala/scholarships-list',
            '/guides/oasis-west-bengal',
            '/guides/oasis-west-bengal/status-check',
            '/guides/oasis-west-bengal/student-login',
            '/guides/oasis-west-bengal/documents-list',
            '/guides/oasis-west-bengal/scholarships-list',
            '/guides/saral-haryana',
            '/guides/saral-haryana/status-check',
            '/guides/saral-haryana/student-login',
            '/guides/saral-haryana/documents-list',
            '/guides/saral-haryana/scholarships-list',
            '/guides/odisha-state-scholarship-portal',
            '/guides/odisha-state-scholarship-portal/status-check',
            '/guides/odisha-state-scholarship-portal/student-login',
            '/guides/odisha-state-scholarship-portal/documents-list',
            '/guides/odisha-state-scholarship-portal/scholarships-list',
            '/guides/up-scholarship',
            '/guides/up-scholarship/status-check',
            '/guides/up-scholarship/student-login',
            '/guides/up-scholarship/documents-list',
            '/guides/up-scholarship/scholarships-list',
            '/guides/mahadbt-maharashtra',
            '/guides/mahadbt-maharashtra/status-check',
            '/guides/mahadbt-maharashtra/student-login',
            '/guides/mahadbt-maharashtra/documents-list',
            '/guides/mahadbt-maharashtra/scholarships-list',
            '/guides/tracking',
            '/guides/documents',
            '/about',
            '/contact',
            '/scholarships-by-university',
            '/scholarships-by-course',
            '/scholarships/international',
            '/tools',
            '/tools/cgpa-percentage-converter',
            '/tools/compare',
            '/tools/education-loan-emi-calculator',
            '/tools/family-income-calculator',
            '/tools/finder-wizard',
            '/tools/scholarship-amount-calculator',
            '/tools/study-cost-calculator',
        ];

        return staticRoutes.map((route: string) => ({
            url: `${baseUrl}${route}`,
            lastModified: new Date(),
            changeFrequency: 'daily' as const,
            priority: route === '' ? 1 : 0.8,
        }));
    }

    if (id === 'scholarships') {
        const scholarships = await getAllScholarships();
        return scholarships.map((s: any) => ({
            url: `${baseUrl}/scholarships/${s.slug}`,
            // No fake "now": the sitemap is regenerated hourly, and a lastmod that changes on every run is ignored by Google
            lastModified: scholarshipLastModified(s),
            changeFrequency: 'weekly' as const,
            priority: 0.8,
        }));
    }

    if (id === 'states') {
        const states = await getAllStates();
        const stateRoutes: MetadataRoute.Sitemap = [];

        for (const state of states) {
            const stateSlug = slugify(state);
            stateRoutes.push({
                url: `${baseUrl}/scholarships-in/${stateSlug}`,
                lastModified: new Date(),
                changeFrequency: 'weekly' as const,
                priority: 0.7,
            });
        }
        return stateRoutes;
    }

    if (id === 'taxonomies') {
        const routes: MetadataRoute.Sitemap = [];

        // Categories
        const categories = await getAllCategories();
        categories.forEach((cat: any) => {
            routes.push({
                url: `${baseUrl}/scholarships-for/${slugify(cat)}`,
                lastModified: new Date(),
                changeFrequency: 'weekly' as const,
                priority: 0.6,
            });
        });

        // Education levels
        Object.keys(CANONICAL_LEVELS).forEach((level: string) => {
            routes.push({
                url: `${baseUrl}/scholarships-level/${level}`,
                lastModified: new Date(),
                changeFrequency: 'weekly' as const,
                priority: 0.6,
            });
        });

        // Level x Country combinations
        const targetLevels = ['phd', 'mba', 'masters', 'undergraduate'];
        const targetCountries = ['usa', 'uk', 'canada', 'australia', 'germany', 'europe', 'japan', 'singapore'];
        for (const lvl of targetLevels) {
            for (const cnt of targetCountries) {
                // Thin hubs are noindex and empty ones 404, so only list hubs worth indexing.
                const found = await getScholarshipsByLevelAndCountry(lvl, cnt);
                if (found.length < MIN_INDEXABLE_HUB_RESULTS) continue;
                routes.push({
                    url: `${baseUrl}/scholarships-for/${lvl}/in/${cnt}`,
                    lastModified: new Date(),
                    changeFrequency: 'weekly' as const,
                    priority: 0.6,
                });
            }
        }

        // Income ranges
        const incomeRanges = await getIncomeRanges();
        incomeRanges.forEach((range: any) => {
            routes.push({
                url: `${baseUrl}/scholarships-income/${range.slug}`,
                lastModified: new Date(),
                changeFrequency: 'monthly' as const,
                priority: 0.5,
            });
        });

        // Major courses
        const courses = getMajorCourses();
        courses.forEach((course: any) => {
            routes.push({
                url: `${baseUrl}/scholarships-by-course/${course.slug}`,
                lastModified: new Date(),
                changeFrequency: 'monthly' as const,
                priority: 0.5,
            });
        });

        // Universities
        UNIVERSITIES.forEach((uni: any) => {
            routes.push({
                url: `${baseUrl}/scholarships-by-university/${uni.slug}`,
                lastModified: new Date(),
                changeFrequency: 'weekly' as const,
                priority: 0.6,
            });
        });

        return routes;
    }

    return [];
}
