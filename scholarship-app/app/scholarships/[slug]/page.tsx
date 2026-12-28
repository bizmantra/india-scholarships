import { notFound } from 'next/navigation';
import Link from 'next/link';
import { Metadata } from 'next';
import { getAllScholarships, getScholarshipBySlug, getRelatedScholarships, getSiblingVariants, getCleanSteps, getClient } from '@/lib/db';

export const revalidate = 86400; // Align server revalidation to 24 hours

import { getArticlesForScholarship } from '@/lib/articles';
import { getNewsForScholarship } from '@/lib/news';
import { getPillarForScholarship } from '@/lib/pillars';
import { getPortalGuideForScholarship } from '@/lib/portalsData';
import { SCHOLARSHIP_SEARCH_ALIASES } from '@/lib/constants';
import { getApplyIntro } from '@/lib/apply-intro';
import { latestDate, scholarshipLastModified } from '@/lib/sitemap-dates';
import { getCanonicalSlugForLevel, getCanonicalSlugForIncome, getCanonicalSlugForCategory, slugify, getScholarshipTypeRoute, sanitizeApplyUrl, formatDeadlineDate, deadlineDisplay } from '@/lib/utils';
import {
    Calendar,
    Users,
    IndianRupee,
    Globe,
    CheckCircle2,
    ChevronRight,
    Info,
    ShieldCheck,
    Clock,
    Award,
    RefreshCcw,
    BookOpen,
    Bell
} from 'lucide-react';
import Header from '@/app/components/Header';
import Footer from '@/app/components/Footer';
import ShareButtons from '@/app/components/ShareButtons';
import ScholarshipCard from '@/app/components/ScholarshipCard';
import PartnerJobsBox from '@/app/components/PartnerJobsBox';
import { WikiInfobox } from '@/app/components/WikiInfobox';
import StudyAbroadPlan from '@/app/components/StudyAbroadPlan';
import { getMatchedStudyAbroadForScholarship } from '@/lib/study-abroad/data';


const SUBPAGE_NAV = [
    { key: 'eligibility', label: 'Eligibility', icon: CheckCircle2 },
    { key: 'income-limit', label: 'Income Limit', icon: IndianRupee },
    { key: 'apply-online', label: 'How to Apply', icon: Globe },
    { key: 'documents-required', label: 'Documents', icon: ShieldCheck },
    { key: 'selection-process', label: 'Selection', icon: Award },
    { key: 'renewal-process', label: 'Renewal', icon: RefreshCcw },
    { key: 'last-date', label: 'Last Date', icon: Calendar },
];

// Generate static params for all scholarships
export async function generateStaticParams() {
    const scholarships = await getAllScholarships();
    return scholarships.map((scholarship: any) => ({
        slug: scholarship.slug,
    }));
}

// Generate metadata for SEO
// Titles rewritten on 2026-10-17 (IS-36): short enough to show in full in Google (about 60 characters), scheme and state first,
// worded like the searches that reach each page. One title per page, true whether or not the deadline has passed,
// with no dates or amounts. {year} becomes the page's verification year. See plans/is-36-title-drafts-2026-10-13.md.
const TITLE_OVERRIDES: Record<string, string> = {
    'mukhyamantri-medhavi-vidyarthi-yojana-mmvy': 'MMVY Portal Login & Scholarship {year}: Apply & Status',
    'mukhyamantri-kanya-utthan-yojana-graduation': 'Kanya Utthan Yojana Graduation {year}: Status Check & Apply',
    'jharkhand-e-kalyan-post-matric-scholarship': 'e-Kalyan Jharkhand {year}: Student Login, Status & Apply',
    'krishi-vidya-nidhi-yojana-odisha': 'Krishi Vidya Nidhi Yojana Odisha {year}: Amount & Apply',
    'boc-scholarship-nirman-shramik-kalyan-yojana-odisha': 'BOC Nirman Shramik Scholarship Odisha {year}: Apply Online',
    'mukhyamantri-vidyarthi-pratibha-yojna': 'Mukhyamantri Vidyarthi Pratibha Yojna Delhi {year}: Apply',
    'bihar-student-credit-card-education-support-scheme': 'Bihar Student Credit Card (BSCC) {year}: Apply & Status',
    'up-post-matric-other-than-intermediate-general-sc-st': 'UP Post Matric (Other Than Inter) General/SC/ST {year}',
    'chief-minister-higher-education-scholarship-rajasthan': 'Rajasthan CM Scholarship {year}: Last Date & Eligibility',
    'up-post-matric-other-than-intermediate-obc': 'UP Post Matric (Other Than Inter) OBC {year}: Login',
    'infosys-foundation-stem-stars-scholarship-program': 'Infosys STEM Stars Scholarship {year}: Eligibility & Apply',
    'up-post-matric-outside-state-general-sc-st': 'UP Scholarship for Students Studying Outside UP {year}',
    'mp-gaon-ki-beti-yojana': 'Gaon Ki Beti Yojana MP {year}: Last Date & Apply Online',
    'pre-matric-scholarship-for-obcsebc-students-odisha': 'Odisha Pre Matric Scholarship {year} for OBC/SEBC',
    'tamil-nadu-post-matric-scholarship-for-scst': 'Tamil Nadu Post Matric Scholarship SC/ST {year}: Apply',
    'rajasthan-post-matric-scholarship-obc': 'Rajasthan Post Matric Scholarship OBC {year}: Last Date',
    'post-matric-scholarship-for-obcsebc-students-odisha': 'Odisha Post Matric Scholarship {year} for OBC/SEBC',
    // Both spellings in the title, so searches for either one match (see SCHOLARSHIP_SEARCH_ALIASES).
    'kanyashree-prakalpa-scheme-west-bengal': 'Kanyashree (Kanyasree) Prakalpa {year}: K1, K2 Apply & Status',
    'vidyasiri-food-and-accommodation-scholarship-for-obc-students-karnataka': 'Vidyasiri (Vidyasri) Scholarship Karnataka {year}: Apply & Status',
    'aikyashree-merit-cum-means-scholarship-for-minorities-west-bengal': 'Aikyashree (Aikyasree) Merit-cum-Means Scholarship {year}: Apply',
    'aikyashree-post-matric-scholarship-for-minorities-west-bengal': 'Aikyashree (Aikyasree) Post Matric Scholarship {year}: Apply',
    'aikyashree-pre-matric-scholarship-for-minorities-west-bengal': 'Aikyashree (Aikyasree) Pre Matric Scholarship {year}: Apply',
    'e-medhabruti-ug-merit-scholarship-odisha': 'e-Medhabruti (Medhavruti) UG Scholarship Odisha {year}: Apply',
    'e-medhabruti-pg-merit-scholarship-odisha': 'e-Medhabruti (Medhavruti) PG Scholarship Odisha {year}: Last Date',
    'e-medhabruti-technical-professional-scholarship-odisha': 'e-Medhabruti (Medhavruti) Technical Scholarship Odisha {year}',
    'sikshashree-scholarship-scheme-west-bengal': 'Sikshashree (Shikshashree) Scholarship West Bengal {year}',
    'pudhumai-penn-scheme-tamil-nadu': 'Pudhumai Penn (Puthumai Pen) Scheme {year}: Apply Online',
    'tamil-pudhalvan-scheme': 'Tamil Pudhalvan (Puthalvan) Scheme {year}: Apply Online',
    'ladli-lakshmi-yojana-mp': 'Ladli Lakshmi (Laxmi) Yojana MP {year}: Apply Online',
    'bhagya-lakshmi-scheme-karnataka': 'Bhagya Lakshmi (Bhagyalakshmi) Scheme Karnataka {year}',
    'haryana-kalpana-chawla-chhatravritti-yojna': 'Kalpana Chawla Chhatravritti (Chhatravriti) Haryana {year}',
    'uchcha-shiksha-protsahan-chhatravriti-yojana': 'Uchcha Shiksha Protsahan Chhatravriti Uttarakhand {year}',
    'jagananna-vidya-deevena-ap': 'Jagananna Vidya Deevena (Devena) {year}: Apply & Status',
    'jagananna-vasathi-deevena-ap': 'Jagananna Vasathi Deevena (Vasati Devena) {year}: Status',
    'mahadbt-post-matric-scholarship-maharashtra': 'MahaDBT (Maha DBT) Post Matric Scholarship {year}: Apply',
    'kerala-kscste-prathibha-scholarship': 'KSCSTE Prathibha (Pratibha) Scholarship Kerala {year}',
};

// Meta descriptions that name the other spellings people search. Others use the page's intro.
const DESCRIPTION_OVERRIDES: Record<string, string> = {
    'mukhyamantri-medhavi-vidyarthi-yojana-mmvy': 'MMVY (Mukhyamantri Medhavi Vidyarthi Yojana) in Madhya Pradesh: how to log in to the official portal, check status, eligibility and apply online.',
    'mukhyamantri-kanya-utthan-yojana-graduation': 'Mukhyamantri Kanya Utthan Yojana (Graduation) Bihar: eligibility, documents, how to apply and check status on the official Medhasoft portal.',
    'jharkhand-e-kalyan-post-matric-scholarship': 'Jharkhand e-Kalyan post-matric scholarship: how to log in, check application status, eligibility for SC/ST/BC students and last date.',
    'krishi-vidya-nidhi-yojana-odisha': 'Krishi Vidya Nidhi Yojana Odisha scholarship for children of CM-KISAN beneficiaries: amount by course, eligibility, documents and how to apply.',
    'boc-scholarship-nirman-shramik-kalyan-yojana-odisha': 'Odisha BOC (Nirman Shramik Kalyan Yojana) scholarship for construction workers\' children: eligibility, documents and how to apply online.',
    'mukhyamantri-vidyarthi-pratibha-yojna': 'Delhi Mukhyamantri Vidyarthi Pratibha Yojna for Class 9-12: eligibility, marks criteria, last date and how to apply on Delhi e-District.',
    'bihar-student-credit-card-education-support-scheme': 'Bihar Student Credit Card (BSCC) education loan up to ₹4 lakh: eligibility, DRCC verification, application status and how to apply online.',
    'pm-yashasvi-scholarship': 'PM YASASVI (also spelled PM Yashasvi) scholarship for OBC, EBC and DNT students: eligibility, amount, last date and how to apply on the National Scholarship Portal.',
    'kanyashree-prakalpa-scheme-west-bengal': 'Kanyashree Prakalpa (also spelled Kanyasree) for girls in West Bengal: K1 and K2 eligibility, amount, how to apply and check status on wbkanyashree.gov.in.',
    'vidyasiri-food-and-accommodation-scholarship-for-obc-students-karnataka': 'Vidyasiri (also spelled Vidyasri) food and accommodation scholarship for backward class students in Karnataka: eligibility, amount, how to apply on SSP.',
    'aikyashree-merit-cum-means-scholarship-for-minorities-west-bengal': 'Aikyashree (also spelled Aikyasree) merit-cum-means scholarship for minority students in West Bengal: eligibility, amount, last date and how to apply online.',
    'aikyashree-post-matric-scholarship-for-minorities-west-bengal': 'Aikyashree (also spelled Aikyasree) post matric scholarship for minority students in West Bengal: eligibility, amount, last date and how to apply online.',
    'aikyashree-pre-matric-scholarship-for-minorities-west-bengal': 'Aikyashree (also spelled Aikyasree) pre matric scholarship for minority students in West Bengal: eligibility, amount, last date and how to apply online.',
    'e-medhabruti-ug-merit-scholarship-odisha': 'e-Medhabruti (also spelled Medhavruti) UG merit scholarship in Odisha: eligibility, amount, last date and how to apply on the State Scholarship Portal.',
    'e-medhabruti-pg-merit-scholarship-odisha': 'e-Medhabruti (also spelled Medhavruti) PG merit scholarship in Odisha: eligibility, amount, last date and how to apply on the State Scholarship Portal.',
    'e-medhabruti-technical-professional-scholarship-odisha': 'e-Medhabruti (also spelled Medhavruti) technical and professional scholarship in Odisha: eligibility, amount, last date, how to apply on SSP.',
    'talliki-vandanam-scheme-ap': 'Talliki Vandanam (also spelled Thalliki Vandanam) scheme in Andhra Pradesh: eligibility, amount, payment status and how to check your name.',
    'sikshashree-scholarship-scheme-west-bengal': 'Sikshashree (also spelled Shikshashree) scholarship for SC and ST students in West Bengal: eligibility, amount, documents and how to apply online.',
    'pudhumai-penn-scheme-tamil-nadu': 'Pudhumai Penn (also spelled Puthumai Pen) scheme for girls from government schools in Tamil Nadu: eligibility, amount and how to apply online.',
    'tamil-pudhalvan-scheme': 'Tamil Pudhalvan (also spelled Tamil Puthalvan) scheme for boys from government schools in Tamil Nadu: eligibility, amount and how to apply online.',
    'ladli-lakshmi-yojana-mp': 'Ladli Lakshmi Yojana (also spelled Ladli Laxmi) for girls in Madhya Pradesh: eligibility, benefits, documents and how to apply online.',
    'bhagya-lakshmi-scheme-karnataka': 'Bhagya Lakshmi (also spelled Bhagyalakshmi or Bhagya Laxmi) scheme for girls in Karnataka: eligibility, benefits, documents and how to apply.',
    'haryana-kalpana-chawla-chhatravritti-yojna': 'Kalpana Chawla Chhatravritti Yojana (also spelled Chhatravriti or Chatravriti) in Haryana: eligibility, amount, last date and how to apply online.',
    'uchcha-shiksha-protsahan-chhatravriti-yojana': 'Uchcha Shiksha Protsahan Chhatravriti Yojana (also spelled Uchch or Chhatravritti) in Uttarakhand: eligibility, amount, last date and how to apply.',
    'jagananna-vidya-deevena-ap': 'Jagananna Vidya Deevena (also spelled Vidya Devena) fee reimbursement in Andhra Pradesh: eligibility, amount, payment status and how to apply.',
    'jagananna-vasathi-deevena-ap': 'Jagananna Vasathi Deevena (also spelled Vasati Devena) hostel and food support in Andhra Pradesh: eligibility, amount, payment status and how to apply.',
    'mahadbt-post-matric-scholarship-maharashtra': 'MahaDBT (also written Maha DBT) post matric scholarship in Maharashtra: eligibility, documents, last date, login and how to apply online.',
    'kerala-kscste-prathibha-scholarship': 'KSCSTE Prathibha (also spelled Pratibha) scholarship for science students in Kerala: eligibility, amount, last date and how to apply online.',
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
    const { slug } = await params;
    const scholarship = await getScholarshipBySlug(slug);

    if (!scholarship) {
        return {
            title: 'Scholarship Not Found',
        };
    }

    const title = scholarship.title;
    const lowerTitle = title.toLowerCase();
    const isGov = scholarship.scholarship_type === 'Government' ||
                  lowerTitle.includes('yojana') ||
                  lowerTitle.includes('scheme') ||
                  lowerTitle.includes('portal') ||
                  lowerTitle.includes('post matric') ||
                  lowerTitle.includes('post-matric') ||
                  lowerTitle.includes('pre matric') ||
                  lowerTitle.includes('pre-matric');

    const year = scholarship.verification_year || new Date().getFullYear();
    const cleanTitle = title.replace(/\s*(?:20\d{2}(?:-\d{2,4})?)\s*$/, '').trim();
    let seoTitle = '';

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deadlineDate = scholarship.deadline && !isNaN(new Date(scholarship.deadline).getTime()) ? new Date(scholarship.deadline) : null;
    const isAlwaysOpen = scholarship.always_open === 1;
    const isDeadlinePassed = isAlwaysOpen ? false : (deadlineDate ? deadlineDate < today : false);
    const isScoutSelected = slug === 'khelo-india-sports-scholarship-scheme';
    const statusLabel = isDeadlinePassed ? 'Closed' : 'Open';

    // Specific brand overrides for June & July high-opportunity keywords
    if (isScoutSelected) {
        seoTitle = `${cleanTitle}: Talent Scouting & Selection`;
    } else if (TITLE_OVERRIDES[slug]) {
        seoTitle = TITLE_OVERRIDES[slug].replace('{year}', String(year));
    } else if (slug === 'pm-yashasvi-scholarship') {
        // "YASASVI" is the official spelling; many students search "Yashasvi", so the title carries both.
        seoTitle = isDeadlinePassed
            ? `PM YASASVI (Yashasvi) Scholarship ${year}: Eligibility & Amount`
            : `PM YASASVI (Yashasvi) Scholarship ${year}: Apply Online & Last Date`;
    } else if (slug === 'sitaram-jindal-foundation-scholarship') {
        seoTitle = isDeadlinePassed
            ? `Sitaram Jindal Foundation Scholarship ${year}: Eligibility & Last Date Details`
            : `Sitaram Jindal Foundation Scholarship ${year}: Apply Online & Last Date`;
    } else if (slug === 'tata-capital-pankh-scholarship') {
        seoTitle = isDeadlinePassed
            ? `Tata Capital Pankh Scholarship ${year}: Details, Eligibility & Selection`
            : `Tata Capital Pankh Scholarship ${year}: Up to ₹1 Lakh | Eligibility & Apply Online`;
    } else if (slug === 'mukhyamantri-medhavi-vidyarthi-yojana-mmvy') {
        seoTitle = isDeadlinePassed
            ? `MMVY Scholarship ${year}: Details, Eligibility & Verification Status`
            : `MMVY Scholarship ${year}: Apply Online, Eligibility, Last Date & Amount`;
    } else if (slug === 'jharkhand-e-kalyan-post-matric-scholarship') {
        seoTitle = isDeadlinePassed
            ? `e-Kalyan Jharkhand Scholarship ${year}: Fee Reimbursement & Eligibility`
            : `e-Kalyan Jharkhand Scholarship ${year}: Fee Reimbursement | Apply & Last Date`;
    } else if (slug === 'swami-vivekananda-merit-cum-means-scholarship-svmcm') {
        seoTitle = isDeadlinePassed
            ? `SVMCM Scholarship ${year}: Details, Eligibility & Application Status`
            : `SVMCM Scholarship ${year}: Apply Online, Eligibility, Last Date & Amount`;
    } else if (slug === 'e-grantz-kerala-scstoecoobc-support') {
        seoTitle = isDeadlinePassed
            ? `e-Grantz Kerala Scholarship ${year}: Details, Eligibility & Status`
            : `e-Grantz Kerala Scholarship ${year}: Apply Online, Last Date & Amount`;
    } else if (slug === 'bitsat-scholarship') {
        seoTitle = `BITSAT Scholarship ${year}: Eligibility & Fee Waiver Details`;
    } else if (slug === 'hdfc-bank-parivartan-ecss-scholarship') {
        seoTitle = isDeadlinePassed
            ? `HDFC Parivartan Scholarship ${year}: Eligibility & Details`
            : `HDFC Parivartan Scholarship ${year}: Up to ₹75,000 | Eligibility & Apply Online`;
    } else if (slug === 'reliance-foundation-undergraduate-scholarship') {
        seoTitle = isDeadlinePassed
            ? `Reliance Foundation Scholarship ${year}: UG Eligibility & Selection`
            : `Reliance Foundation Scholarship ${year}: UG Apply Online, Eligibility & Selection`;
    } else if (slug === 'azim-premji-scholarship') {
        seoTitle = isDeadlinePassed
            ? `Azim Premji Scholarship ${year}: ₹30,000/Year | Eligibility & Details`
            : `Azim Premji Scholarship ${year}: ₹30,000/Year | Eligibility & Apply Online`;
    } else if (slug === 'talliki-vandanam-scheme-ap') {
        seoTitle = isDeadlinePassed
            ? `Talliki (Thalliki) Vandanam ${year}: ₹15,000 | Eligibility & Status`
            : `Talliki (Thalliki) Vandanam ${year}: ₹15,000 | Apply & Check Status`;
    } else if (slug === 'lic-golden-jubilee-scholarship') {
        seoTitle = isDeadlinePassed
            ? `LIC Golden Jubilee Scholarship ${year}: Eligibility & Last Date Details`
            : `LIC Golden Jubilee Scholarship ${year}: Apply Online, Eligibility & Last Date`;
    } else if (lowerTitle.includes('nabanna')) {
        seoTitle = isDeadlinePassed
            ? `Nabanna Scholarship ${year}: Eligibility & Submission Guide`
            : `Nabanna Scholarship ${year}: Application Form, Eligibility & Submission Guide`;
    } else if (slug === 'post-matric-scholarship-for-st-students-odisha') {
        seoTitle = isDeadlinePassed
            ? `Odisha Post Matric ST Scholarship ${year}: Details & Eligibility`
            : `Odisha Post Matric ST Scholarship ${year}: Eligibility, Last Date & Apply`;
    } else if (slug === 'boc-scholarship-nirman-shramik-kalyan-yojana-odisha') {
        seoTitle = `Odisha BOC Scholarship ${year}: Nirman Shramik Kalyan Yojana Details`;
    } else if (slug === 'mukhyamantri-yuva-swavalamban-yojana-mysy') {
        seoTitle = isDeadlinePassed
            ? `MYSY Scholarship Gujarat ${year}: Details, Document List & Status`
            : `MYSY Scholarship Gujarat ${year}: Apply Online, Last Date, Document List & Status`;
    } else if (slug === 'jagananna-vidya-deevena-fees-reimbursement') {
        seoTitle = `Jagananna Vidya Deevena (JVD) ${year}: Fees Reimbursement Status & Details`;
    } else if (slug === 'sbi-platinum-jubilee-asha-scholarship') {
        seoTitle = isDeadlinePassed
            ? `SBI Asha Scholarship ${year}: Eligibility & Details`
            : `SBI Asha Scholarship ${year}: ₹15,000 | Eligibility, Last Date & Apply Online`;
    } else if (slug === 'merit-cum-means-mcm-scholarship-for-minorities-professional-and-technical-courses-karnataka') {
        seoTitle = isDeadlinePassed
            ? `Karnataka Minorities MCM Scholarship ${year}: Professional & Technical Details`
            : `Karnataka Minorities MCM Scholarship ${year}: Professional & Technical Apply Online`;
    } else if (slug === 'post-matric-scholarship-for-minorities-karnataka') {
        seoTitle = isDeadlinePassed
            ? `Karnataka Post Matric Scholarship for Minorities ${year}: Details & Login`
            : `Karnataka Post Matric Scholarship for Minorities ${year}: Login & Apply Online`;
    } else if (slug === 'post-matric-scholarship-for-st-students-karnataka') {
        seoTitle = isDeadlinePassed
            ? `Karnataka Post Matric ST Scholarship ${year}: Registration Portal & Details`
            : `Karnataka Post Matric ST Scholarship ${year}: Registration Portal, Login & Apply`;
    } else if (slug === 'prime-ministers-research-fellowship-pmrf') {
        seoTitle = `PMRF Scholarship ${year}: Prime Minister's Research Fellowship Portal`;
    } else if (slug === 'bihar-post-matric-scholarship-bcebc') {
        seoTitle = isDeadlinePassed
            ? `Bihar Post Matric BC/EBC Scholarship ${year}: PMS Online Portal details`
            : `Bihar Post Matric BC/EBC Scholarship ${year}: PMS Online Portal Login & Last Date`;
    } else if (slug === 'central-sector-scheme-of-scholarship-for-college-and-university-students') {
        seoTitle = isDeadlinePassed
            ? `CSSS Scholarship ${year}: Central Sector Scheme details`
            : `CSSS Scholarship ${year}: Central Sector Scheme for College/University Apply Online`;
    } else if (slug === 'up-post-matric-scholarship-dashmottar') {
        seoTitle = isDeadlinePassed
            ? `UP Scholarship Dashmottar ${year}: Post Matric Details & Status Check`
            : `UP Scholarship Dashmottar ${year}: Post Matric Apply Online, Login & Status Check`;
    } else if (isGov) {
        // Dynamic rule for government scholarships
        seoTitle = isDeadlinePassed
            ? `${cleanTitle} ${year}: Details, Eligibility & Status Check`
            : `${cleanTitle} ${year}: Apply Online, Portal Login & Status Check`;
    } else {
        // Dynamic rule for private/corporate/trust scholarships
        seoTitle = isDeadlinePassed
            ? `${cleanTitle} ${year}: Details, Eligibility & Selection Process`
            : `${cleanTitle} ${year}: Application Form, Eligibility & Selection List`;
    }

    const seoDescription = DESCRIPTION_OVERRIDES[slug] || scholarship.intro_seo?.substring(0, 160) || `${scholarship.title} details including eligibility, benefits, income limit, application process, and official source.`;

    return {
        title: seoTitle,
        description: seoDescription,
        alternates: {
            canonical: `https://www.indiascholarships.in/scholarships/${slug}`,
            languages: {
                'x-default': `https://www.indiascholarships.in/scholarships/${slug}`,
                'en': `https://www.indiascholarships.in/scholarships/${slug}`,
            }
        },
        openGraph: {
            title: `${scholarship.title} – ${isScoutSelected ? 'Talent Scouting & Selection' : isDeadlinePassed ? 'Details & Eligibility' : 'Application Open'} (${year})`,
            description: isScoutSelected ? 'Selection through talent scouting; no direct application.' : isDeadlinePassed ? `Check ${scholarship.title} details, eligibility, benefits, and expected dates for the next cycle.` : `Apply for ${scholarship.title}. Amount: ₹${scholarship.amount_annual > 0 ? scholarship.amount_annual : 'Variable'}/year. ${scholarship.level} students in ${scholarship.state || 'India'}.`,
            url: `https://www.indiascholarships.in/scholarships/${scholarship.slug}`,
            type: 'article',
            siteName: 'IndiaScholarships',
        },
        twitter: {
            card: 'summary_large_image',
            title: `${scholarship.title}`,
            description: isScoutSelected ? 'See official talent scouting and selection guidance.' : `Check eligibility and apply for ${scholarship.title}.`,
        }
    };

}

export default async function ScholarshipDetail({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const scholarship = await getScholarshipBySlug(slug);

    if (!scholarship) {
        notFound();
    }

    // Try each field in turn: a few records have a sentence in apply_url, which must not
    // hide a valid official_source (that left those pages without an Apply button).
    const isScoutSelected = slug === 'khelo-india-sports-scholarship-scheme';
    const cleanApplyUrl = isScoutSelected ? 'https://dashboard.kheloindia.gov.in/public/front/assets/become_kia/How%20to%20become%20a%20Khelo%20India%20Athlete.pdf' : sanitizeApplyUrl(scholarship.apply_url) || sanitizeApplyUrl(scholarship.official_source);
    const cleanOfficialSource = sanitizeApplyUrl(scholarship.official_source) || sanitizeApplyUrl(scholarship.apply_url);

    const relatedScholarships = await getRelatedScholarships(scholarship.id, 5);
    const siblingVariants = await getSiblingVariants(scholarship.id, scholarship.slug, scholarship.title);
    const relevantArticles = getArticlesForScholarship(scholarship.slug);
    const relevantNews = getNewsForScholarship(scholarship.slug);
    const bestFitPillar = getPillarForScholarship(scholarship);
    const portalGuide = getPortalGuideForScholarship(scholarship);
    const searchAliases = SCHOLARSHIP_SEARCH_ALIASES[scholarship.slug] || [];
    const studyAbroadMatches = await getMatchedStudyAbroadForScholarship(scholarship);

    // Dynamic deadline check (relative to India's current date boundary)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const deadlineDate = scholarship.deadline && !isNaN(new Date(scholarship.deadline).getTime()) ? new Date(scholarship.deadline) : null;
    const isAlwaysOpen = scholarship.always_open === 1;
    const isDeadlinePassed = isAlwaysOpen ? false : (deadlineDate ? deadlineDate < today : false);

    // Helper to display helpline
    const displayHelpline = (val: string | null | undefined) => {
        if (!val || val.trim() === '') return 'Refer Official Site';
        const lower = val.trim().toLowerCase();
        if (lower === 'not specified' || lower === 'na' || lower === 'n/a' || lower === 'none') {
            return 'Refer Official Site';
        }
        return val;
    };

    const applyIntro = isScoutSelected ? { heading: 'How Athletes Are Selected', text: 'There is no direct application. Athletes are identified through scouting; NSRS profile registration is not a funding application.' } : getApplyIntro(scholarship.application_mode, scholarship.step_guide);

    // FAQPage schema
    let faqSchema = null;
    let parsedFaqs: any[] = [];
    try {
        const faqs = scholarship.faq_json;
        if (Array.isArray(faqs) && faqs.length > 0) {
            parsedFaqs = faqs;
            const mainEntity = faqs.map((faq: any) => ({
                '@type': 'Question',
                name: faq.question || faq.q || '',
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: faq.answer || faq.a || ''
                }
            })).filter((item: any) => item.name && item.acceptedAnswer.text);

            if (mainEntity.length > 0) {
                faqSchema = {
                    '@context': 'https://schema.org',
                    '@type': 'FAQPage',
                    mainEntity: mainEntity
                };
            }
        }
    } catch (e) {}

    // FinancialAid schema
    const financialAidSchema = {
        '@context': 'https://schema.org',
        '@type': 'FinancialAid',
        name: scholarship.title,
        ...(searchAliases.length > 0 && { alternateName: searchAliases }),
        description: scholarship.intro_seo || scholarship.title,
        amount: {
            '@type': 'MonetaryAmount',
            currency: 'INR',
            value: scholarship.amount_annual || 0
        },
        provider: {
            '@type': 'Organization',
            name: scholarship.provider || 'Scholarship Provider'
        },
        url: `https://www.indiascholarships.in/scholarships/${scholarship.slug}`
    };

    // Income limit in lakh, e.g. "Up to ₹2 Lakh/year (₹2.5 lakh for SC/ST)"
    const incomeNote: string = scholarship.extra_data_json?.income_limit_note || '';
    const formatIncomeLimit = () => {
        if (!scholarship.income_limit) return 'No income bar';
        const lakh = Number((Number(scholarship.income_limit) / 100000).toFixed(2));
        return `Up to ₹${lakh} Lakh/year${incomeNote ? ` (${incomeNote})` : ''}`;
    };

    // One-line eligibility summary built from the scholarship's own fields
    const buildEligibilitySummary = () => {
        const parts: string[] = [];
        if (scholarship.level) parts.push(String(scholarship.level));
        const castes: string[] = Array.isArray(scholarship.caste) ? scholarship.caste : [];
        // A list that includes General / All is open to every category, so it is not worth repeating
        if (castes.length && !castes.some((c: string) => /^(all|general|open to all)/i.test(c))) parts.push(castes.join(', '));
        if (/^(female|girls?|women)( only)?$/i.test(String(scholarship.gender || '').trim())) parts.push('Girls / women only');
        if (scholarship.state && !/all india/i.test(scholarship.state)) parts.push(`${scholarship.state} residents`);
        parts.push(scholarship.income_limit ? `Family income ${formatIncomeLimit().replace(/^Up to/, 'up to')}` : 'No income limit');
        return parts.join(' · ');
    };

    // Format amount
    const formatAmount = (amount: number | null, description: string = '') => {
        if (!amount || amount === 0) {
            return description || 'Check official notification';
        }

        let foreignAmountStr = '';
        const scope = scholarship.scholarship_scope || '';
        const isInternational = scope.toLowerCase() === 'international' || scope.toLowerCase() === 'study-abroad' || (scholarship.country_of_study && scholarship.country_of_study.toLowerCase() !== 'india');

        if (isInternational && description) {
            const match = description.match(/(?:S\$|SGD|USD|\$|£|€|EUR|GBP|CAD|C\$|AUD|A\$)\s*[\d,]+(?:\s*(?:to|-)\s*(?:S\$|SGD|USD|\$|£|€|EUR|GBP|CAD|C\$|AUD|A\$)?\s*[\d,]+)?/i);
            if (match) {
                foreignAmountStr = match[0].trim();
                const lowerDesc = description.toLowerCase();
                if (lowerDesc.includes('/month') || lowerDesc.includes('monthly') || lowerDesc.includes('per month')) {
                    if (!foreignAmountStr.includes('/mo') && !foreignAmountStr.includes('month')) {
                        foreignAmountStr += '/mo';
                    }
                }
            }
        }

        const inrFormatted = amount >= 100000
            ? `₹${(amount / 100000).toFixed(1)} Lakh+`
            : (amount >= 1000 ? `₹${(amount / 1000).toFixed(0)}k+` : `₹${amount}`);

        if (foreignAmountStr) {
            return `${foreignAmountStr} (approx. ${inrFormatted})`;
        }
        return inrFormatted;
    };

    const FormattedText = ({ text, type = 'list' }: { text: string | null, type?: 'list' | 'steps' }) => {
        if (!text) return <p className="text-gray-400 italic">Not specified</p>;

        const renderMarkdown = (txt: string) => {
            const parts = txt.split(/\*\*([\s\S]*?)\*\*/g);
            return parts.map((part, index) => {
                if (index % 2 === 1) {
                    return <strong key={index} className="font-bold text-gray-900">{part}</strong>;
                }
                return part;
            });
        };

        const renderListItem = (rawItem: string, isStepIndex?: number) => {
            let cleaned = rawItem.replace(/^([-•–\*]|\d+\.)\s+/, '').trim();

            const colonIndex = cleaned.indexOf(':');
            if (colonIndex > -1 && colonIndex < 45) {
                let key = cleaned.substring(0, colonIndex).trim();
                let value = cleaned.substring(colonIndex + 1).trim();

                if (key.startsWith('**') && value.startsWith('**')) {
                    key = key.replace(/^\*\*/, '');
                    value = value.replace(/^\*\*/, '');
                } else if (key.startsWith('**') && key.endsWith('**')) {
                    key = key.substring(2, key.length - 2);
                } else {
                    key = key.replace(/\*\*/g, '');
                    value = value.replace(/^\*\*/, '');
                }

                key = key.replace(/\*\*$/, '').replace(/:$/, '').trim();
                value = value.trim();

                if (isStepIndex !== undefined) {
                    key = key.replace(/^\b\d+[\.\)]\s*/, '').replace(/^Step\s+\d+:\s*/i, '').trim();
                    return (
                        <div className="flex gap-4">
                            <span className="flex-shrink-0 w-6 h-6 text-xs font-bold text-gray-400 pt-0.5">
                                {isStepIndex + 1}
                            </span>
                            <div className="flex-1">
                                <span className="font-bold text-gray-900 mr-2">
                                    {key}
                                </span>
                                <p className="mt-1 text-base text-gray-600">{renderMarkdown(value)}</p>
                            </div>
                        </div>
                    );
                }

                return (
                    <div className="flex items-start gap-3">
                        <span className="text-gray-400 shrink-0">—</span>
                        <p className="text-base text-gray-700">
                            <span className="font-bold text-gray-900 mr-1.5">{key}:</span>
                            {renderMarkdown(value)}
                        </p>
                    </div>
                );
            }

            if (isStepIndex !== undefined) {
                cleaned = cleaned.replace(/^\b\d+[\.\)]\s*/, '').replace(/^Step\s+\d+:\s*/i, '').trim();
                return (
                    <div className="flex gap-4">
                        <span className="flex-shrink-0 w-6 h-6 text-xs font-bold text-gray-400 pt-0.5">
                            {isStepIndex + 1}
                        </span>
                        <div className="flex-1">
                            <p className="text-base text-gray-700">{renderMarkdown(cleaned)}</p>
                        </div>
                    </div>
                );
            }

            return (
                <div className="flex items-start gap-3">
                    <span className="text-gray-400 shrink-0">—</span>
                    <p className="text-base text-gray-700">{renderMarkdown(cleaned)}</p>
                </div>
            );
        };

        let items: string[] = [];
        let isSteps = type === 'steps';

        if (isSteps) {
            items = getCleanSteps(text);
        } else {
            const trimmedText = text.trim();
            if (trimmedText.includes('\n')) {
                items = trimmedText.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
            } else {
                items = trimmedText
                    .split(/(?<!\b[A-Z])\.\s+(?=[A-Z])|(?<=\.\s+|^)(?=[A-Z][A-Za-z\s]+:)|(?=\(\w\))|(?=•)|(?=–)|;/)
                    .map(s => s.trim())
                    .filter(s => s.length > 0 && !s.match(/^(Selection based on|Renewal conditions):$/i));
            }
        }

        if (items.length <= 1) {
            const cleanedText = text.replace(/^([-•–\*]|\d+\.)\s+/, '').trim();
            return <p className="text-base text-gray-700 leading-relaxed">{renderMarkdown(cleanedText)}</p>;
        }

        return (
            <ul className="space-y-3 list-none">
                {items.map((item, i) => (
                    <li key={i} className="text-base text-gray-700 leading-relaxed border-b border-gray-100 pb-3 last:border-b-0">
                        {renderListItem(item, isSteps ? i : undefined)}
                    </li>
                ))}
            </ul>
        );
    };

    return (
        <div className="min-h-screen bg-white">
            <Header />

            <div className="bg-gray-50 border-b border-gray-100">
                <nav className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center gap-2 text-xs text-gray-500">
                    <Link href="/" className="hover:text-google-blue transition-colors">Home</Link>
                    <ChevronRight className="h-3.5 w-3.5" />
                    <Link href="/scholarships" className="hover:text-google-blue transition-colors">Scholarships</Link>
                    <ChevronRight className="h-3.5 w-3.5" />
                    <span className="text-gray-900 font-medium truncate">{scholarship.title}</span>
                </nav>
            </div>

            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'Article',
                        headline: scholarship.title,
                        description: scholarship.intro_seo,
                        image: 'https://www.indiascholarships.in/icon.png',
                        // Real dates only; left out when unknown, never "now"
                        datePublished: latestDate([scholarship.created_at])?.toISOString(),
                        dateModified: scholarshipLastModified(scholarship)?.toISOString(),
                        author: { '@type': 'Organization', name: 'IndiaScholarships' },
                        publisher: {
                            '@type': 'Organization',
                            name: 'IndiaScholarships',
                            logo: { '@type': 'ImageObject', url: 'https://www.indiascholarships.in/icon.png' }
                        },
                        mainEntityOfPage: {
                            '@type': 'WebPage',
                            '@id': `https://www.indiascholarships.in/scholarships/${scholarship.slug}`
                        }
                    })
                }}
            />
            {faqSchema && (
                <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />
            )}
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(financialAidSchema) }} />

            {/* Sticky quick-jump nav — LeapScholar rounded pill navigation */}
            <nav className="sticky top-16 z-40 bg-white/95 backdrop-blur-md border-b border-[var(--color-border-gray)] overflow-x-auto scrollbar-none py-2.5">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex gap-2">
                    {SUBPAGE_NAV.map((item) => {
                        const Icon = item.icon;
                        return (
                            <a
                                key={item.key}
                                href={`#${item.key}`}
                                className="shrink-0 flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold text-[var(--color-ink)] bg-[var(--color-surface-gray)] hover:text-[var(--color-brand)] hover:bg-[var(--color-brand-soft)] border border-[var(--color-border-gray)] transition-all whitespace-nowrap shadow-xs"
                            >
                                <Icon className="h-3.5 w-3.5 text-[var(--color-brand)]" />
                                {item.label}
                            </a>
                        );
                    })}
                </div>
            </nav>

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-8 items-start">
                    
                    {/* Left Main Content Column */}
                    <div className="space-y-10 min-w-0">
                        {/* Title Section */}
                        <div>
                            {/* Eyebrow + title */}
                            <div className="mb-3">
                                <span className="inline-flex items-center px-3 py-1 rounded-full bg-[var(--color-brand-soft)] text-[var(--color-brand)] text-xs font-bold border border-[var(--color-border-gray)] uppercase tracking-wider animate-pulse">
                                    {scholarship.provider_type} Scholarship · {scholarship.level || 'All Levels'}
                                </span>
                            </div>
                            <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--color-ink)] font-heading mb-2 tracking-tight leading-tight">
                                {scholarship.title}
                            </h1>
                            {searchAliases.length > 0 && (
                                <p className="text-sm text-[var(--color-ink-soft)] mb-1">Also known as: {searchAliases.join(', ')}</p>
                            )}
                            <p className="text-sm font-medium text-[var(--color-ink-soft)] mb-8">{scholarship.provider}{scholarship.state ? ` · ${scholarship.state}` : ''}</p>

                            {/* Minimalist Gov/Wiki Infobox */}
                            <WikiInfobox 
                                title={scholarship.title}
                                amount={formatAmount(scholarship.amount_annual, scholarship.amount_description)}
                                deadline={isScoutSelected ? 'No direct application' : deadlineDisplay(scholarship, { day: 'numeric', month: 'short' }, 'Check portal')}
                                eligibility={buildEligibilitySummary()}
                                provider={scholarship.provider}
                                applyUrl={cleanApplyUrl || ''}
                            />
                        </div>

                        {/* Real, functional secondary action — share/save */}
                        <div>
                            <ShareButtons title={scholarship.title} url={`https://www.indiascholarships.in/scholarships/${scholarship.slug}`} />
                        </div>

                        {/* Sibling variants */}
                        {siblingVariants && siblingVariants.length > 0 && (
                            <div className="pb-6 border-b border-gray-100">
                                <p className="text-xs font-bold text-gray-500 mb-2">There are multiple versions of this scheme — check if one of these fits you better:</p>
                                <div className="flex flex-wrap gap-2">
                                    {siblingVariants.map((variant: any) => {
                                        const distinguishingState = variant.state && variant.state !== 'All India' && variant.state !== scholarship.state;
                                        const label = distinguishingState
                                            ? variant.state
                                            : (variant.caste && variant.caste.length > 0 ? variant.caste.join('/') : 'Alternate');
                                        return (
                                            <Link
                                                key={variant.slug}
                                                href={`/scholarships/${variant.slug}`}
                                                className="px-3 py-1.5 border border-gray-200 text-gray-700 hover:border-google-blue hover:text-google-blue text-xs font-bold rounded-sm transition-colors"
                                            >
                                                View {label}
                                            </Link>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {!isScoutSelected && isDeadlinePassed && (
                            <div className="p-4 bg-amber-50 border border-amber-200 rounded-md flex gap-3">
                                <Info className="h-5 w-5 text-amber-600 flex-shrink-0 mt-0.5" />
                                <div>
                                    <p className="font-bold text-amber-900 mb-1 text-sm">Status check</p>
                                    <p className="text-amber-800 text-sm leading-relaxed">
                                        The last date we have for this scholarship was {formatDeadlineDate(scholarship.deadline, { day: 'numeric', month: 'long', year: 'numeric' }, 'in a past cycle')}, which has passed. We have not confirmed dates for the next cycle yet. Check the official website for any extension or new notice.
                                    </p>
                                    <a href="#similar-opportunities" className="mt-2 inline-block text-xs font-bold text-google-blue hover:underline">
                                        View active scholarships you can apply for today →
                                    </a>
                                </div>
                            </div>
                        )}

                        {/* Related guide */}
                        {bestFitPillar && (
                            <Link
                                href={`/guides/${bestFitPillar.slug}`}
                                className="flex items-center justify-between gap-4 py-3 border-t border-b border-gray-100 hover:text-google-blue transition-colors group"
                            >
                                <div className="flex items-center gap-3">
                                    <BookOpen className="h-4 w-4 text-google-blue shrink-0" />
                                    <div>
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 block mb-0.5">Understand the bigger picture</span>
                                        <span className="text-sm font-bold text-google-blue">{bestFitPillar.title}</span>
                                    </div>
                                </div>
                                <ChevronRight className="h-4 w-4 text-gray-400 shrink-0 group-hover:translate-x-0.5 transition-transform" />
                            </Link>
                        )}

                        {/* About */}
                        {scholarship.intro_seo && (
                            <section>
                                <h2 className="text-2xl font-bold text-slate-900 mb-4 pb-3 border-b border-gray-100 font-heading">About the Program</h2>
                                <p className="text-base text-gray-700 leading-relaxed whitespace-pre-line">{scholarship.intro_seo}</p>
                            </section>
                        )}

                        {/* Benefits */}
                        <section>
                            <h2 className="text-2xl font-bold text-slate-900 mb-4 pb-3 border-b border-gray-100 font-heading">Benefits & Financial Support</h2>
                            <p className="text-2xl font-black text-gray-900 mb-2 font-heading">{formatAmount(scholarship.amount_annual, scholarship.amount_description)}</p>
                            {scholarship.amount_description && (
                                <p className="text-base text-gray-600 leading-relaxed mb-4">
                                    {scholarship.amount_description
                                        .replace(/['"]?amount_annual_inr['"]?/g, 'annual amount')
                                        .replace(/['"]?amount_min_inr['"]?/g, 'minimum stipend')}
                                </p>
                            )}
                            {scholarship.benefits && <FormattedText text={scholarship.benefits} />}
                            {scholarship.special_conditions && (
                                <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-md flex gap-3">
                                    <Info className="h-4 w-4 text-gray-500 flex-shrink-0 mt-0.5" />
                                    <p className="text-base text-gray-700 leading-relaxed"><strong className="font-bold">Note:</strong> {scholarship.special_conditions}</p>
                                </div>
                            )}
                        </section>

                        {/* Eligibility — Wiki-style compact table */}
                        <section id="eligibility" className="scroll-mt-24">
                            <h2 className="text-xl font-bold text-slate-900 mb-2 pb-2 border-b border-slate-200 font-heading">Eligibility Criteria & Income Limit</h2>
                            <table className="wiki-table">
                                <tbody>
                                    <tr>
                                        <td>Education Level</td>
                                        <td className="text-slate-900">{scholarship.level}</td>
                                    </tr>
                                    <tr>
                                        <td>Course / Stream</td>
                                        <td className="text-slate-900">{scholarship.course_stream?.join(', ') || 'Relevant courses'}</td>
                                    </tr>
                                    {scholarship.min_marks > 0 && (
                                        <tr>
                                            <td>Minimum Marks</td>
                                            <td className="text-slate-900">{scholarship.min_marks}%</td>
                                        </tr>
                                    )}
                                    <tr id="income-limit">
                                        <td>Income Limit</td>
                                        <td className="text-slate-900 font-bold text-google-red bg-red-50/20">{formatIncomeLimit()}</td>
                                    </tr>
                                    <tr>
                                        <td>Category / Caste</td>
                                        <td className="text-slate-900">{scholarship.caste?.join(', ') || 'Open to all'}</td>
                                    </tr>
                                    <tr>
                                        <td>Domicile State</td>
                                        <td className="text-slate-900">{scholarship.state || 'All India'}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </section>

                        {/* Documents — Wiki-style checklist */}
                        <section id="documents-required" className="scroll-mt-24">
                            <h2 className="text-xl font-bold text-slate-900 mb-2 pb-2 border-b border-slate-200 font-heading">Mandatory Documents Checklist</h2>
                            <ul className="space-y-2.5 mt-3">
                                {scholarship.docs_needed.map((doc: string, i: number) => (
                                    <li key={i} className="text-sm font-semibold text-slate-800 flex items-start gap-2.5 bg-slate-50 border border-slate-200 px-3.5 py-2.5 rounded-xl">
                                        <span className="text-emerald-600 font-bold">✓</span>
                                        <span>{doc}</span>
                                    </li>
                                ))}
                            </ul>
                        </section>

                        {/* Selection Process */}
                        <section id="selection-process" className="scroll-mt-24">
                            <h2 className="text-2xl font-bold text-slate-900 mb-4 pb-3 border-b border-gray-100 font-heading">Selection Process</h2>
                            <div className="text-gray-700"><FormattedText text={scholarship.selection} /></div>
                        </section>

                        {/* Renewal Policy */}
                        <section id="renewal-process" className="scroll-mt-24">
                            <h2 className="text-2xl font-bold text-slate-900 mb-4 pb-3 border-b border-gray-100 font-heading">Renewal Policy</h2>
                            <div className="text-gray-700"><FormattedText text={scholarship.renewal} /></div>
                        </section>

                        {/* How to Apply — numbered steps */}
                        <section id="apply-online" className="scroll-mt-24">
                            <h2 className="text-2xl font-bold text-slate-900 mb-4 pb-3 border-b border-gray-100 font-heading">{applyIntro.heading}</h2>
                            <p className="text-base text-gray-600 mb-4">
                                {applyIntro.text}
                            </p>
                            <FormattedText text={scholarship.step_guide} type="steps" />
                        </section>

                        {/* FAQ */}
                        {parsedFaqs.length > 0 && (
                            <section>
                                <h2 className="text-2xl font-bold text-slate-900 mb-4 pb-3 border-b border-gray-100 font-heading">Common Questions (FAQs)</h2>
                                <div>
                                    {parsedFaqs.map((faq: any, i: number) => (
                                        <details key={i} className="border-b border-gray-100 py-3 group">
                                            <summary className="cursor-pointer text-sm font-semibold text-gray-900 list-none flex items-center justify-between font-heading">
                                                {faq.question || faq.q || 'Common Question'}
                                                <ChevronRight className="w-4 h-4 text-gray-400 shrink-0 group-open:rotate-90 transition-transform" />
                                            </summary>
                                            <p className="text-base text-gray-600 leading-relaxed mt-2">{faq.answer || faq.a || 'Refer to the official portal for details.'}</p>
                                        </details>
                                    ))}
                                </div>
                            </section>
                        )}

                        <StudyAbroadPlan
                            scope={scholarship.scholarship_scope}
                            countryOfStudy={scholarship.country_of_study}
                            matchedUniversities={studyAbroadMatches.universities}
                            matchedPrograms={studyAbroadMatches.programs}
                        />

                        {/* Related news */}
                        {relevantNews.length > 0 && (
                            <section id="portal-updates" className="pt-6 border-t border-gray-100">
                                <h2 className="text-2xl font-bold text-slate-900 mb-4 pb-3 border-b border-gray-100 flex items-center gap-2 font-heading">
                                    <Bell className="h-3.5 w-3.5 text-gray-400" /> Scholarship News
                                </h2>
                                <div>
                                    {relevantNews.map((news: any) => (
                                        <Link key={news.slug} href={`/news/${news.slug}`} className="flex items-center justify-between gap-4 py-3 border-b border-gray-100 hover:underline transition-colors">
                                            <span className="text-sm font-semibold text-google-blue">{news.title}</span>
                                            <span className="text-xs text-gray-400 shrink-0">{news.date}</span>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Related guides */}
                        {(relevantArticles.length > 0 || portalGuide) && (
                            <section id="helpful-guides" className="pt-6 border-t border-gray-100">
                                <h2 className="text-2xl font-bold text-slate-900 mb-4 pb-3 border-b border-gray-100 font-heading">Scholarship Guides</h2>
                                <div>
                                    {portalGuide && (
                                        <Link href={`/guides/${portalGuide.id}`} className="flex items-center justify-between gap-4 py-3 border-b border-gray-100 hover:underline transition-colors">
                                            <span className="text-sm font-semibold text-google-blue">{portalGuide.name}: login, status check & documents</span>
                                            <ChevronRight className="h-4 w-4 text-gray-400 shrink-0" />
                                        </Link>
                                    )}
                                    {relevantArticles.map((art: any) => (
                                        <Link key={art.slug} href={`/guides/${art.slug}`} className="flex items-center justify-between gap-4 py-3 border-b border-gray-100 hover:underline transition-colors">
                                            <span className="text-sm font-semibold text-google-blue">{art.title}</span>
                                            <ChevronRight className="h-4 w-4 text-gray-400 shrink-0" />
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Similar opportunities */}
                        {relatedScholarships.length > 0 && (
                            <section id="similar-opportunities" className="pt-6 border-t border-gray-100 scroll-mt-24">
                                <h2 className="text-2xl font-bold text-slate-900 mb-4 pb-3 border-b border-gray-100 font-heading">Similar Opportunities You Can Apply For Today</h2>
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-6">
                                    {relatedScholarships.slice(0, 4).map((rel: any) => (
                                        <ScholarshipCard key={rel.id} scholarship={rel} viewMode="grid" />
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* One contextual link out to the jobs tracker for the same qualification */}
                        <PartnerJobsBox
                            level={scholarship.level}
                            campaign="scholarship-page"
                            className="mt-10 mb-10"
                        />

                        {/* Discover more */}
                        <section>
                            <h2 className="text-2xl font-bold text-slate-900 mb-4 pb-3 border-b border-gray-100 font-heading">Discover More</h2>
                            <div>
                                <Link href={`/scholarships-level/${getCanonicalSlugForLevel(scholarship.level)}`} className="flex items-center justify-between py-3 border-b border-gray-100 font-semibold text-google-blue hover:underline text-sm transition-colors">
                                    For {Array.isArray(scholarship.level) ? scholarship.level[0] : (String(scholarship.level || '').split(',')[0] || 'Students')}
                                    <ChevronRight className="h-4 w-4 text-gray-400" />
                                </Link>
                                <Link href={scholarship.state && slugify(scholarship.state) !== 'all-india' ? `/scholarships-in/${slugify(scholarship.state)}` : '/state-scholarships'} className="flex items-center justify-between py-3 border-b border-gray-100 font-semibold text-google-blue hover:underline text-sm transition-colors">
                                    In {scholarship.state || 'All India'}
                                    <ChevronRight className="h-4 w-4 text-gray-400" />
                                </Link>
                                <Link href={`/scholarships-for/${getCanonicalSlugForCategory(scholarship.caste[0])}`} className="flex items-center justify-between py-3 border-b border-gray-100 font-semibold text-google-blue hover:underline text-sm transition-colors">
                                    For {scholarship.caste[0] || 'All Categories'}
                                    <ChevronRight className="h-4 w-4 text-gray-400" />
                                </Link>
                                <Link href={`/scholarships-income/${getCanonicalSlugForIncome(scholarship.income_limit)}`} className="flex items-center justify-between py-3 border-b border-gray-100 font-semibold text-google-blue hover:underline text-sm transition-colors">
                                    Income coverage
                                    <ChevronRight className="h-4 w-4 text-gray-400" />
                                </Link>
                                <Link href={getScholarshipTypeRoute(scholarship.scholarship_type)} className="flex items-center justify-between py-3 font-semibold text-google-blue hover:underline text-sm transition-colors">
                                    {scholarship.scholarship_type} listings
                                    <ChevronRight className="h-4 w-4 text-gray-400" />
                                </Link>
                            </div>
                        </section>

                        {/* Legal disclaimer */}
                        <section className="pt-6 border-t border-gray-100">
                            <div className="flex items-center gap-2 mb-2">
                                <ShieldCheck className="h-3.5 w-3.5 text-gray-400" />
                                <h2 className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Legal Disclaimer</h2>
                            </div>
                            <p className="text-xs text-gray-400 leading-relaxed italic">
                                IndiaScholarships.in attempts to provide accurate information manually curated from official sources. Scholarship details, timelines, and eligibility can change without notice as per the provider's discretion. Applying for a scholarship does not guarantee selection. Always verify all information on the official {scholarship.provider} website before final submission.
                            </p>
                        </section>
                    </div>

                    {/* Right Column: Sticky Sidebar */}
                    <aside className="lg:sticky lg:top-24 h-fit space-y-6">
                        
                        {/* Deadline & Apply Card */}
                        <div id="last-date" className="bg-white border border-slate-200 rounded-3xl p-6 shadow-[0_4px_12px_rgba(0,0,0,0.02)] text-center space-y-4 scroll-mt-24">
                            <div className="bg-red-50 border border-red-100 rounded-2xl p-4 text-center">
                                <div className="text-[10px] font-black uppercase tracking-wider text-red-700 mb-0.5">{isScoutSelected ? 'Selection' : 'Application Deadline'}</div>
                                <div className="text-xl font-black text-red-700 font-heading">
                                    {isScoutSelected ? 'No direct application' : deadlineDisplay(scholarship, { day: 'numeric', month: 'short', year: 'numeric' }, 'Check Portal')}
                                </div>
                                {scholarship.deadline_status === 'expected' && (
                                    <div className="text-[10px] text-red-600 mt-1 font-semibold leading-normal">
                                        Not yet confirmed on the official site. Check the portal before you plan around it.
                                    </div>
                                )}
                                {scholarship.deadline_description && (
                                    <div className="text-[10px] text-red-600 mt-1 italic leading-normal">
                                        {isScoutSelected ? 'Selection is through recognized competitions and assessment; individual trials may have their own dates.' : scholarship.deadline_description}
                                    </div>
                                )}
                            </div>

                            {cleanApplyUrl ? (
                                <a
                                    id="apply-online"
                                    href={cleanApplyUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full inline-flex items-center justify-center gap-1.5 bg-brand hover:bg-brand-dark text-white text-sm font-bold rounded-xl py-3.5 shadow-md shadow-blue-100 transition-colors cursor-pointer"
                                >
                                    {isScoutSelected ? 'Read Official Selection Guide ↗' : 'Apply on Official Portal ↗'}
                                </a>
                            ) : (
                                <span className="w-full inline-flex items-center justify-center bg-gray-100 text-gray-400 text-sm font-bold rounded-xl py-3.5 border border-dashed">
                                    Official Link Not Available
                                </span>
                            )}
                        </div>

                        {/* Helpdesk Support Card */}
                        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-[0_4px_12px_rgba(0,0,0,0.02)] space-y-4">
                            <h3 className="font-bold text-sm text-slate-800 font-heading border-b border-gray-100 pb-2">Helpdesk Support</h3>
                            <div className="space-y-3">
                                <div className="flex items-start gap-3">
                                    <span className="text-sm shrink-0">📞</span>
                                    <div className="text-xs">
                                        <strong className="text-slate-700 block mb-0.5">Helpline Number</strong>
                                        <span className="text-slate-500 font-semibold">{displayHelpline(scholarship.helpline)}</span>
                                    </div>
                                </div>
                                {cleanOfficialSource && (
                                    <div className="flex items-start gap-3">
                                        <span className="text-sm shrink-0">🌐</span>
                                        <div className="text-xs">
                                            <strong className="text-slate-700 block mb-0.5">Official Website</strong>
                                            <a href={cleanOfficialSource} target="_blank" rel="noopener noreferrer" className="text-google-blue font-bold hover:underline">
                                                Visit Portal ↗
                                            </a>
                                        </div>
                                    </div>
                                )}
                                <div className="flex items-start gap-3">
                                    <span className="text-sm shrink-0">🏢</span>
                                    <div className="text-xs">
                                        <strong className="text-slate-700 block mb-0.5">Authority</strong>
                                        <span className="text-slate-500 font-medium leading-normal">{scholarship.provider}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Alternate Action links */}
                        <div className="flex flex-col gap-2">
                            <Link href="/guides" className="w-full py-2.5 bg-slate-50 border border-slate-200 text-slate-600 hover:text-brand hover:border-brand text-xs font-bold rounded-xl text-center transition-all">
                                Browse Portals Guide
                            </Link>
                            <Link
                                href={`/eligibility-checker?level=${encodeURIComponent(scholarship.level || '')}&state=${encodeURIComponent(scholarship.state || '')}&caste=${encodeURIComponent(scholarship.caste?.join(',') || '')}&income=${scholarship.income_limit || ''}`}
                                className="w-full py-2.5 bg-slate-50 border border-slate-200 text-slate-600 hover:text-brand hover:border-brand text-xs font-bold rounded-xl text-center transition-all"
                            >
                                Check Eligibility Match
                            </Link>
                        </div>
                    </aside>
                </div>
            </main>

            <Footer />
        </div>
    );
}
