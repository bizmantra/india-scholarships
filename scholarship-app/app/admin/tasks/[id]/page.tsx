'use client';

import React, { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ArrowLeft, Loader2, Send } from 'lucide-react';
import { agentLabel, agentsOfTeam } from '@/lib/command-center/agents';
import { teamById } from '@/lib/command-center/teams';
import { PRIORITIES, STATUS_LABELS, TASK_STATUSES, type Task, type TaskMessage } from '@/lib/command-center/task-types';
import { timeAgo } from '@/lib/command-center/time';
import { api } from '../../agents/orchestrator';

const senderName = (m: TaskMessage) => (m.sender === 'owner' ? 'You' : m.sender === 'system' ? 'System' : agentLabel(m.sender));

// One task: its status, who has it, and the conversation about it
export default function TaskPage() {
    const { id } = useParams<{ id: string }>();
    const [task, setTask] = useState<Task | null>(null);
    const [messages, setMessages] = useState<TaskMessage[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [text, setText] = useState('');
    const [sending, setSending] = useState(false);
    const bottom = useRef<HTMLDivElement>(null);
    const lastCount = useRef(0);

    const load = useCallback(async () => {
        try {
            const r = await api<{ task: Task; messages: TaskMessage[] }>(`tasks/${id}`);
            setTask(r.task);
            setMessages(r.messages);
            setError('');
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setLoading(false);
        }
    }, [id]);

    useEffect(() => {
        load();
        const timer = setInterval(() => { if (document.visibilityState === 'visible') load(); }, 15000);
        return () => clearInterval(timer);
    }, [load]);

    // Scroll to the newest message only when one arrives
    useEffect(() => {
        if (messages.length > lastCount.current) bottom.current?.scrollIntoView({ behavior: 'smooth' });
        lastCount.current = messages.length;
    }, [messages.length]);

    const change = async (patch: Record<string, string>) => {
        try {
            await api(`tasks/${id}`, { method: 'PATCH', body: JSON.stringify(patch) });
            await load();
        } catch (e) {
            setError((e as Error).message);
        }
    };

    const send = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!text.trim()) return;
        setSending(true);
        try {
            await api(`tasks/${id}/messages`, { method: 'POST', body: JSON.stringify({ text }) });
            setText('');
            await load();
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setSending(false);
        }
    };

    if (loading) return <Loader2 className="h-4 w-4 animate-spin text-cc-muted" />;
    if (!task) {
        return (
            <div className="space-y-2">
                <h1 className="text-xl font-black text-cc-text">Task not found</h1>
                {error && <p className="text-xs text-cc-muted">{error}</p>}
                <Link href="/admin/agents" className="text-sm text-blue-600 hover:underline">Back to the Inbox</Link>
            </div>
        );
    }

    const team = teamById(task.team);
    const select = 'rounded-lg border border-cc-border bg-cc-bg px-3 py-2 text-sm text-cc-text focus:border-blue-600 focus:outline-none';

    return (
        <div className="mx-auto flex max-w-3xl flex-col gap-5">
            <div>
                <Link href={`/admin/teams/${task.team}`} className="inline-flex items-center gap-1 text-xs text-cc-muted hover:text-cc-text">
                    <ArrowLeft className="h-3.5 w-3.5" />{team?.label || 'Team'}
                </Link>
                <h1 className="mt-1 text-xl font-black text-cc-text">{task.title}</h1>
                <p className="text-xs text-cc-faint">Task {task.id} · created {timeAgo(task.created_at)}</p>
            </div>

            {error && <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-xs text-cc-bad">{error}</p>}

            <div className="flex flex-wrap gap-3 rounded-xl border border-cc-border bg-cc-panel p-4">
                <label className="flex flex-col gap-1 text-[11px] font-bold text-cc-muted">Status
                    <select value={task.status} onChange={e => change({ status: e.target.value })} className={select}>
                        {TASK_STATUSES.map(s => <option key={s} value={s}>{STATUS_LABELS[s]}</option>)}
                    </select>
                </label>
                <label className="flex flex-col gap-1 text-[11px] font-bold text-cc-muted">Assigned to
                    <select value={task.assignee || ''} onChange={e => change({ assignee: e.target.value })} className={select}>
                        <option value="">Unassigned</option>
                        <option value="owner">You</option>
                        {agentsOfTeam(task.team).map(a => <option key={a.id} value={a.id}>{a.label}</option>)}
                    </select>
                </label>
                <label className="flex flex-col gap-1 text-[11px] font-bold text-cc-muted">Priority
                    <select value={task.priority} onChange={e => change({ priority: e.target.value })} className={select}>
                        {PRIORITIES.map(p => <option key={p} value={p}>{p[0].toUpperCase() + p.slice(1)}</option>)}
                    </select>
                </label>
            </div>

            {task.body && <p className="whitespace-pre-wrap rounded-xl border border-cc-border bg-cc-panel p-4 text-sm text-cc-text-2">{task.body}</p>}

            <section>
                <h2 className="mb-2 text-sm font-bold text-cc-text">Conversation</h2>
                <div className="space-y-2">
                    {messages.map(m => m.kind === 'system' ? (
                        <p key={m.id} className="px-1 text-center text-[11px] text-cc-faint">{m.text} · {timeAgo(m.created_at)}</p>
                    ) : (
                        <div key={m.id} className={`max-w-[90%] rounded-xl border p-3 ${m.sender === 'owner' ? 'ml-auto border-blue-600/30 bg-blue-600/10' : 'border-cc-border bg-cc-panel'}`}>
                            <div className="mb-1 text-[11px] text-cc-muted"><span className="font-bold">{senderName(m)}</span> · {timeAgo(m.created_at)}</div>
                            <p className="whitespace-pre-wrap text-sm text-cc-text">{m.text}</p>
                        </div>
                    ))}
                    <div ref={bottom} />
                </div>
                <form onSubmit={send} className="mt-3 flex items-end gap-2">
                    <textarea value={text} onChange={e => setText(e.target.value)} rows={2} maxLength={5000} placeholder="Write a note or a reply…"
                        className="min-w-0 flex-1 rounded-xl border border-cc-border bg-cc-panel px-4 py-2.5 text-sm text-cc-text placeholder:text-cc-faint focus:border-blue-600 focus:outline-none" />
                    <button type="submit" disabled={sending || !text.trim()} aria-label="Send"
                        className="rounded-xl bg-blue-600 p-2.5 text-white hover:bg-blue-500 disabled:opacity-40">
                        <Send className="h-4 w-4" />
                    </button>
                </form>
            </section>
        </div>
    );
}
