// ============================================
// 数据库模块
// 使用 lowdb，把数据存成一个 JSON 文件：data/db.json
// 小白也可以直接打开这个文件看里面存了什么
// ============================================

const path = require('path');
const fs = require('fs');
const { Low } = require('lowdb');
const { JSONFile } = require('lowdb/node');
const { categories } = require('./seed/fortuneData');

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const file = path.join(dataDir, 'db.json');
const adapter = new JSONFile(file);
const db = new Low(adapter, {
  users: [],     // 用户表（账号登录用，目前网页没启用）
  leads: [],     // ⭐ 顾客留资料表：姓名/性别/出生日期时间/电话/Email
  draws: [],     // 抽卡记录表
  categories: [] // 运势卡面数据（启动时从 seed 写入）
});

async function initDB() {
  await db.read();

  // 第一次启动，db.data 是空的，需要初始化默认结构
  db.data ||= { users: [], leads: [], draws: [], categories: [] };
  db.data.leads ||= [];

  // 把卡面基础数据写入数据库（每次启动都用 seed 覆盖，方便你直接改 seed 文件来改文案）
  db.data.categories = categories;

  await db.write();
  console.log(`✅ 数据库已初始化，数据文件位置：${file}`);
}

module.exports = { db, initDB };
