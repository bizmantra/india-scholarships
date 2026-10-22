// "5 min ago" for a UTC timestamp as the database stores it ("YYYY-MM-DD HH:MM:SS")
export const timeAgo = (utc: string) => {
    const then = new Date(utc.replace(' ', 'T') + 'Z').getTime();
    const mins = Math.max(0, Math.round((Date.now() - then) / 60000));
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins} min ago`;
    if (mins < 60 * 24) return `${Math.round(mins / 60)} h ago`;
    return `${Math.round(mins / 60 / 24)} d ago`;
};
