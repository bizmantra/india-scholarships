import test from 'node:test';
import assert from 'node:assert/strict';
import { deadlineLabel, isDeadlinePassed, todayIST } from './deadlines.ts';

test('today is the calendar day in India, not UTC', () => {
    assert.equal(todayIST(new Date('2026-11-30T18:29:59Z')), '2026-11-30');
    assert.equal(todayIST(new Date('2026-11-30T18:30:00Z')), '2026-12-01');
});

test('a past deadline is labelled closed and its date is unchanged', () => {
    assert.equal(deadlineLabel({ deadline: '2026-10-06' }, '2026-12-01'), 'Closed · Deadline 2026-10-06');
});

test('a scholarship stays open on its deadline day and closes the next day', () => {
    assert.equal(isDeadlinePassed({ deadline: '2026-12-01' }, '2026-12-01'), false);
    assert.equal(isDeadlinePassed({ deadline: '2026-12-01' }, '2026-12-02'), true);
    assert.equal(isDeadlinePassed({ deadline: '2026-12-01T23:59:00' }, '2026-12-01'), false);
});

test('future deadlines have no closed label', () => {
    assert.equal(deadlineLabel({ deadline: '2027-01-31' }, '2026-12-01'), 'Deadline 2027-01-31');
});

test('missing, non-date and always-open deadlines are never closed', () => {
    assert.equal(deadlineLabel({ deadline: null }, '2026-12-01'), null);
    assert.equal(isDeadlinePassed({}, '2026-12-01'), false);
    assert.equal(isDeadlinePassed({ deadline: 'Rolling' }, '2026-12-01'), false);
    assert.equal(isDeadlinePassed({ deadline: '2026-10-06', always_open: 1 }, '2026-12-01'), false);
});
