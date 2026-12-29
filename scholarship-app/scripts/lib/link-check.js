/**
 * Are a scholarship's links still there? Only two answers count as broken: the page is gone (404 / 410) or the
 * website does not exist (no DNS record, checked with two public resolvers). Everything else that fails, such as a
 * site that blocks automated visits, times out or has a certificate problem, is "could not check".
 */
const dns = require('node:dns').promises;
const { splitUrls } = require('./source-tiers');

const AGENT_NAME = 'Mozilla/5.0 (compatible; scholarship-link-check)';

/** status: an HTTP number, or null with error = { code }; domainExists: false only when DNS says so. */
function classify({ status, error, domainExists = true }) {
    if (status === 404 || status === 410) return { state: 'broken', why: `page not found (${status})` };
    if (status >= 200 && status < 400) return { state: 'ok', why: '' };
    if (status) return { state: 'unchecked', why: `answered ${status}` };
    if (!domainExists) return { state: 'broken', why: 'website does not exist' };
    return { state: 'unchecked', why: error?.code || 'no answer' };
}

async function domainExists(host) {
    let missing = 0;
    for (const server of ['8.8.8.8', '1.1.1.1']) {
        const resolver = new dns.Resolver({ timeout: 5000, tries: 2 });
        resolver.setServers([server]);
        try {
            await resolver.resolve4(host);
            return true;
        } catch (e) {
            if (e.code !== 'ENOTFOUND') return true; // no IPv4 record, or the resolver failed: not proof
            missing++;
        }
    }
    return missing < 2;
}

async function checkUrl(url, { fetchImpl = fetch, timeoutMs = 25000 } = {}) {
    try {
        const res = await fetchImpl(url, { headers: { 'User-Agent': AGENT_NAME }, redirect: 'follow', signal: AbortSignal.timeout(timeoutMs) });
        await res.body?.cancel();
        return classify({ status: res.status });
    } catch (error) {
        let host = '';
        try { host = new URL(url).hostname; } catch { return { state: 'broken', why: 'not a web address' }; }
        return classify({ error: error.cause || error, domainExists: await domainExists(host) });
    }
}

/** The addresses in a link field. Fields holding only a sentence give none: the site never links to those. */
const linksIn = value => splitUrls(value).slice(0, 1);

module.exports = { classify, checkUrl, linksIn };
