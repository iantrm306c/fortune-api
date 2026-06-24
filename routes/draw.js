// ============================================
// 抽卡接口
// 规则：同一个用户，同一个选项，每天只能抽 1 次
// "今天" 按服务器所在时区的日期（YYYY-MM-DD）计算
// ============================================

const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { db } = require('../db');
const { identifyMiddleware } = require('../middleware/auth');

const router = express.Router();

// 工具函数：获取今天日期字符串 "2026-06-24"
function todayStr() {
  return new Date().toISOString().slice(0, 10);
}

// 工具函数：按权重随机抽取一个结果
function weightedRandom(outcomes) {
  const totalWeight = outcomes.reduce((sum, o) => sum + o.weight, 0);
  let rand = Math.random() * totalWeight;
  for (const o of outcomes) {
    rand -= o.weight;
    if (rand <= 0) return o;
  }
  return outcomes[outcomes.length - 1]; // 兜底
}

// 所有抽卡相关接口都需要"身份"——但不强制登录，匿名设备号也可以
router.use(identifyMiddleware);

// ---------- 抽卡 ----------
// POST /api/v1/draw
// body: { option_id: "wealth_invest" }
router.post('/', async (req, res) => {
  const { option_id } = req.body;
  const identityId = req.identity.id;

  if (!option_id) {
    return res.status(400).json({ error: 'MISSING_OPTION_ID', message: '请提供 option_id' });
  }

  await db.read();

  // 找到这个选项归属的大类和选项详情
  let targetOption = null;
  let targetCategory = null;
  for (const cat of db.data.categories) {
    const opt = cat.options.find(o => o.id === option_id);
    if (opt) {
      targetOption = opt;
      targetCategory = cat;
      break;
    }
  }

  if (!targetOption) {
    return res.status(404).json({ error: 'OPTION_NOT_FOUND', message: '选项不存在' });
  }

  const today = todayStr();

  // 检查今天是否已经抽过这个选项（按 identity，登录用户用 user_id，匿名用户用设备号）
  const alreadyDrawn = db.data.draws.find(
    d => d.identity_id === identityId && d.option_id === option_id && d.date === today
  );
  if (alreadyDrawn) {
    return res.status(409).json({
      error: 'ALREADY_DRAWN_TODAY',
      message: '今日已经抽过这张卡了，明天再来吧',
      previous_result: alreadyDrawn
    });
  }

  // 按权重随机抽一个结果
  const outcome = weightedRandom(targetOption.outcomes);

  const drawRecord = {
    id: 'd_' + uuidv4(),
    identity_type: req.identity.type, // 'user' 或 'device'
    identity_id: identityId,
    category_id: targetCategory.id,
    option_id: targetOption.id,
    option_name: targetOption.name,
    outcome_id: outcome.id,
    level: outcome.level,
    title: outcome.title,
    content: outcome.content,
    advice: outcome.advice,
    image_url: outcome.image_url,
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

  // 最新的排在前面
  list.sort((a, b) => new Date(b.drawn_at) - new Date(a.drawn_at));

  const p = parseInt(page);
  const ps = parseInt(page_size);
  const start = (p - 1) * ps;
  const items = list.slice(start, start + ps);

  res.json({ total: list.length, page: p, page_size: ps, items });
});

module.exports = router;
