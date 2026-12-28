import { notFound, redirect, permanentRedirect, unstable_rethrow } from 'next/navigation';
import Link from 'next/link';
import { getScholarshipsByLevel, getAllLevels } from '@/lib/db';
import ScholarshipsList from '@/app/components/ScholarshipsList';
import PartnerJobsBox from '@/app/components/PartnerJobsBox';
import { slugify, CANONICAL_LEVELS } from '@/lib/utils';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';
import { getPillarForLevel } from '@/lib/pillars';

// Generate static params for all education levels (Canonical + Raw)
export async function generateStaticParams() {
    const rawLevels = await getAllLevels();
    const canonicalSlugs = Object.keys(CANONICAL_LEVELS);

    const params = [
        ...canonicalSlugs.map((slug: string) => ({ level: slug })),
        ...rawLevels.map((level: string) => ({ level: slugify(level) }))
    ];

    return params;
}

// Generate metadata
export async function generateMetadata({ params }: { params: Promise<{ level: string }> }) {
    try {
        const { level: levelSlug } = await params;

        // 1. Check if it's a canonical level
        const canonical = CANONICAL_LEVELS[levelSlug];
        if (canonical) {
            return {
                title: `${canonical.label} Scholarships (2026) | IndiaScholarships`,
                description: `Find all ${canonical.label} scholarships in India. Complete list with eligibility criteria, amounts, deadlines, and application process.`,
                alternates: {
                    canonical: `https://www.indiascholarships.in/scholarships-level/${levelSlug}`,
                }
            };
        }

        // 2. Check if it's a raw level
        const rawLevels = await getAllLevels();
        const rawLevel = rawLevels.find((l: string) => slugify(l) === levelSlug);

        if (rawLevel) {
            return {
                title: `${rawLevel} Scholarships - Complete List`,
                description: `Browse scholarships for ${rawLevel} students in India.`,
                alternates: {
                    canonical: `https://www.indiascholarships.in/scholarships-level/${levelSlug}`,
                }
            };
        }

        return { 
            title: 'Scholarships - India',
            alternates: {
                canonical: `https://www.indiascholarships.in/scholarships-level/${levelSlug}`,
            }
        };

    } catch (error) {
        return { title: 'Scholarships - Not Found' };
    }
}

export default async function LevelHubPage({ params }: { params: Promise<{ level: string }> }) {
    try {
        const { level: levelSlug } = await params;

        if (!levelSlug) return notFound();

        // 1. Resolve Display Name and Data
        let displayName = '';
        let description = '';
        let scholarships = [];

        const canonical = CANONICAL_LEVELS[levelSlug];
        if (canonical) {
            displayName = canonical.label;
            description = canonical.description;
            scholarships = await getScholarshipsByLevel(levelSlug);
        } else {
            const rawLevels = await getAllLevels();
            const rawLevel = rawLevels.find((l: string) => slugify(l) === levelSlug);
            if (!rawLevel) return permanentRedirect('/scholarships-by-education');

            displayName = rawLevel;
            description = `Scholarships specifically for ${rawLevel} students across India.`;
            scholarships = await getScholarshipsByLevel(rawLevel);
        }

        if (scholarships.length === 0) {
            return redirect('/scholarships-by-education');
        }

        const levelPillar = getPillarForLevel(levelSlug);

        return (
            <div className="min-h-screen bg-white">
                <Header />

                <main className="max-w-5xl mx-auto px-4 py-8">
                    {/* Breadcrumbs */}
                    <nav className="flex items-center gap-2 text-sm text-gray-500 mb-8">
                        <Link href="/" className="hover:text-google-blue">Home</Link>
                        <span>/</span>
                        <Link href="/scholarships-by-education" className="hover:text-google-blue">Education Levels</Link>
                        <span>/</span>
                        <span className="text-gray-900 font-medium">{displayName}</span>
                    </nav>

                    {/* Page Header */}
                    <div className="mb-10">
                        <h1 className="text-4xl md:text-5xl font-extrabold text-gray-900 mb-4 tracking-tight">
                            {displayName} Scholarships 2026
                        </h1>
                        <p className="text-xl text-gray-600 max-w-3xl leading-relaxed">
                            <a href="#scholarship-list" className="font-bold text-google-blue hover:underline">{scholarships.length} scholarship{scholarships.length !== 1 ? 's' : ''}</a> found for <span className="font-semibold text-gray-900">{displayName}</span>. {description}
                            {levelPillar && (
                                <>
                                    {' '}New to how {displayName} scholarships work?{' '}
                                    <Link href={`/guides/${levelPillar.slug}`} className="font-bold text-google-blue hover:underline">
                                        Read our complete guide
                                    </Link>{' '}
                                    first.
                                </>
                            )}
                        </p>
                    </div>

                    {/* Scholarships List */}
                    <div id="scholarship-list" className="mb-20 scroll-mt-24">
                        <ScholarshipsList scholarships={scholarships} showCategoryFilters={true} />
                    </div>

                    {/* One contextual link out to the jobs tracker for the same qualification */}
                    <PartnerJobsBox level={displayName} campaign="level-hub" className="mb-4" />

                    {/* Application checklist for this level */}
                    <section className="mb-12 bg-blue-50/40 rounded-3xl p-8 border border-blue-100">
                        <h2 className="text-xl font-bold text-gray-900 mb-3">Applying for {displayName} Scholarships: Quick Checklist</h2>
                        <p className="text-sm text-gray-700 leading-relaxed mb-3">
                            Use the filters above to narrow down {displayName.toLowerCase()} schemes by state, social category, and annual family income. Most government schemes disburse funds directly to the student&apos;s Aadhaar-seeded bank account via DBT.
                        </p>
                        <p className="text-sm text-gray-700 leading-relaxed">
                            Keep your latest {displayName.toLowerCase()} admission/bonafide certificate, previous marksheet, category certificate (if applicable), and a valid current-year income certificate ready before applying on the official portal. Always verify dates and eligibility rules on the official notice before submitting.
                        </p>
                    </section>

                    <div className="mt-16 pt-10 border-t border-gray-100">
                        <h2 className="text-2xl font-bold text-gray-900 mb-6">Explore Other Categories</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                            <Link href="/scholarships-by-education" className="flex items-center p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors font-medium text-google-blue">
                                ← Back to All Levels
                            </Link>
                            <Link href="/state-scholarships" className="flex items-center p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors font-medium text-google-blue text-center justify-center">
                                Browse by State →
                            </Link>
                            <Link href="/scholarships-by-category" className="flex items-center p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors font-medium text-google-blue text-center justify-center">
                                Browse by Category →
                            </Link>
                        </div>
                    </div>
                </main>

                <Footer />
            </div>
        );
    } catch (error) {
        unstable_rethrow(error);
        return redirect('/scholarships-by-education');
    }
}
