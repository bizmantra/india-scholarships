import test from 'node:test';
import assert from 'node:assert/strict';
import { getApplyIntro } from './apply-intro.ts';

const STEPS = '1. Open the portal.';

test('online labels say online, without repeating the label', () => {
    for (const mode of ['Online', 'Online via chevening.org/apply', 'Online (Two Portals)', 'Online (as part of admission process)']) {
        const { heading, text } = getApplyIntro(mode, STEPS);
        assert.equal(heading, 'How to Apply Online');
        assert.match(text, /^This process is online\./);
    }
});

test('offline and mixed labels never claim the process is online', () => {
    for (const mode of ['Offline', 'Online/Offline', 'Online | Offline', 'Online and Offline', 'Online + Hard Copy', 'Offline via Anganwadi',
        'Online (Embassy Track) / Offline (University Track, direct to university)']) {
        const { heading, text } = getApplyIntro(mode, STEPS);
        assert.equal(heading, 'How to Apply');
        assert.match(text, /may be offline/);
    }
});

test('unclear or missing labels leave it to the steps', () => {
    for (const mode of [null, undefined, '', 'Form-only', 'Exam', 'Not Specified', 'Through Dean/Institute']) {
        assert.equal(getApplyIntro(mode, STEPS).text, 'Follow the steps below and keep your documents ready.');
    }
});

test('a page with no steps does not point to steps', () => {
    for (const mode of ['Online', 'Offline', 'Not Specified']) {
        assert.equal(getApplyIntro(mode, null).text, 'Check the official website for how to apply.');
    }
});
