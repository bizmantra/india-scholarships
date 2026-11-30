// Scholarship deadline status for Study Abroad pages. Dates are compared as calendar days in India (IST).
// Kept free of DB imports so it can be unit tested.

export function todayIST(now: Date = new Date()): string {
    return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}

// Same rule as the country scholarship pages: open through the deadline day, closed from the next day.
// A missing or non-date value is never called closed, and an always-open scholarship never closes.
export function isDeadlinePassed(s: { deadline?: string | null; always_open?: number | null }, today: string = todayIST()): boolean {
    if (s.always_open === 1) return false;
    const day = s.deadline?.match(/^\d{4}-\d{2}-\d{2}/)?.[0];
    return !!day && day < today;
}

/** The deadline as a link block shows it. The stored date is printed unchanged. */
export function deadlineLabel(s: { deadline?: string | null; always_open?: number | null }, today: string = todayIST()): string | null {
    if (!s.deadline) return null;
    return `${isDeadlinePassed(s, today) ? 'Closed · ' : ''}Deadline ${s.deadline}`;
}
