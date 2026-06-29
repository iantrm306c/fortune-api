// ============================================
// 大类查询接口（静态数据，不需要数据库）
// ============================================

const express = require('express');
const { categories } = require('../seed/fortuneData');

const router = express.Router();

// GET /api/v1/categories
router.get('/', (req, res) => {
  res.json({
    categories: categories.map(c => ({
      id: c.id,
      name: c.name,
      icon: c.icon,
      description: c.description
    }))
  });
});

module.exports = router;
