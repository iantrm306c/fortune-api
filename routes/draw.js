// ============================================
// 抽卡接口 v3
// 存入 PostgreSQL，"今日是否已抽"的判断不会再因为重启而失效
// ============================================

const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { pool } = require('../db');
const { identifyMiddleware } = require('../middleware/auth');
const { categories } = require('../seed/fortuneData');

const router = express.Router();

const TIER_WEIGHT = {
  positive: 35,
  neutral: 30,
  negative: 35
};

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function weightedRandomOutcome(outcomes) {
  const tierCounts = {};
  outcomes.forEach(o => { tierCounts[o.tier] = (tierCounts[o.tier] || 0) + 1; });

  const weighted = outcomes.map(o => ({
    outcome: o,
    weight: TIER_WEIGHT[o.tier] / tierCounts[o.tier]
  }));

  const totalWeight = weighted.reduce((sum, w) => sum + w.weight, 0);
  let rand = Math.random() * totalWeight;
  for (const w of weighted) {
    rand -= w.weight;
    if (rand <= 0) return w.outcome;
  }
  return weighted[weighted.length - 1].outcome;
}

router.use(identifyMiddleware);

// ---------- 抽卡 ----------
// POST /api/v1/draw
router.post('/', async (req, res) => {
  const { category_id } = req.body;
  const identityId = req.identity.id;

  if (!category_id) {
    return res.status(400).json({ error: 'MISSING_CATEGORY_ID', message: '请提供 category_id' });
  }

  const category = categories.find(c => c.id === category_id);
  if (!category) {
    return res.status(404).json({ error: 'CATEGORY_NOT_FOUND', message: '大类不存在' });
  }

  const today = todayStr();

  try {
    const existing = await pool.query(
      `SELECT * FROM draws WHERE identity_id = $1 AND category_id = $2 AND date = $3 LIMIT 1`,
      [identityId, category_id, today]
    );

    if (existing.rowCount > 0) {
      return res.status(409).json({
        error: 'ALREADY_DRAWN_TODAY',
        message: '今日已经抽过这张卡了，明天再来吧',
        previous_result: existing.rows[0]
      });
    }

    const outcome = weightedRandomOutcome(category.outcomes);
    const id = 'd_' + uuidv4();
    const drawnAt = new Date().toISOString();

    const result = await pool.query(
      `INSERT INTO draws (id, identity_type, identity_id, category_id, category_name, tier, stars, title, scene, comment, date, drawn_at)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
      [id, req.identity.type, identityId, category.id, category.name, outcome.tier, outcome.stars, outcome.title, outcome.scene, outcome.comment, today, drawnAt]
    );

    res.status(201).json({ draw: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB_ERROR', message: '抽卡失败，请稍后重试' });
  }
});

// ---------- 查询今日已抽记录 ----------
// GET /api/v1/draw/today
router.get('/today', async (req, res) => {
  const identityId = req.identity.id;
  const today = todayStr();

  try {
    const result = await pool.query(
      `SELECT * FROM draws WHERE identity_id = $1 AND date = $2`,
      [identityId, today]
    );
    res.json({ date: today, draws: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB_ERROR', message: '查询失败' });
  }
});

// ---------- 查询历史记录 ----------
// GET /api/v1/draw/history?category_id=wealth&page=1&page_size=20
router.get('/history', async (req, res) => {
  const identityId = req.identity.id;
  const { category_id, page = 1, page_size = 20 } = req.query;
  const p = parseInt(page);
  const ps = parseInt(page_size);

  try {
    let query = `SELECT * FROM draws WHERE identity_id = $1`;
    let params = [identityId];

    if (category_id) {
      query += ` AND category_id = $2`;
      params.push(category_id);
    }
    query += ` ORDER BY drawn_at DESC LIMIT ${ps} OFFSET ${(p - 1) * ps}`;

    const result = await pool.query(query, params);

    let countQuery = `SELECT COUNT(*) FROM draws WHERE identity_id = $1`;
    let countParams = [identityId];
    if (category_id) {
      countQuery += ` AND category_id = $2`;
      countParams.push(category_id);
    }
    const countResult = await pool.query(countQuery, countParams);

    res.json({
      total: parseInt(countResult.rows[0].count, 10),
      page: p,
      page_size: ps,
      items: result.rows
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB_ERROR', message: '查询失败' });
  }
});

module.exports = router;
