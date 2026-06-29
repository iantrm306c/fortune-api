# 🔮 每日运势抽卡 API

一个完整可运行的系统：顾客打开网页 → 选一个大类（事业/钱财/感情/健康/日常）→ 凭直觉选一张牌 → 看结果（星级 + 画面 + 趣味解读）→ 留下联系方式 → 看到 WhatsApp 联系按钮。数据存在真正的数据库（PostgreSQL / Supabase），不会因为服务器重启而消失。

---

## 一、技术栈

- **Node.js + Express**：写接口的框架
- **PostgreSQL（推荐用免费的 Supabase）**：真正的数据库，数据永久保存
- **JWT**：登录鉴权（目前网页没有启用注册登录流程，这套机制保留给以后需要"账号体系"时用）
- **bcryptjs**：密码加密（同上，目前未在前端流程中使用）

---

## 二、目录结构

```
fortune-api/
├── server.js              # 启动入口
├── db.js                  # PostgreSQL 连接 + 自动建表
├── package.json
├── .env.example            # 环境变量示例
├── seed/
│   └── fortuneData.js      # ⭐ 所有运势文案都在这里，改文案只改这个文件
├── frontend/
│   └── index.html           # 网页前端（抽卡+留资料表单）
├── routes/
│   ├── auth.js               # 注册/登录（目前网页没用到，保留）
│   ├── categories.js         # 查询5大类
│   ├── draw.js                # 抽卡核心逻辑
│   └── leads.js               # 顾客留资料
└── middleware/
    └── auth.js               # 登录/匿名身份识别
```

---

## 三、数据库设置（Supabase，免费，数据永久保存）

### 1. 注册 Supabase 并新建项目
1. 打开 https://supabase.com，用 GitHub 账号登录
2. 点 **"New Project"**
3. 填写：
   - **Name**: 随便起，比如 `fortune-app`
   - **Database Password**: 设置一个密码，**记下来**，后面要用
   - **Region**: 选离你近的（比如 Singapore）
4. 点 **"Create new project"**，等 1-2 分钟初始化完成

### 2. 拿到连接字符串
1. 左侧菜单 **"Project Settings"**（齿轮图标）→ **"Database"**
2. 找到 **"Connection string"** 区域，选 **"URI"** 标签
3. 复制那一长串，类似：
   ```
   postgresql://postgres:[YOUR-PASSWORD]@db.xxxxxxxxxxxx.supabase.co:5432/postgres
   ```
4. 把 `[YOUR-PASSWORD]` 替换成你刚才设置的数据库密码

### 3. 配置到本地（`.env` 文件）
```
DATABASE_URL=postgresql://postgres:你的密码@db.xxxxxxxxxxxx.supabase.co:5432/postgres
```

### 4. 配置到 Render（部署用）
1. Render 后台 → 你的服务 → **"Environment"**
2. 加环境变量：Key 填 `DATABASE_URL`，Value 填上面那串连接字符串
3. 保存会自动触发重新部署

### 5. 验证
跑 `npm start`，看到：
```
✅ 数据库表已确认/创建完成（PostgreSQL）
🚀 服务已启动：http://localhost:3000
```
说明成功，并已自动建好 `leads`、`draws`、`users` 三张表。

---

## 四、怎么跑起来（本地）

```bash
npm install
cp .env.example .env      # 然后编辑 .env：填 JWT_SECRET 和 DATABASE_URL
npm start
```

打开浏览器访问 `http://localhost:3000`，应该直接看到抽卡网页。

---

## 五、接口清单

所有接口前缀：`http://localhost:3000/api/v1`

### 1. 查询5大类
```
GET /categories
```

### 2. 抽卡 ⭐核心接口
```
POST /draw
Header: X-Device-Id: {浏览器自动生成的匿名设备号，前端已自动处理}
Body: { "category_id": "career" }
```
`category_id` 可选值：`career`（事业）/ `wealth`（钱财）/ `relationship`（感情）/ `health`（健康）/ `daily`（日常）

同一身份（同一设备）同一个大类，每天只能抽 1 次，重复抽会返回：
```json
{ "error": "ALREADY_DRAWN_TODAY", "message": "今日已经抽过这张卡了，明天再来吧", "previous_result": {...} }
```

### 3. 查询今日已抽记录
```
GET /draw/today
Header: X-Device-Id: ...
```

### 4. 查询历史记录
```
GET /draw/history?category_id=wealth&page=1&page_size=20
Header: X-Device-Id: ...
```

### 5. 顾客留资料
```
POST /leads
Body: { name, gender, phone, email, birth_date, birth_time, device_id }
```

### 6. 商家查看所有留资料的顾客
有两种方式：

**方式一：后台管理页（推荐，有界面、需要密码）**
```
你的网址/admin.html
```
打开后输入密码（在 `.env` / Render 环境变量里设置的 `ADMIN_KEY`）即可看到整理好的表格。

**方式二：直接调用接口（返回 JSON）**
```
GET /leads?key=你的ADMIN_KEY
```

### 7. 账号注册/登录（目前网页没用到，保留给以后用）
```
POST /auth/register
POST /auth/login
GET  /auth/me
```

---

## 六、怎么改运势文案/概率？

打开 `seed/fortuneData.js`，每个大类下面有 15 条结果，直接改 `title`、`scene`、`comment`、`stars` 即可，**不需要懂代码**，改完保存、重启服务（`npm start`）就生效。

调整出现概率：改 `routes/draw.js` 顶部的：
```js
const TIER_WEIGHT = {
  positive: 35,  // 正面结果的总权重
  neutral: 30,   // 中规中矩
  negative: 35   // 负面结果
};
```

---

## 七、怎么部署到网上（让任何人都能访问）

推荐用 **Render.com**（免费）：

1. 把代码推到 GitHub（用 GitHub Desktop：Add local repository → Commit → Publish repository）
2. Render 后台 → **"New +"** → **"Web Service"** → 选你的仓库
3. 设置：
   - Build Command: `npm install`
   - Start Command: `npm start`
   - Instance Type: Free
4. 加环境变量：
   - `JWT_SECRET` = 随便一串字母数字
   - `DATABASE_URL` = 见上面"数据库设置"章节
   - `ADMIN_KEY` = 随便设一串密码，用来登录后台管理页（`/admin.html`）查看顾客资料
5. 点 **"Create Web Service"**，等几分钟变成绿色 **"Live"**

部署完成后，把网址分享出去（WhatsApp、Instagram 简介、二维码）即可。

之后每次改完代码，在 GitHub Desktop 里 **Commit → Push origin**，Render 会自动重新部署。

---

## 八、安全提醒

- `.env` 文件不要传到 GitHub 公开仓库（已经在 `.gitignore` 里排除）
- 密码已用 bcrypt 加密存储
- Supabase 数据库密码、Render 的 `DATABASE_URL` 都属于敏感信息，不要分享给不信任的人
