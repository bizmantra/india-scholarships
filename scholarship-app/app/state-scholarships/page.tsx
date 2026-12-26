import { getAllStates, getStateScholarshipCounts } from '@/lib/db';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';
import StateScholarshipsClient from './StateScholarshipsClient';

export const metadata = {
    title: 'State Scholarships in India (2026) | IndiaScholarships',
    description: 'Explore state post-matric scholarships, fee reimbursements, and welfare grants across all 36 Indian states and UTs with official portal guides.',
    alternates: {
        canonical: 'https://www.indiascholarships.in/state-scholarships',
    }
};

export default async function StateScholarshipsPage() {
    const states = await getAllStates();
    const countsMap = await getStateScholarshipCounts();

    const breadcrumbSchema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: 'https://www.indiascholarships.in/' },
            { '@type': 'ListItem', position: 2, name: 'State Scholarships', item: 'https://www.indiascholarships.in/state-scholarships' },
        ],
    };

    return (
        <div className="min-h-screen bg-white">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
            />
            <Header />
            <main>
                <StateScholarshipsClient statesList={states} countsMap={countsMap} />
            </main>
            <Footer />
        </div>
    );
}
