import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getFacts, isCountry, type SaFact } from '@/lib/study-abroad/data';
import { getRbaAudInr } from '@/lib/study-abroad/rba-rate';
import { SITE, pageTitle } from '@/lib/study-abroad/content';
import ToolPage from '../../_components/ToolPage';
import AustraliaFundsCalculator from '../../_components/calculators/AustraliaFundsCalculator';

export const revalidate = 86400;

export async function generateMetadata(): Promise<Metadata> {
    return {
        title: pageTitle('Australia Student Visa Funds Calculator in INR'),
        description: 'Calculate the AUD and INR money to show for an Australia Student visa: first-year fees, AUD 29,710 living costs and AUD 2,000 travel, plus the visa charge.',
        alternates: { canonical: `${SITE}/study-abroad/tools/australia-funds-calculator` },
    };
}

const FACT_KEYS = [
    'australia.funds.living_costs_student_aud',
    'australia.funds.travel_aud',
    'australia.funds.parent_income_aud',
    'australia.visa.student_500_fee_aud',
];

// Australia fact rows keep the official comma form (29,710). Number() would read that as missing.
const factAud = (facts: Record<string, SaFact>, key: string, fallback: number) => {
    const n = Number(String(facts[key]?.value ?? '').replace(/,/g, ''));
    return Number.isFinite(n) ? n : fallback;
};

export default async function Page() {
    // Australia is hidden until it launches: a clean 404 and no sitemap entry
    if (!isCountry('australia')) notFound();
    const [facts, fx] = await Promise.all([getFacts(), getRbaAudInr()]);
    const usedFacts = FACT_KEYS.map(k => facts[k]).filter(Boolean);
    const checkedAt = usedFacts.map(f => f.checked_at).filter(Boolean).sort().pop() || null;

    return (
        <ToolPage slug="australia-funds-calculator" facts={usedFacts}>
            <AustraliaFundsCalculator
                checkedAt={checkedAt}
                fx={{ asOf: fx.asOf, live: fx.live, sourceUrl: fx.sourceUrl }}
                rates={{
                    // Fallbacks are the Home Affairs figures checked on 23 December 2026, used only if the fact rows are missing
                    livingCostsStudentAud: factAud(facts, 'australia.funds.living_costs_student_aud', 29710),
                    travelAud: factAud(facts, 'australia.funds.travel_aud', 2000),
                    parentIncomeAud: factAud(facts, 'australia.funds.parent_income_aud', 87856),
                    visaFeeAud: factAud(facts, 'australia.visa.student_500_fee_aud', 2500),
                    audToInr: fx.rate,
                }}
            />
        </ToolPage>
    );
}
