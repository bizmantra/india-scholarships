// Names and shapes shared by the server code (tasks.ts) and the screens. Pure data: safe to import in the browser.

export const TASK_STATUSES = ['notstarted', 'ongoing', 'blocked', 'completed', 'rejected'] as const;
export type TaskStatus = (typeof TASK_STATUSES)[number];

export const STATUS_LABELS: Record<TaskStatus, string> = {
    notstarted: 'Not started',
    ongoing: 'Ongoing',
    blocked: 'Blocked',
    completed: 'Completed',
    rejected: 'Rejected',
};

export const PRIORITIES = ['low', 'normal', 'high'] as const;
export type TaskPriority = (typeof PRIORITIES)[number];

export interface Task {
    id: number;
    team: string;
    title: string;
    body: string | null;
    status: TaskStatus;
    priority: TaskPriority;
    assignee: string | null; // 'owner' or an agent id
    due_date: string | null; // YYYY-MM-DD
    parent_id: number | null;
    created_by: string | null;
    created_at: string; // UTC, "YYYY-MM-DD HH:MM:SS"
    updated_at: string;
    messages?: number;
}

export interface TaskMessage {
    id: number;
    task_id: number;
    sender: string; // 'owner', an agent id, or 'system'
    kind: 'comment' | 'system' | 'progress' | 'question' | 'approval' | 'result';
    actor: string | null;
    text: string;
    created_at: string;
}
