// ============================================
// 顾客留资料接口（v3：存入 PostgreSQL，永久保存）
// ============================================

const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { pool } = require('../db');

const router = express.Router();

// ---------- 提交资料 ----------
// POST /api/v1/leads
router.post('/', async (req, res) => {
  const { name, gender, birth_date, birth_time, phone, email, device_id } = req.body;

  if (!name || !gender || !birth_date || !phone || !email) {
    return res.status(400).json({
      error: 'MISSING_FIELDS',
      message: '姓名、性别、出生日期、电话、Email 均为必填'
    });
  }

  const id = 'l_' + uuidv4();

  try {
    const result = await pool.query(
      `INSERT INTO leads (id, name, gender, birth_date, birth_time, phone, email, device_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [id, name, gender, birth_date, birth_time || null, phone, email, device_id || null]
    );
    res.status(201).json({ lead: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB_ERROR', message: '保存失败，请稍后重试' });
  }
});

// ---------- 商家查看所有留资料的顾客（需要密码） ----------
// GET /api/v1/leads?key=你的管理密码
router.get('/', async (req, res) => {
  const providedKey = req.query.key || req.headers['x-admin-key'];
  const correctKey = process.env.ADMIN_KEY;

  if (!correctKey) {
    return res.status(500).json({
      error: 'ADMIN_KEY_NOT_SET',
      message: '服务器还没设置 ADMIN_KEY，请在 .env / Render 环境变量里设置后再试'
    });
  }
  if (providedKey !== correctKey) {
    return res.status(401).json({ error: 'UNAUTHORIZED', message: '密码不对，无法查看资料' });
  }

  try {
    const result = await pool.query(`SELECT * FROM leads ORDER BY created_at DESC`);
    res.json({ total: result.rowCount, leads: result.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB_ERROR', message: '查询失败' });
  }
});

module.exports = router;
