import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';
import ScholarshipAssistant from '@/app/components/ScholarshipAssistant';

// Prototype page: kept out of search results until the assistant is launched.
export const metadata = {
    title: 'Scholarship Assistant (Beta) - IndiaScholarships',
    description: 'Ask questions about scholarships, eligibility and application portals.',
    robots: { index: false, follow: false },
};

export default function AssistantPage() {
    return (
        <div className="min-h-screen bg-white">
            <Header />
            <main className="max-w-3xl mx-auto px-4 py-8">
                <div className="mb-6">
                    <span className="text-google-blue font-extrabold uppercase tracking-widest text-xs px-3 py-1 bg-blue-50 rounded-full">
                        Beta
                    </span>
                    <h1 className="text-3xl font-extrabold text-gray-900 mt-3 tracking-tight">Scholarship Assistant</h1>
                    <p className="text-gray-600 mt-2">
                        Tell us your state, category, course and family income, and we&apos;ll find scholarships that fit, or ask how to apply on any portal.
                    </p>
                </div>
                <ScholarshipAssistant />
            </main>
            <Footer />
        </div>
    );
}
