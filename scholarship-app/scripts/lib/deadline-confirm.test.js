const test = require('node:test');
const assert = require('node:assert');
const Database = require('better-sqlite3');
const inbox = require('./agent-inbox');
const { confirmsDeadline, deadlineColumns } = require('./deadline-confirm');

const row = { official_source: 'https://example-trust.org/', apply_url: 'https://www.buddy4study.com/page/x' };
const proposal = (verdict, source, value = '2027-01-15') => ({ new_value: value, source_citation: source, evidence_json: JSON.stringify({ verdict, source }) });

test('only agreed answers on a government or own page confirm a date', () => {
    assert.ok(confirmsDeadline(proposal('verified', 'https://scholarships.gov.in/notice.pdf'), row));
    assert.ok(confirmsDeadline(proposal('agreed', 'https://example-trust.org/scholarship'), row));
    for (const [verdict, source] of [
        ['uncertain', 'https://scholarships.gov.in/notice.pdf'],
        ['secondary', 'https://www.buddy4study.com/page/x'],
        ['verified', 'https://www.buddy4study.com/page/x'],
        ['verified', 'https://unrelated-provider.com/page'],
        ['verified', 'https://www.indiascholarships.in/scholarships/x'],
        [undefined, 'https://scholarships.gov.in/notice.pdf'],
    ]) assert.equal(confirmsDeadline(proposal(verdict, source), row), false, `${verdict} ${source}`);
});

test('weak evidence is stored as an estimate, not a date', () => {
    assert.deepEqual(deadlineColumns(proposal('secondary', 'https://www.buddy4study.com/page/x'), row),
        { deadline: 'Not specified', deadline_status: 'expected', deadline_expected: '2027-01-15' });
});

function database() {
    const db = new Database(':memory:');
    db.exec(`CREATE TABLE scholarships (id TEXT PRIMARY KEY, title TEXT, deadline TEXT, deadline_status TEXT, deadline_expected TEXT,
             official_source TEXT, apply_url TEXT, verified_status TEXT, last_verified TEXT);
             CREATE TABLE scholarship_changelog (id INTEGER PRIMARY KEY, scholarship_id TEXT, scholarship_title TEXT, action_type TEXT, details TEXT);`);
    inbox.ensureAgentTables(db);
    db.prepare(`INSERT INTO scholarships (id, title, deadline, official_source) VALUES ('h', 'H', '2026-10-31', 'https://example-trust.org/')`).run();
    return db;
}
const propose = (db, verdict, source) => inbox.proposeFieldChange(db, { agent: 'deadline-freshness', scholarshipId: 'h', scholarshipTitle: 'H', field: 'deadline',
    oldValue: db.prepare('SELECT deadline FROM scholarships').get().deadline, newValue: '2027-01-15', source, evidence: { verdict, source } });

test('our own site is never proposed', () => {
    assert.equal(propose(database(), 'uncertain', 'https://indiascholarships.in/scholarships-for/sports'), 'no_source');
});

test('approving a listing-site date writes an estimate and is not asked again', () => {
    const db = database();
    assert.equal(propose(db, 'secondary', 'https://www.buddy4study.com/page/x'), 'created');
    inbox.approveFieldProposal(db, db.prepare('SELECT * FROM agent_proposals').get(), 'owner');
    assert.deepEqual(db.prepare('SELECT deadline, deadline_status, deadline_expected FROM scholarships').get(),
        { deadline: 'Not specified', deadline_status: 'expected', deadline_expected: '2027-01-15' });
    assert.equal(propose(db, 'secondary', 'https://www.buddy4study.com/page/x'), 'unchanged');
    assert.equal(propose(db, 'verified', 'https://example-trust.org/notice'), 'created');
});
