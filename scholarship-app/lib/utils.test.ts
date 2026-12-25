import test from 'node:test';
import assert from 'node:assert/strict';
import { sanitizeApplyUrl } from './utils.ts';

const DEAD = 'https://vertexaisearch.cloud.google.com/grounding-api-redirect/ABC==';

test('the first of several joined addresses is used', () => {
    assert.equal(sanitizeApplyUrl('https://mscepune.in, https://mscepuppss.in'), 'https://mscepune.in');
    assert.equal(sanitizeApplyUrl('https://yashasvi.aicte-india.org/; https://aicte-india.org/x'), 'https://yashasvi.aicte-india.org/');
});

test('Google search redirects are skipped', () => {
    assert.equal(sanitizeApplyUrl(`${DEAD}, https://a.gov.in/`), 'https://a.gov.in/');
    assert.equal(sanitizeApplyUrl(DEAD), null);
});

test('single addresses, commas inside them, sentences and bare domains still work', () => {
    for (const url of ['https://a.gov.in/x?y=1,2', 'https://a.gov.in/A,%20B.pdf', 'https://a.gov.in/f(1).pdf']) assert.equal(sanitizeApplyUrl(url), url);
    assert.equal(sanitizeApplyUrl('Apply at the portal (https://a.gov.in)'), 'https://a.gov.in');
    assert.equal(sanitizeApplyUrl('scholarships.gov.in'), 'https://scholarships.gov.in');
    assert.equal(sanitizeApplyUrl('Not Specified'), null);
});
