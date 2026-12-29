/**
 * Decides what an approved deadline may be called. "confirmed" needs evidence from an official page:
 *   - the two research answers agreed (or the page was read and quoted), and
 *   - the page is on a government site or the scholarship's own site.
 * Anything else the owner approves is stored as an estimate ("Expected ~date" on the page).
 */
const { isOwnOrGovernment } = require('./source-tiers');

const STRONG = ['verified', 'agreed', 'official', 'confirmed'];
const parse = text => { try { return JSON.parse(text) || {}; } catch { return {}; } };

function confirmsDeadline(proposal, row) {
    const evidence = parse(proposal.evidence_json);
    const source = evidence.source || proposal.source_citation || '';
    return STRONG.includes(evidence.verdict) && isOwnOrGovernment(source, row);
}

/** The columns an approved deadline writes: { deadline, deadline_status, deadline_expected? }. */
function deadlineColumns(proposal, row) {
    const value = String(proposal.new_value);
    if (confirmsDeadline(proposal, row)) return { deadline: value, deadline_status: 'confirmed' };
    return { deadline: 'Not specified', deadline_status: 'expected', deadline_expected: value };
}

module.exports = { confirmsDeadline, deadlineColumns };
