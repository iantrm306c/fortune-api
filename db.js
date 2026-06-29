// ============================================
// 数据库模块 v3
// 改用真正的 PostgreSQL 数据库（推荐用免费的 Supabase）
// 数据不会再因为服务器重启/重新部署而消失
//
// 需要在 .env 里设置一个 DATABASE_URL，格式类似：
// postgresql://postgres:你的密码@db.xxxxx.supabase.co:5432/postgres
// ============================================

const { Pool } = require('pg');

if (!process.env.DATABASE_URL) {
  console.error('\n❌ 没有检测到 DATABASE_URL 环境变量！');
  console.error('   请在 .env 文件（本地）或 Render 的 Environment Variables（部署）里设置 DATABASE_URL');
  console.error('   获取方式见 README.md 的"数据库设置"章节\n');
}

// Supabase 等云数据库通常需要 SSL，本地自建 Postgres 一般不需要
const useSSL = process.env.DATABASE_URL && !process.env.DATABASE_URL.includes('localhost');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: useSSL ? { rejectUnauthorized: false } : false
});

async function initDB() {
  // 顾客留资料表
  await pool.query(`
    CREATE TABLE IF NOT EXISTS leads (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      gender TEXT,
      birth_date TEXT,
      birth_time TEXT,
      phone TEXT,
      email TEXT,
      device_id TEXT,
      created_at TIMESTAMPTZ DEFAULT now()
    );
  `);

  // 抽卡记录表
  await pool.query(`
    CREATE TABLE IF NOT EXISTS draws (
      id TEXT PRIMARY KEY,
      identity_type TEXT,
      identity_id TEXT,
      category_id TEXT,
      category_name TEXT,
      tier TEXT,
      stars INT,
      title TEXT,
      scene TEXT,
      comment TEXT,
      date TEXT,
      drawn_at TIMESTAMPTZ DEFAULT now()
    );
  `);

  // 用户账号表（目前网页没启用登录，保留给以后需要时使用）
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      phone TEXT UNIQUE,
      email TEXT UNIQUE,
      password_hash TEXT,
      name TEXT,
      gender TEXT,
      birth_date TEXT,
      birth_time TEXT,
      created_at TIMESTAMPTZ DEFAULT now()
    );
  `);

  console.log('✅ 数据库表已确认/创建完成（PostgreSQL）');
}

module.exports = { pool, initDB };
