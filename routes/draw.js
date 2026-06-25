// ============================================
// 抽卡接口 v2
// 规则：同一个身份（登录用户或匿名设备号），同一个大类，每天只能抽 1 次
// 每个大类直接有 15 种可能结果，按 tier 权重随机抽取一个
// ============================================

const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { db } = require('../db');
const { identifyMiddleware } = require('../middleware/auth');

const router = express.Router();

// tier 权重：positive(正面) 出现概率高一些，negative(负面) 低一些，neutral 居中
// 每个 tier 内部的 15 项数量不同（5/4/6），这里按"组"分配总权重，组内平分
const TIER_WEIGHT = {
  positive: 35, // 5 项，平均每项 7
  neutral: 30,  // 4 项，平均每项 7.5
  negative: 35  // 6 项，平均每项 5.8（负面项更多，但单项概率略低，体验更友善）
};

function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

function weightedRandomOutcome(outcomes) {
  // 统计每个 tier 有多少项，算出每一项实际权重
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
  return weighted[weighted.length - 1].outcome; // 兜底
}

router.use(identifyMiddleware);

// ---------- 抽卡 ----------
// POST /api/v1/draw
// body: { category_id: "career" }
router.post('/', async (req, res) => {
  const { category_id } = req.body;
  const identityId = req.identity.id;

  if (!category_id) {
    return res.status(400).json({ error: 'MISSING_CATEGORY_ID', message: '请提供 category_id' });
  }

  await db.read();

  const category = db.data.categories.find(c => c.id === category_id);
  if (!category) {
    return res.status(404).json({ error: 'CATEGORY_NOT_FOUND', message: '大类不存在' });
  }

  const today = todayStr();

  const alreadyDrawn = db.data.draws.find(
    d => d.identity_id === identityId && d.category_id === category_id && d.date === today
  );
  if (alreadyDrawn) {
    return res.status(409).json({
      error: 'ALREADY_DRAWN_TODAY',
      message: '今日已经抽过这张卡了，明天再来吧',
      previous_result: alreadyDrawn
    });
  }

  const outcome = weightedRandomOutcome(category.outcomes);

  const drawRecord = {
    id: 'd_' + uuidv4(),
    identity_type: req.identity.type,
    identity_id: identityId,
    category_id: category.id,
    category_name: category.name,
    tier: outcome.tier,
    stars: outcome.stars,
    title: outcome.title,
    scene: outcome.scene,
    comment: outcome.comment,
    date: today,
    drawn_at: new Date().toISOString()
  };

  db.data.draws.push(drawRecord);
  await db.write();

  res.status(201).json({ draw: drawRecord });
});

// ---------- 查询今日已抽记录 ----------
// GET /api/v1/draw/today
router.get('/today', async (req, res) => {
  const identityId = req.identity.id;
  const today = todayStr();

  await db.read();
  const draws = db.data.draws.filter(d => d.identity_id === identityId && d.date === today);

  res.json({ date: today, draws });
});

// ---------- 查询历史记录 ----------
// GET /api/v1/draw/history?category_id=wealth&page=1&page_size=20
router.get('/history', async (req, res) => {
  const identityId = req.identity.id;
  const { category_id, page = 1, page_size = 20 } = req.query;

  await db.read();
  let list = db.data.draws.filter(d => d.identity_id === identityId);
  if (category_id) {
    list = list.filter(d => d.category_id === category_id);
  }

  list.sort((a, b) => new Date(b.drawn_at) - new Date(a.drawn_at));

  const p = parseInt(page);
  const ps = parseInt(page_size);
  const start = (p - 1) * ps;
  const items = list.slice(start, start + ps);

  res.json({ total: list.length, page: p, page_size: ps, items });
});

module.exports = router;
