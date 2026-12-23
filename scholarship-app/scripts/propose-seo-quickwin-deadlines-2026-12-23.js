/**
 * One-off: file four deadline proposals (read on the official pages on 2026-12-23) into the local agent inbox.
 * Then `npm run db:push` sends them to Turso. Usage: node scripts/propose-seo-quickwin-deadlines-2026-12-23.js
 */
const path = require('path');
const Database = require('better-sqlite3');
const inbox = require('./lib/agent-inbox');
const db = new Database(path.join(__dirname, '..', 'data', 'scholarships.db'));
inbox.ensureAgentTables(db);

const items = [
    { slug: 'national-means-cum-merit-scholarship', value: '2026-12-31', source: 'https://scholarships.gov.in/All-Scholarships',
      quote: 'National Means Cum Merit Scholarship (Merit Based Scheme) ... Scheme Open from : 01-06-2026 Student Application Open till : 31-12-2026' },
    { slug: 'pmss-capf-assam-rifles', value: '2026-12-31', source: 'https://scholarships.gov.in/All-Scholarships',
      quote: "Prime Minister's Scholarship Scheme For Central Armed Police Forces And Assam Rifles (Merit Based Scheme) ... Scheme Open from : 01-06-2026 Student Application Open till : 31-12-2026" },
    { slug: 'mukhyamantri-yuva-swavalamban-yojana-mysy', value: '2026-12-31', source: 'https://mysy.gujarat.gov.in/',
      quote: 'શૈક્ષણિક વર્ષ ૨૦૨૬-૨૭માં તમામ અભ્યાસક્રમો માટે Fresh, Renewal અને Delayed માં ઓનલાઇન અરજી કરવાની છેલ્લી તા.૩૧/૧૨/૨૦૨૬ (સાંજે ૬ વાગ્યા સુધી) છે' },
    { slug: 'gujarat-post-matric-scholarship-for-obc', value: '2027-01-31', source: 'https://gssp.gujarat.gov.in/',
      quote: 'Filling Post Metric Scholarship Forms on Digital Gujarat Portal for Academic Year 2026-27 is Reopen for OBC Students. (From 15/12/2026 to 31/01/2027).' },
];
for (const it of items) {
    const row = db.prepare('SELECT id, title, deadline FROM scholarships WHERE slug = ?').get(it.slug);
    if (!row) { console.log('MISSING', it.slug); continue; }
    const r = inbox.proposeFieldChange(db, {
        agent: 'claude-seo-quickwins', scholarshipId: row.id, scholarshipTitle: row.title, field: 'deadline',
        oldValue: row.deadline, newValue: it.value, source: it.source,
        evidence: { verdict: 'confirmed', reason: 'Read on the official page on 2026-12-23', source: it.source, quote: it.quote, tier: 'official', specificSource: true, officialSource: true },
    });
    console.log(it.slug, row.deadline || '(empty)', '->', it.value, ':', r);
}
