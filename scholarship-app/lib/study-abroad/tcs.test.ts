import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calculateTcs } from './tcs.ts';

const run = (amountInr: number, purpose: 'education_loan' | 'self_education' | 'other', alreadySentInr = 0) =>
    calculateTcs({ amountInr, purpose, alreadySentInr }).tcsInr;

test('own savings for education: 2% only above ₹10 lakh', () => {
    assert.equal(run(1_500_000, 'self_education'), 10_000);
    assert.equal(run(1_000_000, 'self_education'), 0);
});

test('qualifying education loan: no TCS at any amount', () => {
    assert.equal(run(5_000_000, 'education_loan'), 0);
    assert.equal(run(5_000_000, 'education_loan', 2_000_000), 0);
});

test('other purposes: 20% above ₹10 lakh', () => {
    assert.equal(run(1_500_000, 'other'), 100_000);
});

test('money already sent this year uses up the threshold', () => {
    assert.equal(run(500_000, 'self_education', 800_000), 6_000);
    assert.equal(run(500_000, 'self_education', 3_000_000), 10_000);
});

test('bad input counts as zero', () => {
    assert.equal(run(Number.NaN, 'self_education'), 0);
    assert.equal(run(1_500_000, 'self_education', -5), 10_000);
});
