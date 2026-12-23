/**
 * Which scholarships the Deadline Freshness agent checks today.
 *
 * Order matters: a deadline that is still ahead can help a student, one that has passed cannot. So upcoming
 * deadlines come first (soonest first), and each scholarship then waits a few days before it is checked again,
 * so the daily slots move through the whole list instead of returning to the same rows.
 */
const DAY = 24 * 60 * 60 * 1000;
const ISO = /^\d{4}-\d{2}-\d{2}/;

const dayNumber = text => (ISO.test(String(text || '')) ? Math.floor(Date.parse(String(text).slice(0, 10) + 'T00:00:00Z') / DAY) : null);

/**
 * rows: active scholarships. clicks: Map of slug → search clicks. today: 'YYYY-MM-DD'.
 * Returns { targets, counts }; each target is the row plus diffDays (when dated) and a readable reason.
 */
function selectTargets(rows, { today, clicks = new Map(), maxChecks = 30, daysBefore = 14, daysAfter = 30, unconfirmedSlots = 10 } = {}) {
    const now = dayNumber(today);
    const age = row => { const d = dayNumber(row.last_checked_at); return d === null ? Infinity : now - d; };
    const traffic = row => clicks.get(row.slug) || 0;
    const open = rows.filter(r => !(r.always_open === 1 || r.always_open === true));

    const dated = open.map(r => {
        // An "expected" row keeps its estimate in deadline_expected: when that is near, the real date is worth finding
        const day = dayNumber(r.deadline || (r.deadline_status === 'expected' ? r.deadline_expected : ''));
        return day === null ? null : { ...r, diffDays: day - now };
    }).filter(Boolean);

    // Closing within a week: look again every 2 days, because extensions are announced late. Otherwise weekly.
    const upcoming = dated.filter(r => r.diffDays >= 0 && r.diffDays <= daysAfter && age(r) >= (r.diffDays <= 7 ? 2 : 7))
        .sort((a, b) => a.diffDays - b.diffDays || age(b) - age(a) || traffic(b) - traffic(a))
        .map(r => ({ ...r, reason: `Upcoming deadline (${r.diffDays} days left)` }));
    const unconfirmed = open.filter(r => ['unknown', 'expected'].includes(r.deadline_status) && age(r) >= 7)
        .sort((a, b) => traffic(b) - traffic(a) || age(b) - age(a))
        .map(r => ({ ...r, reason: `Unconfirmed deadline (${r.deadline_status})` }));
    const justClosed = dated.filter(r => r.diffDays < 0 && r.diffDays >= -daysBefore && age(r) >= 7)
        .sort((a, b) => b.diffDays - a.diffDays || traffic(b) - traffic(a))
        .map(r => ({ ...r, reason: `Recently closed, checking for an extension (${-r.diffDays} days ago)` }));
    const busy = rows.filter(r => traffic(r) > 0 && age(r) >= 7)
        .sort((a, b) => traffic(b) - traffic(a))
        .map(r => ({ ...r, reason: 'High traffic check' }));

    const targets = [];
    const seen = new Set();
    const take = (list, limit) => {
        for (const r of list) {
            if (targets.length >= maxChecks || limit <= 0) break;
            if (seen.has(r.id)) continue;
            seen.add(r.id);
            targets.push(r);
            limit--;
        }
    };
    take(upcoming, Math.max(0, maxChecks - unconfirmedSlots)); // leaves room for rows with no trusted date
    take(unconfirmed, unconfirmedSlots);
    take(upcoming, Infinity);
    take(justClosed, Infinity);
    take(unconfirmed, Infinity);
    take(busy, Infinity);
    return { targets, counts: { upcoming: upcoming.length, unconfirmed: unconfirmed.length, justClosed: justClosed.length, busy: busy.length } };
}

module.exports = { selectTargets, dayNumber };
