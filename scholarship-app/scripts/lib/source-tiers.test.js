/* eslint-disable @typescript-eslint/no-require-imports */
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { splitUrls, bestUrl, cleanLinks } = require('./source-tiers.js');

const DEAD = 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/ABC==';
const NSP = 'https://scholarships.gov.in/';

test('joined addresses are split, including the damaged forms found in the database', () => {
    assert.deepEqual(splitUrls(`${NSP}, ${DEAD}`), [NSP, DEAD]);
    assert.deepEqual(splitUrls('https://a.in/x,%20https:/b.in/y; https://c.in'), ['https://a.in/x', 'https://b.in/y', 'https://c.in']);
    assert.deepEqual(splitUrls(null), []);
});

test('commas inside one address do not split it', () => {
    const pdf = 'https://megeducation.gov.in/dhte/ADVT%20State%20Merit,%20Book%20Grant,%202026-27.pdf';
    assert.deepEqual(splitUrls(pdf), [pdf]);
});

test('the most trustworthy address wins and dead redirects never do', () => {
    assert.equal(bestUrl(`${DEAD}, ${NSP}`), NSP);
    assert.equal(bestUrl(`https://www.buddy4study.com/a, ${NSP}`), NSP);
    assert.equal(bestUrl(`${DEAD}, ${DEAD}`), '');
});

test('a new record gets one working address per link', () => {
    assert.deepEqual(cleanLinks({ apply_url: `${DEAD}, ${DEAD}`, official_source: `${DEAD}, ${NSP}` }), { apply_url: NSP, official_source: NSP });
    assert.deepEqual(cleanLinks({ apply_url: DEAD, official_source: DEAD }), { apply_url: null, official_source: null });
    assert.deepEqual(cleanLinks({ apply_url: 'scholarships.gov.in', official_source: null }), { apply_url: 'scholarships.gov.in', official_source: null });
});
