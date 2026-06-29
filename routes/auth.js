// ============================================
// 用户系统：注册 / 登录（v3：存入 PostgreSQL）
// 目前网页前端没有启用登录流程，这里保留给以后需要"账号体系"时使用
// ============================================

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { pool } = require('../db');
const { JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// ---------- 注册 ----------
router.post('/register', async (req, res) => {
  const { phone, email, password, name, gender, birth_date, birth_time } = req.body;

  if (!phone || !email || !password || !name || !gender || !birth_date) {
    return res.status(400).json({
      error: 'MISSING_FIELDS',
      message: '手机号、Email、密码、姓名、性别、出生日期均为必填'
    });
  }
  if (!['male', 'female', 'other'].includes(gender)) {
    return res.status(400).json({ error: 'INVALID_GENDER', message: 'gender 只能是 male / female / other' });
  }

  try {
    const exists = await pool.query(`SELECT id FROM users WHERE phone = $1 OR email = $2`, [phone, email]);
    if (exists.rowCount > 0) {
      return res.status(409).json({ error: 'USER_EXISTS', message: '该手机号或邮箱已被注册' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const id = 'u_' + uuidv4();

    const result = await pool.query(
      `INSERT INTO users (id, phone, email, password_hash, name, gender, birth_date, birth_time)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
       RETURNING id, phone, email, name, gender, birth_date, birth_time, created_at`,
      [id, phone, email, password_hash, name, gender, birth_date, birth_time || null]
    );

    const user = result.rows[0];
    const token = jwt.sign({ user_id: user.id, phone: user.phone, email: user.email }, JWT_SECRET, { expiresIn: '30d' });
    res.status(201).json({ token, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB_ERROR', message: '注册失败，请稍后重试' });
  }
});

// ---------- 登录 ----------
router.post('/login', async (req, res) => {
  const { account, password } = req.body;

  if (!account || !password) {
    return res.status(400).json({ error: 'MISSING_FIELDS', message: '请提供账号（手机号/邮箱）和密码' });
  }

  try {
    const result = await pool.query(`SELECT * FROM users WHERE phone = $1 OR email = $1`, [account]);
    if (result.rowCount === 0) {
      return res.status(401).json({ error: 'INVALID_CREDENTIALS', message: '账号或密码错误' });
    }

    const user = result.rows[0];
    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'INVALID_CREDENTIALS', message: '账号或密码错误' });
    }

    const token = jwt.sign({ user_id: user.id, phone: user.phone, email: user.email }, JWT_SECRET, { expiresIn: '30d' });
    delete user.password_hash;
    res.json({ token, user });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB_ERROR', message: '登录失败，请稍后重试' });
  }
});

// ---------- 获取个人资料 ----------
router.get('/me', async (req, res) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader) return res.status(401).json({ error: 'UNAUTHORIZED' });

  const token = authHeader.split(' ')[1];
  let payload;
  try {
    payload = jwt.verify(token, JWT_SECRET);
  } catch {
    return res.status(401).json({ error: 'INVALID_TOKEN' });
  }

  try {
    const result = await pool.query(
      `SELECT id, phone, email, name, gender, birth_date, birth_time, created_at FROM users WHERE id = $1`,
      [payload.user_id]
    );
    if (result.rowCount === 0) return res.status(404).json({ error: 'USER_NOT_FOUND' });
    res.json({ user: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB_ERROR', message: '查询失败' });
  }
});

module.exports = router;
