import test from 'node:test';
import assert from 'node:assert/strict';
import { parseRbaAudInr, plausibleRbaRate, getRbaAudInr, RBA_FALLBACK } from './rba-rate.ts';

const PAGE = `<table class="table-linear table-numeric width100">
<caption>Units of Foreign Currencies per Australian Dollar</caption>
<thead><tr><td></td>
<th class="sub" scope="col">21 Dec 2026</th>
<th class="sub" scope="col">22 Dec 2026</th>
<th class="sub" scope="col"><strong>23 Dec 2026</strong></th>
</tr></thead>
<tbody>
<tr id="INR"><th scope="row">Indian rupee</th><td>59.78</td><td>59.97</td><td class="highlight">60.29</td></tr>
</tbody></table>`;

test('parses the latest Indian rupee rate and date from the RBA table', () => {
    assert.deepEqual(parseRbaAudInr(PAGE), { rate: 60.29, asOf: '2026-12-23' });
});

test('returns null when the rupee row or the date is missing', () => {
    assert.equal(parseRbaAudInr('<p>nothing here</p>'), null);
    assert.equal(parseRbaAudInr('<tr id="INR"><td>60.29</td></tr>'), null);
});

test('a rate far from the saved one is not believable', () => {
    assert.equal(plausibleRbaRate(60.29), true);
    assert.equal(plausibleRbaRate(6.029), false);
    assert.equal(plausibleRbaRate(NaN), false);
});

test('uses the live RBA rate when the page answers, and the saved one when it does not', async () => {
    const live = await getRbaAudInr(async () => new Response(PAGE.replace('60.29', '61.10'), { status: 200 }));
    assert.equal(live.live, true);
    assert.equal(live.rate, 61.1);
    const down = await getRbaAudInr(async () => new Response('', { status: 503 }));
    assert.equal(down.live, false);
    assert.equal(down.rate, RBA_FALLBACK.rate);
    const broken = await getRbaAudInr(async () => { throw new Error('offline'); });
    assert.equal(broken.live, false);
    const garbage = await getRbaAudInr(async () => new Response(PAGE.replace('60.29', '1.2'), { status: 200 }));
    assert.equal(garbage.live, false);
});
