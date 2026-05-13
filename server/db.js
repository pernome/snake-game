import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const configuredDatabasePath = process.env.DATABASE_PATH?.trim();
const dataDirectory = configuredDatabasePath
  ? path.dirname(configuredDatabasePath)
  : path.join(__dirname, 'data');
const databasePath = configuredDatabasePath || path.join(dataDirectory, 'leaderboard.sqlite');

let databasePromise;

async function createDatabase() {
  await fs.mkdir(dataDirectory, { recursive: true });

  const db = await open({
    filename: databasePath,
    driver: sqlite3.Database,
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS scores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      player TEXT NOT NULL,
      score INTEGER NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  return db;
}

export async function getDb() {
  if (!databasePromise) {
    databasePromise = createDatabase();
  }

  return databasePromise;
}

export async function initDb() {
  return getDb();
}

export { databasePath };
