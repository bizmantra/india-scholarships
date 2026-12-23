// Pure calculation helpers for the Australia Student visa financial-capacity calculator.
// Kept free of React/DB imports so it can be unit-tested with node --test.

export interface AustraliaFundsRates {
    livingCostsStudentAud: number;
    travelAud: number;
    visaFeeAud: number;
    parentIncomeAud: number;
    audToInr: number;
}

export interface AustraliaFundsInput {
    firstYearFeeAud: number;
    feesPaidAud: number;
    courseMonths: number;
    rates: AustraliaFundsRates;
}

export interface AustraliaFundsResult {
    feesToShowAud: number;
    livingCostsAud: number;
    travelAud: number;
    totalFundsAud: number;
    totalFundsInr: number;
    visaFeeAud: number;
    visaFeeInr: number;
    parentIncomeAud: number;
    parentIncomeInr: number;
    courseMonths: number;
    usedProRata: boolean;
}

const nonNeg = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);
const roundAud = (n: number) => Math.round(n);

/**
 * Home Affairs asks for 12 months of course fees, 12 months of living costs and travel.
 * A course shorter than 12 months uses pro rata fees and living costs.
 * This calculator estimates a short stay as courseMonths / 12 of the yearly amounts.
 * Home Affairs itself uses days: divide the annual cost by 365, then multiply by the days of stay.
 */
export function calculateAustraliaFunds(input: AustraliaFundsInput): AustraliaFundsResult {
    const fee = nonNeg(input.firstYearFeeAud);
    const paid = nonNeg(input.feesPaidAud);
    const months = nonNeg(input.courseMonths);
    const livingAnnual = nonNeg(input.rates.livingCostsStudentAud);
    const travel = nonNeg(input.rates.travelAud);
    const visaFee = nonNeg(input.rates.visaFeeAud);
    const parentIncome = nonNeg(input.rates.parentIncomeAud);
    const fx = nonNeg(input.rates.audToInr);

    const usedProRata = months > 0 && months < 12;
    const share = usedProRata ? months / 12 : 1;
    const feesToShowAud = roundAud(Math.max(0, fee * share - paid));
    const livingCostsAud = roundAud(livingAnnual * share);
    const travelAud = roundAud(travel);
    const totalFundsAud = feesToShowAud + livingCostsAud + travelAud;

    return {
        feesToShowAud,
        livingCostsAud,
        travelAud,
        totalFundsAud,
        totalFundsInr: totalFundsAud * fx,
        visaFeeAud: visaFee,
        visaFeeInr: visaFee * fx,
        parentIncomeAud: parentIncome,
        parentIncomeInr: parentIncome * fx,
        courseMonths: months,
        usedProRata,
    };
}
