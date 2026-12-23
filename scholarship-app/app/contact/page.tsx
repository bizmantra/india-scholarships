import Link from 'next/link';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';

export const metadata = {
    title: 'Contact Us - IndiaScholarships',
    description: 'Contact IndiaScholarships to report a wrong date or detail, suggest a scholarship, or ask a question about the website.',
    alternates: {
        canonical: 'https://www.indiascholarships.in/contact',
    }
};

const EMAIL = 'contact@indiascholarships.in';

export default function ContactPage() {
    return (
        <div className="min-h-screen bg-white">
            <Header />

            <main className="max-w-4xl mx-auto px-4 py-8">
                <nav className="flex items-center gap-2 text-sm text-gray-500 mb-8">
                    <Link href="/" className="hover:text-google-blue">Home</Link>
                    <span>/</span>
                    <span className="text-gray-900 font-medium">Contact Us</span>
                </nav>

                <div className="space-y-6 text-gray-600 leading-relaxed">
                    <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight">Contact Us</h1>
                    <p className="text-lg">
                        Email us at <a href={`mailto:${EMAIL}`} className="text-blue-600 hover:underline break-words">{EMAIL}</a>.
                    </p>

                    <h2 className="text-2xl font-bold text-gray-900 pt-4">Report a wrong date or detail</h2>
                    <p>Send the link to our page and, if you have it, the official page or notice with the correct information.</p>

                    <h2 className="text-2xl font-bold text-gray-900 pt-4">Suggest a scholarship</h2>
                    <p>Send its name, who offers it, and the official website.</p>

                    <h2 className="text-2xl font-bold text-gray-900 pt-4">Questions about your application</h2>
                    <p>
                        We are an information website. We do not accept applications, and we cannot check your status or payment.
                        For that, contact the scholarship provider or the helpdesk on its official portal.
                        Please do not email us your Aadhaar number, bank details or passwords.
                    </p>
                </div>
            </main>

            <Footer />
        </div>
    );
}
