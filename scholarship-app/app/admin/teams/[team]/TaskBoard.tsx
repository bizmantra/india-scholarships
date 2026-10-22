'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Loader2, MessageSquare, Plus } from 'lucide-react';
import { agentLabel, agentsOfTeam } from '@/lib/command-center/agents';
import { STATUS_LABELS, TASK_STATUSES, type Task } from '@/lib/command-center/task-types';
import { timeAgo } from '@/lib/command-center/time';
import { api } from '../../agents/orchestrator';

const assigneeName = (id: string | null) => (!id ? 'Unassigned' : id === 'owner' ? 'You' : agentLabel(id));

// The team's tasks as columns by status, with a small form to add one
export default function TaskBoard({ teamId }: { teamId: string }) {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [adding, setAdding] = useState(false);
    const [saving, setSaving] = useState(false);
    const [form, setForm] = useState({ title: '', body: '', assignee: '', priority: 'normal' });
    const agents = agentsOfTeam(teamId);

    const load = useCallback(async () => {
        try {
            const r = await api<{ tasks: Task[] }>(`tasks?team=${teamId}`);
            setTasks(r.tasks);
            setError('');
        } catch (e) {
            setError((e as Error).message);
        } finally {
            setLoading(false);
        }
    }, [teamId]);

    useEffect(() => {
        load();
        const timer = setInterval(() => { if (document.visibilityState === 'visible') load(); }, 30000);
        return () => clearInterval(timer);
    }, [load]);

    const create = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.title.trim()) { setError('Give the task a title'); return; }
        setSaving(true);
        try {
            await api('tasks', { method: 'POST', body: JSON.stringify({ team: teamId, ...form }) });
            setForm({ title: '', body: '', assignee: '', priority: 'normal' });
            setAdding(false);
            await load();
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setSaving(false);
        }
    };

    const field = 'w-full rounded-lg border border-cc-border bg-cc-bg px-3 py-2 text-sm text-cc-text placeholder:text-cc-faint focus:border-blue-600 focus:outline-none';

    return (
        <section>
            <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-bold text-cc-text">Tasks</h2>
                <button onClick={() => { setAdding(a => !a); setError(''); }}
                    className="flex items-center gap-1.5 rounded-lg border border-cc-border-strong px-3 py-1.5 text-xs font-bold text-cc-text hover:bg-cc-raised">
                    <Plus className="h-3.5 w-3.5" />New task
                </button>
            </div>

            {adding && (
                <form onSubmit={create} className="mb-3 space-y-2 rounded-xl border border-cc-border bg-cc-panel p-4">
                    <input value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="What needs doing?" maxLength={200} className={field} autoFocus />
                    <textarea value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} placeholder="Details (optional)" rows={3} maxLength={5000} className={field} />
                    <div className="flex flex-wrap items-center gap-2">
                        <select value={form.assignee} onChange={e => setForm({ ...form, assignee: e.target.value })} className={`${field} sm:w-auto`} aria-label="Assign to">
                            <option value="">Unassigned</option>
                            <option value="owner">You</option>
                            {agents.map(a => <option key={a.id} value={a.id}>{a.label}</option>)}
                        </select>
                        <select value={form.priority} onChange={e => setForm({ ...form, priority: e.target.value })} className={`${field} sm:w-auto`} aria-label="Priority">
                            <option value="low">Low priority</option>
                            <option value="normal">Normal priority</option>
                            <option value="high">High priority</option>
                        </select>
                        <button type="submit" disabled={saving} className="rounded-lg bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-500 disabled:opacity-40">
                            {saving ? 'Adding…' : 'Add task'}
                        </button>
                        <button type="button" onClick={() => setAdding(false)} className="px-2 py-2 text-xs text-cc-muted hover:text-cc-text">Cancel</button>
                    </div>
                </form>
            )}
            {error && <p className="mb-2 rounded-lg border border-rose-500/30 bg-rose-500/10 p-2 text-xs text-cc-bad">{error}</p>}

            {loading ? <Loader2 className="h-4 w-4 animate-spin text-cc-muted" /> : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
                    {TASK_STATUSES.map(status => {
                        const column = tasks.filter(t => t.status === status);
                        return (
                            <div key={status} className="min-w-0 rounded-xl border border-cc-border bg-cc-panel p-2">
                                <div className="mb-2 flex items-center justify-between px-1 text-xs font-bold text-cc-muted">
                                    <span>{STATUS_LABELS[status]}</span><span>{column.length}</span>
                                </div>
                                <div className="space-y-2">
                                    {column.map(t => (
                                        <Link key={t.id} href={`/admin/tasks/${t.id}`}
                                            className="block rounded-lg border border-cc-border bg-cc-bg p-2.5 hover:border-cc-border-strong">
                                            <div className="text-sm font-bold text-cc-text">{t.title}</div>
                                            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] text-cc-muted">
                                                <span>{assigneeName(t.assignee)}</span>
                                                {t.priority === 'high' && <span className="font-bold text-cc-bad">High</span>}
                                                {Number(t.messages) > 0 && <span className="flex items-center gap-0.5"><MessageSquare className="h-3 w-3" />{t.messages}</span>}
                                                <span className="text-cc-faint">{timeAgo(t.updated_at)}</span>
                                            </div>
                                        </Link>
                                    ))}
                                    {column.length === 0 && <p className="px-1 py-2 text-[11px] text-cc-faint">Nothing here.</p>}
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
