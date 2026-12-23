import test from 'node:test';
import assert from 'node:assert/strict';
import { calculateAustraliaFunds, type AustraliaFundsRates } from './australia-funds.ts';

const RATES: AustraliaFundsRates = {
    livingCostsStudentAud: 29710,
    travelAud: 2000,
    visaFeeAud: 2500,
    parentIncomeAud: 87856,
    audToInr: 60.29,
};

test('a 2-year course uses the first-year fee plus 12 months of living costs and travel', () => {
    const res = calculateAustraliaFunds({
        firstYearFeeAud: 47040,
        feesPaidAud: 0,
        courseMonths: 24,
        rates: RATES,
    });
    assert.equal(res.usedProRata, false);
    assert.equal(res.feesToShowAud, 47040);
    assert.equal(res.livingCostsAud, 29710);
    assert.equal(res.travelAud, 2000);
    assert.equal(res.totalFundsAud, 78750);
    assert.equal(res.totalFundsInr, 78750 * 60.29);
    assert.equal(res.visaFeeAud, 2500);
});

test('fees already paid reduce the amount to show', () => {
    const res = calculateAustraliaFunds({
        firstYearFeeAud: 47040,
        feesPaidAud: 5000,
        courseMonths: 24,
        rates: RATES,
    });
    assert.equal(res.feesToShowAud, 42040);
    assert.equal(res.totalFundsAud, 73750);
});

test('a course shorter than 12 months uses a month share of the yearly fee and living costs', () => {
    const res = calculateAustraliaFunds({
        firstYearFeeAud: 48000,
        feesPaidAud: 0,
        courseMonths: 6,
        rates: RATES,
    });
    assert.equal(res.usedProRata, true);
    assert.equal(res.feesToShowAud, 24000);
    assert.equal(res.livingCostsAud, 14855);
    assert.equal(res.totalFundsAud, 24000 + 14855 + 2000);
});

test('paid fees cannot push the fee amount below zero', () => {
    const res = calculateAustraliaFunds({
        firstYearFeeAud: 10000,
        feesPaidAud: 15000,
        courseMonths: 12,
        rates: RATES,
    });
    assert.equal(res.feesToShowAud, 0);
    assert.equal(res.totalFundsAud, 31710);
});
