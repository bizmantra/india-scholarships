import fs from 'fs';
import path from 'path';
import { PORTALS_DATA } from '@/lib/portalsData';

// Keyword (BM25) search over the site's guides, pillars, portal guides and news.
// The corpus is ~150 documents, so an in-memory index built on first use is plenty.

interface Section {
    docTitle: string;
    url: string;
    kind: 'guide' | 'pillar' | 'portal' | 'news';
    heading: string;
    text: string;
    tf: Map<string, number>;
    length: number;
}

const SOURCES: { dir: string; kind: Section['kind']; urlPrefix: string }[] = [
    // Articles and pillars are served under /guides/ (see redirects in next.config.ts).
    { dir: 'content/articles', kind: 'guide', urlPrefix: '/guides/' },
    { dir: 'content/pillars', kind: 'pillar', urlPrefix: '/guides/' },
    { dir: 'content/news', kind: 'news', urlPrefix: '/news/' },
];

const STOPWORDS = new Set(
    'a an and are as at be by can do does for from how i if in is it its me my of on or the to what when where which who why will with you your this that there their about get need'.split(' '),
);

function tokenize(text: string): string[] {
    return text
        .toLowerCase()
        .split(/[^a-z0-9ऀ-ॿ]+/)
        .filter((t) => t.length > 1 && !STOPWORDS.has(t));
}

function frontmatterValue(frontmatter: string, key: string): string | undefined {
    const m = new RegExp(`^${key}:\\s*["']?(.+?)["']?\\s*$`, 'm').exec(frontmatter);
    return m?.[1];
}

function stripMarkdown(md: string): string {
    return md
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/!\[[^\]]*\]\([^)]*\)/g, '')
        .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
        .replace(/[*_`>#|]/g, ' ')
        .replace(/-{3,}/g, ' ')
        .replace(/[ \t]+/g, ' ')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}

let index: { sections: Section[]; df: Map<string, number>; avgLength: number } | null = null;

function makeSection(docTitle: string, url: string, kind: Section['kind'], heading: string, text: string): Section {
    const tokens = tokenize(`${docTitle} ${docTitle} ${heading} ${text}`);
    const tf = new Map<string, number>();
    for (const t of tokens) tf.set(t, (tf.get(t) || 0) + 1);
    return { docTitle, url, kind, heading, text, tf, length: tokens.length };
}

function portalSections(): Section[] {
    return Object.values(PORTALS_DATA).flatMap((p) => {
        const url = `/guides/${p.id}`;
        const title = p.fullTitle;
        const h = p.helpline;
        return [
            makeSection(title, url, 'portal', 'Overview',
                `${p.name} (${p.state}). ${p.description} Official site: ${p.officialUrl}. Helpline: ${h.phone}, ${h.email}, ${h.hours}. Other names: ${p.aliases.join(', ')}.`),
            makeSection(title, url, 'portal', 'Login and registration steps',
                p.loginSteps.map((s) => `${s.step}. ${s.title}: ${s.desc}`).join('\n')),
            makeSection(title, url, 'portal', 'How to check application status',
                p.statusSteps.map((s, i) => `${i + 1}. ${s.title}: ${s.desc}`).join('\n')),
            makeSection(title, url, 'portal', 'Documents required',
                p.documents.map((d) => `${d.name} (${d.format}) - ${d.note}`).join('\n')),
            makeSection(title, url, 'portal', 'FAQs',
                p.faqs.map((f) => `Q: ${f.q}\nA: ${f.a}`).join('\n')),
        ].filter((s) => s.text.length >= 40);
    });
}

function buildIndex() {
    const sections: Section[] = portalSections();
    for (const source of SOURCES) {
        const dir = path.join(process.cwd(), source.dir);
        if (!fs.existsSync(dir)) continue;
        for (const file of fs.readdirSync(dir)) {
            if (!file.endsWith('.md')) continue;
            const raw = fs.readFileSync(path.join(dir, file), 'utf8');
            const fm = /^---\s*[\r\n]+([\s\S]*?)[\r\n]+---\s*[\r\n]+([\s\S]*)$/.exec(raw);
            const frontmatter = fm?.[1] ?? '';
            const body = fm?.[2] ?? raw;
            const slug = frontmatterValue(frontmatter, 'slug') || file.replace(/\.md$/, '');
            const docTitle = frontmatterValue(frontmatter, 'title') || slug;
            const url = source.urlPrefix + slug;

            // One section per H2 so results point at the relevant part of long guides.
            const parts = body.split(/^##\s+/m);
            parts.forEach((part, i) => {
                const heading = i === 0 ? 'Introduction' : part.split('\n')[0].trim();
                const text = stripMarkdown(i === 0 ? part : part.slice(part.indexOf('\n') + 1));
                if (text.length < 40) return;
                sections.push(makeSection(docTitle, url, source.kind, heading, text));
            });
        }
    }
    const df = new Map<string, number>();
    for (const s of sections) for (const t of s.tf.keys()) df.set(t, (df.get(t) || 0) + 1);
    const avgLength = sections.reduce((sum, s) => sum + s.length, 0) / Math.max(sections.length, 1);
    return { sections, df, avgLength };
}

export function searchGuides(query: string, limit = 4) {
    index ??= buildIndex();
    const { sections, df, avgLength } = index;
    const terms = [...new Set(tokenize(query))];
    if (!terms.length) return [];

    const k1 = 1.2;
    const b = 0.75;
    const N = sections.length;
    const scored = sections
        .map((s) => {
            let score = 0;
            for (const t of terms) {
                const f = s.tf.get(t);
                if (!f) continue;
                const idf = Math.log(1 + (N - (df.get(t) || 0) + 0.5) / ((df.get(t) || 0) + 0.5));
                score += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * s.length) / avgLength)));
            }
            return { s, score };
        })
        .filter((x) => x.score > 0)
        .sort((a, b) => b.score - a.score);

    // At most two sections per document so one long guide doesn't crowd out the rest.
    const perDoc = new Map<string, number>();
    const results = [];
    for (const { s } of scored) {
        const used = perDoc.get(s.url) || 0;
        if (used >= 2) continue;
        perDoc.set(s.url, used + 1);
        results.push({
            title: s.docTitle,
            url: s.url,
            type: s.kind,
            section: s.heading,
            excerpt: s.text.length > 1200 ? `${s.text.slice(0, 1200)}…` : s.text,
        });
        if (results.length >= Math.min(Math.max(limit, 1), 8)) break;
    }
    return results;
}
