import { NextResponse } from 'next/server';
import { addMessage, TaskInputError } from '@/lib/command-center/tasks';
import { currentActor } from '@/lib/command-center/server';

export const dynamic = 'force-dynamic';

// { text } → the owner's comment on the task
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const raw = (await params).id;
        const body = await request.json().catch(() => ({}));
        const message = /^\d+$/.test(raw) ? await addMessage(Number(raw), body.text, await currentActor()) : null;
        if (!message) return NextResponse.json({ error: 'Task not found' }, { status: 404 });
        return NextResponse.json({ message }, { status: 201 });
    } catch (error) {
        const status = error instanceof TaskInputError ? 400 : 500;
        return NextResponse.json({ error: (error as Error).message }, { status });
    }
}
