// Daily INR per AUD for the Australia calculator, read from the Reserve Bank of Australia
// exchange-rate table. RBI/FBIL does not publish AUD, so this is the official rupee source.
// Nothing is stored as an sa_facts row: the rate changes every day.

export const RBA_RATES_URL = 'https://www.rba.gov.au/statistics/frequency/exchange-rates.html';

export interface RbaRate {
    rate: number;       // INR per 1 AUD
    asOf: string;       // YYYY-MM-DD
    live: boolean;
    sourceUrl: string;
}

// Last value read by hand from the RBA table on 23 December 2026. Used only when the live read fails.
export const RBA_FALLBACK = { rate: 60.29, asOf: '2026-12-23' };

const MONTHS: Record<string, string> = {
    jan: '01', feb: '02', mar: '03', apr: '04', may: '05', jun: '06',
    jul: '07', aug: '08', sep: '09', oct: '10', nov: '11', dec: '12',
};

const parseRbaDate = (text: string): string | null => {
    const m = /(\d{1,2})\s+([A-Za-z]{3})\s+(\d{4})/.exec(text);
    if (!m) return null;
    const month = MONTHS[m[2].toLowerCase()];
    if (!month) return null;
    return `${m[3]}-${month}-${String(Number(m[1])).padStart(2, '0')}`;
};

/** Reads the Indian rupee row and the latest column date from the RBA exchange-rate table. */
export function parseRbaAudInr(html: string): { rate: number; asOf: string } | null {
    const row = /<tr[^>]*id=["']INR["'][^>]*>([\s\S]*?)<\/tr>/i.exec(html);
    if (!row) return null;
    const cells = [...row[1].matchAll(/<td[^>]*>\s*([0-9]+(?:\.[0-9]+)?)\s*<\/td>/gi)].map(m => Number(m[1]));
    const rate = cells.filter(n => Number.isFinite(n)).pop();
    if (rate == null) return null;

    const header = /<thead[\s\S]*?<\/thead>/i.exec(html);
    const dates = header ? [...header[0].matchAll(/(\d{1,2}\s+[A-Za-z]{3}\s+\d{4})/g)].map(m => parseRbaDate(m[1])).filter(Boolean) as string[] : [];
    const asOf = dates.pop();
    if (!asOf) return null;
    return { rate, asOf };
}

export function plausibleRbaRate(rate: number): boolean {
    return Number.isFinite(rate) && rate > RBA_FALLBACK.rate * 0.7 && rate < RBA_FALLBACK.rate * 1.3;
}

export async function getRbaAudInr(fetchImpl: typeof fetch = fetch): Promise<RbaRate> {
    const fallback: RbaRate = { ...RBA_FALLBACK, live: false, sourceUrl: RBA_RATES_URL };
    try {
        const res = await fetchImpl(RBA_RATES_URL, {
            signal: AbortSignal.timeout(8000),
            headers: { 'user-agent': 'india-scholarships-fx/1.0 (+https://www.indiascholarships.in)' },
            next: { revalidate: 86400 },
        } as RequestInit);
        if (!res.ok) return fallback;
        const parsed = parseRbaAudInr(await res.text());
        if (!parsed || !plausibleRbaRate(parsed.rate)) return fallback;
        return { rate: parsed.rate, asOf: parsed.asOf, live: true, sourceUrl: RBA_RATES_URL };
    } catch {
        return fallback;
    }
}
