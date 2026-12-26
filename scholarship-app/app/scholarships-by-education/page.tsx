import Link from 'next/link';
import { getEducationLevelCounts } from '@/lib/db';
import { CANONICAL_LEVELS } from '@/lib/utils';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';
import { GraduationCap, Sparkles, ArrowRight, BookOpen, Laptop, Stethoscope, Briefcase, Trophy, Globe } from 'lucide-react';

export const metadata = {
    title: 'Scholarships by Education Level (2026) | IndiaScholarships',
    description: 'Find scholarships by academic stage: Pre-Matric school, Post-Matric Class 11-12, Diploma, UG, PG, Engineering, Medical, and PhD fellowships.',
    alternates: {
        canonical: 'https://www.indiascholarships.in/scholarships-by-education',
    }
};

const STREAM_SHORTCUTS = [
    { label: 'Engineering / B.Tech', icon: '💻', href: '/scholarships-by-course/engineering' },
    { label: 'Medical / MBBS', icon: '🩺', href: '/scholarships-by-course/medical' },
    { label: 'Commerce & CA', icon: '📊', href: '/scholarships-by-course/commerce' },
    { label: 'Study Abroad (Global)', icon: '🌐', href: '/scholarships/international' },
    { label: 'Sports & Athletics', icon: '🏆', href: '/scholarships-for/sports' },
    { label: 'MBA / Management', icon: '💼', href: '/scholarships-for/mba' },
];

export default async function ScholarshipsByEducationPage() {
    const countsMap = await getEducationLevelCounts();
    const levels = Object.entries(CANONICAL_LEVELS);

    return (
        <div className="min-h-screen bg-white">
            <Header />

            {/* Hero Header */}
            <section className="bg-gradient-to-b from-blue-50/50 via-white to-white py-12 px-4 border-b border-gray-150 text-center">
                <div className="max-w-4xl mx-auto">
                    <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-blue-100/60 text-blue-800 text-xs font-bold mb-4 border border-blue-200/50">
                        <Sparkles className="h-3.5 w-3.5 text-google-blue animate-pulse" />
                        Academic Stage Directory • School to Doctoral Level
                    </div>

                    <h1 className="text-3xl sm:text-4xl md:text-5xl font-black text-gray-900 tracking-tight mb-4 font-serif leading-[1.1]">
                        Scholarships by Education Level <br className="hidden sm:inline" />
                        <span className="text-google-blue">Academic Stage Directory</span>
                    </h1>

                    <p className="text-sm md:text-base text-gray-600 max-w-2xl mx-auto mb-6 leading-relaxed">
                        Discover verified pre-matric, post-matric, polytechnic diploma, undergraduate, and research fellowships matched to your current class or degree.
                    </p>
                </div>
            </section>

            <main className="max-w-6xl mx-auto px-4 py-12">
                
                {/* Course Stream Quick Shortcuts */}
                <div className="mb-14 bg-gray-50/70 p-6 sm:p-8 rounded-3xl border border-gray-200">
                    <h2 className="text-lg font-bold text-gray-900 mb-2 flex items-center gap-2">
                        <GraduationCap className="h-5 w-5 text-google-blue" />
                        Featured Course & Professional Stream Shortcuts
                    </h2>
                    <p className="text-xs text-gray-500 mb-5">Browse specialized funding for professional degrees, technical diplomas, and international study.</p>
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
                        {STREAM_SHORTCUTS.map((st, i) => (
                            <Link
                                key={i}
                                href={st.href}
                                className="p-3.5 bg-white border border-gray-200 hover:border-google-blue hover:shadow-xs rounded-2xl transition-all text-center flex flex-col items-center justify-between"
                            >
                                <span className="text-2xl mb-1">{st.icon}</span>
                                <span className="text-xs font-bold text-gray-800 leading-tight">{st.label}</span>
                            </Link>
                        ))}
                    </div>
                </div>

                {/* Academic Levels Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-16">
                    {levels.map(([slug, info]) => {
                        const count = countsMap[slug] || 0;
                        return (
                            <div
                                key={slug}
                                className="group p-6 bg-white border border-gray-200 rounded-3xl hover:border-google-blue hover:shadow-md transition-all flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex items-center justify-between mb-4">
                                        <span className="text-4xl">{info.icon}</span>
                                        <span className="px-3 py-1 bg-blue-50 text-google-blue text-xs font-black rounded-full border border-blue-100">
                                            {count > 0 ? `${count} Schemes` : 'Verified Schemes'}
                                        </span>
                                    </div>

                                    <h3 className="text-xl font-bold text-gray-900 group-hover:text-google-blue transition-colors mb-2 font-serif">
                                        {info.label}
                                    </h3>

                                    <p className="text-xs text-gray-600 leading-relaxed mb-6">
                                        {info.description}
                                    </p>
                                </div>

                                <Link
                                    href={`/scholarships-level/${slug}`}
                                    className="w-full py-2.5 bg-gray-50 hover:bg-google-blue hover:text-white border border-gray-200 text-gray-800 rounded-xl text-xs font-bold transition-all text-center flex items-center justify-center gap-1.5 shadow-xs"
                                >
                                    <span>Browse {info.label} Grants</span>
                                    <ArrowRight className="h-3.5 w-3.5" />
                                </Link>
                            </div>
                        );
                    })}
                </div>

                {/* Plain-language guidance for choosing by stage */}
                <section className="bg-blue-50/40 rounded-3xl p-8 border border-blue-100 mb-12">
                    <h2 className="text-xl font-bold text-gray-900 mb-3 font-serif">How Education-Level Scholarships Work in India</h2>
                    <p className="text-sm text-gray-700 leading-relaxed mb-3">
                        Indian scholarship schemes are grouped by your current class or degree rather than your final career goal. Pre-Matric schemes cover Classes 1 to 10 (most major central and state grants begin in Class 9). Post-Matric schemes cover Classes 11 and 12, polytechnic diplomas, ITI certificates, undergraduate degrees, postgraduate programmes, and doctoral fellowships.
                    </p>
                    <p className="text-sm text-gray-700 leading-relaxed mb-4">
                        Before applying, confirm that your institution is registered on the official portal (such as the National Scholarship Portal or your state scholarship portal) and keep your latest marksheet, Aadhaar-seeded bank account, and current-year income certificate ready.
                    </p>
                    <div className="flex flex-wrap gap-3 text-xs font-bold">
                        <Link href="/guides/nsp-national-scholarship-portal-guide" className="text-google-blue hover:underline">Read the NSP Guide →</Link>
                        <Link href="/guides/state-scholarships-how-they-work-guide" className="text-google-blue hover:underline">How State Scholarships Work →</Link>
                        <Link href="/tools" className="text-google-blue hover:underline">Free Eligibility Tools →</Link>
                    </div>
                </section>

            </main>

            <Footer />
        </div>
    );
}
