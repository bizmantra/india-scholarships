/**
 * Heading and lead-in for the "How to Apply" section of a scholarship page.
 *
 * `application_mode` is free text, and labels such as "Form-only" sit on schemes that use an
 * online portal. So we only say "online" or "offline" when the label does, and otherwise
 * leave it to the scheme's own steps.
 */
export function getApplyIntro(applicationMode?: string | null, stepGuide?: string | null) {
    const mode = (applicationMode ?? '').trim();
    const hasOfflinePart = /offline|hard copy/i.test(mode);
    const heading = hasOfflinePart ? 'How to Apply' : 'How to Apply Online';

    if (!stepGuide?.trim()) {
        return { heading, text: 'Check the official website for how to apply.' };
    }
    if (hasOfflinePart) {
        return { heading, text: 'Some or all of this process may be offline. Follow the steps below and keep your documents ready.' };
    }
    if (/^online\b/i.test(mode)) {
        return { heading, text: 'This process is online. Follow the steps below and keep your documents ready.' };
    }
    return { heading, text: 'Follow the steps below and keep your documents ready.' };
}
