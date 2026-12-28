import { getScholarshipsCatalog } from '@/lib/db';
import ScholarshipsList from '@/app/components/ScholarshipsList';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';

export const metadata = {
    title: 'Scholarships in India: Search & Filter | IndiaScholarships',
    description: 'Search and filter government, corporate CSR, and private scholarships in India by state, category, income limit, and education level.',
    alternates: {
        canonical: 'https://www.indiascholarships.in/scholarships',
    }
};

export default async function ScholarshipsPage() {
    const scholarships = await getScholarshipsCatalog();

    const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.indiascholarships.in/' },
            { '@type': 'ListItem', position: 2, name: 'Scholarships', item: 'https://www.indiascholarships.in/scholarships' },
        ],
    };

    return (
        <div className="min-h-screen bg-white">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
            />
            <Header />

            <main className="py-10 bg-gray-50/50">
                <div className="container mx-auto px-4 max-w-6xl">
                    
                    {/* Catalog Header */}
                    <div className="mb-8">
                        <span className="text-[10px] uppercase font-bold text-google-blue tracking-wider block mb-1">
                            IndiaScholarships Database Explorer
                        </span>
                        <h1 className="text-3xl font-black text-gray-900 leading-none font-serif tracking-tight">
                            Explore Verified Funding
                        </h1>
                        <p className="text-sm text-gray-500 mt-2 max-w-xl">
                            Search and match central government, state, and private CSR schemes based on your eligibility. Updates verified daily by our research editors.
                        </p>
                    </div>

                    {/* Unified Listing Grid Component */}
                    <ScholarshipsList scholarships={scholarships} />
                </div>
            </main>

            <Footer />
        </div>
    );
}
