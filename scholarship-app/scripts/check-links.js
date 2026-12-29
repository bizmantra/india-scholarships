/**
 * Weekly link check: every Apply link and official link of every active scholarship.
 * Read-only: it changes nothing in any database. Run after pull-from-turso.
 *
 *   node scripts/check-links.js
 *
 * Writes data/link-check.csv (broken links, most searched pages first). Exits 1 when a page that gets search
 * clicks has a broken Apply link, so the scheduled run shows red and GitHub sends an email.
 */
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');
const { checkUrl, linksIn } = require('./lib/link-check');

const DB_PATH = path.join(__dirname, '..', 'data', 'scholarships.db');
const OUT = path.join(__dirname, '..', 'data', 'link-check.csv');

async function main() {
    const db = new Database(DB_PATH, { readonly: true, fileMustExist: true });
    const rows = db.prepare(`SELECT id, slug, apply_url, official_source FROM scholarships WHERE status = 'Active' OR status IS NULL`).all();
    const hasClicks = db.prepare(`SELECT 1 FROM sqlite_master WHERE name = 'gsc_traffic_cache'`).get();
    const clicks = new Map(hasClicks ? db.prepare('SELECT slug, clicks FROM gsc_traffic_cache').all().map(r => [r.slug, r.clicks || 0]) : []);
    db.close();

    const uses = new Map(); // url → [{ slug, field }]
    for (const row of rows) {
        for (const field of ['apply_url', 'official_source']) {
            for (const url of linksIn(row[field])) {
                if (!uses.has(url)) uses.set(url, []);
                uses.get(url).push({ slug: row.slug, field });
            }
        }
    }

    const queue = [...uses.keys()];
    const results = new Map();
    await Promise.all(Array.from({ length: 12 }, async () => {
        for (let url = queue.shift(); url; url = queue.shift()) results.set(url, await checkUrl(url));
    }));

    const broken = [];
    let unchecked = 0;
    for (const [url, result] of results) {
        if (result.state === 'unchecked') unchecked++;
        if (result.state !== 'broken') continue;
        for (const use of uses.get(url)) broken.push({ ...use, clicks: clicks.get(use.slug) || 0, url, why: result.why });
    }
    broken.sort((a, b) => b.clicks - a.clicks || a.slug.localeCompare(b.slug));

    const cell = v => `"${String(v).replace(/"/g, '""')}"`;
    fs.writeFileSync(OUT, ['search_clicks,slug,field,problem,url', ...broken.map(b => [b.clicks, b.slug, b.field, b.why, b.url].map(cell).join(','))].join('\n') + '\n');

    const apply = broken.filter(b => b.field === 'apply_url');
    const urgent = apply.filter(b => b.clicks > 0);
    const report = [
        '### Link check',
        `${results.size} links checked. ${apply.length} scholarships have a broken Apply link (${urgent.length} on pages with search clicks).`,
        `${broken.length - apply.length} broken official links. ${unchecked} links could not be checked.`,
        '',
        ...(urgent.length ? ['| Clicks | Scholarship | Problem |', '|---|---|---|', ...urgent.slice(0, 25).map(b => `| ${b.clicks} | ${b.slug} | ${b.why} |`)] : []),
    ].join('\n');
    console.log(report);
    if (process.env.GITHUB_STEP_SUMMARY) fs.appendFileSync(process.env.GITHUB_STEP_SUMMARY, report + '\n');
    if (urgent.length) process.exitCode = 1;
}

main().catch(error => { console.error(error); process.exit(1); });
