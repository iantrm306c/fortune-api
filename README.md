# 🔮 每日运势抽卡 API

一个完整可运行的后端系统：用户注册登录 + 每日运势抽卡（财富/事业/感情/健康/日常，每类3个选项，每个选项5种可能结果，每日限抽1次）。

---

## 一、这是什么技术做的？

- **Node.js + Express**：写接口的框架
- **lowdb**：一个把数据存成 JSON 文件的"迷你数据库"，不需要单独安装 MySQL/MongoDB，开箱即用。所有数据都在 `data/db.json` 里，你可以直接打开看
- **JWT (jsonwebtoken)**：登录鉴权，用户登录后拿到一个 token，之后每次请求带上它
- **bcryptjs**：给密码加密存储，不会有人能看到原始密码

> 以后如果用户量变大，可以把 lowdb 换成 PostgreSQL/MySQL，代码结构不需要大改（详见文末"如何升级到正式数据库"）。

---

## 二、目录结构

```
fortune-api/
├── server.js              # 启动入口
├── db.js                  # 数据库读写逻辑
├── package.json
├── .env.example            # 环境变量示例
├── seed/
│   └── fortuneData.js      # ⭐ 所有运势文案都在这里，改文案只改这个文件
├── routes/
│   ├── auth.js              # 注册/登录
│   ├── categories.js        # 查询大类和选项
│   └── draw.js               # 抽卡核心逻辑
├── middleware/
│   └── auth.js               # 登录校验
└── data/
    └── db.json               # 自动生成的数据文件（用户、抽卡记录）
```

---

## 三、怎么跑起来（3 步）

### 1. 安装依赖
在项目文件夹下打开终端，运行：
```bash
npm install
```

### 2. 配置环境变量
复制一份配置文件：
```bash
cp .env.example .env
```
打开 `.env`，把 `JWT_SECRET` 改成一串随机字符（随便打一些字母数字就行，正式上线前一定要改）。

### 3. 启动服务
```bash
npm start
```
看到这样的输出就说明成功了：
```
🚀 服务已启动：http://localhost:3000
```

打开浏览器访问 `http://localhost:3000`，能看到一句 JSON 欢迎语就说明 OK。

---

## 四、接口清单

所有接口前缀：`http://localhost:3000/api/v1`

### 1. 注册
```
POST /auth/register
Body (JSON):
{
  "phone": "0123456789",
  "email": "test@example.com",
  "password": "你的密码",
  "name": "姓名",
  "gender": "male",        // male / female / other
  "birth_date": "1995-08-20",
  "birth_time": "14:30"     // 选填，不知道出生时间可以不传
}

成功返回：{ "token": "xxx", "user": {...} }
```

### 2. 登录
```
POST /auth/login
Body: { "account": "手机号或邮箱", "password": "密码" }

成功返回：{ "token": "xxx", "user": {...} }
```

### 3. 查看个人资料
```
GET /auth/me
Header: Authorization: Bearer {token}
```

### 4. 查询所有大类和选项（不需要登录）
```
GET /categories

返回 5 大类（财富/事业/感情/健康/日常），每类 3 个选项
```

### 5. 抽卡 ⭐核心接口
```
POST /draw
Header: Authorization: Bearer {token}
Body: { "option_id": "wealth_invest" }

成功返回：{ "draw": { 抽卡结果详情 } }
如果今天已经抽过这个选项，返回 409 错误：
{ "error": "ALREADY_DRAWN_TODAY", "message": "今日已经抽过这张卡了，明天再来吧" }
```

所有 option_id 列表（共 15 个，对应 5大类 x 3选项）：

| 大类 | 选项 option_id |
|---|---|
| 财富 wealth | wealth_invest（投资运）/ wealth_income（收入运）/ wealth_luck（偏财运） |
| 事业 career | career_work（工作运）/ career_opportunity（机遇运）/ career_relations（人际运） |
| 感情 relationship | relationship_single（桃花运）/ relationship_couple（情侣运）/ relationship_family（家庭运） |
| 健康 health | health_body（体能运）/ health_mental（情绪运）/ health_rest（睡眠运） |
| 日常 daily | daily_luck（综合运）/ daily_outing（出行运）/ daily_smallthings（琐事运） |

### 6. 查询今日已抽的记录
```
GET /draw/today
Header: Authorization: Bearer {token}
```

### 7. 查询历史记录（支持分页和按大类筛选）
```
GET /draw/history?category_id=wealth&page=1&page_size=20
Header: Authorization: Bearer {token}
```

---

## 五、怎么改运势文案/概率？

打开 `seed/fortuneData.js`，每个选项下面有 5 条结果（大吉/吉/中平/凶/大凶），直接改 `title`、`content`、`advice` 文字即可，**不需要懂代码**，改完保存、重启服务（`npm start`）就生效。

如果想调整每个等级出现的概率，改文件顶部的：
```js
const LEVELS = {
  great_luck: { label: '大吉', weight: 10, ... },  // 数字越大，出现概率越高
  good:       { label: '吉',   weight: 25, ... },
  neutral:    { label: '中平', weight: 30, ... },
  bad:        { label: '凶',   weight: 25, ... },
  great_bad:  { label: '大凶', weight: 10, ... }
};
```

---

## 六、用 Postman / curl 快速测试

用 curl 举例（在终端运行）：

```bash
# 注册
curl -X POST http://localhost:3000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d '{"phone":"0123456789","email":"a@a.com","password":"123456","name":"小明","gender":"male","birth_date":"1995-08-20"}'

# 把上面返回的 token 复制下来，替换下面的 {TOKEN}
curl -X POST http://localhost:3000/api/v1/draw \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer {TOKEN}" \
  -d '{"option_id":"wealth_invest"}'
```

更推荐小白用 **Postman**（一个免费的可视化测试工具，https://www.postman.com/downloads/），不需要打命令，点点鼠标就能测接口。

---

## 七、怎么部署到网上（让手机APP真正能访问）

推荐新手用 **Render.com** 或 **Railway.app**（都有免费额度，几分钟搞定）：

1. 把这个项目上传到 GitHub
2. 在 Render / Railway 新建一个 "Web Service"，连接你的 GitHub 仓库
3. 启动命令填 `npm start`
4. 在环境变量里设置 `JWT_SECRET`
5. 部署完成后会给你一个域名，比如 `https://your-app.onrender.com`，把它替换掉前端代码里的 `http://localhost:3000` 即可

⚠️ 注意：lowdb 把数据存在一个文件里，如果部署平台每次重启都会清空磁盘（部分免费平台是这样），数据会丢失。正式上线建议升级到真正的数据库（见下一节）。

---

## 八、如何升级到正式数据库（流量变大后）

当用户多起来后，建议把 lowdb 换成 **PostgreSQL**（推荐免费的 Supabase 或 Neon）。需要改动的地方主要是 `db.js` 和各个 `routes/*.js` 里读写数据的那几行，整体接口（URL、参数、返回格式）可以保持不变，前端完全不用动。如果到时候需要，可以再来找我帮你做这一步迁移。

---

## 九、安全提醒（小白也要知道）

- `.env` 文件里的 `JWT_SECRET` 不要传到 GitHub 公开仓库，已经在 `.gitignore` 里排除了 `.env` 和 `data/db.json`
- 密码已经用 bcrypt 加密存储，数据库里看到的是一串乱码，不是原始密码
- 生产环境记得给整个 API 套上 HTTPS（部署平台一般会自动提供）
