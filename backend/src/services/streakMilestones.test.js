import test from 'node:test';
import assert from 'node:assert/strict';
import { isStreakMilestone } from './streakMilestones.js';

test('blessings are awarded at 5, 10, 15 and successive doublings of 15', () => {
    const expected = new Set([5, 10, 15, 30, 60, 120, 240]);
    for (let streak = 0; streak <= 250; streak++) {
        assert.equal(isStreakMilestone(streak), expected.has(streak), `streak ${streak}`);
    }
});

test('a rebuilt streak can earn the same milestone again', () => {
    const streaks = [0, 1, 2, 3, 4, 5, 5, 0, 1, 2, 3, 4, 5];
    const awarded = streaks.filter((streak, i) =>
        i > 0 && streak > streaks[i - 1] && isStreakMilestone(streak)
    );
    assert.deepEqual(awarded, [5, 5]);
});
