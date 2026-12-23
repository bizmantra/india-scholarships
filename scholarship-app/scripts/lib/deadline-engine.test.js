const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const Database = require('better-sqlite3');
const { selectTargets } = require('./deadline-targets');
const { applicationDates, judgeDeadline } = require('./deadline-rule');
const inbox = require('./agent-inbox');
const { reviewDeadlines } = require('./auto-approve');

const today = '2026-12-23';
const plus = n => new Date(Date.parse(today) + n * 864e5).toISOString().slice(0, 10);
const row = (id, over = {}) => ({ id, slug: id, last_checked_at: '2026-11-01 00:00:00', ...over });

test('upcoming deadlines are checked before closed ones, soonest first', () => {
    const rows = [row('closed', { deadline: plus(-8) }), row('later', { deadline: plus(20) }), row('soon', { deadline: plus(2) }), row('far', { deadline: plus(90) })];
    assert.deepEqual(selectTargets(rows, { today }).targets.map(t => t.id), ['soon', 'later', 'closed']);
});

test('all 42 upcoming rows are reached within days, not stuck behind the same ten', () => {
    const rows = [...Array(42)].map((_, i) => row(`u${i}`, { deadline: plus(5 + (i % 25)) })).concat([...Array(40)].map((_, i) => row(`c${i}`, { deadline: plus(-3) })), [...Array(100)].map((_, i) => row(`x${i}`, { deadline_status: 'unknown' })));
    const seen = new Set();
    for (let day = 0; day < 4; day++) {
        const now = plus(day);
        const { targets } = selectTargets(rows, { today: now });
        assert.equal(targets.length, 30);
        assert.equal(new Set(targets.map(t => t.id)).size, 30);
        targets.forEach(t => { rows.find(r => r.id === t.id).last_checked_at = `${now} 02:00:00`; seen.add(t.id); });
    }
    assert.equal([...seen].filter(id => id.startsWith('u')).length, 42);
});

const labelled = text => applicationDates(text).map(d => d.iso);
test('only dates labelled as the last date to apply count', () => {
    assert.deepEqual(labelled('Applications open 1 September 2026. Last date to apply: 31st December 2026.'), ['2026-12-31']);
    assert.deepEqual(labelled('Closing Date 31-12-2026 Institute Verification 15-01-2027'), ['2026-12-31']);
    assert.deepEqual(labelled('Last date for institute verification: 15 January 2027'), []);
    assert.deepEqual(labelled('Last date extended to December 31, 2026'), ['2026-12-31']);
    assert.deepEqual(labelled('Consolidated Stipend Scheme For SC Students Open till 31/12/2026'), ['2026-12-31']);
    assert.deepEqual(labelled('Defective Application Verification Open till 15-01-2027'), []);
    assert.deepEqual(labelled('Last updated: 31 December 2026'), []);
    assert.deepEqual(labelled('31 December 2026 is the last date to apply.'), ['2026-12-31']);
    assert.deepEqual(labelled('Last date to pay the fee 31/12/2026'), []);
    assert.deepEqual(labelled('Last date for renewal applications 31/12/2026'), []);
    assert.deepEqual(labelled('Last date for fresh and renewal applications 31/12/2026'), ['2026-12-31']);
    assert.deepEqual(labelled('Last date: 31 February 2027'), []);
});

const scheme = { title: 'Haryana State Merit Scholarship', official_source: 'https://harchhatravratti.highereduhry.ac.in', apply_url: '', deadline: '2026-12-31' };
const judge = (over = {}, text = 'Haryana State Merit Scholarship. Last date to apply: 15 January 2027.') => judgeDeadline({
    value: '2027-01-15', row: scheme, source: 'https://highereduhry.gov.in/notice.pdf', evidence: { verdict: 'agreed' }, page: { plain: text }, today, ...over });

test('a proven extension passes', () => assert.equal(judge().pass, true, judge().reason));
test('each doubt alone is enough to stop it', () => {
    const fails = (name, result) => assert.ok(result.failed.includes(name), `${name}: ${JSON.stringify(result.failed)}`);
    fails('answers', judge({ evidence: { verdict: 'uncertain' } }));
    fails('official', judge({ source: 'https://www.buddy4study.com/x/y' }));
    fails('official', judge({ source: 'https://www.b4s.in/sen/FFES', row: { ...scheme, apply_url: 'https://www.b4s.in/sen/FFES' } }));
    fails('official', judge({ source: 'https://upscholarshipinfo.com/last-date' }));
    fails('official', judge({ source: 'https://www.facebook.com/p/1', row: { ...scheme, official_source: 'https://facebook.com/abc' } }));
    fails('page', judge({ page: null }));
    fails('page', judge({ source: 'https://highereduhry.gov.in/' }));
    assert.deepEqual(judge({ value: '2026-12-01', page: undefined }).failed, ['future', 'not_earlier']); // an unopened page is not a failed page
    assert.equal(judge({ page: undefined }).pass, false);
    fails('scheme', judge({}, 'Bihar Post Matric. Last date to apply: 15 January 2027.'));
    fails('date', judge({}, 'Haryana State Merit Scholarship. Verification closes 15 January 2027.'));
    fails('conflict', judge({}, 'Haryana State Merit Scholarship. Last date to apply: 15 January 2027. Last date for SC students 31 January 2027.'));
    fails('future', judge({ value: '2026-12-01' }));
    fails('not_earlier', judge({ row: { ...scheme, deadline: '2027-02-28' } }));
    fails('second_reader', judge({ evidence: { verdict: 'verified', jev: { applicationDate: 0.2 } } }));
});

function makeDb(file = ':memory:') {
    const db = new Database(file);
    db.exec(`CREATE TABLE scholarships (id TEXT PRIMARY KEY, title TEXT, slug TEXT, deadline TEXT, deadline_status TEXT, official_source TEXT, apply_url TEXT, verified_status TEXT, last_verified TEXT,
        scholarship_scope TEXT DEFAULT 'Domestic', income_limit INTEGER, amount_annual INTEGER, amount_min INTEGER, docs_needed TEXT, faq_json TEXT, status TEXT);
        CREATE TABLE scholarship_changelog (id INTEGER PRIMARY KEY, scholarship_id TEXT, scholarship_title TEXT, action_type TEXT, details TEXT);
        CREATE TABLE sa_facts (key TEXT PRIMARY KEY, value TEXT);
        CREATE TABLE sa_programs (id TEXT, university_slug TEXT, status TEXT); CREATE TABLE sa_universities (slug TEXT);`);
    inbox.ensureAgentTables(db);
    db.prepare("INSERT INTO scholarships (id, title, slug, deadline, deadline_status, official_source) VALUES ('h', ?, 'h', '2026-12-31', 'expected', ?)").run(scheme.title, scheme.official_source);
    return db;
}
const propose = db => inbox.proposeFieldChange(db, { agent: 'deadline-freshness', scholarshipId: 'h', scholarshipTitle: scheme.title, field: 'deadline', oldValue: '2026-12-31', newValue: '2027-01-15',
    source: 'https://highereduhry.gov.in/notice.pdf', evidence: { verdict: 'agreed', source: 'https://highereduhry.gov.in/notice.pdf' } });
const readPage = async () => ({ plain: 'Haryana State Merit Scholarship. Last date to apply: 15 January 2027.' });
const live = db => db.prepare("SELECT deadline FROM scholarships WHERE id = 'h'").get().deadline;
const set = (db, key, value) => db.prepare("UPDATE agent_settings SET value_json = ? WHERE agent = 'deadline-freshness' AND key = ?").run(JSON.stringify(value), key);
const review = (db, ids) => reviewDeadlines(db, { agent: 'deadline-freshness', today, idsBefore: new Set(ids), readPage });

test('trial is the default and changes nothing', async () => {
    const db = makeDb(); propose(db);
    const r = await review(db, [1]);
    assert.equal(r.mode, 'trial'); assert.equal(r.passed.length, 1); assert.equal(live(db), '2026-12-31');
    assert.equal(db.prepare('SELECT status FROM agent_proposals').get().status, 'pending');
});
test('live publishes only what was waiting before this run, and logs it', async () => {
    const db = makeDb(); propose(db); set(db, 'auto_publish', 'live');
    await review(db, []); assert.equal(live(db), '2026-12-31');
    await review(db, [1]); assert.equal(live(db), '2027-01-15');
    assert.equal(db.prepare("SELECT COUNT(*) n FROM scholarship_changelog WHERE action_type = 'reviewed_applied'").get().n, 1);
});
test('live publishes nothing when too many pass at once', async () => {
    const db = makeDb(); propose(db); set(db, 'auto_publish', 'live'); set(db, 'auto_publish_max', 0);
    assert.equal((await review(db, [1])).held, true); assert.equal(live(db), '2026-12-31');
});

test('a problem that was already live no longer throws away the run; a new one is put back', () => {
    const { check, checkScholarshipJob } = require('../check-data-formats');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'gate-'));
    const file = path.join(dir, 'a.db'), base = path.join(dir, 'base.db');
    const db = makeDb(file);
    db.exec("INSERT INTO sa_facts VALUES ('broken', '')"); db.close();
    fs.copyFileSync(file, base);
    const blocked = check(file).errors.length;                               // the old behaviour: blocked
    assert.ok(blocked > 0);
    assert.equal(checkScholarshipJob(file, base).errors.length, 0);
    assert.equal(checkScholarshipJob(file, path.join(dir, 'none.db')).errors.length, blocked); // no snapshot: strict

    let edit = new Database(file); edit.exec("UPDATE scholarships SET deadline = 'soon'"); edit.close();
    assert.equal(checkScholarshipJob(file, base).errors.length, 0);
    edit = new Database(file); assert.equal(live(edit), '2026-12-31');
    edit.exec("INSERT INTO scholarships (id, title, slug, scholarship_scope) VALUES ('n', '', 'n', 'Domestic')"); edit.close();
    assert.equal(checkScholarshipJob(file, base).errors.length, 1);          // a bad new row still blocks
    edit = new Database(file); edit.exec("DELETE FROM scholarships WHERE id = 'n'; INSERT INTO sa_facts VALUES ('new', '')"); edit.close();
    assert.ok(checkScholarshipJob(file, base).errors.length > 0);            // this job changed Study Abroad: strict
    fs.rmSync(dir, { recursive: true });
});
