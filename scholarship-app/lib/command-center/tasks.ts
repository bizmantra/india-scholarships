/**
 * Tasks and their message threads: the owner's to-do board for each team.
 *
 * The two tables live only in Turso and are created on first use. They are deliberately NOT in the agent
 * sync (SYNCED_TABLES in scripts/push-to-turso.js), so an agent's pull/push never reads, overwrites or
 * clashes with them. Staging gets a copy of them whenever it is refreshed from production.
 */
import { getClient } from '@/lib/db';
import { AGENTS } from './agents';
import { TEAMS } from './teams';
import { rows } from './server';
import { PRIORITIES, STATUS_LABELS, TASK_STATUSES, type Task, type TaskMessage, type TaskPriority, type TaskStatus } from './task-types';

export * from './task-types';

// A problem with what was sent (the routes answer these with HTTP 400)
export class TaskInputError extends Error {}

const DDL = [
    `CREATE TABLE IF NOT EXISTS cc_tasks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        team TEXT NOT NULL,
        title TEXT NOT NULL,
        body TEXT,
        status TEXT NOT NULL DEFAULT 'notstarted',
        priority TEXT NOT NULL DEFAULT 'normal',
        assignee TEXT,
        due_date TEXT,
        parent_id INTEGER,
        created_by TEXT,
        created_at TEXT NOT NULL DEFAULT (datetime('now')),
        updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    'CREATE INDEX IF NOT EXISTS idx_cc_tasks_team ON cc_tasks(team, status)',
    `CREATE TABLE IF NOT EXISTS cc_task_messages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        task_id INTEGER NOT NULL,
        sender TEXT NOT NULL,
        kind TEXT NOT NULL DEFAULT 'comment',
        actor TEXT,
        text TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
    )`,
    'CREATE INDEX IF NOT EXISTS idx_cc_task_messages_task ON cc_task_messages(task_id, id)',
];

let ensured: Promise<void> | null = null;

// Idempotent; runs once per server process, and again later if it failed
export function ensureTaskTables(): Promise<void> {
    const attempt = ensured ?? getClient().batch(DDL, 'write').then(() => undefined);
    ensured = attempt;
    // A failed attempt is forgotten, so the next request tries again
    attempt.catch(() => { if (ensured === attempt) ensured = null; });
    return attempt;
}

const TITLE_MAX = 200;
const TEXT_MAX = 5000;

const label = (id: string | null) => (!id ? 'nobody' : id === 'owner' ? 'you' : AGENTS.find(a => a.id === id)?.label || id);

function cleanText(value: unknown, field: string, max: number, required = false): string | null {
    if (value === undefined || value === null || String(value).trim() === '') {
        if (required) throw new TaskInputError(`${field} is required`);
        return null;
    }
    const text = String(value).trim();
    if (text.length > max) throw new TaskInputError(`${field} must be at most ${max} characters`);
    return text;
}

function cleanAssignee(value: unknown): string | null {
    if (value === undefined || value === null || value === '') return null;
    const id = String(value);
    if (id !== 'owner' && !AGENTS.some(a => a.id === id)) throw new TaskInputError('Unknown assignee');
    return id;
}

function cleanDate(value: unknown): string | null {
    if (value === undefined || value === null || value === '') return null;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(String(value))) throw new TaskInputError('Due date must look like 2026-10-31');
    return String(value);
}

const cleanStatus = (value: unknown): TaskStatus => {
    if (!TASK_STATUSES.includes(value as TaskStatus)) throw new TaskInputError('Unknown status');
    return value as TaskStatus;
};

const cleanPriority = (value: unknown): TaskPriority => {
    if (!PRIORITIES.includes(value as TaskPriority)) throw new TaskInputError('Unknown priority');
    return value as TaskPriority;
};

export async function listTasks(opts: { team?: string; status?: string; limit?: number } = {}): Promise<Task[]> {
    await ensureTaskTables();
    const where: string[] = [];
    const args: (string | number)[] = [];
    if (opts.team) { where.push('t.team = ?'); args.push(opts.team); }
    if (opts.status) { where.push('t.status = ?'); args.push(opts.status); }
    args.push(Math.min(Math.max(opts.limit || 200, 1), 500));
    const res = await getClient().execute({
        sql: `SELECT t.*, (SELECT COUNT(*) FROM cc_task_messages m WHERE m.task_id = t.id AND m.kind != 'system') AS messages
              FROM cc_tasks t ${where.length ? `WHERE ${where.join(' AND ')}` : ''}
              ORDER BY t.updated_at DESC, t.id DESC LIMIT ?`,
        args,
    });
    return rows<Task>(res).map(t => ({ ...t, messages: Number(t.messages) }));
}

export async function getTask(id: number): Promise<{ task: Task; messages: TaskMessage[] } | null> {
    await ensureTaskTables();
    const res = await getClient().execute({ sql: 'SELECT * FROM cc_tasks WHERE id = ?', args: [id] });
    const task = rows<Task>(res)[0];
    if (!task) return null;
    const msgs = await getClient().execute({ sql: 'SELECT * FROM cc_task_messages WHERE task_id = ? ORDER BY id', args: [id] });
    return { task, messages: rows<TaskMessage>(msgs) };
}

export async function createTask(input: Record<string, unknown>, actor: string): Promise<Task> {
    await ensureTaskTables();
    const team = String(input.team || '');
    if (!TEAMS.some(t => t.id === team)) throw new TaskInputError('Unknown team');
    const title = cleanText(input.title, 'Title', TITLE_MAX, true)!;
    const body = cleanText(input.body, 'Details', TEXT_MAX);
    const priority = input.priority === undefined || input.priority === '' ? 'normal' : cleanPriority(input.priority);
    const assignee = cleanAssignee(input.assignee);
    const due = cleanDate(input.due_date);

    const client = getClient();
    const inserted = await client.execute({
        sql: 'INSERT INTO cc_tasks (team, title, body, priority, assignee, due_date, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
        args: [team, title, body, priority, assignee, due, actor],
    });
    const id = Number(inserted.lastInsertRowid);
    await client.execute({
        sql: "INSERT INTO cc_task_messages (task_id, sender, kind, actor, text) VALUES (?, 'system', 'system', ?, ?)",
        args: [id, actor, `Task created${assignee ? `, assigned to ${label(assignee)}` : ''}`],
    });
    return (await getTask(id))!.task;
}

// Changes the given fields; status and assignee changes are written into the thread so the history is readable
export async function updateTask(id: number, patch: Record<string, unknown>, actor: string): Promise<Task | null> {
    const current = await getTask(id);
    if (!current) return null;
    const { task } = current;

    const sets: string[] = [];
    const args: (string | number | null)[] = [];
    const notes: string[] = [];

    if (patch.title !== undefined) { sets.push('title = ?'); args.push(cleanText(patch.title, 'Title', TITLE_MAX, true)); }
    if (patch.body !== undefined) { sets.push('body = ?'); args.push(cleanText(patch.body, 'Details', TEXT_MAX)); }
    if (patch.priority !== undefined) { sets.push('priority = ?'); args.push(cleanPriority(patch.priority)); }
    if (patch.due_date !== undefined) { sets.push('due_date = ?'); args.push(cleanDate(patch.due_date)); }
    if (patch.status !== undefined) {
        const status = cleanStatus(patch.status);
        if (status !== task.status) {
            sets.push('status = ?'); args.push(status);
            notes.push(`Status changed from ${STATUS_LABELS[task.status]} to ${STATUS_LABELS[status]}`);
        }
    }
    if (patch.assignee !== undefined) {
        const assignee = cleanAssignee(patch.assignee);
        if (assignee !== task.assignee) {
            sets.push('assignee = ?'); args.push(assignee);
            notes.push(`Assigned to ${label(assignee)}`);
        }
    }
    if (!sets.length) return task;

    const client = getClient();
    await client.execute({ sql: `UPDATE cc_tasks SET ${sets.join(', ')}, updated_at = datetime('now') WHERE id = ?`, args: [...args, id] });
    for (const note of notes) {
        await client.execute({
            sql: "INSERT INTO cc_task_messages (task_id, sender, kind, actor, text) VALUES (?, 'system', 'system', ?, ?)",
            args: [id, actor, note],
        });
    }
    return (await getTask(id))!.task;
}

export async function addMessage(taskId: number, text: unknown, actor: string, sender = 'owner'): Promise<TaskMessage | null> {
    const body = cleanText(text, 'Message', TEXT_MAX, true)!;
    if (!(await getTask(taskId))) return null;
    const client = getClient();
    const inserted = await client.execute({
        sql: "INSERT INTO cc_task_messages (task_id, sender, kind, actor, text) VALUES (?, ?, 'comment', ?, ?)",
        args: [taskId, sender, actor, body],
    });
    await client.execute({ sql: "UPDATE cc_tasks SET updated_at = datetime('now') WHERE id = ?", args: [taskId] });
    const res = await client.execute({ sql: 'SELECT * FROM cc_task_messages WHERE id = ?', args: [Number(inserted.lastInsertRowid)] });
    return rows<TaskMessage>(res)[0];
}
