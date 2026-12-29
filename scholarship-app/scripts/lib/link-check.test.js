const test = require('node:test');
const assert = require('node:assert');
const { classify, linksIn } = require('./link-check');

test('only a missing page or a missing website counts as broken', () => {
    assert.equal(classify({ status: 404 }).state, 'broken');
    assert.equal(classify({ status: 410 }).state, 'broken');
    assert.equal(classify({ error: { code: 'ENOTFOUND' }, domainExists: false }).state, 'broken');
    assert.equal(classify({ status: 200 }).state, 'ok');
    for (const status of [403, 429, 500, 503]) assert.equal(classify({ status }).state, 'unchecked');
    assert.equal(classify({ error: { code: 'CERT_HAS_EXPIRED' } }).state, 'unchecked');
});

test('the first address of a field is the one the site links to', () => {
    assert.deepEqual(linksIn('https://a.org/x, https://b.org'), ['https://a.org/x']);
    assert.deepEqual(linksIn('Apply through your college'), []);
});
