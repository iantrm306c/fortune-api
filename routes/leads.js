// ============================================
// 顾客留资料接口
// 不需要密码、不需要登录，纯粹收集联系方式，方便商家跟进
// ============================================

const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { db } = require('../db');

const router = express.Router();

// ---------- 提交资料 ----------
// POST /api/v1/leads
// body: { name, gender, birth_date, birth_time, phone, email, device_id }
router.post('/', async (req, res) => {
  const { name, gender, birth_date, birth_time, phone, email, device_id } = req.body;

  if (!name || !gender || !birth_date || !phone || !email) {
    return res.status(400).json({
      error: 'MISSING_FIELDS',
      message: '姓名、性别、出生日期、电话、Email 均为必填'
    });
  }

  await db.read();

  const lead = {
    id: 'l_' + uuidv4(),
    name,
    gender,
    birth_date,
    birth_time: birth_time || null,
    phone,
    email,
    device_id: device_id || null,
    created_at: new Date().toISOString()
  };

  db.data.leads.push(lead);
  await db.write();

  res.status(201).json({ lead });
});

// ---------- 商家查看所有留资料的顾客（简易后台用） ----------
// GET /api/v1/leads
// 之后如果要保护这个接口（不让任何人都能看），可以加 authMiddleware 或简单密码
router.get('/', async (req, res) => {
  await db.read();
  const list = [...db.data.leads].sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
  res.json({ total: list.length, leads: list });
});

module.exports = router;
