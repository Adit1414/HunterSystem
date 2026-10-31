import Database from 'better-sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import pg from 'pg';
import dotenv from 'dotenv';
import { promisify } from 'util';
import { ITEM_DESCRIPTIONS } from '../services/rewardGenerator.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

class DBAdapter {
  constructor() {
    this.type = process.env.DATABASE_URL ? 'postgres' : 'sqlite';
    this.pool = null;
    this.sqlite = null;

    if (this.type === 'postgres') {
      console.log('🔌 Connecting to PostgreSQL...');
      // Handle Supabase IPv4 depreciation on port 5432 by forcing the pooler port 6543
      let connString = process.env.DATABASE_URL;
      if (connString && connString.includes('supabase.co') && connString.includes(':5432')) {
        console.log('🔄 Automatically switching Supabase connection to IPv4 pooler port (6543)...');
        // Supabase pooler requires pgbouncer pooling flags or just port change
        connString = connString.replace(':5432', ':6543');
        // If it lacks pgbouncer params, appending them ensures transaction mode works flawlessly
        if (!connString.includes('pgbouncer=true')) {
          connString += (connString.includes('?') ? '&' : '?') + 'pgbouncer=true';
        }
      }

      this.pool = new pg.Pool({
        connectionString: connString,
        ssl: {
          rejectUnauthorized: false
        },
        connectionTimeoutMillis: 10000
      });

      // Add error handler to pool to avoid crashing on idle connection errors
      this.pool.on('error', (err) => {
        console.error('Unexpected error on idle client', err);
        // DO NOT exit the process. Let it stay alive so the web server doesn't crash.
      });
    } else {
      console.log('🔌 Connecting to SQLite (Local)...');
      const dbPath = path.join(__dirname, '../../database/hunter.db');
      const dbDir = path.dirname(dbPath);
      if (!fs.existsSync(dbDir)) fs.mkdirSync(dbDir, { recursive: true });

      this.sqlite = new Database(dbPath);
      this.sqlite.pragma('journal_mode = WAL');
    }
  }

  async query(sql, params = []) {
    if (this.type === 'postgres') {
      let pgSql = sql;
      let paramCount = 1;
      while (pgSql.includes('?')) {
        pgSql = pgSql.replace('?', `$${paramCount++}`);
      }
      try {
        const res = await this.pool.query(pgSql, params);
        return res.rows;
      } catch (err) {
        console.error('PG Query Error:', err);
        throw err;
      }
    } else {
      return this.sqlite.prepare(sql).all(params);
    }
  }

  async get(sql, params = []) {
    const rows = await this.query(sql, params);
    return rows[0];
  }

  async run(sql, params = []) {
    if (this.type === 'postgres') {
      let pgSql = sql;
      let paramCount = 1;
      while (pgSql.includes('?')) {
        pgSql = pgSql.replace('?', `$${paramCount++}`);
      }
      try {
        const res = await this.pool.query(pgSql, params);
        // Postgres result doesn't imply exact changes in same way, but rowCount is key
        return { changes: res.rowCount, lastInsertRowid: null };
      } catch (err) {
        console.error('PG Run Error:', err);
        throw err;
      }
    } else {
      return this.sqlite.prepare(sql).run(params);
    }
  }

  async exec(sql) {
    if (this.type === 'postgres') {
      await this.pool.query(sql);
    } else {
      this.sqlite.exec(sql);
    }
  }

  async transaction(callback) {
    if (this.type === 'postgres') {
      const client = await this.pool.connect();
      try {
        await client.query('BEGIN');

        // Create a proxy adapter that uses this specific client
        const transactionAdapter = {
          query: async (sql, params = []) => {
            let pgSql = sql;
            let paramCount = 1;
            while (pgSql.includes('?')) {
              pgSql = pgSql.replace('?', `$${paramCount++}`);
            }
            const res = await client.query(pgSql, params);
            return res.rows;
          },
          get: async (sql, params = []) => {
            const rows = await transactionAdapter.query(sql, params);
            return rows[0];
          },
          run: async (sql, params = []) => {
            let pgSql = sql;
            let paramCount = 1;
            while (pgSql.includes('?')) {
              pgSql = pgSql.replace('?', `$${paramCount++}`);
            }
            const res = await client.query(pgSql, params);
            return { changes: res.rowCount, lastInsertRowid: null };
          },
          exec: async (sql) => {
            await client.query(sql);
          }
        };

        const result = await callback(transactionAdapter);
        await client.query('COMMIT');
        return result;
      } catch (e) {
        await client.query('ROLLBACK');
        throw e;
      } finally {
        client.release();
      }
    } else {
      // SQLite transaction
      const txn = this.sqlite.transaction((fn) => fn(this));
      return txn(callback);
    }
  }
}

const db = new DBAdapter();

export async function initializeDatabase() {
  try {
    console.log(`Initializing ${db.type} database...`);

    if (db.type === 'postgres') {
      await db.exec(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          auth_user_id TEXT UNIQUE,
          level INTEGER DEFAULT 1,
          xp INTEGER DEFAULT 0,
          total_xp_earned INTEGER DEFAULT 0,
          strength INTEGER DEFAULT 10,
          creation INTEGER DEFAULT 10,
          network INTEGER DEFAULT 10,
          vitality INTEGER DEFAULT 10,
          intelligence INTEGER DEFAULT 10,
          stat_points INTEGER DEFAULT 0,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // Migration: Add stat_points if not exists (Postgres)
      try {
        await db.exec(`ALTER TABLE users ADD COLUMN IF NOT EXISTS stat_points INTEGER DEFAULT 0`);
      } catch (err) {
        console.log('Column stat_points likely exists or error adding it:', err.message);
      }

      // Migration: Add creation/network if not exists
      try {
        await db.exec(`ALTER TABLE users ADD COLUMN IF NOT EXISTS creation INTEGER DEFAULT 10`);
        await db.exec(`ALTER TABLE users ADD COLUMN IF NOT EXISTS network INTEGER DEFAULT 10`);
      } catch (err) {
        console.log('Columns creation/network likely exist:', err.message);
      }

    } else {
      // SQLite Schema
      await db.exec(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          auth_user_id TEXT UNIQUE,
          level INTEGER DEFAULT 1,
          xp INTEGER DEFAULT 0,
          total_xp_earned INTEGER DEFAULT 0,
          strength INTEGER DEFAULT 10,
          creation INTEGER DEFAULT 10,
          network INTEGER DEFAULT 10,
          vitality INTEGER DEFAULT 10,
          intelligence INTEGER DEFAULT 10,
          stat_points INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );
      `);

      // Migration: Check and add columns (SQLite)
      try {
        const columns = await db.query("PRAGMA table_info(users)");

        if (!columns.some(col => col.name === 'stat_points')) {
          console.log('Migrating: Adding stat_points...');
          await db.exec("ALTER TABLE users ADD COLUMN stat_points INTEGER DEFAULT 0");
        }

        if (!columns.some(col => col.name === 'creation')) {
          console.log('Migrating: Adding creation...');
          await db.exec("ALTER TABLE users ADD COLUMN creation INTEGER DEFAULT 10");
        }

        if (!columns.some(col => col.name === 'network')) {
          console.log('Migrating: Adding network...');
          await db.exec("ALTER TABLE users ADD COLUMN network INTEGER DEFAULT 10");
        }

      } catch (err) {
        console.error('Migration Error (SQLite):', err.message);
      }
    }

    // Quests & Items 
    await db.exec(`
      CREATE TABLE IF NOT EXISTS quests (
        id TEXT PRIMARY KEY,
        user_id INTEGER,
        title TEXT NOT NULL,
        description TEXT,
        difficulty TEXT NOT NULL CHECK(difficulty IN ('E', 'D', 'C', 'B', 'A', 'S')),
        xp_reward INTEGER NOT NULL,
        gold_reward INTEGER DEFAULT 0,
        status TEXT DEFAULT 'active' CHECK(status IN ('active', 'completed', 'failed')),
        due_date TIMESTAMP,
        completed_at TIMESTAMP,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        type TEXT DEFAULT 'normal' CHECK(type IN ('normal', 'daily'))
      );
    `);

    await db.exec(`
      CREATE TABLE IF NOT EXISTS items (
        id TEXT PRIMARY KEY,
        user_id INTEGER,
        name TEXT NOT NULL,
        description TEXT,
        rarity TEXT NOT NULL CHECK(rarity IN ('common', 'rare', 'epic', 'legendary', 'mythic')),
        type TEXT NOT NULL CHECK(type IN ('weapon', 'armor', 'accessory', 'consumable')),
        obtained_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    if (db.type === 'postgres') {
      await db.exec(`
        CREATE TABLE IF NOT EXISTS quest_history (
          id SERIAL PRIMARY KEY,
          user_id INTEGER,
          quest_id TEXT,
          type TEXT,
          completed_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
        );
      `);
    } else {
      await db.exec(`
        CREATE TABLE IF NOT EXISTS quest_history (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          user_id INTEGER,
          quest_id TEXT,
          type TEXT,
          completed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);
    }

    // System Config / Tracking for daily resets
    await db.exec(`
      CREATE TABLE IF NOT EXISTS system_config (
        key TEXT PRIMARY KEY,
        value TEXT
      );
    `);

    // --- SEED INITIAL USER ---
    // Check if user exists
    let userCount;
    if (db.type === 'postgres') {
      const res = await db.query('SELECT COUNT(*) as count FROM users');
      userCount = parseInt(res[0].count);
    } else {
      userCount = db.get('SELECT COUNT(*) as count FROM users').count;
    }

    if (userCount === 0) {
      console.log('🌱 Seeding initial user...');
      await db.run(`
            INSERT INTO users (level, xp, total_xp_earned, strength, creation, network, vitality, intelligence, stat_points)
            VALUES (1, 0, 0, 10, 10, 10, 10, 10, 0)
        `);
      console.log('✓ Initial user created');
    }
    // -------------------------

    // --- MIGRATIONS FOR ATTRIBUTE XP ---
    try {
      if (db.type === 'postgres') {
        await db.exec(`ALTER TABLE users ADD COLUMN IF NOT EXISTS xp_strength INTEGER DEFAULT 0`);
        await db.exec(`ALTER TABLE users ADD COLUMN IF NOT EXISTS xp_creation INTEGER DEFAULT 0`);
        await db.exec(`ALTER TABLE users ADD COLUMN IF NOT EXISTS xp_network INTEGER DEFAULT 0`);
        await db.exec(`ALTER TABLE users ADD COLUMN IF NOT EXISTS xp_vitality INTEGER DEFAULT 0`);
        await db.exec(`ALTER TABLE users ADD COLUMN IF NOT EXISTS xp_intelligence INTEGER DEFAULT 0`);
        await db.exec(`ALTER TABLE quests ADD COLUMN IF NOT EXISTS attribute TEXT DEFAULT 'strength'`);
        await db.exec(`ALTER TABLE quests ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'normal'`);
      } else {
        const columns = await db.query("PRAGMA table_info(users)");
        if (!columns.some(col => col.name === 'xp_strength')) {
          console.log('Migrating: Adding xp_strength...');
          await db.exec("ALTER TABLE users ADD COLUMN xp_strength INTEGER DEFAULT 0");
        }
        if (!columns.some(col => col.name === 'xp_creation')) {
          console.log('Migrating: Adding xp_creation...');
          await db.exec("ALTER TABLE users ADD COLUMN xp_creation INTEGER DEFAULT 0");
        }
        if (!columns.some(col => col.name === 'xp_network')) {
          console.log('Migrating: Adding xp_network...');
          await db.exec("ALTER TABLE users ADD COLUMN xp_network INTEGER DEFAULT 0");
        }
        if (!columns.some(col => col.name === 'xp_vitality')) {
          console.log('Migrating: Adding xp_vitality...');
          await db.exec("ALTER TABLE users ADD COLUMN xp_vitality INTEGER DEFAULT 0");
        }
        if (!columns.some(col => col.name === 'xp_intelligence')) {
          console.log('Migrating: Adding xp_intelligence...');
          await db.exec("ALTER TABLE users ADD COLUMN xp_intelligence INTEGER DEFAULT 0");
        }

        const questColumns = await db.query("PRAGMA table_info(quests)");
        if (!questColumns.some(col => col.name === 'attribute')) {
          console.log('Migrating: Adding attribute to quests...');
          await db.exec("ALTER TABLE quests ADD COLUMN attribute TEXT DEFAULT 'strength'");
        }
        if (!questColumns.some(col => col.name === 'type')) {
          console.log('Migrating: Adding type to quests...');
          await db.exec("ALTER TABLE quests ADD COLUMN type TEXT DEFAULT 'normal'");
        }
      }
    } catch (err) {
      console.error('Migration Error (Attribute XP / Daily Type):', err.message);
    }
    // -----------------------------------

    // --- MIGRATIONS FOR AUTH COLUMNS ---
    try {
      if (db.type === 'postgres') {
        await db.exec(`ALTER TABLE users ADD COLUMN IF NOT EXISTS auth_user_id TEXT UNIQUE`);
        await db.exec(`ALTER TABLE quests ADD COLUMN IF NOT EXISTS user_id INTEGER`);
        await db.exec(`ALTER TABLE items ADD COLUMN IF NOT EXISTS user_id INTEGER`);
      } else {
        const userCols = await db.query("PRAGMA table_info(users)");
        if (!userCols.some(col => col.name === 'auth_user_id')) {
          console.log('Migrating: Adding auth_user_id...');
          await db.exec("ALTER TABLE users ADD COLUMN auth_user_id TEXT UNIQUE");
        }

        const questCols = await db.query("PRAGMA table_info(quests)");
        if (!questCols.some(col => col.name === 'user_id')) {
          console.log('Migrating: Adding user_id to quests...');
          await db.exec("ALTER TABLE quests ADD COLUMN user_id INTEGER");
        }

        const itemCols = await db.query("PRAGMA table_info(items)");
        if (!itemCols.some(col => col.name === 'user_id')) {
          console.log('Migrating: Adding user_id to items...');
          await db.exec("ALTER TABLE items ADD COLUMN user_id INTEGER");
        }
      }
    } catch (err) {
      console.error('Migration Error (Auth columns):', err.message);
    }
    // ----------------------------------

    // --- MIGRATION FOR CONSECUTIVE FAILED DAILIES ---
    try {
      if (db.type === 'postgres') {
        await db.exec(`ALTER TABLE users ADD COLUMN IF NOT EXISTS consecutive_failed_dailies INTEGER DEFAULT 0`);
      } else {
        const columns = await db.query("PRAGMA table_info(users)");
        if (!columns.some(col => col.name === 'consecutive_failed_dailies')) {
          console.log('Migrating: Adding consecutive_failed_dailies...');
          await db.exec("ALTER TABLE users ADD COLUMN consecutive_failed_dailies INTEGER DEFAULT 0");
        }
      }
    } catch (err) {
      console.error('Migration Error (Consecutive Failed Dailies):', err.message);
    }
    // -----------------------------------

    // --- MIGRATION FOR DAILY PENALTY DISABLED ---
    try {
      if (db.type === 'postgres') {
        await db.exec(`ALTER TABLE users ADD COLUMN IF NOT EXISTS daily_penalty_disabled INTEGER DEFAULT 0`);
      } else {
        const columns = await db.query("PRAGMA table_info(users)");
        if (!columns.some(col => col.name === 'daily_penalty_disabled')) {
          console.log('Migrating: Adding daily_penalty_disabled...');
          await db.exec("ALTER TABLE users ADD COLUMN daily_penalty_disabled INTEGER DEFAULT 0");
        }
      }
    } catch (err) {
      console.error('Migration Error (Daily Penalty Disabled):', err.message);
    }
    // -----------------------------------

    // --- MIGRATION FOR RECURRING QUESTS ---
    try {
      if (db.type === 'postgres') {
        await db.exec(`ALTER TABLE quests ADD COLUMN IF NOT EXISTS recurrence_interval_days INTEGER DEFAULT NULL`);
      } else {
        const columns = await db.query("PRAGMA table_info(quests)");
        if (!columns.some(col => col.name === 'recurrence_interval_days')) {
          console.log('Migrating: Adding recurrence_interval_days to quests...');
          await db.exec("ALTER TABLE quests ADD COLUMN recurrence_interval_days INTEGER DEFAULT NULL");
        }
      }
    } catch (err) {
      console.error('Migration Error (Recurring Quests):', err.message);
    }
    // -----------------------------------

    // --- MIGRATION FOR XP AWARDED ---
    try {
      if (db.type === 'postgres') {
        await db.exec(`ALTER TABLE quests ADD COLUMN IF NOT EXISTS xp_awarded INTEGER DEFAULT NULL`);
      } else {
        const columns = await db.query("PRAGMA table_info(quests)");
        if (!columns.some(col => col.name === 'xp_awarded')) {
          console.log('Migrating: Adding xp_awarded to quests...');
          await db.exec("ALTER TABLE quests ADD COLUMN xp_awarded INTEGER DEFAULT NULL");
        }
      }
    } catch (err) {
      console.error('Migration Error (XP Awarded):', err.message);
    }
    // -----------------------------------

    // --- MIGRATION FOR QUEST HISTORY ---
    try {
      console.log('Migrating: Seeding quest_history from existing completed quests... (One time)');
      if (db.type === 'postgres') {
        // Postgres schema changes if necessary (id SERIAL)
        await db.exec(`
          CREATE TABLE IF NOT EXISTS quest_history (
            id SERIAL PRIMARY KEY,
            user_id INTEGER,
            quest_id TEXT,
            type TEXT,
            completed_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP
          );
        `);
        await db.exec(`
          INSERT INTO quest_history (user_id, quest_id, type, completed_at)
          SELECT user_id, id, type, completed_at FROM quests 
          WHERE status = 'completed' AND type = 'daily'
          ON CONFLICT DO NOTHING
        `);
      } else {
        await db.exec(`
          INSERT INTO quest_history (user_id, quest_id, type, completed_at)
          SELECT user_id, id, type, completed_at FROM quests 
          WHERE status = 'completed' AND type = 'daily'
          AND id NOT IN (SELECT quest_id FROM quest_history)
        `);
      }
    } catch (err) {
      console.error('Migration Error (Quest History):', err.message);
    }
    // -----------------------------------

    // --- MIGRATION FOR ATTRIBUTE MINIMUM FIX ---
    try {
      console.log('Migrating: Ensuring all user attributes meet the minimum of 10...');
      await db.exec(`
        UPDATE users 
        SET 
          strength = CASE WHEN strength < 10 THEN 10 ELSE strength END,
          creation = CASE WHEN creation < 10 THEN 10 ELSE creation END,
          network = CASE WHEN network < 10 THEN 10 ELSE network END,
          vitality = CASE WHEN vitality < 10 THEN 10 ELSE vitality END,
          intelligence = CASE WHEN intelligence < 10 THEN 10 ELSE intelligence END
        WHERE strength < 10 OR creation < 10 OR network < 10 OR vitality < 10 OR intelligence < 10;
      `);
    } catch (err) {
      console.error('Migration Error (Attribute Minimum Fix):', err.message);
    }
    // -----------------------------------

    // --- MIGRATION FOR ITEM DESCRIPTIONS ---
    // --- MIGRATION FOR HOURGLASS OF REBIRTH ---
    // Stores the IST date on which the user last earned this once-per-day item.
    try {
      if (db.type === 'postgres') {
        await db.exec(`ALTER TABLE users ADD COLUMN IF NOT EXISTS last_hourglass_awarded_date TEXT`);
      } else {
        const columns = await db.query("PRAGMA table_info(users)");
        if (!columns.some(col => col.name === 'last_hourglass_awarded_date')) {
          console.log('Migrating: Adding last_hourglass_awarded_date...');
          await db.exec("ALTER TABLE users ADD COLUMN last_hourglass_awarded_date TEXT");
        }
      }
    } catch (err) {
      console.error('Migration Error (Hourglass of Rebirth):', err.message);
    }
    // ------------------------------------------

    try {
      console.log('Migrating: Fixing item descriptions to match static mapping...');
      // Execute a single transaction if possible, or execute individually
      await db.transaction(async (tx) => {
        for (const [name, desc] of Object.entries(ITEM_DESCRIPTIONS)) {
          // Use positional parameters. SQLite uses ?, Postgres uses $1, $2 which is handled by DBAdapter proxy
          await tx.run(`UPDATE items SET description = ? WHERE name = ?`, [desc, name]);
        }
      });
      console.log('✓ Item descriptions migrated successfully');
    } catch (err) {
      console.error('Migration Error (Item Descriptions):', err.message);
    }
    // -----------------------------------

    console.log('✓ Database initialized successfully');
  }
  catch (error) {
    console.error('❌ Database Initialization Failed:', error.message);
    if (error.code === 'ENETUNREACH' && process.env.DATABASE_URL?.includes('supabase')) {
      console.error('💡 TIP: You might be using the Supabase direct connection (port 5432) which requires IPv6.');
      console.error('   Please switch to the "Transaction Mode" connection string (port 6543) which supports IPv4.');
    }
    throw error;
  }
}

export default db;
