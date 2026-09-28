'use client';

import { Fragment, useEffect, useRef, useState, type ReactNode } from 'react';
import Link from 'next/link';
import { Loader2, SendHorizontal, Sparkles } from 'lucide-react';

type ChatMessage = { role: 'user' | 'assistant'; content: string };

const SUGGESTIONS = [
    'I am an SC student in Bihar doing B.Tech, family income ₹2 lakh. What can I apply for?',
    'Scholarships for girls in Class 11 in Karnataka',
    'How do I check my NSP application status?',
    'Which documents do I need for a post-matric scholarship?',
];

// Minimal, safe markdown: links, **bold**, bullet/numbered lists and paragraphs.
// Builds React elements (no innerHTML) and only allows site-relative or https links.
function renderInline(text: string, keyPrefix: string): ReactNode[] {
    const nodes: ReactNode[] = [];
    const pattern = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;
    let last = 0;
    let match: RegExpExecArray | null;
    let i = 0;
    while ((match = pattern.exec(text))) {
        if (match.index > last) nodes.push(text.slice(last, match.index));
        const key = `${keyPrefix}-${i++}`;
        if (match[1] !== undefined) {
            const [label, href] = [match[1], match[2]];
            if (href.startsWith('/') && !href.startsWith('//')) {
                nodes.push(<Link key={key} href={href} className="text-google-blue font-semibold underline underline-offset-2">{label}</Link>);
            } else if (href.startsWith('https://')) {
                nodes.push(<a key={key} href={href} target="_blank" rel="noopener noreferrer nofollow" className="text-google-blue font-semibold underline underline-offset-2">{label}</a>);
            } else {
                nodes.push(label);
            }
        } else {
            nodes.push(<strong key={key}>{match[3]}</strong>);
        }
        last = pattern.lastIndex;
    }
    if (last < text.length) nodes.push(text.slice(last));
    return nodes;
}

function renderMarkdown(text: string): ReactNode {
    const blocks = text.split(/\n{2,}/);
    return blocks.map((block, b) => {
        const lines = block.split('\n').filter((l) => l.trim());
        if (lines.length && lines.every((l) => /^\s*([-*•]|\d+[.)])\s+/.test(l))) {
            const ordered = /^\s*\d/.test(lines[0]);
            const items = lines.map((l, i) => (
                <li key={i}>{renderInline(l.replace(/^\s*([-*•]|\d+[.)])\s+/, ''), `${b}-${i}`)}</li>
            ));
            return ordered
                ? <ol key={b} className="list-decimal pl-5 space-y-1 my-2">{items}</ol>
                : <ul key={b} className="list-disc pl-5 space-y-1 my-2">{items}</ul>;
        }
        return (
            <p key={b} className="my-2 first:mt-0 last:mb-0">
                {lines.map((l, i) => (
                    <Fragment key={i}>
                        {i > 0 && <br />}
                        {renderInline(l.replace(/^#+\s+/, ''), `${b}-${i}`)}
                    </Fragment>
                ))}
            </p>
        );
    });
}

export default function ScholarshipAssistant() {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [busy, setBusy] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }, [messages]);

    async function send(text: string) {
        const question = text.trim();
        if (!question || busy) return;
        const history: ChatMessage[] = [...messages, { role: 'user', content: question }];
        setMessages([...history, { role: 'assistant', content: '' }]);
        setInput('');
        setBusy(true);

        const setReply = (content: string) =>
            setMessages((prev) => [...prev.slice(0, -1), { role: 'assistant', content }]);

        try {
            const res = await fetch('/api/assistant', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ messages: history }),
            });
            if (!res.ok || !res.body) {
                const data = await res.json().catch(() => null);
                setReply(data?.error || 'Sorry, something went wrong. Please try again.');
                return;
            }
            const reader = res.body.getReader();
            const decoder = new TextDecoder();
            let reply = '';
            while (true) {
                const { done, value } = await reader.read();
                if (done) break;
                reply += decoder.decode(value, { stream: true });
                setReply(reply);
            }
        } catch {
            setReply('Network error. Please check your connection and try again.');
        } finally {
            setBusy(false);
        }
    }

    return (
        <div className="flex flex-col h-[70vh] min-h-[480px] border border-gray-200 rounded-2xl bg-white shadow-sm overflow-hidden">
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
                {messages.length === 0 && (
                    <div className="text-center max-w-lg mx-auto pt-6">
                        <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-blue-50 text-google-blue mb-3">
                            <Sparkles className="w-6 h-6" />
                        </div>
                        <p className="text-gray-700 font-semibold mb-1">Ask about scholarships, eligibility, or applying</p>
                        <p className="text-sm text-gray-500 mb-5">Answers come from the scholarships and guides on this site.</p>
                        <div className="grid gap-2 text-left">
                            {SUGGESTIONS.map((s) => (
                                <button
                                    key={s}
                                    onClick={() => send(s)}
                                    className="text-sm text-gray-700 border border-gray-200 rounded-xl px-4 py-2.5 hover:border-google-blue hover:bg-blue-50 transition-colors"
                                >
                                    {s}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
                {messages.map((m, i) => (
                    <div key={i} className={m.role === 'user' ? 'flex justify-end' : 'flex justify-start'}>
                        <div
                            className={
                                m.role === 'user'
                                    ? 'max-w-[85%] rounded-2xl rounded-br-sm bg-google-blue text-white px-4 py-2.5 text-sm whitespace-pre-wrap'
                                    : 'max-w-[85%] rounded-2xl rounded-bl-sm bg-gray-50 border border-gray-100 text-gray-800 px-4 py-3 text-sm leading-relaxed'
                            }
                        >
                            {m.role === 'user' ? (
                                m.content
                            ) : m.content ? (
                                renderMarkdown(m.content)
                            ) : (
                                <span className="inline-flex items-center gap-2 text-gray-500">
                                    <Loader2 className="w-4 h-4 animate-spin" /> Searching scholarships…
                                </span>
                            )}
                        </div>
                    </div>
                ))}
            </div>
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    send(input);
                }}
                className="border-t border-gray-200 p-3 flex gap-2"
            >
                <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    maxLength={2000}
                    placeholder="e.g. Scholarships for OBC students in UP doing B.Com"
                    className="flex-1 min-w-0 rounded-xl border border-gray-300 px-4 py-2.5 text-sm focus:outline-none focus:border-google-blue"
                    aria-label="Ask the scholarship assistant"
                />
                <button
                    type="submit"
                    disabled={busy || !input.trim()}
                    className="inline-flex items-center justify-center rounded-xl bg-google-blue text-white px-4 disabled:opacity-40"
                    aria-label="Send"
                >
                    {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <SendHorizontal className="w-4 h-4" />}
                </button>
            </form>
            <p className="text-[11px] text-gray-400 text-center pb-2 px-3">
                AI answers can be wrong. Always confirm eligibility and deadlines on the official scholarship page.
            </p>
        </div>
    );
}
