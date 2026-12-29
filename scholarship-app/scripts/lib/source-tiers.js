/**
 * What kind of site a source page is on, and so what it can prove (see docs/SCHOLARSHIP_SOURCES.md).
 *
 *   official    government or academic site (.gov.in, .nic.in, .edu, .ac.in): proves anything
 *   provider    any other site not listed below, ASSUMED to be the provider's own: proves anything
 *               (a weak guess: unknown listing sites land here until added to the lists below)
 *   platform    application platforms that host scholarships for providers (Buddy4Study, Vidyasaarathi):
 *               prove the scholarship exists, its apply link and usually its deadline
 *   aggregator  explainer / listing sites: prove it exists and point to the official page, never a number on their own
 *   news        press coverage: a lead only
 *   coaching    coaching institutes and ed-tech: never a source
 *   invalid     not a real source page: our own site (a citation of ourselves proves nothing), an unresolved
 *               Google search redirect, or something that is not a web address
 */
const COACHING = [
    'allen.ac.in', 'allen.in', 'fiitjee.com', 'aakash.ac.in', 'srichaitanya.net', 'pw.live', 'madeeasy.in', 'byjus.com',
    'unacademy.com', 'vedantu.com', 'alsias.net',
];
const PLATFORMS = ['buddy4study.com', 'b4s.in', 'vidyasaarathi.co.in'];
const AGGREGATORS = ['govtschemes.in', 'collegedunia.com', 'shiksha.com', 'careers360.com', 'jagranjosh.com', 'scholarshipsinindia.com', 'internshala.com', 'leverageedu.com', 'unstop.com'];
const NEWS = ['indiatoday.in', 'timesofindia.indiatimes.com', 'hindustantimes.com', 'ndtv.com', 'news18.com', 'wikipedia.org', 'youtube.com'];

// Our own site and Google's search redirects can never be a source
const NOT_SOURCES = ['indiascholarships.in', 'vertexaisearch.cloud.google.com'];

const onList = (host, list) => list.some(d => host === d || host.endsWith('.' + d));

function hostOf(url) {
    try { return new URL(String(url).trim()).hostname.replace(/^www\./, '').toLowerCase(); } catch { return ''; }
}

// Every web address in a text field. Research answers sometimes join several with commas, which would
// otherwise be graded by the first one alone. Splits only before "http", so commas inside an address are kept.
function splitUrls(value) {
    return String(value ?? '').split(/(?:[\s,;]|%20)+(?=https?:\/)/)
        .map(u => u.trim().replace(/^(https?:)\/(?!\/)/, '$1//').split(/\s/)[0].replace(/[,;]+$/, ''))
        .filter(u => /^https?:\/\//.test(u));
}

// The most trustworthy address in a text field, or '' when none can be a source
function bestUrl(value) {
    return splitUrls(value).filter(u => sourceTier(u) !== 'invalid')
        .sort((a, b) => TIER_RANK[sourceTier(a)] - TIER_RANK[sourceTier(b)])[0] || '';
}

function sourceTier(url) {
    const host = hostOf(url);
    if (!host || onList(host, NOT_SOURCES)) return 'invalid';
    if (onList(host, COACHING)) return 'coaching';
    if (onList(host, PLATFORMS)) return 'platform';
    if (onList(host, AGGREGATORS)) return 'aggregator';
    if (onList(host, NEWS)) return 'news';
    if (/(^|\.)(gov\.in|nic\.in|edu|ac\.in|edu\.in)$/.test(host)) return 'official';
    return 'provider';
}

// Is the page on a government site, or on the site this scholarship already gives as its own?
function isOwnOrGovernment(url, row) {
    const host = hostOf(url);
    if (!host || !['official', 'provider'].includes(sourceTier(url))) return false;
    if (/(^|\.)(gov\.in|nic\.in)$/.test(host)) return true;
    // Anyone can post on these, so a listed link there proves nothing
    if (/(^|\.)(facebook|instagram|x|twitter|linkedin|scribd|medium|blogspot|wordpress|google|telegram|t)\.(com|me)$/.test(host)) return false;
    const own = `${row?.official_source || ''} ${row?.apply_url || ''}`.split(/[\s,]+/).map(hostOf).filter(Boolean);
    return own.some(o => o === host || host.endsWith('.' + o) || o.endsWith('.' + host));
}

// True when a source field cites addresses and every one of them is our own site or a search redirect.
// A note with no web address in it ("checked by phone") is not judged.
function citesOnlyNonSources(value) {
    const urls = splitUrls(value);
    return urls.length > 0 && urls.every(u => sourceTier(u) === 'invalid');
}

// Tiers that can point to a scholarship but cannot be the final word on a fact
const isSecondaryTier = tier => ['platform', 'aggregator', 'news'].includes(tier);
// Best first: used to prefer the more trustworthy of two answers
const TIER_RANK = { official: 0, provider: 1, platform: 2, aggregator: 3, news: 4, coaching: 5, invalid: 6 };

// The two links of a new record, one address each: never a joined list or a Google search redirect.
// Values with no web address in them (such as a bare "scholarships.gov.in") are left alone.
function cleanLinks({ apply_url, official_source }) {
    const one = (value, pick) => (/https?:\//.test(value ?? '') ? pick(value) || null : value ?? null);
    const official = one(official_source, bestUrl);
    return { official_source: official, apply_url: one(apply_url, v => splitUrls(v).find(u => sourceTier(u) !== 'invalid')) || official };
}

module.exports = { isOwnOrGovernment, citesOnlyNonSources, sourceTier, splitUrls, bestUrl, cleanLinks, isSecondaryTier, hostOf, TIER_RANK, COACHING, PLATFORMS, AGGREGATORS, NEWS };
