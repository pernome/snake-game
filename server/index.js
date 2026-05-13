import cors from 'cors';
import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { databasePath, getDb, initDb } from './db.js';

const app = express();
const port = Number(process.env.PORT) || 3001;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDirectory = path.resolve(__dirname, '../dist');
const isProduction = process.env.NODE_ENV === 'production';

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.get('/api/leaderboard', async (_req, res) => {
  try {
    const db = await getDb();
    const items = await db.all(
      `
        SELECT
          id,
          player,
          score,
          created_at AS createdAt
        FROM scores
        ORDER BY score DESC, id ASC
      `
    );

    res.json({
      items,
      message: '排行榜读取成功',
    });
  } catch (error) {
    console.error('Failed to load leaderboard:', error);
    res.status(500).json({
      error: {
        code: 'LEADERBOARD_LOAD_FAILED',
        message: '排行榜读取失败，请稍后重试',
      },
    });
  }
});

app.post('/api/scores', async (req, res) => {
  const { player = 'Guest', score } = req.body || {};
  const normalizedPlayer = String(player).trim() || 'Guest';
  const normalizedScore = Number(score);

  if (!Number.isFinite(normalizedScore)) {
    return res.status(400).json({
      error: {
        code: 'INVALID_SCORE',
        message: 'score 必须是有效数字',
      },
    });
  }

  const entry = {
    player: normalizedPlayer,
    score: Math.trunc(normalizedScore),
    createdAt: new Date().toISOString(),
  };

  try {
    const db = await getDb();
    const result = await db.run(
      `
        INSERT INTO scores (player, score, created_at)
        VALUES (?, ?, ?)
      `,
      [entry.player, entry.score, entry.createdAt]
    );

    res.status(201).json({
      item: {
        id: result.lastID,
        ...entry,
      },
      message: '成绩保存成功',
    });
  } catch (error) {
    console.error('Failed to save score:', error);
    res.status(500).json({
      error: {
        code: 'SCORE_SAVE_FAILED',
        message: '成绩保存失败，请稍后重试',
      },
    });
  }
});

if (isProduction) {
  app.use(express.static(distDirectory));

  app.use((req, res, next) => {
    if (req.path.startsWith('/api/')) {
      next();
      return;
    }

    res.sendFile(path.join(distDirectory, 'index.html'));
  });
}

initDb()
  .then(() => {
    app.listen(port, () => {
      console.log(`SQLite database ready at ${databasePath}`);
      console.log(`Express server listening on http://localhost:${port}`);
      if (isProduction) {
        console.log(`Serving frontend assets from ${distDirectory}`);
      }
    });
  })
  .catch((error) => {
    console.error('Failed to initialize database:', error);
    process.exit(1);
  });
