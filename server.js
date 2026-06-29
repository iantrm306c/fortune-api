// ============================================
// 服务器主入口
// 运行方式：npm start
// ============================================

require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');

const { initDB } = require('./db');
const authRoutes = require('./routes/auth');
const categoriesRoutes = require('./routes/categories');
const drawRoutes = require('./routes/draw');
const leadsRoutes = require('./routes/leads');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// 简单的请求日志，方便小白调试时看到发生了什么
app.use((req, res, next) => {
  console.log(`[${new Date().toLocaleTimeString()}] ${req.method} ${req.url}`);
  next();
});

// 托管前端静态网页（frontend/index.html 等文件）
// 部署后，访问网站根地址就会自动打开 index.html
app.use(express.static(path.join(__dirname, 'frontend')));

// 健康检查（接口形式，避免和首页冲突）
app.get('/health', (req, res) => {
  res.json({ message: '🔮 每日运势抽卡 API 正在运行', time: new Date().toISOString() });
});

// 路由挂载
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/categories', categoriesRoutes);
app.use('/api/v1/draw', drawRoutes);
app.use('/api/v1/leads', leadsRoutes);

// 404 兜底
app.use((req, res) => {
  res.status(404).json({ error: 'NOT_FOUND', message: '接口不存在' });
});

// 统一错误处理
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'INTERNAL_ERROR', message: '服务器内部错误' });
});

// 启动
initDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`\n🚀 服务已启动：http://localhost:${PORT}`);
      console.log(`   健康检查：GET  http://localhost:${PORT}/health`);
      console.log(`   接口文档：见 README.md\n`);
    });
  })
  .catch((err) => {
    console.error('\n❌ 数据库连接失败，服务无法启动。');
    console.error('   请检查 .env（本地）或 Render 环境变量里的 DATABASE_URL 是否正确。');
    console.error('   详细错误信息：', err.message, '\n');
    process.exit(1);
  });
