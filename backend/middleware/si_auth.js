/* 姓名：司雅博 | 学号：24001011026 | 时间：2026-12-07 | 大模型：DeepSeek-V4.1-Flash */
// 鉴权中间件：校验 Authorization: Bearer <token>

const { si_verifyToken } = require('../utils/si_token');

// 必须登录
function si_requireAuth(si_req, si_res, si_next) {
  const si_header = si_req.headers.authorization || '';
  const si_token = si_header.startsWith('Bearer ') ? si_header.slice(7) : '';

  if (!si_token) {
    return si_res.status(401).json({ code: 401, msg: '未登录，请先登录', data: null });
  }

  try {
    si_req.si_user = si_verifyToken(si_token);
    return si_next();
  } catch (si_err) {
    return si_res.status(401).json({ code: 401, msg: '登录已过期，请重新登录', data: null });
  }
}

// 必须是管理员
function si_requireAdmin(si_req, si_res, si_next) {
  si_requireAuth(si_req, si_res, () => {
    if (si_req.si_user.si_role !== 'admin') {
      return si_res.status(403).json({ code: 403, msg: '无权限访问，需要管理员账号', data: null });
    }
    return si_next();
  });
}

module.exports = { si_requireAuth, si_requireAdmin };
