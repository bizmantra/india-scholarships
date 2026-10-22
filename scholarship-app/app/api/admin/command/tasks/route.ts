import { NextResponse } from 'next/server';
import { createTask, listTasks, TaskInputError } from '@/lib/command-center/tasks';
import { currentActor } from '@/lib/command-center/server';

export const dynamic = 'force-dynamic';

// ?team=&status=&limit= → the tasks, most recently touched first
export async function GET(request: Request) {
    try {
        const q = new URL(request.url).searchParams;
        const tasks = await listTasks({
            team: q.get('team') || undefined,
            status: q.get('status') || undefined,
            limit: Number(q.get('limit')) || undefined,
        });
        return NextResponse.json({ tasks });
    } catch (error) {
        return NextResponse.json({ error: (error as Error).message }, { status: 500 });
    }
}

// { team, title, body?, priority?, assignee?, due_date? } → the new task
export async function POST(request: Request) {
    try {
        const input = await request.json().catch(() => ({}));
        const task = await createTask(input, await currentActor());
        return NextResponse.json({ task }, { status: 201 });
    } catch (error) {
        const status = error instanceof TaskInputError ? 400 : 500;
        return NextResponse.json({ error: (error as Error).message }, { status });
    }
}
