import db from '../config/database.js';
import User from '../models/User.js';
import { getXPForNextLevel, getRankName, getProgressToNextLevel } from '../services/progressionEngine.js';
import { randomUUID } from 'crypto';

export const getUserProgress = async (req, res) => {
    try {
        const userId = req.dbUserId;
        const user = await User.getById(userId);
        if (!user) return res.status(404).json({ error: 'User not found' });

        const xpForNextLevel = getXPForNextLevel(user.level);
        const progressPercentage = getProgressToNextLevel(user.xp, user.level);
        const rankName = getRankName(user.level);
        let stats = await User.getStats(userId);
        
        let retroactiveRewards = null;
        const retroConfigKey = `retro_freeze_${userId}`;
        const retroConfig = await db.get('SELECT value FROM system_config WHERE key = ?', [retroConfigKey]);
        
        if (!retroConfig && stats.streak >= 5) {
            let freezesToGive = 0;
            if (stats.streak >= 5) freezesToGive = 1;
            if (stats.streak >= 10) freezesToGive++;
            let val = 15;
            while (val <= stats.streak) {
                freezesToGive++;
                val *= 2;
            }
            
            if (freezesToGive > 0) {
                retroactiveRewards = { items: [], special: [] };
                
                await db.transaction(async (tx) => {
                    for (let i = 0; i < freezesToGive; i++) {
                        const itemData = {
                            id: randomUUID(),
                            user_id: userId,
                            name: "Ice Monarch's blessing",
                            description: "A legendary artifact that protects your streak for one day if you fail to reach the minimum 3 daily quest threshold. (One-time use)",
                            rarity: "legendary",
                            type: "armor"
                        };
                        
                        await tx.run(`INSERT INTO items (id, user_id, name, description, rarity, type, obtained_at) VALUES (?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`, 
                        [itemData.id, itemData.user_id, itemData.name, itemData.description, itemData.rarity, itemData.type]);
                        
                        retroactiveRewards.items.push(itemData);
                    }
                    
                    await tx.run(`INSERT INTO system_config (key, value) VALUES (?, '1') ON CONFLICT(key) DO UPDATE SET value = '1'`, [retroConfigKey]);
                });
                
                retroactiveRewards.special.push({ type: 'streak_freeze', message: `Retroactive Milestone: Streak reached ${stats.streak} Days!` });
                stats = await User.getStats(userId); // Refetch stats to include new items
            }
        } else if (!retroConfig) {
            // Mark it as checked even if they don't have a high enough streak to prevent checking every load
            await db.run(`INSERT INTO system_config (key, value) VALUES (?, '1') ON CONFLICT(key) DO UPDATE SET value = '1'`, [retroConfigKey]);
        }

        res.json({
            user: {
                id: user.id,
                level: user.level,
                xp: user.xp,
                totalXpEarned: user.total_xp_earned,
                xpForNextLevel,
                progressPercentage,
                rankName,
                dailyPenaltyDisabled: !!user.daily_penalty_disabled,
                createdAt: user.created_at,
                stats: {
                    strength: user.strength || 10,
                    creation: user.creation || 10,
                    network: user.network || 10,
                    vitality: user.vitality || 10,
                    intelligence: user.intelligence || 10,
                    statPoints: user.stat_points || 0
                }
            },
            stats: { quests: stats.quests, items: stats.items, streak: stats.streak, history: stats.history, blessingDates: stats.blessingDates },
            retroactiveRewards
        });
    } catch (error) {
        console.error('Error fetching user:', error);
        res.status(500).json({ error: 'Failed to fetch user data' });
    }
};

export const allocateStats = async (req, res) => {
    try {
        const userId = req.dbUserId;
        const { strength, creation, network, vitality, intelligence } = req.body;
        const pointsToSpend = (strength || 0) + (creation || 0) + (network || 0) + (vitality || 0) + (intelligence || 0);

        if (pointsToSpend <= 0) return res.status(400).json({ error: 'No points specified' });

        const user = await User.getById(userId);
        if (user.stat_points < pointsToSpend) return res.status(400).json({ error: 'Not enough stat points' });

        await db.transaction(async (tx) => {
            await tx.run(`
        UPDATE users
        SET strength = strength + ?, creation = creation + ?, network = network + ?, vitality = vitality + ?, intelligence = intelligence + ?, stat_points = stat_points - ?, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, [strength || 0, creation || 0, network || 0, vitality || 0, intelligence || 0, pointsToSpend, userId]);
        });

        const updatedUser = await User.getById(userId);
        res.json({
            message: 'Stats updated',
            user: {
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
        console.error('Error allocating stats:', error);
        res.status(500).json({ error: 'Failed to update stats' });
    }
};

export const resetProgress = async (req, res) => {
    try {
        const userId = req.dbUserId;
        await db.transaction(async (tx) => {
            await tx.run(`
        UPDATE users 
        SET level = 1, xp = 0, total_xp_earned = 0, strength = 10, creation = 10, network = 10, vitality = 10, intelligence = 10, stat_points = 0, updated_at = CURRENT_TIMESTAMP
        WHERE id = ?
      `, [userId]);
            await tx.run('DELETE FROM quests WHERE user_id = ?', [userId]);
            await tx.run('DELETE FROM items WHERE user_id = ?', [userId]);
        });

        res.json({ message: 'Progress reset successfully', user: { level: 1, xp: 0, totalXpEarned: 0 } });
    } catch (error) {
        console.error('Error resetting progress:', error);
        res.status(500).json({ error: 'Failed to reset progress' });
    }
};

export const getAchievements = async (req, res) => {
    try {
        const userId = req.dbUserId;
        const user = await User.getById(userId);
        const questCount = await db.get('SELECT COUNT(*) as count FROM quests WHERE status = ? AND user_id = ?', ['completed', userId]);
        const itemCount = await db.get('SELECT COUNT(*) as count FROM items WHERE user_id = ?', [userId]);
        const legendaryCount = await db.get(`SELECT COUNT(*) as count FROM items WHERE (rarity = 'legendary' OR rarity = 'mythic') AND user_id = ?`, [userId]);

        const achievements = [
            { id: 'first_quest', name: 'First Steps', description: 'Complete your first quest', unlocked: questCount.count >= 1, progress: Math.min(1, questCount.count), max: 1 },
            { id: 'quest_master', name: 'Quest Master', description: 'Complete 100 quests', unlocked: questCount.count >= 100, progress: questCount.count, max: 100 },
            { id: 'level_10', name: 'Rising Hunter', description: 'Reach level 10', unlocked: user.level >= 10, progress: user.level, max: 10 },
            { id: 'level_50', name: 'S-Rank Hunter', description: 'Reach level 50', unlocked: user.level >= 50, progress: user.level, max: 50 },
            { id: 'collector', name: 'Collector', description: 'Obtain 50 items', unlocked: itemCount.count >= 50, progress: itemCount.count, max: 50 },
            { id: 'legendary_hunter', name: 'Legendary Hunter', description: 'Obtain 10 legendary or mythic items', unlocked: legendaryCount.count >= 10, progress: legendaryCount.count, max: 10 }
        ];

        res.json({ achievements });
    } catch (error) {
        console.error('Error fetching achievements:', error);
        res.status(500).json({ error: 'Failed to fetch achievements' });
    }
};

export const toggleDailyPenalty = async (req, res) => {
    try {
        const userId = req.dbUserId;
        const user = await User.getById(userId);
        if (!user) return res.status(404).json({ error: 'User not found' });

        const newValue = user.daily_penalty_disabled ? 0 : 1;

        await db.run(`
            UPDATE users 
            SET daily_penalty_disabled = ?, updated_at = CURRENT_TIMESTAMP
            WHERE id = ?
        `, [newValue, userId]);

        res.json({
            message: newValue ? 'Daily penalty disabled. XP rewards reduced.' : 'Daily penalty re-enabled. XP rewards restored.',
            dailyPenaltyDisabled: !!newValue
        });
    } catch (error) {
        console.error('Error toggling daily penalty:', error);
        res.status(500).json({ error: 'Failed to toggle daily penalty' });
    }
};
