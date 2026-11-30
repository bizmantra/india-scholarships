// Fixes for Markdown that the site's lightweight converter (simpleMarkdownToHtml in lib/articles.ts)
// would otherwise print as raw symbols. Kept free of DB imports so it can be unit tested.

// Marks a quoted line that continues the quote above it, so the two can share one box
const CONTINUES = '\u0001';

// The converter handles headings and bullets only at the start of a line, not inside a "> " quote.
// There, a heading becomes a bold line and a bullet becomes a "•".
export const normalizeQuotedMarkdown = (md: string) =>
    md
        .replace(/^> *#{1,6} +(.*?)\s*$/gm, '> **$1**')
        .replace(/^> *[*-] +(?:[-•] +|(?=\d+[.)] ))/gm, m => (/[-•] +$/.test(m) ? '> • ' : '> '))
        .replace(/^> *[*-] +/gm, '> • ')
        .replace(/(?<=^>.*\n)> (?!💡|⚠️)(?=\S)/gmu, `> ${CONTINUES}`);

// The converter makes one box per quoted line (and loses the blank lines between quotes),
// so only the marked lines are joined to the box above
export const mergeQuoteBoxes = (html: string) =>
    html.replace(/<\/blockquote>\n<blockquote [^>]*>\u0001/g, '<br />').replaceAll(CONTINUES, '');

// FAQ answers are shown (and sent to search engines) as plain text, so Markdown is removed.
// Line breaks are kept.
export const markdownToPlainText = (md: string) =>
    md
        .replace(/^[ \t]*(?:>[ \t]*)+/gm, '')
        .replace(/^[ \t]*#{1,6}[ \t]+/gm, '')
        .replace(/^[ \t]*-{3,}[ \t]*$/gm, '')
        .replace(/^[ \t]*[*-][ \t]+(?:[-•][ \t]+)?/gm, '• ')
        .replace(/\[([^\]]+)\]\([^)\s]+\)/g, '$1')
        .replace(/\*\*(.+?)\*\*/g, '$1')
        .replace(/(^|[\s("])\*(?!\s)([^*\n]+?)(?<!\s)\*(?=$|[\s).,;:!?"])/gm, '$1$2')
        .replace(/`([^`\n]+)`/g, '$1')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
