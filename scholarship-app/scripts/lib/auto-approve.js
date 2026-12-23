/**
 * Runs every waiting deadline change through the automatic rule (deadline-rule.js).
 *
 *   auto_publish = 'trial'  (default) records what it would publish. Nothing goes live.
 *   auto_publish = 'live'   publishes the ones that pass, as normal logged approvals the owner can undo.
 *   auto_publish = 'off'    does nothing.
 *
 * Live mode has two brakes: a change must have been waiting since an earlier run (so it was seen on two days, and
 * undo can find it by its Turso id), and an unusually large batch publishes nothing and waits for the owner.
 */
const inbox = require('./agent-inbox');
const { getPage } = require('./research');
const { judgeDeadline } = require('./deadline-rule');

const ACTOR = 'agent:auto-deadline-rule';
const parse = text => { try { return JSON.parse(text) || {}; } catch { return {}; } };

/** idsBefore: proposal ids that were already waiting when this run started. readPage can be replaced in tests. */
async function reviewDeadlines(db, { agent, today, idsBefore = new Set(), readPage = getPage, concurrency = 6 }) {
    const mode = inbox.getSetting(db, agent, 'auto_publish', 'trial');
    if (!['trial', 'live'].includes(mode)) return { mode: 'off', judged: 0, passed: [], published: [], held: false, failedChecks: {}, nearMisses: [] };
    const maxPerRun = Number(inbox.getSetting(db, agent, 'auto_publish_max', 15)) || 0;

    const waiting = db.prepare(`SELECT * FROM agent_proposals WHERE status = 'pending' AND kind = 'field_change' AND field = 'deadline' ORDER BY id`).all();
    const getRow = db.prepare('SELECT * FROM scholarships WHERE id = ?');
    const results = [];
    const queue = [...waiting];
    await Promise.all(Array.from({ length: concurrency }, async () => {
        for (let p = queue.shift(); p; p = queue.shift()) {
            const row = getRow.get(p.scholarship_id);
            if (!row) continue;
            const evidence = parse(p.evidence_json);
            const source = evidence.source || p.source_citation || '';
            const input = { value: p.new_value, row, source, evidence, today };
            // Rules that need no page come first: most failures are settled without a download
            let verdict = judgeDeadline({ ...input, page: undefined });
            if (verdict.failed.length === 0) verdict = judgeDeadline({ ...input, page: await readPage(source).catch(() => null) });
            results.push({ p, row, source, verdict });
        }
    }));

    const passed = results.filter(r => r.verdict.pass).sort((a, b) => a.p.new_value.localeCompare(b.p.new_value));
    const failedChecks = {};
    results.forEach(r => r.verdict.failed.forEach(f => { failedChecks[f] = (failedChecks[f] || 0) + 1; }));
    const describe = r => ({ proposal_id: r.p.id, slug: r.row.slug, old: r.p.old_value, new: r.p.new_value, source: r.source, sentence: r.verdict.sentence });
    // Failed only on what the page says: worth a look by the owner, and how the trial is checked
    const nearMisses = results.filter(r => r.verdict.failed.length && r.verdict.failed.every(f => ['page', 'scheme', 'date', 'conflict', 'second_reader'].includes(f)))
        .map(r => ({ ...describe(r), failed: r.verdict.failed, reason: r.verdict.reason }));

    const ready = passed.filter(r => idsBefore.has(r.p.id));
    const held = mode === 'live' && ready.length > maxPerRun;
    const published = [];
    if (mode === 'live' && !held) {
        for (const r of ready) {
            // The live value moved since this was proposed: leave it to the owner
            if (!inbox.sameValue('deadline', r.row.deadline, r.p.old_value)) continue;
            inbox.approveFieldProposal(db, r.p, ACTOR);
            published.push(describe(r));
        }
    }

    const summary = mode === 'trial'
        ? `Trial: ${passed.length} of ${results.length} waiting deadline changes would have been published automatically (nothing was)`
        : held ? `Automatic publishing stopped: ${ready.length} deadlines passed at once, more than the limit of ${maxPerRun}. They wait for you.`
            : `Published ${published.length} deadline(s) automatically from official pages`;
    inbox.logEvent(db, { agent, kind: mode === 'trial' ? 'auto_trial' : held ? 'run_warning' : 'auto_publish', actor: ACTOR, summary,
        details: { mode, judged: results.length, passed: passed.map(describe), published: published.map(p => p.proposal_id), failedChecks, nearMisses } });
    return { mode, judged: results.length, passed: passed.map(describe), published, held, failedChecks, nearMisses, summary };
}

module.exports = { reviewDeadlines, ACTOR };
