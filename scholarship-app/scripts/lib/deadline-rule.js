/**
 * The rule that decides whether a deadline may go live without the owner (approved by the owner on 2026-12-23,
 * starting with a trial that only records decisions; see docs/AGENT_CENTER.md).
 *
 * Plain code reads the page text; no AI answer is trusted on its own. Every check must pass:
 *   answers      two independent research answers gave the same date
 *   official     a government page, or the site this scholarship already lists as its own
 *   page         a specific page that could be read
 *   scheme       the page names this scholarship
 *   date         the exact date is on the page, labelled as the last date to apply
 *   conflict     the page gives no other upcoming last date
 *   future       the date is today or later, and within a year
 *   not_earlier  it does not bring a live upcoming deadline forward
 * Anything unclear fails, and stays in the Inbox for the owner.
 */
const { sourceTier, hostOf } = require('./source-tiers');
const { nameOnPage } = require('./evidence');
const { dayNumber } = require('./deadline-targets');

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const MONTH = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
const DATE = new RegExp([
    `\\b(\\d{1,2})(?:st|nd|rd|th)?(?: of)?[ ,.\\-/]+${MONTH}\\.?[ ,.\\-/]+(20\\d{2})\\b`,
    `\\b${MONTH}\\.?[ ]+(\\d{1,2})(?:st|nd|rd|th)?,?[ ]+(20\\d{2})\\b`,
    `\\b(\\d{1,2})[/.\\-](\\d{1,2})[/.\\-](20\\d{2})\\b`,
    `\\b(20\\d{2})-(\\d{2})-(\\d{2})\\b`,
].join('|'), 'gi');

// Words just before a date that make it the students' last date to apply...
const APPLY = /last date|closing date|deadline|due date|application end date|open till|apply (?:by|before|till|until|on or before)|applications? (?:will )?(?:be )?(?:closes?|open till|accepted (?:till|until|up ?to))|submi(?:t|tted|ssion)\b.{0,60}\b(?:by|before|till|until)\b|extended (?:to|till|until|up ?to)/i;
// ...and words that make it some other date. When both appear, it is treated as some other date.
const OTHER = /verif|institut|nodal|district|\bl[12]\b|defective|correction|\bedit\b|result|merit list|interview|\bexam|test date|admit card|\bopen(?:s|ing|ed)?\b(?! till)|start|begin|commenc|publish|\bdated\b|update|posted|announce|disburs|payment|\bfees?\b|referee|reference letter|recommendation|transcript|admission|enrol|previous(?:ly)?|earlier|^(?!.*fresh).*renewal/i;

const iso = (y, m, d) => {
    const text = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const parsed = new Date(text + 'T00:00:00Z');
    return !isNaN(parsed) && parsed.toISOString().slice(0, 10) === text ? text : null;
};
const monthNumber = name => MONTHS.indexOf(name.slice(0, 3).toLowerCase()) + 1;

/** Every full date in the text: [{ iso, start, end }]. dayFirst: false skips 03/04/2027, which could be read two ways. */
function datesIn(text, { dayFirst = true } = {}) {
    const out = [];
    for (const m of text.matchAll(DATE)) {
        let value = null;
        if (m[1]) value = iso(m[3], monthNumber(m[2]), m[1]);
        else if (m[4]) value = iso(m[6], monthNumber(m[4]), m[5]);
        else if (m[7]) value = !dayFirst && Number(m[7]) <= 12 && Number(m[8]) <= 12 && m[7] !== m[8] ? null : iso(m[9], m[8], m[7]);
        else if (m[10]) value = iso(m[10], m[11], m[12]);
        if (value) out.push({ iso: value, start: m.index, end: m.index + m[0].length });
    }
    return out;
}

/** The dates the page itself labels as the last date to apply. Each date is judged only by the words next to it. */
function applicationDates(text, options) {
    const dates = datesIn(text, options);
    return dates.filter((d, i) => {
        // Only the same sentence or table cell counts, not the text before it
        const before = text.slice(Math.max(i ? dates[i - 1].end : 0, d.start - 140), d.start).split(/[.;|•!?]\s/).pop();
        if (OTHER.test(before)) return false;
        if (APPLY.test(before)) return true;
        // "31 December 2026 is the last date to apply"
        const after = text.slice(d.end, Math.min(dates[i + 1]?.start ?? text.length, d.end + 60));
        return /^\W*(?:is|will be)\b/i.test(after) && APPLY.test(after) && !OTHER.test(after);
    }).map(d => ({ ...d, sentence: text.slice(Math.max(0, d.start - 140), d.end + 60).trim() }));
}

// Is the page on a government site, or on the site this scholarship already gives as its own?
function isOwnOrGovernment(url, row) {
    const host = hostOf(url);
    if (!host || !['official', 'provider'].includes(sourceTier(url))) return false;
    if (/(^|\.)(gov\.in|nic\.in)$/.test(host)) return true;
    // Anyone can post on these, so a listed link there proves nothing
    if (/(^|\.)(facebook|instagram|x|twitter|linkedin|scribd|medium|blogspot|wordpress|google|telegram|t)\.(com|me)$/.test(host)) return false;
    const own = `${row.official_source || ''} ${row.apply_url || ''}`.split(/[\s,]+/).map(hostOf).filter(Boolean);
    return own.some(o => o === host || host.endsWith('.' + o) || o.endsWith('.' + host));
}

const isSpecific = url => { try { const u = new URL(url); return u.pathname.replace(/\/+$/, '').length > 1 || u.search.length > 1; } catch { return false; } };

/**
 * value: the proposed 'YYYY-MM-DD'. row: the live scholarship. evidence: what research recorded (verdict, jev).
 * page: { plain } from research.getPage, null when unreadable, undefined when not opened yet. today: 'YYYY-MM-DD'.
 * Returns { pass, failed: [names], reason, sentence }. Never passes without a page.
 */
function judgeDeadline({ value, row, source, evidence = {}, page, today }) {
    const failed = [];
    const why = [];
    const need = (name, ok, text) => { if (!ok) { failed.push(name); why.push(text); } };
    const day = dayNumber(value);
    const now = dayNumber(today);
    const live = dayNumber(row.deadline);

    need('future', day !== null && day >= now && day <= now + 366, 'the date is in the past or more than a year away');
    need('answers', ['verified', 'agreed'].includes(evidence.verdict), 'two independent answers did not agree');
    need('official', isOwnOrGovernment(source, row), "not a government page or the scholarship's own site");
    need('not_earlier', !(live !== null && live >= now && day < live), 'it would bring a live deadline forward');

    let sentence = '';
    if (!isSpecific(source)) {
        need('page', false, 'only a home page was cited');
    } else if (page === undefined) {
        // Not opened yet: the caller settles the checks above first, then calls again with the page
    } else if (!page) {
        need('page', false, 'the page could not be read');
    } else {
        const name = nameOnPage(row.title, page.plain);
        const full = page.plain.toLowerCase().includes(String(row.title).toLowerCase());
        need('scheme', full || Boolean(name && name.share >= 0.7 && name.share * name.words >= 2), 'the page does not clearly name this scholarship');
        const dates = applicationDates(page.plain, { dayFirst: /\.in$/.test(hostOf(source)) });
        const match = dates.find(d => d.iso === value);
        sentence = match?.sentence || '';
        need('date', match, 'the date is not on the page as the last date to apply');
        const others = [...new Set(dates.map(d => d.iso))].filter(d => d !== value && dayNumber(d) >= now);
        need('conflict', others.length === 0, `the page also gives ${others.slice(0, 3).join(', ')}`);
        if (typeof evidence.jev?.applicationDate === 'number') need('second_reader', evidence.jev.applicationDate >= 0.5, 'the second reader says this is not the application deadline');
    }
    return { pass: failed.length === 0 && Boolean(page), failed, reason: why.join('; '), sentence };
}

module.exports = { judgeDeadline, applicationDates, datesIn, isOwnOrGovernment };
