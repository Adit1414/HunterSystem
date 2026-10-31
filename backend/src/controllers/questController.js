import { randomUUID } from 'crypto';
import db from '../config/database.js';
import Quest from '../models/Quest.js';
import User from '../models/User.js';
import { calculateQuestXP } from '../services/progressionEngine.js';
import { generateQuestRewards, HOURGLASS_OF_REBIRTH } from '../services/rewardGenerator.js';
import { generateQuestFlavor } from '../services/aiFlavorGenerator.js';
import { GAME_CONSTANTS } from '../config/gameConstants.js';

const getIstDateString = (date = new Date()) => {
    const istOffsetMs = 5.5 * 60 * 60 * 1000;
    return new Date(date.getTime() + istOffsetMs).toISOString().split('T')[0];
};

export const getAllQuests = async (req, res) => {
    try {
        const userId = req.dbUserId;
        const user = await User.getById(userId);
        const userLevel = user ? user.level : 1;

        const { status, difficulty, type } = req.query;
        const quests = await Quest.getAll({ status, difficulty, type, user_id: userId });

        // Add calculated XP to each quest
        const dailyPenaltyDisabled = !!(user?.daily_penalty_disabled);
        const enhancedQuests = quests.map(quest => ({
            ...quest,
            calculated_xp: calculateQuestXP(quest, userLevel, { completedOnTime: false, recentEasyQuests: 0, dailyPenaltyDisabled })
        }));

        res.json({ quests: enhancedQuests });
    } catch (error) {
        console.error('Error fetching quests:', error);
        res.status(500).json({ error: 'Failed to fetch quests' });
    }
};

export const getDailyQuests = async (req, res) => {
    try {
        const userId = req.dbUserId;
        const user = await User.getById(userId);
        const userLevel = user ? user.level : 1;

        const quests = await Quest.getAll({ type: 'daily', user_id: userId });

        // Add calculated XP to each quest
        const dailyPenaltyDisabled = !!(user?.daily_penalty_disabled);
        const enhancedQuests = quests.map(quest => ({
            ...quest,
            calculated_xp: calculateQuestXP(quest, userLevel, { completedOnTime: false, recentEasyQuests: 0, dailyPenaltyDisabled })
        }));

        const now = new Date();
        const istOffsetMs = 5.5 * 60 * 60 * 1000;
        const istNow = new Date(now.getTime() + istOffsetMs);
        const istMidnight = new Date(istNow);
        istMidnight.setUTCHours(24, 0, 0, 0);

        const msToMidnight = istMidnight.getTime() - istNow.getTime();
        const resetAtDate = new Date(istMidnight.getTime() - istOffsetMs);

        res.json({
            quests: enhancedQuests,
            msToMidnight,
            resetAt: resetAtDate.toISOString()
        });
    } catch (error) {
        console.error('Error fetching daily quests:', error);
        res.status(500).json({ error: 'Failed to fetch daily quests' });
    }
};

export const getArchivedQuests = async (req, res) => {
    try {
        const quests = await Quest.getArchived(10, req.dbUserId);
        res.json({ quests });
    } catch (error) {
        console.error('Error fetching archived quests:', error);
        res.status(500).json({ error: 'Failed to fetch archived quests' });
    }
};

export const getQuestById = async (req, res) => {
    try {
        const userId = req.dbUserId;
        const user = await User.getById(userId);
        const userLevel = user ? user.level : 1;

        const quest = await Quest.getById(req.params.id, userId);
        if (!quest) return res.status(404).json({ error: 'Quest not found' });

        const dailyPenaltyDisabled = !!(user?.daily_penalty_disabled);
        const enhancedQuest = {
            ...quest,
            calculated_xp: calculateQuestXP(quest, userLevel, { completedOnTime: false, recentEasyQuests: 0, dailyPenaltyDisabled })
        };

        res.json({ quest: enhancedQuest });
    } catch (error) {
        console.error('Error fetching quest:', error);
        res.status(500).json({ error: 'Failed to fetch quest' });
    }
};

export const createQuest = async (req, res) => {
    try {
        const userId = req.dbUserId;
        const { title, description, difficulty, dueDate, attribute, recurrenceIntervalDays } = req.body;
        if (!title || !difficulty) return res.status(400).json({ error: 'Title and difficulty are required' });

        const validDifficulties = Object.keys(GAME_CONSTANTS.XP_REWARDS);
        if (!validDifficulties.includes(difficulty)) return res.status(400).json({ error: 'Invalid difficulty level' });

        const xpReward = GAME_CONSTANTS.XP_REWARDS[difficulty];
        let finalDescription = description;
        if (!description || description.trim() === '') {
            finalDescription = await generateQuestFlavor(title, difficulty);
        }

        let finalDueDate = dueDate;
        if (!finalDueDate && recurrenceIntervalDays) {
            const date = new Date();
            date.setDate(date.getDate() + parseInt(recurrenceIntervalDays, 10));
            finalDueDate = date.toISOString();
        }

        const questId = randomUUID();
        await Quest.create({
            id: questId,
            user_id: userId,
            title,
            description: finalDescription,
            difficulty,
            xp_reward: xpReward,
            due_date: finalDueDate,
            attribute: attribute || 'strength',
            recurrence_interval_days: recurrenceIntervalDays ? parseInt(recurrenceIntervalDays, 10) : null
        });

        const user = await User.getById(userId);
        const userLevel = user ? user.level : 1;

        const quest = await Quest.getById(questId, userId);
        const dailyPenaltyDisabled = !!(user?.daily_penalty_disabled);
        const enhancedQuest = {
            ...quest,
            calculated_xp: calculateQuestXP(quest, userLevel, { completedOnTime: false, recentEasyQuests: 0, dailyPenaltyDisabled })
        };

        res.status(201).json({ quest: enhancedQuest });
    } catch (error) {
        console.error('Error creating quest:', error);
        res.status(500).json({ error: 'Failed to create quest' });
    }
};

export const updateQuest = async (req, res) => {
    try {
        const userId = req.dbUserId;
        const { title, description, difficulty, dueDate, status, recurrenceIntervalDays } = req.body;
        const quest = await Quest.getById(req.params.id, userId);
        if (!quest) return res.status(404).json({ error: 'Quest not found' });
        if (quest.status !== 'active') return res.status(400).json({ error: 'Cannot edit completed or failed quests' });

        const updates = {};
        if (title !== undefined) updates.title = title;
        if (description !== undefined) updates.description = description;
        if (dueDate !== undefined) updates.due_date = dueDate;
        if (recurrenceIntervalDays !== undefined) updates.recurrence_interval_days = recurrenceIntervalDays === null ? null : parseInt(recurrenceIntervalDays, 10);

        if (difficulty !== undefined) {
            const validDifficulties = Object.keys(GAME_CONSTANTS.XP_REWARDS);
            if (!validDifficulties.includes(difficulty)) return res.status(400).json({ error: 'Invalid difficulty level' });
            updates.difficulty = difficulty;
            updates.xp_reward = GAME_CONSTANTS.XP_REWARDS[difficulty];
        }

        if (Object.keys(updates).length === 0) return res.status(400).json({ error: 'No fields to update' });

        await Quest.update(req.params.id, updates);

        const user = await User.getById(userId);
        const userLevel = user ? user.level : 1;

        const updatedQuest = await Quest.getById(req.params.id, userId);
        const dailyPenaltyDisabled = !!(user?.daily_penalty_disabled);
        const enhancedQuest = {
            ...updatedQuest,
            calculated_xp: calculateQuestXP(updatedQuest, userLevel, { completedOnTime: false, recentEasyQuests: 0, dailyPenaltyDisabled })
        };
        res.json({ quest: enhancedQuest });
    } catch (error) {
        console.error('Error updating quest:', error);
        res.status(500).json({ error: 'Failed to update quest' });
    }
};

export const updateDailyQuest = async (req, res) => {
    try {
        const userId = req.dbUserId;
        const { title, description, difficulty } = req.body;
        const quest = await Quest.getById(req.params.id, userId);
        if (!quest) return res.status(404).json({ error: 'Quest not found' });
        if (quest.type !== 'daily') return res.status(400).json({ error: 'This endpoint is only for daily quests' });
        if (quest.status !== 'active') return res.status(400).json({ error: 'Cannot edit completed daily quests' });

        const updates = {};
        if (title !== undefined && title.trim() !== '') updates.title = title.trim();
        if (description !== undefined && description.trim() !== '') updates.description = description.trim();
        
        if (difficulty !== undefined) {
            const validDifficulties = Object.keys(GAME_CONSTANTS.XP_REWARDS);
            if (!validDifficulties.includes(difficulty)) return res.status(400).json({ error: 'Invalid difficulty level' });
            updates.difficulty = difficulty;
            updates.xp_reward = GAME_CONSTANTS.XP_REWARDS[difficulty];
        }

        if (Object.keys(updates).length === 0) return res.status(400).json({ error: 'No fields to update' });

        await Quest.update(req.params.id, updates);

        const user = await User.getById(userId);
        const userLevel = user ? user.level : 1;

        const updatedQuest = await Quest.getById(req.params.id, userId);
        const dailyPenaltyDisabled = !!(user?.daily_penalty_disabled);
        const enhancedQuest = {
            ...updatedQuest,
            calculated_xp: calculateQuestXP(updatedQuest, userLevel, { completedOnTime: false, recentEasyQuests: 0, dailyPenaltyDisabled })
        };
        res.json({ quest: enhancedQuest });
    } catch (error) {
        console.error('Error updating daily quest:', error);
        res.status(500).json({ error: 'Failed to update daily quest' });
    }
};

export const deleteQuest = async (req, res) => {
    try {
        const quest = await Quest.getById(req.params.id, req.dbUserId);
        if (!quest) return res.status(404).json({ error: 'Quest not found' });

        await Quest.delete(req.params.id);
        res.json({ message: 'Quest deleted successfully' });
    } catch (error) {
        console.error('Error deleting quest:', error);
        res.status(500).json({ error: 'Failed to delete quest' });
    }
};

export const completeQuest = async (req, res) => {
    try {
        const userId = req.dbUserId;
        const quest = await Quest.getById(req.params.id, userId);
        if (!quest) return res.status(404).json({ error: 'Quest not found' });
        if (quest.status !== 'active') return res.status(400).json({ error: 'Quest is not active' });

        const user = await User.getById(userId);
        const completedOnTime = quest.due_date ? new Date() <= new Date(quest.due_date) : false;
        const recentEasyQuests = await Quest.getRecentEasyQuests(userId);
        const recentCount = recentEasyQuests ? recentEasyQuests.count : 0;

        const dailyPenaltyDisabled = !!(user?.daily_penalty_disabled);
        const xpGained = calculateQuestXP(quest, user.level, { completedOnTime, recentEasyQuests: recentCount, dailyPenaltyDisabled });
        const xpResult = await User.addXp(user.id, xpGained, quest.attribute || 'strength');

        const specialRewards = [];
        if (xpResult.leveledUp) {
            let lvl = user.level + 1;
            for (let i = 0; i < xpResult.levelsGained; i++, lvl++) {
                if (lvl % 10 === 0) specialRewards.push({ type: 'legendary_choice', message: `Level ${lvl} Milestone!` });
                else if (lvl % 5 === 0) specialRewards.push({ type: 'guaranteed_rare', message: `Level ${lvl} Milestone!` });
            }
        }

        const oldStats = await User.getStats(userId);
        const oldStreak = oldStats.streak;
        let newStreak = oldStreak;
        
        if (quest.type === 'daily') {
            const istOffsetMs = 5.5 * 60 * 60 * 1000;
            const istNow = new Date(Date.now() + istOffsetMs);
            const todayStr = istNow.toISOString().split('T')[0];
            const simHistory = { ...oldStats.history };
            simHistory[todayStr] = (simHistory[todayStr] || 0) + 1;
            
            let simStreak = 0;
            let checkDate = null;
            const istYesterday = new Date(istNow.getTime() - 86400000);
            const yesterdayStr = istYesterday.toISOString().split('T')[0];
            
            if (simHistory[todayStr] >= 3) {
                checkDate = new Date(istNow);
            } else if (simHistory[yesterdayStr] >= 3) {
                checkDate = new Date(istYesterday);
            }
            if (checkDate) {
                while (true) {
                    const checkStr = checkDate.toISOString().split('T')[0];
                    if ((simHistory[checkStr] || 0) >= 3) {
                        simStreak++;
                        checkDate.setUTCDate(checkDate.getUTCDate() - 1);
                    } else {
                        break;
                    }
                }
            }
            newStreak = simStreak;
        }

        const isStreakThreshold = (streak) => {
            if (streak === 5) return true;
            if (streak >= 15) {
                let val = 15;
                while (val <= streak) {
                    if (val === streak) return true;
                    val *= 2;
                }
            }
            return false;
        };

        if (newStreak > oldStreak && isStreakThreshold(newStreak)) {
            specialRewards.push({ type: 'streak_freeze', message: `Streak reached ${newStreak} Days!` });
        }

        const rewards = generateQuestRewards(quest.difficulty, specialRewards);
        let earnedHourglass = false;

        await db.transaction(async (tx) => {
            const nowIso = new Date().toISOString();
            await tx.run(`UPDATE quests SET status = 'completed', completed_at = ?, xp_awarded = ? WHERE id = ?`, [nowIso, xpGained, quest.id]);
            await tx.run(`INSERT INTO quest_history (user_id, quest_id, type, completed_at) VALUES (?, ?, ?, ?)`, [userId, quest.id, quest.type, nowIso]);

            if (quest.type === 'daily') {
                // Quest history remains after an Hourglass reset, preventing a second award today.
                const dailyHistory = await tx.query(
                    `SELECT completed_at FROM quest_history WHERE user_id = ? AND type = 'daily'`,
                    [userId]
                );
                const today = getIstDateString();
                const completedToday = dailyHistory.filter(({ completed_at }) =>
                    completed_at && getIstDateString(new Date(completed_at)) === today
                ).length;

                if (completedToday >= 5) {
                    const awardResult = await tx.run(
                        `UPDATE users
                         SET last_hourglass_awarded_date = ?
                         WHERE id = ?
                           AND (last_hourglass_awarded_date IS NULL OR last_hourglass_awarded_date <> ?)`,
                        [today, userId, today]
                    );

                    if (awardResult.changes > 0) {
                        const hourglass = { id: randomUUID(), ...HOURGLASS_OF_REBIRTH };
                        await tx.run(
                            `INSERT INTO items (id, user_id, name, description, rarity, type, obtained_at)
                             VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
                            [hourglass.id, userId, hourglass.name, hourglass.description, hourglass.rarity, hourglass.type]
                        );
                        rewards.items.push(hourglass);
                        specialRewards.push({ type: 'hourglass_of_rebirth', message: 'All 5 daily quests completed! You received an Hourglass of Rebirth.' });
                        earnedHourglass = true;
                    }
                }
            }

            for (const item of rewards.items) {
                if (item.name === HOURGLASS_OF_REBIRTH.name) continue;
                await tx.run(`INSERT INTO items (id, user_id, name, description, rarity, type, obtained_at) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`, [item.id, userId, item.name, item.description, item.rarity, item.type]);
            }
        });

        const updatedUser = await User.getById(userId);

        res.json({
            message: 'Quest completed!',
            xpGained,
            levelUp: xpResult.leveledUp ? {
                oldLevel: user.level,
                newLevel: xpResult.newLevel,
                levelsGained: xpResult.levelsGained,
                statPointsGained: 0,
                statChanges: xpResult.statChanges
            } : null,
            rewards: { items: rewards.items, special: specialRewards, earnedHourglass },
            user: {
                level: updatedUser.level,
                xp: updatedUser.xp,
                totalXpEarned: updatedUser.total_xp_earned,
                stats: {
                    strength: updatedUser.strength,
                    creation: updatedUser.creation,
                    network: updatedUser.network,
                    vitality: updatedUser.vitality,
                    intelligence: updatedUser.intelligence,
                    statPoints: updatedUser.stat_points
                }
            }
        });
    } catch (error) {
        console.error('Error completing quest:', error);
        res.status(500).json({ error: 'Failed to complete quest' });
    }
};

export const failQuest = async (req, res) => {
    try {
        const userId = req.dbUserId;
        const quest = await Quest.getById(req.params.id, userId);
        if (!quest) return res.status(404).json({ error: 'Quest not found' });
        if (quest.status !== 'active') return res.status(400).json({ error: 'Quest is not active' });

        await Quest.fail(quest.id);

        // 50% chance to deduct an attribute point
        const penaltyApplied = Math.random() < 0.5;
        let attributeTarget = quest.attribute ? quest.attribute.toLowerCase() : 'strength';
        let newValue = 0;

        if (penaltyApplied) {
            const user = await User.getById(userId);
            newValue = Math.max(0, (user[attributeTarget] || 0) - 1);

            await db.run(`
          UPDATE users 
          SET ${attributeTarget} = ?, updated_at = CURRENT_TIMESTAMP
          WHERE id = ?
        `, [newValue, userId]);
        }

        const updatedUser = await User.getById(userId);

        res.json({
            message: 'Quest failed',
            penaltyApplied,
            attributePenalized: penaltyApplied ? attributeTarget : null,
            user: {
                level: updatedUser.level,
                xp: updatedUser.xp,
                totalXpEarned: updatedUser.total_xp_earned,
                stats: {
                    strength: updatedUser.strength,
                    creation: updatedUser.creation,
                    network: updatedUser.network,
                    vitality: updatedUser.vitality,
                    intelligence: updatedUser.intelligence,
                    statPoints: updatedUser.stat_points
                }
            }
        });
    } catch (error) {
        console.error('Error failing quest:', error);
        res.status(500).json({ error: 'Failed to fail quest' });
    }
};

export const restoreQuest = async (req, res) => {
    try {
        const userId = req.dbUserId;
        const quest = await Quest.getById(req.params.id, userId);
        if (!quest) return res.status(404).json({ error: 'Quest not found' });
        if (quest.status === 'active') return res.status(400).json({ error: 'Quest is already active' });

        // Determine how much XP to deduct:
        // Use xp_awarded if recorded (for completed quests), otherwise 0 (failed quests gave no XP)
        const xpToDeduct = (quest.status === 'completed' && quest.xp_awarded) ? quest.xp_awarded : 0;
        const attribute = quest.attribute || 'strength';

        // Deduct XP from user (recalculates level & stats)
        let xpResult = null;
        if (xpToDeduct > 0) {
            xpResult = await User.subtractXp(userId, xpToDeduct, attribute);
        }

        // Reset quest back to active
        await Quest.restore(quest.id);

        const updatedUser = await User.getById(userId);

        res.json({
            message: 'Quest restored to active!',
            xpDeducted: xpToDeduct,
            levelDown: xpResult?.leveledDown ? {
                levelsLost: xpResult.levelsLost,
                newLevel: xpResult.newLevel
            } : null,
            user: {
                level: updatedUser.level,
                xp: updatedUser.xp,
                totalXpEarned: updatedUser.total_xp_earned,
                stats: {
                    strength: updatedUser.strength,
                    creation: updatedUser.creation,
                    network: updatedUser.network,
                    vitality: updatedUser.vitality,
                    intelligence: updatedUser.intelligence,
                    statPoints: updatedUser.stat_points
                }
            }
        });
    } catch (error) {
        console.error('Error restoring quest:', error);
        res.status(500).json({ error: 'Failed to restore quest' });
    }
};
