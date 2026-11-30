// TCS on money sent abroad under RBI's Liberalised Remittance Scheme (LRS), from 1 April 2026.
// Income-tax Act, 2025, section 394 (as amended by the Finance Act, 2026):
//   education or medical treatment 2%, any other purpose 20%, both only on the amount above ₹10 lakh in a financial year.
//   No TCS on education money that comes from a loan from a specified financial institution (section 394(4)(b)).
// Rates: https://www.indiabudget.gov.in/doc/memo.pdf (Finance Bill 2026 memorandum, TCS rationalisation table)
// Tour packages have their own rule and are not covered here. Kept free of React so node --test can run it.

export type TcsPurpose = 'education_loan' | 'self_education' | 'other';

export const TCS_THRESHOLD_INR = 1_000_000;
export const TCS_RATES: Record<TcsPurpose, number> = { education_loan: 0, self_education: 0.02, other: 0.2 };

const nonNeg = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

export function calculateTcs(input: { amountInr: number; alreadySentInr: number; purpose: TcsPurpose }) {
    const amount = nonNeg(input.amountInr);
    const rate = TCS_RATES[input.purpose];
    const thresholdLeft = Math.max(0, TCS_THRESHOLD_INR - nonNeg(input.alreadySentInr));
    // A qualifying education loan is exempt in full, whatever the amount
    const taxableInr = rate === 0 ? 0 : Math.max(0, amount - thresholdLeft);
    const tcsInr = Math.round(taxableInr * rate);
    return { rate, taxableInr, exemptInr: amount - taxableInr, tcsInr, totalInr: amount + tcsInr };
}
