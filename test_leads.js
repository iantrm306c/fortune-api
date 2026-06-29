const Module = require('module');
const path = require('path');

// 拦截对 ../db 的 require，返回一个假的 pool（不需要真实数据库）
const dbPath = path.resolve(__dirname, 'db.js');
require.cache[dbPath] = {
  id: dbPath,
  filename: dbPath,
  loaded: true,
  exports: {
    pool: {
      query: async () => ({ rowCount: 0, rows: [] })
    }
  }
};

process.env.ADMIN_KEY = 'secret123';

const express = require('express');
const leadsRoutes = require('./routes/leads');
const app = express();
app.use(express.json());
app.use('/api/v1/leads', leadsRoutes);

const server = app.listen(4001, async () => {
  // 测试1：没带密码
  let res = await fetch('http://localhost:4001/api/v1/leads');
  console.log('无密码:', res.status, await res.json());

  // 测试2：密码错误
  res = await fetch('http://localhost:4001/api/v1/leads?key=wrong');
  console.log('密码错误:', res.status, await res.json());

  // 测试3：密码正确
  res = await fetch('http://localhost:4001/api/v1/leads?key=secret123');
  console.log('密码正确:', res.status, await res.json());

  server.close();
});
