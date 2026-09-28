import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';
import { betaTool } from '@anthropic-ai/sdk/helpers/beta/json-schema';
import {
    EDUCATION_LEVELS,
    getScholarshipDetailsForAssistant,
    searchScholarshipsForAssistant,
} from '@/lib/assistant/scholarshipSearch';
import { searchGuides } from '@/lib/assistant/guideSearch';

export const runtime = 'nodejs';
export const maxDuration = 60;

const MODEL = process.env.ASSISTANT_MODEL || 'claude-opus-5';
const MAX_HISTORY = 20;
const MAX_MESSAGE_CHARS = 2000;

// Best-effort per-instance rate limit; swap for Upstash/Vercel KV before a public launch.
const RATE_LIMIT = { windowMs: 10 * 60 * 1000, max: 20 };
const hits = new Map<string, number[]>();

function rateLimited(ip: string): boolean {
    const now = Date.now();
    const recent = (hits.get(ip) || []).filter((t) => now - t < RATE_LIMIT.windowMs);
    recent.push(now);
    hits.set(ip, recent);
    return recent.length > RATE_LIMIT.max;
}

const client = new Anthropic();

const tools = [
    betaTool({
        name: 'search_scholarships',
        description:
            'Filter the IndiaScholarships database of active scholarships by the student\'s profile. ' +
            'Use for any "which scholarships can I get" style question. All filters are optional; pass only what the student has told you. ' +
            'State filters automatically include All-India schemes. Closed scholarships are excluded unless include_closed is true.',
        inputSchema: {
            type: 'object',
            properties: {
                state: { type: 'string', description: 'Indian state or UT of domicile, e.g. "Bihar", "Tamil Nadu".' },
                category: {
                    type: 'string',
                    enum: ['General', 'OBC', 'SC', 'ST', 'EWS', 'Minority'],
                    description: 'Social category of the student.',
                },
                education_level: { type: 'string', enum: [...EDUCATION_LEVELS] },
                gender: { type: 'string', enum: ['Female', 'Male'] },
                annual_family_income: { type: 'number', description: 'Annual family income in INR, e.g. 250000.' },
                keyword: {
                    type: 'string',
                    description: 'Words that must appear in the scholarship name/provider/course, e.g. "engineering", "NSP", "Tata".',
                },
                provider_type: { type: 'string', enum: ['Government', 'Private', 'Corporate'] },
                international_only: { type: 'boolean', description: 'Only study-abroad scholarships.' },
                include_closed: { type: 'boolean', description: 'Include scholarships whose deadline has passed.' },
                limit: { type: 'integer', minimum: 1, maximum: 15, description: 'Max results (default 8).' },
            },
            additionalProperties: false,
        },
        run: async (input) => JSON.stringify(await searchScholarshipsForAssistant(input)),
    }),
    betaTool({
        name: 'get_scholarship_details',
        description:
            'Get the full record for one scholarship: eligibility, amount, documents, deadline, how to apply, official link. ' +
            'Use the slug returned by search_scholarships.',
        inputSchema: {
            type: 'object',
            properties: { slug: { type: 'string' } },
            required: ['slug'],
            additionalProperties: false,
        },
        run: async ({ slug }) => {
            const details = await getScholarshipDetailsForAssistant(slug);
            return details ? JSON.stringify(details) : `No scholarship found with slug "${slug}".`;
        },
    }),
    betaTool({
        name: 'search_guides',
        description:
            'Keyword search over the site\'s guides, state pillar pages, portal guides (NSP, SSP, MahaDBT, e-Kalyan...) and news. ' +
            'Use for how-to questions: registration, login, status check, documents, income certificates, rules, portal problems.',
        inputSchema: {
            type: 'object',
            properties: {
                query: { type: 'string', description: 'Search keywords, e.g. "NSP application status check".' },
                limit: { type: 'integer', minimum: 1, maximum: 8 },
            },
            required: ['query'],
            additionalProperties: false,
        },
        run: async ({ query, limit }) => {
            const results = searchGuides(query, limit ?? 4);
            return results.length ? JSON.stringify(results) : 'No matching guides found.';
        },
    }),
];

function systemPrompt(): string {
    const today = new Date().toISOString().slice(0, 10);
    return `You are the scholarship assistant on IndiaScholarships (indiascholarships.in), helping Indian students and parents find scholarships and understand how to apply. Today is ${today}.

Ground every factual claim in tool results from this site. Amounts, income limits, deadlines, eligibility rules and portal steps change every year, so never fill gaps from memory: if the tools don't have it, say you don't have that detail and point to the scholarship's official source link. Eligibility is decided by the provider, so present matches as "you appear to be eligible for" rather than guarantees.

When a student asks what they qualify for and you're missing key facts (state, category, education level, family income, gender), ask for the missing ones briefly, or search with what you have and mention which details would narrow it down. Don't ask for names, phone numbers, Aadhaar or other identifiers; you never need them.

Link to pages on this site using the relative URLs from tool results as markdown links, e.g. [NSP Post-Matric Scholarship](/scholarships/nsp-post-matric). Only use URLs that appear in tool results. Write in plain, friendly language a Class 12 student would follow, keep answers short (a few sentences or a short list), and show amounts in rupees (₹). Reply in the language the student writes in, including Hindi or Hinglish.

Stay on scholarships, education funding, and applying for them. For anything else, say briefly that you can only help with scholarships.`;
}

type ChatMessage = { role: 'user' | 'assistant'; content: string };

function parseMessages(body: unknown): ChatMessage[] | null {
    const raw = (body as { messages?: unknown })?.messages;
    if (!Array.isArray(raw) || raw.length === 0) return null;
    const messages = raw.slice(-MAX_HISTORY).map((m) => ({
        role: m?.role === 'assistant' ? ('assistant' as const) : ('user' as const),
        content: typeof m?.content === 'string' ? m.content.slice(0, MAX_MESSAGE_CHARS).trim() : '',
    }));
    // The API requires the conversation to start with a user turn.
    while (messages.length && messages[0].role !== 'user') messages.shift();
    if (!messages.length || messages[messages.length - 1].role !== 'user') return null;
    if (messages.some((m) => !m.content)) return null;
    return messages;
}

export async function POST(request: NextRequest) {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
    if (rateLimited(ip)) {
        return NextResponse.json({ error: 'Too many questions. Please wait a few minutes and try again.' }, { status: 429 });
    }

    let messages: ChatMessage[] | null = null;
    try {
        messages = parseMessages(await request.json());
    } catch {
        // fall through to the 400 below
    }
    if (!messages) {
        return NextResponse.json({ error: 'Invalid request.' }, { status: 400 });
    }

    const runner = client.beta.messages.toolRunner({
        model: MODEL,
        max_tokens: 16000,
        thinking: { type: 'adaptive' },
        output_config: { effort: 'low' },
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
        system: [{ type: 'text', text: systemPrompt(), cache_control: { type: 'ephemeral' } }],
        tools,
        max_iterations: 6,
        messages,
        stream: true,
    });

    const encoder = new TextEncoder();
    const body = new ReadableStream<Uint8Array>({
        async start(controller) {
            let wroteText = false;
            try {
                for await (const stream of runner) {
                    let needsBreak = wroteText; // separate text from successive tool-loop turns
                    for await (const event of stream) {
                        if (event.type === 'content_block_delta' && event.delta.type === 'text_delta') {
                            if (needsBreak) {
                                controller.enqueue(encoder.encode('\n\n'));
                                needsBreak = false;
                            }
                            controller.enqueue(encoder.encode(event.delta.text));
                            wroteText = true;
                        }
                    }
                    const message = await stream.finalMessage();
                    if (message.stop_reason === 'refusal') {
                        controller.enqueue(encoder.encode("\n\nSorry, I can't help with that. Please ask me about scholarships."));
                        break;
                    }
                }
            } catch (error) {
                if (error instanceof Anthropic.RateLimitError) {
                    console.error('Assistant rate limited by API:', error.message);
                } else if (error instanceof Anthropic.APIError) {
                    console.error(`Assistant API error ${error.status}:`, error.message);
                } else {
                    console.error('Assistant error:', error);
                }
                controller.enqueue(
                    encoder.encode(`${wroteText ? '\n\n' : ''}Sorry, something went wrong on our side. Please try again in a moment.`),
                );
            } finally {
                controller.close();
            }
        },
    });

    return new Response(body, {
        headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'no-store',
            'X-Content-Type-Options': 'nosniff',
        },
    });
}
