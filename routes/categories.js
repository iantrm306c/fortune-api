// ============================================
// 大类 / 选项 查询接口（不需要登录也可以看）
// ============================================

const express = require('express');
const { db } = require('../db');

const router = express.Router();

// GET /api/v1/categories
// 返回 5 大类，每类下 3 个选项（不包含 outcomes，前端选择页不需要剧透结果）
router.get('/', async (req, res) => {
  await db.read();

  const categories = db.data.categories.map(c => ({
    id: c.id,
    name: c.name,
    icon: c.icon,
    options: c.options.map(o => ({
      id: o.id,
      category_id: o.category_id,
      name: o.name,
      description: o.description
    }))
  }));

  res.json({ categories });
});

module.exports = router;
