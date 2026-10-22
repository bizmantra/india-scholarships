import { NextResponse } from 'next/server';
import { getTask, TaskInputError, updateTask } from '@/lib/command-center/tasks';
import { currentActor } from '@/lib/command-center/server';

export const dynamic = 'force-dynamic';

const parseId = (value: string) => (/^\d+$/.test(value) ? Number(value) : null);

// One task with its whole message thread
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const id = parseId((await params).id);
        const found = id ? await getTask(id) : null;
        if (!found) return NextResponse.json({ error: 'Task not found' }, { status: 404 });
        return NextResponse.json(found);
    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 500 });
    }
}

// Any of { status, assignee, title, body, priority, due_date }
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const id = parseId((await params).id);
        const patch = await request.json().catch(() => ({}));
        const task = id ? await updateTask(id, patch, await currentActor()) : null;
        if (!task) return NextResponse.json({ error: 'Task not found' }, { status: 404 });
        return NextResponse.json({ task });
    } catch (error) {
        const status = error instanceof TaskInputError ? 400 : 500;
        return NextResponse.json({ error: (error as Error).message }, { status });
    }
}
