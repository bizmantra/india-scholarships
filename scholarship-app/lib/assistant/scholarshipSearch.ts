import { getClient, parseCasteField } from '@/lib/db';

// Structured retrieval over the scholarships table for the website assistant.
// The catalog is small (~500 rows) and its taxonomy columns are free-text, so we
// load a light projection once and filter in JS rather than fighting LIKE clauses.

interface CatalogRow {
    slug: string;
    title: string;
    provider: string;
    provider_type: string;
    state: string;
    level: string;
    caste: string[];
    gender: string;
    course_stream: string;
    amount_annual: number;
    amount_description: string;
    income_limit: number;
    min_marks: number;
    deadline: string;
    always_open: boolean;
    scope: string;
    search_text: string;
    priority: number;
}

const CACHE_TTL_MS = 10 * 60 * 1000;
let catalogCache: { rows: CatalogRow[]; loadedAt: number } | null = null;

async function loadCatalog(): Promise<CatalogRow[]> {
    if (catalogCache && Date.now() - catalogCache.loadedAt < CACHE_TTL_MS) {
        return catalogCache.rows;
    }
    const res = await getClient().execute(`
        SELECT slug, title, provider, provider_type, state, level, caste, gender, course_stream,
               amount_annual, amount_description, income_limit, min_marks, deadline, always_open,
               scholarship_scope, keywords, tags, priority_score
        FROM scholarships
        WHERE status = 'Active'
    `);
    const rows: CatalogRow[] = res.rows.map((r: any) => ({
        slug: String(r.slug),
        title: String(r.title || ''),
        provider: String(r.provider || ''),
        provider_type: String(r.provider_type || ''),
        state: String(r.state || '').trim() || 'All India',
        level: String(r.level || ''),
        caste: parseCasteField(r.caste),
        gender: String(r.gender || 'All'),
        course_stream: String(r.course_stream || '').replace(/[\[\]"]/g, ''),
        amount_annual: Number(r.amount_annual) || 0,
        amount_description: String(r.amount_description || ''),
        income_limit: Number(r.income_limit) || 0,
        min_marks: Number(r.min_marks) || 0,
        deadline: String(r.deadline || ''),
        always_open: Number(r.always_open) === 1,
        scope: String(r.scholarship_scope || 'domestic'),
        search_text: [r.title, r.provider, r.keywords, r.tags, r.course_stream, r.level]
            .filter(Boolean)
            .join(' ')
            .toLowerCase(),
        priority: Number(r.priority_score) || 50,
    }));
    catalogCache = { rows, loadedAt: Date.now() };
    return rows;
}

export const EDUCATION_LEVELS = [
    'School (Class 1-10)',
    'Class 11-12',
    'Diploma/ITI',
    'Undergraduate',
    'Postgraduate',
    'PhD/Research',
] as const;

// Free-text level values in the DB mention these fragments.
const LEVEL_SYNONYMS: Record<(typeof EDUCATION_LEVELS)[number], string[]> = {
    'School (Class 1-10)': ['class 1', 'class 5', 'class 6', 'class 8', 'class 9', 'class 10', 'pre-matric', 'pre matric', 'school'],
    'Class 11-12': ['class 11', 'class 12', 'higher secondary', 'intermediate', 'post-matric', 'post matric', 'school'],
    'Diploma/ITI': ['diploma', 'iti', 'polytechnic', 'vocational'],
    Undergraduate: ['ug', 'undergraduate', 'graduation', 'graduate', 'bachelor', 'degree', 'b.tech', 'college', 'post-matric', 'post matric'],
    Postgraduate: ['pg', 'postgraduate', 'post graduate', 'master', 'm.tech', 'mba', 'post-matric', 'post matric'],
    'PhD/Research': ['phd', 'ph.d', 'doctoral', 'research', 'fellowship'],
};

export interface ScholarshipFilters {
    state?: string;
    category?: string;
    education_level?: (typeof EDUCATION_LEVELS)[number];
    gender?: 'Female' | 'Male';
    annual_family_income?: number;
    keyword?: string;
    provider_type?: 'Government' | 'Private' | 'Corporate';
    international_only?: boolean;
    include_closed?: boolean;
    limit?: number;
}

function matchesLevel(level: string, wanted: (typeof EDUCATION_LEVELS)[number]): boolean {
    const l = level.toLowerCase();
    if (!l || l.includes('all levels') || l === 'all') return true;
    return LEVEL_SYNONYMS[wanted].some((syn) => new RegExp(`(^|[^a-z])${syn.replace('.', '\\.')}([^a-z]|$)`).test(l));
}

function isOpen(row: CatalogRow, today: string): boolean {
    if (row.always_open) return true;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(row.deadline)) return true; // unknown deadline: don't hide it
    return row.deadline >= today;
}

export async function searchScholarshipsForAssistant(filters: ScholarshipFilters) {
    const rows = await loadCatalog();
    const today = new Date().toISOString().slice(0, 10);
    const limit = Math.min(Math.max(filters.limit ?? 8, 1), 15);
    const keywordTerms = (filters.keyword || '')
        .toLowerCase()
        .split(/\s+/)
        .filter((t) => t.length > 1);

    const matches = rows.filter((row) => {
        if (filters.state) {
            const s = row.state.toLowerCase();
            if (s !== 'all india' && !s.includes(filters.state.toLowerCase())) return false;
        }
        if (filters.category) {
            const wanted = filters.category.toLowerCase();
            const castes = row.caste.map((c) => c.toLowerCase());
            if (castes.length && !castes.some((c) => c === wanted || c === 'all' || c.includes('all categories'))) return false;
        }
        if (filters.education_level && !matchesLevel(row.level, filters.education_level)) return false;
        if (filters.gender === 'Male' && /female|girl|women/i.test(row.gender)) return false;
        if (filters.annual_family_income && row.income_limit > 0 && row.income_limit < filters.annual_family_income) return false;
        if (filters.provider_type && !row.provider_type.toLowerCase().includes(filters.provider_type.toLowerCase())) return false;
        if (filters.international_only && row.scope !== 'international') return false;
        if (!filters.include_closed && !isOpen(row, today)) return false;
        if (keywordTerms.length && !keywordTerms.every((t) => row.search_text.includes(t))) return false;
        return true;
    });

    // Schemes targeted at this exact profile (their state, their category, girls-only) beat
    // generic All-India / all-category ones; then editorial priority, then amount.
    const relevance = (row: CatalogRow) => {
        let score = 0;
        if (filters.state && row.state.toLowerCase() !== 'all india') score += 3;
        if (filters.category && row.caste.some((c) => c.toLowerCase() === filters.category!.toLowerCase())) score += 2;
        if (filters.gender === 'Female' && /female|girl|women/i.test(row.gender)) score += 2;
        return score;
    };
    matches.sort((a, b) => relevance(b) - relevance(a) || b.priority - a.priority || b.amount_annual - a.amount_annual);

    return {
        total_matches: matches.length,
        today,
        results: matches.slice(0, limit).map((r) => ({
            title: r.title,
            url: `/scholarships/${r.slug}`,
            slug: r.slug,
            provider: r.provider,
            state: r.state,
            level: r.level,
            categories: r.caste.join(', ') || 'Not specified',
            gender: r.gender,
            annual_amount_inr: r.amount_annual || null,
            amount_note: r.amount_description.slice(0, 160) || undefined,
            family_income_limit_inr: r.income_limit || 'No limit / not specified',
            min_marks_percent: r.min_marks || undefined,
            deadline: r.always_open ? 'Open year-round' : r.deadline || 'Not announced',
        })),
    };
}

const DETAIL_COLUMNS = [
    'title', 'slug', 'provider', 'provider_type', 'state', 'level', 'caste', 'gender', 'course_stream',
    'amount_annual', 'amount_description', 'benefits', 'income_limit', 'min_marks', 'age_limit',
    'residency_requirement', 'docs_needed', 'application_mode', 'apply_url', 'deadline',
    'deadline_description', 'step_guide', 'selection', 'renewal', 'last_verified', 'official_source',
    'helpline', 'special_conditions', 'status',
];

function clip(value: unknown, max = 1500): unknown {
    if (typeof value !== 'string') return value;
    return value.length > max ? `${value.slice(0, max)}…` : value;
}

export async function getScholarshipDetailsForAssistant(slug: string) {
    const res = await getClient().execute({
        sql: `SELECT ${DETAIL_COLUMNS.join(', ')} FROM scholarships WHERE slug = ? LIMIT 1`,
        args: [slug],
    });
    const row = res.rows[0] as Record<string, unknown> | undefined;
    if (!row) return null;
    const details: Record<string, unknown> = { url: `/scholarships/${slug}` };
    for (const col of DETAIL_COLUMNS) {
        const value = row[col];
        if (value !== null && value !== undefined && value !== '') details[col] = clip(value);
    }
    return details;
}
