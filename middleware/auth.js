// ============================================
// 登录鉴权中间件
// 前端请求时需要在 Header 中带上：
// Authorization: Bearer {token}
// ============================================

const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'change-this-secret-in-production';

// 严格登录校验：必须带有效 token（保留给以后需要"账号体系"功能时使用，比如查个人历史记录）
function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'UNAUTHORIZED', message: '请先登录' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload; // { user_id, phone, email }
    next();
  } catch (err) {
    return res.status(401).json({ error: 'INVALID_TOKEN', message: 'token 无效或已过期，请重新登录' });
  }
}

// 宽松身份识别：不强制登录。
// 如果带了有效 token，就用登录用户的 user_id；
// 如果没有 token，就用前端自己生成、存在浏览器里的匿名设备号（Header: X-Device-Id）。
// 这样匿名用户也能正常抽卡，且仍然能按"人/设备"限制每日次数。
function identifyMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (authHeader && authHeader.startsWith('Bearer ')) {
    const token = authHeader.split(' ')[1];
    try {
      const payload = jwt.verify(token, JWT_SECRET);
      req.identity = { type: 'user', id: payload.user_id };
      return next();
    } catch (err) {
      // token 无效就继续往下走，尝试用匿名设备号
    }
  }

  const deviceId = req.headers['x-device-id'];
  if (deviceId) {
    req.identity = { type: 'device', id: deviceId };
    return next();
  }

  return res.status(400).json({
    error: 'MISSING_IDENTITY',
    message: '请提供登录 token 或匿名设备号（Header: X-Device-Id）'
  });
}

module.exports = { authMiddleware, identifyMiddleware, JWT_SECRET };
