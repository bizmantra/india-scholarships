import test from 'node:test';
import assert from 'node:assert/strict';
import { simpleMarkdownToHtml } from '../articles.ts';
import { markdownToPlainText, mergeQuoteBoxes, normalizeQuotedMarkdown } from './markdown.ts';

const render = (md: string) => mergeQuoteBoxes(simpleMarkdownToHtml(normalizeQuotedMarkdown(md)));
const visibleText = (html: string) => html.replace(/<[^>]+>/g, '\n');

test('a heading and bullets inside a quote render as one box without raw symbols', () => {
    const html = render('Intro.\n\n> ### 📋 CHECKLIST\n> * DAY 1: ARRIVE\n> * • Buy a SIM.\n> * - State your degree.\n> * 2. Mathematics\n\n## Next');
    assert.doesNotMatch(visibleText(html), /###|\*/);
    assert.equal(html.match(/<blockquote/g)?.length, 1);
    for (const line of ['📋 CHECKLIST</strong>', '• DAY 1: ARRIVE', '• Buy a SIM.', '• State your degree.', '2. Mathematics']) assert.ok(html.includes(line), line);
    assert.match(html, /<h2 id="next"/);
});

test('quotes separated by a blank line stay separate', () => {
    assert.equal(render('> One\n\n> Two').match(/<blockquote/g)?.length, 2);
});

test('no line marker is left behind after a callout box', () => {
    const html = render('> 💡 Tip\n> More detail\n> ⚠️ Warning');
    assert.doesNotMatch(html, /\u0001/);
    assert.match(html, /bg-amber-50[\s\S]*More detail[\s\S]*bg-rose-50/);
});

test('headings and bold text outside quotes are untouched', () => {
    const md = '### Title\n\n> A **bold** quote';
    assert.equal(normalizeQuotedMarkdown(md), md);
});

test('FAQ answers become plain text', () => {
    assert.equal(
        markdownToPlainText('> ### 📋 MODEL RESPONSE\n> * Bad Answer: "Jobs."\n> * Read the **[Loan Guide](/a/b)** and *Anmeldung*.'),
        '📋 MODEL RESPONSE\n• Bad Answer: "Jobs."\n• Read the Loan Guide and Anmeldung.',
    );
});

test('ordinary FAQ text is unchanged', () => {
    const text = 'Show €992 a month - or ₹45 Lakhs (5 * 9 is #1).';
    assert.equal(markdownToPlainText(text), text);
});
