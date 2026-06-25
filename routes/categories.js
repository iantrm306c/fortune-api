// ============================================
// 大类查询接口（不需要登录也可以看）
// v2：每个大类直接对应 15 种可能结果，不再有"选项"这一层
// ============================================

const express = require('express');
const { db } = require('../db');

const router = express.Router();

// GET /api/v1/categories
// 返回 5 大类的基础信息（不包含 outcomes，避免提前剧透结果）
router.get('/', async (req, res) => {
  await db.read();

  const categories = db.data.categories.map(c => ({
    id: c.id,
    name: c.name,
    icon: c.icon,
    description: c.description
  }));

  res.json({ categories });
});

module.exports = router;
