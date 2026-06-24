// ============================================
// 用户系统：注册 / 登录
// 字段：手机号、Email、姓名、性别、出生年月日时
// ============================================

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');
const { db } = require('../db');
const { JWT_SECRET } = require('../middleware/auth');

const router = express.Router();

// ---------- 注册 ----------
// POST /api/v1/auth/register
router.post('/register', async (req, res) => {
  const {
    phone,           // 必填，手机号
    email,           // 必填，邮箱
    password,        // 必填，密码
    name,             // 必填，姓名
    gender,           // 必填，male / female / other
    birth_date,       // 必填，出生日期 "1995-08-20"
    birth_time        // 选填，出生时间 "14:30"，不知道时间可以不填
  } = req.body;

  // 基础校验
  if (!phone || !email || !password || !name || !gender || !birth_date) {
    return res.status(400).json({
      error: 'MISSING_FIELDS',
      message: '手机号、Email、密码、姓名、性别、出生日期均为必填'
    });
  }
  if (!['male', 'female', 'other'].includes(gender)) {
    return res.status(400).json({ error: 'INVALID_GENDER', message: 'gender 只能是 male / female / other' });
  }

  await db.read();

  const exists = db.data.users.find(u => u.phone === phone || u.email === email);
  if (exists) {
    return res.status(409).json({ error: 'USER_EXISTS', message: '该手机号或邮箱已被注册' });
  }

  const password_hash = await bcrypt.hash(password, 10);

  const user = {
    id: 'u_' + uuidv4(),
    phone,
    email,
    password_hash,
    name,
    gender,
    birth_date,
    birth_time: birth_time || null,
    created_at: new Date().toISOString()
  };

  db.data.users.push(user);
  await db.write();

  const token = jwt.sign({ user_id: user.id, phone: user.phone, email: user.email }, JWT_SECRET, { expiresIn: '30d' });

  // 不返回 password_hash 给前端
  const { password_hash: _, ...safeUser } = user;
  res.status(201).json({ token, user: safeUser });
});

// ---------- 登录 ----------
// POST /api/v1/auth/login
// 支持手机号或邮箱二选一登录
router.post('/login', async (req, res) => {
  const { account, password } = req.body; // account 可以是手机号或邮箱

  if (!account || !password) {
    return res.status(400).json({ error: 'MISSING_FIELDS', message: '请提供账号（手机号/邮箱）和密码' });
  }

  await db.read();
  const user = db.data.users.find(u => u.phone === account || u.email === account);

  if (!user) {
    return res.status(401).json({ error: 'INVALID_CREDENTIALS', message: '账号或密码错误' });
  }

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) {
    return res.status(401).json({ error: 'INVALID_CREDENTIALS', message: '账号或密码错误' });
  }

  const token = jwt.sign({ user_id: user.id, phone: user.phone, email: user.email }, JWT_SECRET, { expiresIn: '30d' });
  const { password_hash: _, ...safeUser } = user;
  res.json({ token, user: safeUser });
});

// ---------- 获取个人资料 ----------
// GET /api/v1/auth/me  （需要登录）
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

  await db.read();
  const user = db.data.users.find(u => u.id === payload.user_id);
  if (!user) return res.status(404).json({ error: 'USER_NOT_FOUND' });

  const { password_hash: _, ...safeUser } = user;
  res.json({ user: safeUser });
});

module.exports = router;
