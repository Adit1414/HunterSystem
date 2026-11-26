// Each new streak can earn these milestones again.
export function isStreakMilestone(streak) {
    if (streak === 5 || streak === 10) return true;
    if (!Number.isSafeInteger(streak) || streak < 15) return false;
    let milestone = 15;
    while (milestone < streak) milestone *= 2;
    return milestone === streak;
}
